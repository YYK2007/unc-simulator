"""Infer sidewalk widths and broad landings from NC OneMap orthophotos.

No photographs are embedded in the map. Explicit OSM widths take precedence.
The 16 JPEGs cover x=-2200..1000 and z=-120..3080 in local metres.
"""
from collections import Counter
from math import cos,sin
from urllib.request import urlopen

import cv2 as cv
import numpy as np

from fetch_campus import Proj

origin = np.array([-2200,-120])
scale = 2.5  # pixels per metre for the surface mask


def aerial(cache):
    proj = Proj(35.9185,-79.0425)
    image = np.empty((8000,8000,3),np.uint8)
    for j in range(4):
        for i in range(4):
            file = cache/f'orthocore{j}{i}.jpg'
            if not file.exists():
                x,z = origin + [800*i,800*j]
                sw = proj.inv(x,z+800)
                ne = proj.inv(x+800,z)
                bbox = ','.join('%.7f'%v for v in (sw[1],sw[0],ne[1],ne[0]))
                url = ('https://services.gis.nc.gov/secure/rest/services/Imagery/Orthoimagery_Latest/ImageServer/'
                       f'exportImage?bbox={bbox}&bboxSR=4326&imageSR=4326&size=4000,4000&format=jpg'
                       '&adjustAspectRatio=false&f=image&compressionQuality=93')
                with urlopen(url, timeout=120) as response:
                    file.write_bytes(response.read())
            tile = cv.imread(str(file))
            assert tile.shape == (4000,4000,3)
            image[2000*j:2000*j+2000,2000*i:2000*i+2000] = cv.resize(tile,(2000,2000),interpolation=cv.INTER_AREA)
    return image


def pixels(p):
    return (np.reshape(p,(-1,2)) - origin)*scale - .5


def width(image,p):
    # Sample transects perpendicular to the walk. A change in light on just
    # one side often comes from a building shadow. Require two stable edges.
    line = pixels(p['p'])
    starts,dirs = [],[]
    for a,b in zip(line,line[1:]):
        length = np.linalg.norm(b-a)
        if length < 1: continue
        n = max(1,int(length/(scale*1.2)))
        starts.extend(a+(b-a)*((i+.5)/n) for i in range(n))
        dirs.extend([[(a[1]-b[1])/length,(b[0]-a[0])/length]]*n)
    if len(starts)<4: return
    pos = np.array(starts)
    valid = (pos.min(axis=1)>12)&(pos.max(axis=1)<7987)
    if not np.any(valid): return
    offsets = np.arange(-20,21)*.2
    uv = pos[valid,None] + np.array(dirs)[valid,None]*offsets[None,:,None]*scale
    samples = cv.remap(image,uv.astype('f'),None,cv.INTER_LINEAR).astype('f')
    edges = []
    for transect in [samples[:,20:],samples[:,20::-1]]:
        # Compare strips half a metre apart on each side of a prospective edge.
        blur = cv.blur(transect,(3,1))
        delta = blur[:,1:-5]-blur[:,5:-1]
        score = np.linalg.norm(delta,axis=2)
        best = np.argmax(score/(1+.04*np.arange(score.shape[1])),axis=1)
        edges.append(np.where(score[np.arange(len(score)),best]>37,(best+3)*.2,np.nan))
    widths = edges[0]+edges[1]
    widths = widths[np.isfinite(widths)&(np.abs(edges[0]-edges[1])<1.45)]
    if len(widths)<max(4,len(starts)*.35): return
    mid = np.median(widths)
    if np.median(np.abs(widths-mid))>.61 or mid<1.4 or mid>5.6: return
    return round(float(mid),1)


def pavement(cache,world):
    image = aerial(cache)
    widths = Counter()
    for p in world['paths']:
        if p.pop('fixedWidth',False) or p['k']!='path' or p.get('id') or p.get('cross') or p['w']!=2.4: continue
        if p.get('surface') not in ('brick','bricks','paving_stones','concrete','asphalt','paved'): continue
        w = width(image,p)
        if w:
            p['w'] = w
            widths[w] += 1
    print('Estimated path widths',sum(widths.values()))

    # Wider aprons, sidewalks and paved courtyards. Follow the visible
    # edges in NC OneMap, bridging the shadowed parts by hand. Coordinates
    # are local metres on the axes of the building or street.
    areas=world['areas']
    def frame(x,z,yaw):
        c,s=cos(yaw),sin(yaw)
        def polygon(material,*points):
            ring=[]
            for u,v in points: ring.extend([round(x+c*u+s*v,2),round(z-s*u+c*v,2)])
            areas.append({'k':material,'rings':[ring]})
        return polygon

    def rect(poly,k,l,t,r,b):
        poly(k,(l,t),(r,t),(r,b),(l,b))

    # Old Well, Cameron Avenue and Polk Place. Preserve the corner lawn
    # islands between each diagonal and the straight walk past the halls.
    well=frame(-787.45,711.8,.44)
    rect(well,'walk',-10.8,4.9,20.95,11.35)
    well('walk',(-15.5,-20.3),(-13.9,-23.1),(-7.4,-20.2),(-1.2,-8.9),(-4.2,-5.2))
    well('walk',(-3,-6.8),(4.7,-9),(9.9,-4.4),(15.1,-2.2),(16.2,7.9),(3,6))
    quad=frame(-775.4,736.15,.424832163)
    quad('walk',(-9,72),(-4,74),(0,70),(4,74),(11,73),(8,78),(11,82),(2,84),(-4,83),(-9,78))
    quad('walk',(-36,155),(-31,155),(-26,161),(-26,179),(-31,182),(-35,180))
    rect(quad,'walk',-40,70.7,-32.9,83)
    rect(quad,'walk',31,97,41.5,116.9)
    rect(quad,'walk',-38,236.5,35,244.5)
    rect(quad,'walk',-40.6,228,-25.8,242)
    rect(quad,'walk',-34.8,184.4,41,188.5)
    rect(quad,'walk',-2,38,2.9,78.8)

    # Brick under the two laboratory wings and the landing at the arch.
    caudill=frame(-751.2,1028.3,.428)
    rect(caudill,'walk',-6.55,-10.9,7.11,3.93)
    caudill('walk',(-5.3,-9.7),(-3.7,-22.4),(2.41,-22.4),(4.75,-9.7))
    caudill('walk',(-2.9,2.4),(6.3,2.4),(6.3,5.7),(.5,5.7))

    # The concrete courts at B, A, C and D follow the octagonal arena.
    # Leave the wooded slopes either side of the stairs on the lower side.
    northwest=frame(-166.3,2064.2,3.8705)
    northwest('slab',(-22,-3),(19,-3),(23,11),(22,17),(-6,17),(-28,19),(-34,14))
    northeast=frame(-78.3,2064.2,2.4127)
    northeast('slab',(-23,-2),(25,-2),(31,22),(9,22),(3,17),(-14,17),(-23,8))
    rect(northeast,'slab',-9.1,13,-3.4,30)
    northeast('slab',(-8,30),(9,20),(16,20),(-8,38))
    southwest=frame(-166.3,2143.2,-.7289)
    southwest('slab',(-22,-3),(20,-3),(17,12),(-18,13))
    southeast=frame(-78.3,2143.2,.7289)
    southeast('slab',(-19,-3),(25,-3),(24,1),(13,1),(13,7),(-18,7))
    rect(southeast,'slab',4.2,5.4,13,24.2)
    southeast('slab',(-10,20),(20,19),(26,25),(-9,24))
    arena=frame(-122.3,2103.7,0)
    rect(arena,'slab',-29,-63,33,-50)
    rect(arena,'slab',-68,-31,-56,31)
    rect(arena,'slab',-32,50,32,60)
    rect(arena,'walk',63,-26,71,25)

    genome=frame(-767.2,1213.35,.0465)
    rect(genome,'walk',-31,-2,36.5,41.1)
    rect(genome,'walk',-2,-40,36.5,1.2)
    rect(genome,'walk',-40,-35,1.2,2.1)
    genome('walk',(-37,-2),(-24,-2),(-24,40),(-32,37),(-32,14),(-37,12))
    rect(genome,'walk',24,-41.8,44.7,-34.1)
    rect(genome,'slab',38.65,-32,44.6,36.7)
    rect(genome,'slab',35,-2.2,46.51,9.5)
    rect(genome,'walk',0,39,46.3,45.02)

    # West Franklin plaza and the arc of seating east of Church Street.
    west=frame(-1407,656,.44)
    west('slab',(-11.9,-26),(18,-26),(18,-18),(5.6,-10.6),(5.6,16),(-12,16))
    rect(west,'walk',-12,15.8,38,22)
    # Franklin, Rosemary, Henderson and Columbia storefronts.
    merritt=frame(-1427.924,2485.954,-1.431)
    rect(merritt,'slab',-17,-18,12.8,7.8)
    rect(merritt,'drive',8.2,-16,21.3,7.9)
    rect(merritt,'slab',-1.4,6.7,2.6,14.4)
    rect(frame(-1549.715,798.916,-2.734),'slab',-7.5,-2,8,12)
    panera=frame(-1490.124,770.774,-2.715)
    rect(panera,'slab',-7.4,-3,9,10.45)
    rect(panera,'slab',-1.8,9,1.8,23.7)
    rect(panera,'walk',-9.3,21.7,17.6,26)
    rect(frame(-969.953,374.316,-1.161),'slab',-5.6,-2.8,8.4,10.36)
    rect(frame(-949.034,416.145,-1.144),'slab',-7.32,-1.5,7.4,4.1)
    rect(frame(-1998.366,827.774,-2.976),'slab',-7.2,-1.1,15.3,4.6)
    rect(frame(-1878.5,776.4,.348),'slab',-1.21,-2.6,1.32,6.1)
    rect(frame(-1656.666,839.994,-2.689),'slab',-8,-.4,8,9.8)
    rect(frame(-1469.371,583.717,.4),'slab',-5.5,-2,10.5,7.25)

    # 431 West Franklin. Paving wraps behind the west wing and under
    # the gallery, then continues across the open-air dining court.
    court=frame(-1827,904,.443)
    court('walk',(-31.7,-.6),(10,-.6),(10,4.9),(1.7,5),(1.72,31.5),
          (.5,35),(-1.4,35.1),(-1.1,64.8),(-7.65,65),(-7.6,47.2),
          (-16.7,47.7),(-16,51.7),(-31.5,51.7),(-31.4,48.8),(-26.4,48.6),
          (-26.5,29.9),(-20.4,29.8),(-20.6,32.85),(-8.58,32.85),(-8.7,30),
          (-6.11,30),(-5.42,19),(-2.76,19),(-2.76,9.1),(-10,9.18),
          (-7.8,4.2),(-11.7,4.3),(-11.6,2.53),(-20.9,2.47),(-21.8,8.95),(-31.7,8.97))
    rect(court,'slab',-35.4,26.94,-20.1,30.56)
    rect(frame(-1988.65,1075.9,-1.13),'slab',-4.1,-.24,4.1,4.28)
    clinicCafe=frame(-1168.95,2034.65,-1.941)
    rect(clinicCafe,'slab',-2.76,-.4,2.69,4.3)
    rect(frame(-1327.75,855.45,.424),'slab',-6.6,-.25,6.6,4.71)

    # Small aprons in front of the more distant East Franklin stops.
    # Depth is estimated. The lintel and the paving meet at the same edge.
    for x,z,yaw,w,d in [(738.6,-1065.35,-.401,25.9,3.3),
                        (414.2,-794.6,.611,3.4,3.1),
                        (761.1,-1113.35,-.351,11.87,3.8),
                        (1527.25,-1993.95,.147,10.21,3.7),
                        (1650.95,-1900.45,-.083,22.82,3.3),
                        (2109.95,-2439.75,.184,6.77,3.5)]:
        rect(frame(x,z,yaw),'slab',-w/2,-.42,w/2,d)
    rect(frame(1550.36,-1984.3,.126),'slab',-12.22,-.4,1.75,6.72)

    # The western drop-off at Ambulatory Care has two small planted islands
    # and pedestrian crossings over both the loop and the through drive.
    clinic=frame(-1263.8,2003.8,-1.132)
    rect(clinic,'walk',-20,-6,17,1.1)
    rect(clinic,'drive',-20,-.46,14,5.84)
    clinic('drive',(-32,11),(-20,-.3),(-13,3),(-23,14))
    clinic('drive',(9,.4),(15,.6),(26,17.6),(17,19),(11,10.1))
    rect(clinic,'walk',-3.7,5.5,-.8,25)
    rect(clinic,'walk',-3.2,0,1.34,6)
    rect(frame(-1217.5,1983.7,1.983),'walk',-7,-3,7.6,8)
    rect(frame(-800.05,1402.8,1.193),'drive',-25,-2,23,23)
    rect(frame(-800.05,1402.8,1.193),'walk',-8,-1,8,5.7)
    epa=frame(-1123.05,1877.6,1.18)
    rect(epa,'walk',-20,-4,24,4)
    rect(epa,'walk',-11,2,7,15.3)
    rect(epa,'walk',-42,.1,41,3.4)
    chiller=frame(-745.9,1353.75,-1.938)
    chiller('drive',(-2,-26),(21,-26),(21,10.4),(.9,21))
    rect(chiller,'slab',-41,2.6,.8,5.2)
    wings=frame(-636.7,1446.65,-.371)
    rect(wings,'walk',-10,5.5,19,8.4)
    rect(wings,'walk',-1.6,-3,1.32,7.9)
    rect(wings,'drive',0,11.5,38,23)
    rect(wings,'walk',30,-19,38,9)
    rect(wings,'drive',37,-24,59,7.3)
    print('Hand-aligned aprons',sum(1 for a in areas if a['k'] in ('walk','slab','drive')))

def crossings(world):
    # OSM crossing lines often include both sidewalk approaches and a median.
    # Reserve stripes for the portions that overlap a vehicle surface.
    drivable=np.zeros((8000,8000),'uint8')
    def xy(p): return np.rint(pixels(p)).astype('i')
    for a in world['areas']:
        if a['k'] in ('drive','parking'):
            cv.fillPoly(drivable,[xy(r) for r in a['rings']],1)
    for p in world['paths']:
        if p['k']=='road':
            cv.polylines(drivable,[xy(p['p'])],False,1,max(2,round(p['w']*scale)-1))
    for p in world['paths']:
        if not p.get('cross') or p['cross']=='none': continue
        # Follow bends and traffic islands. A chord between the endpoints
        # can cut right across a street corner instead of either crosswalk.
        pts=cv.approxPolyDP(np.array(p['p'],np.float32).reshape(-1,2),.38,False).reshape(-1,2)
        runs=[]
        for start,end in zip(pts,pts[1:]):
            a,b=pixels([start,end])
            n=round(np.linalg.norm(b-a))
            if n<4: continue
            if np.min([a,b])<0 or np.max([a,b])>7999:
                edges=[(0,n)]
            else:
                x,y=np.rint(np.linspace(a,b,n+1)).astype('i').T
                occupied=drivable[y,x].astype(int)
                edges=np.flatnonzero(np.diff(occupied,prepend=0,append=0)).reshape(-1,2)
            for i,j in edges:
                if j-i<4: continue
                segment=[start+(end-start)*t/n for t in (max(i-.5,0),min(j-.5,n))]
                runs.append([round(float(v),2) for point in segment for v in point])
        p['marks']=runs or [p['p'][:2]+p['p'][-2:]]

