// South Building, w44342886. The gabled brick face looks toward the Old Well.
// The four-column portico faces the other way, down Polk Place.
// https://chapelboromedia.s3.amazonaws.com/uploads/2022/07/25092009/UNC-South-Building-3-2022-scaled.jpg
// https://chapelboromedia.s3.amazonaws.com/uploads/2023/08/22101130/012423_OldWellCeremony0215.jpg
export function south({ THREE, building, paint, mergeGeometries, material, heightAt }) {
  const a = building.rings[0][8], b = building.rings[0][9];
  const x0 = (a[0] + b[0]) / 2, z0 = (a[1] + b[1]) / 2;
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const brick = '#b57661', base = '#955849', stone = '#ddd0b9', cream = '#fff7e7', shade = '#b1a28c';
  const iron = '#363b41', roof = '#a17052', copper = '#679285', parts = [];
  function add(g, color) {
    parts.push(paint((g.index ? g.toNonIndexed() : g).deleteAttribute('uv'), color));
  }
  function box(x, y, z, w, h, d, color, tilt = 0, pitch = 0) {
    add(new THREE.BoxGeometry(w, h, d).rotateZ(tilt).rotateX(pitch).translate(x, y, z), color);
  }
  function drum(x, y, z, r, top, h, color, n = 16) {
    add(new THREE.CylinderGeometry(top, r, h, n).translate(x, y, z), color);
  }
  function triangle(a, b, c, color) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
    g.computeVertexNormals();
    add(g, color);
  }

  // Main block and projecting central bay.
  for (const [w, z, d] of [[37.2, 9.75, 16.5], [13.8, 0.8, 1.6]]) {
    box(0, 7.1, z, w, 12.4, d, brick);
    box(0, -0.52, z, w + 0.09, 2.89, d + 0.09, base);
    box(0, 0.98, z, w + 0.18, 0.14, d + 0.18, shade);
    box(0, 13.06, z, w + 0.21, 0.2, d + 0.21, stone);
    box(0, 13.4, z, w + 0.72, 0.18, d + 0.72, stone);
    box(0, 13.55, z, w + 0.97, 0.12, d + 0.97, cream);
  }
  function sash(x, y, z, side) {
    const glass = ['#334555', '#4d6376', '#728290'][Math.round(Math.abs(x) + y * 5) % 3];
    box(x, y, z + side * 0.045, 1.48, 2.44, 0.19, stone);
    box(x, y, z + side * 0.145, 1.22, 2.15, 0.035, glass);
    box(x, y + 1.36, z + side * 0.07, 1.62, 0.29, 0.21, '#d6bd9e');
    box(x, y - 1.24, z + side * 0.12, 1.66, 0.13, 0.28, cream);
    // Flat muntins keep all 64 windows affordable.
    for (const dx of [-0.204, 0.204]) add(new THREE.PlaneGeometry(0.036, 2.18).rotateY(side < 0 ? Math.PI : 0).translate(x + dx, y, z + side * 0.19), cream);
    for (let j = -1; j <= 1; j++) add(new THREE.PlaneGeometry(1.25, j ? 0.04 : 0.095).rotateY(side < 0 ? Math.PI : 0).translate(x, y + 0.54 * j, z + side * 0.2), cream);
  }
  for (const s of [-1, 1]) {
    for (const x of [-16.5, -13.7, -10.9, -8.1, -3.86, 0, 3.86, 8.1, 10.9, 13.7, 16.5]) {
      const z = s === 1 ? 18 : Math.abs(x) < 6.9 ? 0 : 1.5;
      for (const y of [3.21, 7.42, 11.34]) if (x || y > 4) sash(x, y, z, s);
      if (Math.abs(x) > 7) box(x, 0.48, z + s * 0.1, 1.14, 0.52, 0.05, iron);
    }
    for (let j = -54; j <= 54; j++) {
      const z = s === 1 ? 18 : Math.abs(j) <= 20 ? 0 : 1.5;
      box(j * 0.34, 13.24, z + s * 0.2, 0.17, 0.17, 0.21, stone);
    }
    // Painted double doors, paneled leaves and a fanlight.
    const z = s === 1 ? 18 : 0;
    box(0, 2.72, z + s * 0.06, 2.67, 3.54, 0.26, stone);
    box(0, 3.89, z + s * 0.22, 1.72, 0.61, 0.09, '#483e30');
    for (const k of [-1, 1]) {
      box(k * 0.43, 2.27, z + s * 0.23, 0.84, 2.5, 0.11, '#563322');
      for (const y of [1.59, 2.41, 3.13]) box(k * 0.43, y, z + s * 0.3, 0.61, 0.58, 0.07, '#6e402d');
      box(k * 0.09, 2.17, z + s * 0.38, 0.058, 0.24, 0.06, '#daac51');
      box(k * 1.16, 2.72, z + s * 0.28, 0.35, 3.54, 0.29, cream);
      box(k * 1.16, 4.36, z + s * 0.28, 0.49, 0.21, 0.42, stone);
      for (const angle of [0.64, 1.09]) box(k * 0.38, 3.89, z + s * 0.3, 0.85, 0.04, 0.05, cream, k * angle);
    }
    box(0, 4.61, z + s * 0.24, 2.96, 0.3, 0.46, stone);
    box(0, 4.84, z + s * 0.26, 3.23, 0.16, 0.55, cream);
    // The larger south flights are continuous with the walkable Polk terrace.
    if (s < 0) for (let j = 0; j < 6; j++)
      box(0, .06 - j * .17, -.4 - j * .25, 3.56, 2, .27, j % 2 ? stone : '#c7bcad');
  }
  // Curved broken pediment over the northern doors.
  for (const k of [-1, 1]) {
    box(k * 0.93, 5.33, -0.21, 1.06, 0.13, 0.42, cream, -k * 0.96);
    drum(k * 0.47, 5.34, -0.21, 0.12, 0.21, 0.65, stone);
    add(new THREE.TorusGeometry(0.2, 0.062, 5, 12).translate(k * 0.52, 5.51, -0.45), cream);
    box(k * 1.71, 1.46, -1.03, 0.047, 0.06, 1.9, iron, 0, -0.58);
    for (const j of [0, 1, 2]) box(k * 1.71, 1.47 - j * 0.45, -0.28 - j * 0.68, 0.05, 0.93, 0.05, iron);
  }
  box(0, 5.81, -0.28, 1.27, 0.14, 0.6, cream);
  box(0, 5.31, -0.28, 0.28, 0.77, 0.39, shade);
  // Ionic portico on the south side.
  box(0, -.29, 19.44, 12.64, 2.5, 2.91, stone);
  box(0, .985, 19.49, 12.76, .15, 2.81, cream);
  for (const x of [-3.86,3.86]) {
    for (let j=0;j<5;j++) box(x,1.53,18.44+j*.102,1.92,.06,.083,'#876346');
    for (const side of [-1,1]) {
      box(x+.833*side,1.29,18.66,.099,.47,.49,iron);
      box(x+.925*side,1.69,18.61,.06,.32,.51,'#835d40');
    }
    for(let j=-7;j<=7;j++)box(x+j*.121,1.83,18.44,.088,.64,.078,'#906e52',0,-.06);
    box(x,2.14,18.428,1.97,.074,.116,'#886343');
  }
  for (const x of [-5.66, -1.91, 1.91, 5.66]) {
    box(x, 1.18, 19, 1.31, 0.24, 1.31, shade);
    drum(x, 1.47, 19, 0.67, 0.56, 0.34, cream);
    drum(x, 6.96, 19, 0.56, 0.47, 10.64, stone, 24);
    drum(x, 12.41, 19, 0.5, 0.69, 0.26, cream);
    box(x, 12.61, 19, 1.41, 0.23, 1.37, stone);
    for (const k of [-1, 1]) add(new THREE.TorusGeometry(0.16, 0.073, 5, 12).translate(x + k * 0.57, 12.49, 19.65), cream);
  }
  box(0, 13.15, 19, 13.06, 0.87, 2.34, stone);
  box(0, 13.61, 19, 13.59, 0.21, 2.56, cream);
  // Standing-seam hip roof with two cross gables.
  const l = [-19.1, 13.61, 1], r = [19.1, 13.61, 1], p = [-19.1, 13.61, 18.5], q = [19.1, 13.61, 18.5];
  const u = [-12, 19.05, 9.75], v = [12, 19.05, 9.75];
  for (const face of [[l,u,r],[u,v,r],[p,q,u],[u,q,v],[l,p,u],[r,v,q]]) triangle(...face, roof);
  for (const s of [-1, 1]) {
    const z = s === 1 ? 20.15 : -0.17;
    const g = new THREE.Shape([new THREE.Vector2(-6.93, 0), new THREE.Vector2(6.93, 0), new THREE.Vector2(0, 3.63)]);
    add(new THREE.ExtrudeGeometry(g, { depth: 10.22, bevelEnabled: false }).translate(0, 13.62, s === 1 ? z - 10.22 : z), brick);
    for (const k of [-1, 1]) {
      box(k * 3.5, 15.58, z - s * 5, 8.04, 0.23, 11.06, roof, -k * 0.482);
      box(k * 3.5, 15.48, z + s * 0.41, 8.02, 0.3, 0.3, stone, -k * 0.482);
      for (let j = 0; j < 18; j++) box(k * (0.2 + j * 0.36), 16.93 - j * 0.188, z + s * 0.13, 0.18, 0.18, 0.23, cream);
    }
    box(0, 13.72, z + s * 0.17, 14.16, 0.21, 0.48, cream);
    box(s * 0.18, 14.8, -0.46, 0.046, 1.46, 0.09, cream);
    for (const t of [-1, 1]) {
      box(s * 8.45, 16.11, 9.75 + t * 5.8, 1.22, 4.35, 1.4, brick);
      box(s * 8.45, 18.29, 9.75 + t * 5.8, 1.33, 0.19, 1.52, iron);
    }
    for (let j = 0; j < 8; j++) {
      for (const k of [-1, 1]) box(s * (7.81 + 0.59 * j), 16.35, 9.75 + k * 4.37, 0.051, 0.08, 10.29, '#875940', 0, k * 0.556);
    }
  }
  box(0, 14.81, -0.24, 1.29, 1.66, 0.23, stone);
  box(0, 14.81, -0.39, 1.08, 1.42, 0.1, '#3d4a56');
  for (const j of [-1,0,1]) box(0, 14.81 + j * 0.35, -0.47, 1.07, 0.047, 0.09, cream);
  // Louvered octagonal cupola, oxidised cap and weather vane.
  drum(0, 20.28, 9.75, 1.61, 1.61, 3.86, stone, 8);
  for (let i = 0; i < 8; i++) {
    const angle = (i + 0.5) * Math.PI / 4;
    for (let j = 0; j < 8; j++) add(new THREE.BoxGeometry(0.84, 0.155, 0.09).translate(0, 19.96 + j * 0.25, 1.5).rotateY(angle).translate(0, 0, 9.75), iron);
  }
  drum(0, 22.15, 9.75, 1.76, 1.76, 0.18, cream, 8);
  add(new THREE.SphereGeometry(1.65, 8, 5, 0, 2 * Math.PI, 0, Math.PI / 2).scale(1, 0.68, 1).translate(0, 22.24, 9.75), copper);
  drum(0, 23.77, 9.75, 0.054, 0.03, 1.2, iron, 8);
  box(0, 24.02, 9.75, 0.94, 0.05, 0.08, iron);
  const mesh = new THREE.Mesh(mergeGeometries(parts), material);
  mesh.position.set(x0, heightAt(x0, z0), z0);
  mesh.rotation.y = yaw;
  return mesh;
}
