// Both classical landmarks use fluted columns and a ribbed metal roof.
function masonry({ THREE, paint, mergeGeometries, material }) {
  const parts = [];
  function add(g, color, x, y, z) {
    parts.push(paint((g.index ? g.toNonIndexed() : g).deleteAttribute('uv').translate(x, y, z), color));
  }
  function box(x, y, z, w, h, d, color, yaw = 0) {
    add(new THREE.BoxGeometry(w, h, d).rotateY(yaw), color, x, y + h / 2, z);
  }
  function drum(x, y, z, r, h, color, top = r, sides = 32) {
    add(new THREE.CylinderGeometry(top, r, h, sides), color, x, y + h / 2, z);
  }
  function column(x, y, z, r, h, color) {
    box(x, y, z, r * 2.6, r * 0.33, r * 2.6, color);
    drum(x, y + r * 0.33, z, 1.28 * r, r * 0.35, color, r, 16);
    drum(x, y + r * 0.68, z, 1.12 * r, r * 0.17, color, r, 16);
    const shaft = new THREE.CylinderGeometry(0.86 * r, r, h - 1.6 * r, 48);
    const pos = shaft.attributes.position;
    for (let i = 1; i < pos.count; i += 2) {
      pos.setXYZ(i, pos.getX(i) * 0.965, pos.getY(i), pos.getZ(i) * 0.965);
    }
    add(shaft, color, x, y + h / 2, z);
    drum(x, y + h - 0.8 * r, z, r, r * 0.51, color, r * 1.3, 16);
    box(x, y + h - 0.29 * r, z, r * 2.6, r * 0.29, r * 2.6, color);
  }
  function dome(y, z, r, h, metal, seam) {
    add(new THREE.SphereGeometry(r, 48, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, h / r, 1), metal, 0, y, z);
    for (let i = 0; i < 24; i++) {
      const rib = new THREE.TorusGeometry(r, r * 0.007, 4, 10, Math.PI / 2);
      add(rib.scale(1, h / r, 1).rotateY(i * Math.PI / 12), seam, 0, y, z);
    }
    drum(0, y + h * 0.98, z, 0.16 * r, h * 0.06, seam);
  }
  function finish(x, y, z, yaw = 0) {
    const geometry = mergeGeometries(parts);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    return mesh;
  }
  return { box, drum, column, dome, add, finish };
}

export function well(ctx) {
  const { building: { box: [x0, z0, x1, z1], base } } = ctx;
  const { box, drum, column, dome, finish } = masonry(ctx);
  const white = '#fffcf1', stone = '#b8b4a7', shadow = '#d1cbb9';
  drum(0, -0.5, 0, 2.5, 0.66, stone);
  drum(0, 0.16, 0, 2.13, 0.16, '#d8d0bd');
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4;
    column(1.75 * Math.sin(a), 0.32, 1.75 * Math.cos(a), 0.148, 3.22, white);
  }
  drum(0, 3.54, 0, 1.99, 0.065, white);
  drum(0, 3.605, 0, 1.96, 0.28, '#eee8db');
  for (let i = 0; i < 16; i++) {
    for (const k of [-1, 0, 1]) {
      const a = i * Math.PI / 8 + k * 0.037;
      box(Math.sin(a) * 1.96, 3.62, Math.cos(a) * 1.96, 0.04, 0.25, 0.065, shadow, a);
    }
  }
  drum(0, 3.885, 0, 2, 0.10, white, 2.08);
  drum(0, 3.985, 0, 2.09, 0.055, '#3a6763');
  dome(4.04, 0, 2.05, 1.09, '#669b8c', '#497c74');
  // Granite fountain on a small raised disc, with a metal basin and bubbler.
  drum(0, 0.32, 0, 0.62, 0.08, stone);
  box(0, 0.4, 0, 0.65, 0.11, 0.65, '#514e48');
  box(0, 0.51, 0, 0.52, 0.82, 0.52, '#54585a');
  box(0, 1.33, 0, 0.64, 0.08, 0.64, '#949a9c');
  drum(0, 1.41, 0, 0.23, 0.016, '#384955');
  drum(0.18, 1.426, 0, 0.04, 0.075, '#dddfdd', 0.06, 8);
  return finish((x0 + x1) / 2, base, (z0 + z1) / 2, 0.42);
}

export function wilson(ctx) {
  const { THREE, building } = ctx;
  const { box, drum, column, dome, add, finish } = masonry(ctx);
  // On w30677827, the front edge of the projecting portico defines the quad axis.
  const a = building.rings[0][6], b = building.rings[0][7];
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const stone = '#ded4bd', ivory = '#fbf2d9', sill = '#c6bda9', glass = '#354552', slate = '#6a737c';

  // The old front block, the stacks and the smaller rear extension.
  function block(x, z, w, d, h) {
    box(x, -2, z, w, h + 2, d, stone);
    box(x, -7, z, w + 0.25, 9.35, d + 0.25, sill);
    box(x, 2.35, z, w + 0.45, 0.22, d + 0.45, ivory);
    box(x, h - 0.38, z, w + 0.75, 0.35, d + 0.75, ivory);
    box(x, h, z, w + 0.25, 0.23, d + 0.25, slate);
  }
  block(2.5, 13.5, 64, 15, 16.7);
  block(2.5, 41, 59.8, 40, 15.9);
  block(4, 72, 37, 22, 14.6);
  for (const [cx, cz, w, d] of [[2.5, 41, 59.8, 40], [4, 72, 37, 22]]) {
    for (const side of [-1, 1]) {
      for (let j = -d / 2 + 2; j < d / 2 - 1; j += 3.6) {
        for (const y of [3.3, 6.9, 10.5]) box(cx + side * w / 2, y, cz + j, 0.14, 2.25, 1.52, glass);
      }
    }
    for (let j = -w / 2 + 2; j < w / 2 - 1; j += 3.6) {
      if (cz === 41 && Math.abs(j - 1.5) < 19) continue;
      for (const y of [3.3, 6.9, 10.5]) box(cx + j, y, cz + d / 2, 1.52, 2.25, 0.14, glass);
    }
  }
  // Round-headed reading-room windows and the smaller sash windows below.
  box(2.5, 7.44, 5.95, 64.36, 0.25, 0.46, ivory);
  for (const x of [-26, -21.6, -17.2, -12.8, -3.32, 0, 3.32, 12.8, 17.2, 21.6, 26, 30.4]) {
    box(x, 8.36, 5.95, 2.28, 4.26, 0.18, glass);
    add(new THREE.CircleGeometry(1.14, 16, 0, Math.PI).rotateY(Math.PI), glass, x, 12.62, 5.86);
    add(new THREE.TorusGeometry(1.24, 0.12, 6, 16, Math.PI), ivory, x, 12.62, 5.84);
    for (const dx of [-1.24, 1.24]) box(x + dx, 8.35, 5.85, 0.2, 4.28, 0.21, ivory);
    for (const dx of [-0.54, 0, 0.54]) box(x + dx, 8.36, 5.81, 0.047, dx ? 5.22 : 5.4, 0.08, '#849095');
    for (let j = 1; j <= 6; j++) box(x, 8.36 + j * 0.71, 5.79, 2.3, 0.055, 0.08, '#849095');
    box(x, 8.18, 5.76, 2.8, 0.2, 0.38, ivory);
    const door = Math.abs(x) < 5;
    box(x, door ? 2.57 : 3.44, 5.91, 1.96, door ? 3.48 : 2.61, 0.24, glass);
    box(x, 6.05, 5.76, 2.46, 0.23, 0.38, ivory);
    if (door) {
      for (const dx of [-0.47, 0.47]) {
        box(x + dx, 2.57, 5.73, 0.89, 2.77, 0.15, '#77422b');
        box(x + dx, 3.74, 5.63, 0.59, 1.34, 0.08, glass);
      }
    } else {
      box(x, 0.31, 5.82, 1.86, 1.55, 0.18, glass);
      box(x, 3.44, 5.76, 0.08, 2.6, 0.1, sill);
      box(x, 4.72, 5.74, 1.97, 0.09, 0.12, sill);
    }
  }
  // The sixteen mapped steps extend from the landing down into Polk Place.
  for(let j=0;j<16;j++){
    const y=-.22+2.79*(j+1)/16;
    box(0,-1,-4.96+j*.32,18,1+y,.322,j%2?stone:sill);
    box(0,y-.035,-5.12+j*.32,18.03,.04,.046,ivory);
  }
  box(0,-1,3,19.6,3.57,6,stone);
  for(const side of [-1,1]){
    for(let i=0;i<16;i++){
      const y=-.22+2.79*(i+1)/16;
      box(side*9.32,-1,-4.96+i*.32,.68,y+1.46,.325,sill);
    }
    const pitch=-Math.atan2(2.79,5.12);
    add(new THREE.BoxGeometry(.82,.154,5.9).rotateX(pitch),ivory,side*9.32,1.722,-2.56);
    add(new THREE.BoxGeometry(.063,.07,5.96).rotateX(pitch),'#354246',side*1.62,2.19,-2.56);
    for(const k of [0,5,10,15])box(side*1.62,-.18+2.79*k/16,-4.96+.32*k,.06,1.09,.06,'#354246');
  }
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 3.32;
    column(x, 2.57, 3.52, 0.68, 12.24, ivory);
    for (let k = 0; k < 8; k++) {
      const t = k * Math.PI / 4;
      add(new THREE.OctahedronGeometry(1).scale(0.23, 0.52, 0.23), stone, x + Math.sin(t) * 0.71, 14.18, 3.52 + Math.cos(t) * 0.71);
    }
  }
  box(0, 14.81, 4.16, 19.4, 1.57, 4.16, stone);
  box(0, 16.38, 4.15, 20.15, 0.36, 4.82, ivory);
  const tympanum = new THREE.Shape([new THREE.Vector2(-10, 0), new THREE.Vector2(10, 0), new THREE.Vector2(0, 3)]);
  add(new THREE.ExtrudeGeometry(tympanum, { depth: 5, bevelEnabled: false }), stone, 0, 16.74, 1.99);
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(10.76, 0.36, 5.6).rotateZ(-s * Math.atan(0.3)), ivory, s * 5, 18.24, 4.3);
    for (let k = 0; k < 22; k++) box(s * (0.24 + k * 0.42), 19.27 - k * 0.126, 1.91, 0.21, 0.22, 0.36, ivory);
  }
  box(0, 17.16, 1.87, 1.58, 1.31, 0.31, sill);
  box(0, 17.26, 1.66, 1.32, 1.11, 0.18, ivory);
  drum(0, 16.7, 14.6, 9.4, 4.56, stone);
  drum(0, 21.26, 14.6, 9.62, 0.4, ivory);
  dome(21.66, 14.6, 9.23, 3.95, '#8e9aa6', '#596672');
  const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
  return finish(x, ctx.heightAt(x, z), z, angle);
}
