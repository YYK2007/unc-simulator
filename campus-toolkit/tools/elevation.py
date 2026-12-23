"""Merge county terrain with 3DEP. Preserve changes of slope along footpaths."""
import base64
import math
from urllib.request import urlopen

import cv2 as cv
import numpy as np
from PIL import Image

from fetch_campus import Proj


def county(cache):
    proj = Proj(35.9185,-79.0425)
    heights = np.empty((3200,3200), np.float32)
    for j in range(4):
        for i in range(4):
            file = cache/f'ncgrade{j}{i}.tif'
            if not file.exists():
                x,z = -2200+800*i,-120+800*j
                south,west = proj.inv(x,z+800)
                north,east = proj.inv(x+800,z)
                bbox = ','.join('%.8f'%v for v in [west,south,east,north])
                url = ('https://services.gis.nc.gov/secure/rest/services/Elevation/DEM03/ImageServer/'
                       f'exportImage?bbox={bbox}&bboxSR=4326&imageSR=4326&size=800,800&format=tiff'
                       '&pixelType=F32&renderingRule=%7B%22rasterFunction%22%3A%22None%22%7D'
                       '&interpolation=RSP_BilinearInterpolation&adjustAspectRatio=false&f=image')
                with urlopen(url,timeout=90) as response:
                    file.write_bytes(response.read())
            heights[800*j:800*j+800,800*i:800*i+800] = np.asarray(Image.open(file))
    return heights*(1200/3937)  # US survey feet to metres


def terrain_core(t, cache, lines, paths):
    src = Image.open(cache/'unc-core.tif')
    mid = src.resize((1,1), Image.Resampling.BILINEAR,
                     box=(src.width/2-1,src.height/2-1,src.width/2+1,src.height/2+1)).getpixel((0,0))
    dem = county(cache)-mid
    # Share exact vertex positions with the outer 3DEP mesh.
    x, z, step, cols, rows = 4, 214, 3, 324, 184
    w,h = cols*step+1,rows*step+1
    dx,dz = t['dx']/step, t['dz']/step
    x0,z0 = t['x0']+x*t['dx'], t['z0']+z*t['dz']
    X,Z = np.meshgrid(x0+np.arange(w)*dx,z0+np.arange(h)*dz)
    outer = np.asarray(src)-mid
    base = cv.remap(outer, ((X-t['x0'])*src.width/(-2*t['x0'])-.5).astype('f'),
                    ((Z-t['z0'])*src.height/(-2*t['z0'])-.5).astype('f'), cv.INTER_LINEAR)

    def sample(X,Z):
        return cv.remap(dem,(X+2199.5).astype('f'),(Z+119.5).astype('f'),
                        cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)

    def shape(X,Z,grade):
        # The Pit's terrain mesh has its own drop and the Wilson portico has
        # separate stair geometry. Avoid counting these twice in the DEM.
        def local(x,z,yaw):
            c,s = math.cos(yaw),math.sin(yaw)
            return (X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c
        u,v = local(-548.4,929.8,.4398)
        grade += (15.99-grade)*np.clip((4-np.maximum(abs(u)-23,abs(v)-13))/4,0,1)
        u,v = local(-669.7,966,.422)
        grade += (15.19-grade)*np.clip(np.minimum(11-abs(u),9-abs(v+1))/2,0,1)
        u,v = local(-217.3,553.2,.2054)
        grade += (5.0-grade)*np.clip((1.19-np.hypot(u/9.1,(v+2.34)/10.65))/.22,0,1)
        # At the Smith Center the sloping outer banks meet a nearly level
        # platform across each bank of doors. Keep the bank out of the lobby.
        for x,z,angle,y in [(-166.3,2064.2,3.8705,-10.76),(-78.3,2064.2,2.4127,-10.8),
                            (-166.3,2143.2,-.7289,-10.75),(-78.3,2143.2,.7289,-10.79)]:
            u,v=local(x,z,angle)
            grade += (y-.021*v-grade)*np.clip(np.minimum(19-abs(u),7-abs(v))/3,0,1)
        # The yard above the Rams Head garage is rendered on a second level.
        u,v = local(-336.8,1383.9,-.4226)
        edge = np.maximum(abs(u-4)-32,abs(v+33)-36)
        grade -= np.maximum(grade-4.18,0)*np.clip((3-edge)/3,0,1)
        # School of Government deck. Reconstruct ground at the lower
        # walkway. The car deck and western sidewalk have a separate mesh.
        u,v = local(-15,941,.2365)
        edge = np.maximum(abs(u+1.9)-15.51,abs(v-35.7)-19.57)
        # Cut out the semicircular vehicle ramp without lowering the
        # diagonal footway immediately outside the bend.
        ramp = np.maximum(52-v, np.hypot(u-3,v-52)-12.1)
        grade -= np.maximum(grade-9.2,0)*np.clip((1.76-np.minimum(edge,ramp))/1.76,0,1)
        # A bare-earth sample at the sloping south entry includes parts
        # of the landscaped roof of Wallace Plaza.
        u,v=local(-1024.9,439.55,.431061)
        edge=np.maximum(abs(u+6.6)-7.87,abs(v+8.4)-8.2)
        grade-=np.maximum(grade-18.86,0)*np.clip((1-edge)/1.4,0,1)
        return grade

    blend = np.clip(np.minimum.reduce([X-X.min(),X.max()-X,Z-Z.min(),Z.max()-Z,1000-X])/35,0,1)
    heights = shape(X,Z,base+blend*(sample(X,Z)-base))

    # The footprint of each small patch is one parent cell. Split its two
    # triangles into 32 only where the added samples are useful on foot.
    marked = np.zeros((h-1,w-1),np.uint8)
    for line in lines:
        if line['k'] not in ('steps','retaining_wall','bridge'): continue
        points = (np.reshape(line['p'],(-1,2))-[x0,z0])/[dx,dz]
        cv.polylines(marked,[np.floor(points).astype('i')],False,1,3)
    # Check the midpoint of each triangle edge along pedestrian routes.
    # Split both adjoining cells when a bank deviates from the straight
    # edge. This keeps the footpath and its uphill/downhill sides connected.
    corridor = np.zeros_like(marked)
    for path in paths:
        if path['k'] != 'path' or path.get('id'): continue
        points = (np.reshape(path['p'],(-1,2))-[x0,z0])/[dx,dz]
        cv.polylines(corridor,[np.floor(points).astype('i')],False,1)
    j,i = np.nonzero(corridor & (blend[:-1,:-1]==1) & (marked==0))
    # Left, right, top, bottom and the rendered diagonal.
    for x1,z1,x2,z2 in [(0,0,0,1),(1,0,1,1),(0,0,1,0),(0,1,1,1),(1,0,0,1)]:
        a = x0+(i+(x1+x2)*.5)*dx
        b = z0+(j+(z1+z2)*.5)*dz
        y = (heights[j+z1,i+x1]+heights[j+z2,i+x2])*.5
        mid = shape(a,b,sample(a[:,None],b[:,None]).ravel())
        use = abs(y-mid) > .135
        marked[j[use],i[use]] = 1
        marked[j[use]+z1+z2-1,i[use]+x1+x2-1] = 1
    j,i = np.nonzero(marked & (blend[:-1,:-1]==1))
    n = 4
    u,v = np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,n+1))
    a = x0+(i[:,None]+u.ravel())*dx
    b = z0+(j[:,None]+v.ravel())*dz
    tiles = shape(a,b,sample(a,b))
    assert np.isfinite(heights).all() and np.abs(heights).max()<100
    def encode(m):
        return base64.b64encode(np.rint(m*100).astype('<i2').tobytes()).decode()
    t['core'] = dict(x=x,z=z,step=step,nx=w,nz=h,cm=encode(heights),
                     detail=dict(n=n,ids=(j*w+i).tolist(),cm=encode(tiles)))
    print('Detailed terrain cells',len(i))
