"""Build the campus from cached OSM /api/0.6/map.json?bbox=... responses."""
import json, math, sys
from PIL import Image
from pathlib import Path
from fetch_campus import Proj, bake, OUT
from pavement import pavement, crossings
from site_details import site_details
from elevation import terrain_core

tiles = [
    '-79.066,35.889,-79.031,35.905', '-79.066,35.905,-79.049,35.918',
    '-79.049,35.905,-79.031,35.918', '-79.049,35.918,-79.019,35.93',
    '-79.035,35.930,-79.017,35.940', '-79.026,35.940,-79.010,35.948',
    '-79.076,35.903,-79.066,35.917',
]
cache = Path(sys.argv[1])
elements = {}
for tile in tiles:
    for el in json.loads((cache / f'unc-osm-{tile}.json').read_text())['elements']:
        if el['type'] == 'relation' and el.get('tags',{}).get('type') not in ('multipolygon','boundary'): continue
        elements[el['type'],el['id']] = el
elements['way',44342795]['tags'].update(building='yes', height='5')
elements['way',187098628]['tags'].update(name='Kenan Stadium',height='24')
elements['way',44345694]['tags'].update(height='31')
elements['way',30684064]['tags'].update(name='Bingham Hall')
# The newer OEC way and this former alignment have identical end nodes.
# Keep a single flight and avoid putting indoor corridors onto the lawn.
elements.pop(('way',106635349),None)
# A September 2026 edit joined both ends of the Chapman approach to an
# indoor bicycle rack. Restore the two outdoor nodes from OSM history
# (593870104 v3 and 6404603065 v1) on all four affected ways.
for node,lat,lon,ways in [
    (593870104,35.9099829,-79.0529019,(46456312,46456313)),
    (6404603065,35.9100796,-79.0529592,(46456314,683729861)),
]:
    for way in ways:
        refs=elements['way',way]['nodes']
        if 10059659031 in refs:
            elements['node',node]=dict(type='node',id=node,lat=lat,lon=lon)
            refs[refs.index(10059659031)]=node
# The short interior segment at 431 W. Franklin is the covered passage
# linking both halves of a public walk.
elements={k:v for k,v in elements.items() if not (k[0]=='way'
          and v.get('tags',{}).get('indoor')=='yes' and 'highway' in v['tags'] and k[1]!=1147638100)}
bbox = [35.894,-79.067,35.943,-79.018]
proj = Proj((bbox[0]+bbox[2])/2, (bbox[1]+bbox[3])/2)
# A few outdoor centre lines once followed roof edges or predate construction.
# Change the game copy only. Preserve shared building nodes at their original
# positions and give each replacement bend a local, negative node number.
def bend(way, start, end, points):
    ids=[]
    for i,(x,z) in enumerate(points):
        key=-(way*100+i)
        lat,lon=proj.inv(x,z)
        elements['node',key]=dict(type='node',id=key,lat=lat,lon=lon)
        ids.append(key)
    elements['way',way]['nodes'][start:end]=ids

# Remove a redundant outline and a stairway to the former building. The trail
# up the wooded slope now ends behind Bell Hall.
for way in (1189530944,286806386,286806387):
    elements.pop(('way',way))
elements['way',137627904]['nodes'][4:]=[]
bend(106487028,1,5,[(-370.14,1975.98),(-363.26,1987.03),(-360.16,1994.01),(-361.88,1997.75)])
elements['way',106487028]['tags'].update(highway='footway',surface='concrete',width='3.2')
# Move the Taylor Hall walk off the building line, joining the north spur.
bend(1334060997,0,4,[(-96.5,1845.5),(-92.54,1861.15),(-37.4,1876.74),(-35.23,1877.5),(-32,1879.7)])
bend(1334321210,1,2,[(-37.4,1876.74)])
bend(275863765,1,2,[(-1198.62,560.39)])
bend(728821080,1,3,[(-669.72,805.42)])
# The Kenan Center sidewalk curves under the pedestrian connector before
# reaching the base of its southern tower.
bend(106486988,2,2,[(-252.1,2035),(-264.38,2037.83)])
# Both Polk Place switchbacks lie just outside the brick walls. Keep the
# endpoints tied into the paths on the long sides of the court.
for way,x,z,a,turns in [
    (728821081,-670.05,804.75,.439737,[(0,.9),(-13,.9),(-13,2.51),(-5.4,2.51),(-5.4,4.12),(-13,4.12)]),
    (733275685,-651,845.3,-2.703487,[(5.4,4.87),(5.4,2.51),(20.6,2.51),(20.6,.9),(0,.9)]),
]:
    c,s=math.cos(a),math.sin(a)
    bend(way,0,-1,[(x+c*u+s*v,z-s*u+c*v) for u,v in turns])
    elements['way',way]['tags']['width']='1.55'
# This last section is a covered landing traced as part of the office roof.
elements['way',1239147560]['nodes'].pop(0)
# The western clinic outline includes the canopy over the sidewalk. Move
# the entrance wall back and leave the original pavement under the canopy.
bend(867180890,0,0,[(-1258.91,2001.49)])
# 3DEP bare-earth export, geographic bounds above, 1103 x 1355 pixels (F32).
# https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer
dem=Image.open(cache/'unc-3dep.tif')
def terrain(proj,x0,z0,dx,dz,nx,nz):
    # Resample once. No morphological roof filter needed for bare-earth data.
    import struct
    raster=dem.resize((nx,nz), Image.Resampling.BILINEAR)
    return list(struct.unpack('<%df'%(nx*nz),raster.tobytes()))
world=bake({'elements':list(elements.values())},proj,bbox,'Chapel Hill',420,terrain)
world['details']=site_details(elements,proj)
terrain_core(world['terrain'],cache,world['details']['lines'],world['paths'])
# The relation describes both Union wings. The outline ways duplicate those
# footprints and make the outdoor passage underneath the connector impassable.
world['buildings']=[b for b in world['buildings'] if b['id'] not in ('w1420775578','w772275983','w1420777015')]

# Preserve the clearance beneath elevated connectors and mapped doors lost
# when collinear footprint nodes are simplified.
for building in world['buildings']:
    if building['id'][0]!='w': continue
    way=elements['way',int(building['id'][1:])]
    tags=way.get('tags',{})
    if (tags.get('building:min_level')=='1' or tags.get('building')=='bridge'
            or way['id'] in (741029186,44345582,44344968)):
        building['gap']=4.72 if way['id']!=741029186 else 3.95
    if 'name' not in building: continue
    doors=[]
    for n in way['nodes']:
        node=elements.get(('node',n),{})
        entrance=node.get('tags',{}).get('entrance')
        if entrance in ('yes','main'):
            door=[round(a,1) for a in proj(node['lat'],node['lon'])]
            if entrance=='main': doors.insert(0,door)
            else: doors.append(door)
    if doors: building['doors']=doors
    if building['name'] in ('Morrison Residence Hall','Ehringhaus Residence Hall'):
        building['lv']=10 if building['name'].startswith('Morrison') else 6
        building['h']=round(3.6*building['lv']+1.5,1)
pavement(cache,world)
crossings(world)
world['credits'][1] = 'USGS 3DEP · NC OneMap'
world['attribution']='https://www.openstreetmap.org/copyright'
world['license']='https://opendatacommons.org/licenses/odbl/1-0/'
names = {'w44345385':'','w44342792':'North Chiller Plant',
         'w44344728':'Glaxo Research Building','w44345375':'Medical Research Building B',
         'w137927493':'Manning Drive Steam Plant','w44342901':'Medical School Wings B–F',
         'w44344375':'Koury Residence Hall','w44344547':'George Moses Horton Residence Hall',
         'w96059135':'Taylor Hall · Ram Village 4','w96059142':'Ram Village 5',
         'r9360693':'Granville Towers West','r9360693_1':'Granville Towers East',
         'w1445819159':'Steven D. Bell Hall','w44342542':'Person Hall',
         'w44343065':'Abernethy Hall','w44342711':'Evergreen House','w44342001':'Hyde Hall',
         'w44341749':'Morehead Chemistry Labs','w44341148':'Brooks Hall',
         'w38876149':'Stallings-Evans Sports Medicine Center','w44411451':'James A. Taylor Campus Health',
         'w44345668':'Maurice J. Koury Natatorium',
         'w44344463':'Isaac M. Taylor Hall · Medical Biomolecular Research',
         'w44342596':'NC Area Health Education Center',
         'w44346133':'William B. Aycock Family Medicine Building'}
# Approximate height in metres from visible storeys and slab spacing.
dorms={'w44344714':10,'w44343798':10,'w44344621':6,'w44343880':6,'w44342528':4}
for b in world['buildings']:
    if b['id'] in names: b['name'] = names[b['id']]
    if b['id'] in dorms:
        n=dorms[b['id']]
        b['h']=16 if n==4 else 3*n+(2 if n==6 else 0)
    if b['id']=='w44341067':
        # Alpha Phi's rear wing extends north of the mapped front house.
        c,s=math.cos(.4048917863),math.sin(.4048917863)
        wing=[(-6.21,-20.59),(-7.96,-20.59),(-7.96,-38.13),(3.91,-38.13),
              (3.91,-20.59),(2.92,-20.59),(2.92,-10.1)]
        b['rings'][0][14:24]=[round(k,2) for u,v in wing for k in (-845.6+c*u+s*v,281.3-s*u+c*v)]
    if b['id']=='w44345239':
        b['rings'][0][18:22]=[-1257.41,2004.69,-1260.41,1998.29]
        b['doors']=[[-1258.91,2001.49]]+[p for p in b.get('doors',[]) if abs(p[0]+1263.9)>1]
    if b['id']=='w48494853':
        b['rings'][0][4:8]=[]
    if b['id']=='w1445819159':
        # The old construction polygon blocks the Bell Hall door and woods.
        # Follow the built wall, leaving the elevated connection to McColl open.
        outline=[(64,0),(-24,0),(-24,-22),(-22,-33),(-17,-40),(-10,-43),(9,-43),(35,-46),(50,-49),(64,-54)]
        c,s=math.cos(2.09),math.sin(2.09)
        b['rings']=[[round(a,2) for u,v in outline for a in (-375+c*u+s*v,1973-s*u+c*v)]]
        b['doors']=[[-375,1973]]
for key in ('buildings','areas','paths'):
    print(key,len(world[key]))
print('trees',len(world['trees'])//2)
print('Polk Place',proj(35.910668,-79.050332))
Path(OUT,'unc.json').write_text(json.dumps(world,separators=(',',':'),ensure_ascii=False))
