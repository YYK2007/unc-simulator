"""Preserve the small features that a building/land-cover bake omits."""
from collections import Counter
from fetch_campus import flat, num, simplify_line, simplify_ring


def site_details(elements, proj):
    points, lines = [], []
    node_types = {'bench','waste_basket','bicycle_parking','shelter','drinking_water',
                  'street_lamp','bollard','lift_gate','crossing','bus_stop','flagpole'}
    edges = {'kerb','wall','retaining_wall','fence','hedge','chain'}
    def xy(node): return proj(node['lat'],node['lon'])
    def in_map(x,z): return -2207 < x < 2207 and -2708 < z < 2708
    # Most of the low masonry planters are mapped as relations, with untagged outline ways.
    members = {}
    for (kind,i),e in elements.items():
        a=e.get('tags',{})
        if kind=='relation' and a.get('barrier') in edges:
            for m in e['members']:
                if m['type']=='way' and m['role']!='inner': members[m['ref']]=a
    for (kind,i),e in elements.items():
        t=e.get('tags',{})
        if kind=='node':
            if t.get('indoor')=='yes': continue
            if t.get('kerb') in ('lowered','flush','rolled'):
                x,z=xy(e)
                if in_map(x,z): points.append(['ramp',round(x,1),round(z,1)])
            k=next((t[name] for name in ('barrier','amenity','highway','man_made') if t.get(name) in node_types),None)
            if not k: continue
            x,z=xy(e)
            if in_map(x,z): points.append([k,round(x,1),round(z,1)])
            continue
        if kind!='way': continue
        if i in members: t={**members[i],**t}
        if t.get('barrier') in edges: k=t['barrier']
        elif t.get('highway')=='steps': k='steps'
        elif t.get('bridge') in ('yes','boardwalk','board') and t.get('highway') in ('footway','pedestrian','path','cycleway','track'): k='bridge'
        elif t.get('waterway') in ('stream','ditch','drain') and not t.get('tunnel'): k='stream'
        else: continue
        pts=[xy(elements['node',j]) for j in e['nodes'] if ('node',j) in elements]
        if not any(in_map(*p) for p in pts): continue
        pts=simplify_ring(pts,.14)+pts[:1] if pts[0]==pts[-1] else simplify_line(pts,.14)
        if len(pts)<2: continue
        f={'id':i,'k':k,'p':flat(pts)}
        for key,out in [('width','w'),('height','h'),('step_count','n')]:
            if num(t.get(key)): f[out]=num(t[key])
        if 'incline' in t: f['incline']=t['incline']
        if 'handrail' in t: f['rail']=t['handrail']=='yes'
        surface=t.get('material',t.get('surface',t.get('wall')))
        if surface: f['material']=surface
        lines.append(f)
    print('Site lines',Counter(f['k'] for f in lines))
    print('Site points',Counter(p[0] for p in points))
    return {'lines':lines,'points':points}
