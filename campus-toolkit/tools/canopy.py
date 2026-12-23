"""Bake independent crown candidates from WRI / Meta CHMv2, CC BY 4.0."""
import json
from pathlib import Path
import sys

import numpy as np
import rasterio
from rasterio.warp import transform_bounds, transform
from rasterio.windows import from_bounds
from scipy.ndimage import gaussian_filter, maximum_filter
from fetch_campus import OUT, Proj


# Zoom 10 quadkey covering the full campus and ambient map.
url = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/0320031131.tif'
cache = Path(sys.argv[1]) / 'unc-wri.tif'
if not cache.exists():
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open('/vsicurl/'+url) as f:
        bounds = transform_bounds('EPSG:4326', f.crs, -79.067, 35.894, -79.018, 35.943)
        window = from_bounds(*bounds,transform=f.transform).round_offsets().round_lengths()
        band = f.read(1,window=window)
        with rasterio.open(cache, 'w', driver='GTiff', height=band.shape[0], width=band.shape[1],
                           crs=f.crs, transform=f.window_transform(window), dtype=band.dtype,
                           count=1, compress='deflate') as out:
            out.write(band,1)

with rasterio.open(cache) as f:
    heights = f.read(1)
    # Suppress tiny peaks within the same crown. Break ties on flat plateaus
    # consistently, then keep taller peaks first for runtime distance checks.
    smooth = gaussian_filter(heights, 1.38, output=np.float32)
    smooth += np.random.default_rng(1793).random(heights.shape,dtype=np.float32)*.001
    peaks = (smooth >= 4) & (maximum_filter(smooth, size=7) == smooth)
    # A continuous canopy often has one broad maximum across several
    # adjacent crowns. Sample the highest points in the gaps around campus.
    # Require canopy on all four sides to avoid expanding into open lawns.
    left,bottom,right,top = transform_bounds('EPSG:4326',f.crs,-79.062,35.895,-79.035,35.917)
    j,i = f.index(left,top)
    end,stop = f.index(right,bottom)
    s = smooth[j:end,i:stop]
    core = peaks[j:end,i:stop]
    dense = s>12
    for axis in (0,1):
        for step in (-3,3):
            dense &= np.roll(s,step,axis)>7
    margin = np.where(dense & ~maximum_filter(core,size=13),s,-1)
    # Select one infill point per eight-metre square at most.
    rows,cols = np.array(s.shape)//8
    cells = margin[:rows*8,:cols*8].reshape(rows,8,cols,8).transpose(0,2,1,3).reshape(rows,cols,64)
    a,b = np.where(cells.max(axis=2)>0)
    idx = cells[a,b].argmax(axis=1)
    core[8*a+idx//8,8*b+idx%8] = True
    y,x = np.where(peaks)
    h = maximum_filter(heights, size=3)[y,x]
    X,Y = f.transform * (x+.5,y+.5)
    lon,lat = transform(f.crs,'EPSG:4326',X,Y)

proj = Proj(35.9185,-79.0425)
crowns = []
for i in np.argsort(-h,kind='stable'):
    x,z = proj(lat[i],lon[i])
    crowns.extend([round(x,1),round(z,1),int(h[i])])
print(len(crowns)//3,'crown candidates')
Path(OUT,'canopy.json').write_text(json.dumps({
    'source':'Meta and World Resources Institute, High Resolution Canopy Height Maps v2 (2026)',
    'imagery':'Source imagery for CHM © 2016 Vantor.',
    'url':'https://registry.opendata.aws/dataforgood-fb-forestsv2/',
    'license':'https://creativecommons.org/licenses/by/4.0/',
    'changes':'Clipped to Chapel Hill, smoothed, sampled peaks and projected to game metres.',
    'crowns':crowns},separators=(',',':')))
