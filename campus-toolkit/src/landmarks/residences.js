import * as THREE from 'three';
import { hash } from '../geom.js';
import { solidMaterial } from '../look.js';

// Wing-edge pairs face each other across the open galleries. Edge numbers
// reference the current OSM outer rings. The recessed lobby is on a different face.
// https://commons.wikimedia.org/wiki/File:Hinton_James_Residence_Hall_UNCCH_20140928.jpg
// https://commons.wikimedia.org/wiki/File:Craige_Residence_Hall_at_UNC.jpg
// https://commons.wikimedia.org/wiki/File:Ehringhaus_Residence_Hall_at_UNC.jpg
// https://chapelboromedia.s3.amazonaws.com/uploads/2020/12/09164439/022518_move_in093.jpg
const halls = {
  w44344714: { wings: [1, 2, 14, 15], entry: 9, levels: 10 },
  w44343798: { wings: [4, 5, 20, 21], entry: 13, levels: 10 },
  w44344621: { wings: [6, 7, 19, 20], entry: 12, levels: 6 },
  w44343880: { wings: [11, 12, 21, 22], entry: 6, levels: 6 },
};

export function residences(records) {
  const group = new THREE.Group(), material = solidMaterial();
  const cube = new THREE.BoxGeometry(), plane = new THREE.PlaneGeometry().rotateY(Math.PI);
  const iron = '#252f39', stone = '#d6cbb6', cream = '#f5eee0', glass = '#304754';
  for (const b of records) {
    if (!halls[b.id]) continue;
    const { wings, entry, levels } = halls[b.id], ring = b.rings[0];
    // Follow the same floor and window pitch as the underlying brick facade.
    const fh = (b.h - 0.4) / levels;
    const bay = 1.2 + hash(b.id + 'w') * 0.45 + 1.58 + hash(b.id + 'b') * 0.84;
    const positions = [], normals = [], colors = [], indices = [];
    const color = new THREE.Color();
    for (const i of [...wings, entry]) {
      const [x, z] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
      const width = Math.hypot(bx - x, bz - z), u = (bx - x) / width, v = (bz - z) / width;
      // Append directly to one indexed mesh per hall. Thin vertical pickets
      // use an outward-facing quad instead of thousands of individual boxes.
      function part(s, y, out, w, h, d, tint) {
        const shape = d ? cube : plane, { position, normal } = shape.attributes;
        const first = positions.length / 3;
        color.set(tint);
        for (let j = 0; j < position.count; j++) {
          const along = s + position.getX(j) * w, depth = out - position.getZ(j) * d;
          positions.push(x + u * along + v * depth, b.base + y + position.getY(j) * h, z + v * along - u * depth);
          const a = normal.getX(j), c = normal.getZ(j);
          normals.push(u * a - v * c, normal.getY(j), v * a + u * c);
          colors.push(color.r, color.g, color.b);
        }
        for (const index of shape.index.array) indices.push(first + index);
      }
      const mid = width / 2;
      if (i === entry) {
        const tall = levels === 10, trim = tall ? '#a35a43' : cream;
        const span = Math.min(width - 0.42, 7.8), canopy = tall ? 2.24 : 1.14;
        part(mid, 1.44, 0.09, span, 5.78, 0.2, tall ? '#573d37' : glass);
        for (const k of [-1, 1]) {
          part(mid + k * 0.68, 1.56, 0.23, 1.35, 3.85, 0.09, stone);
          part(mid + k * 0.68, 1.86, 0.31, 1.16, 2.89, 0, glass);
          part(mid + k * 0.21, 1.73, 0.37, 0.06, 0.69, 0.08, cream);
          for (const offset of [span / 2 - 0.2, span / 6]) {
            part(mid + k * offset, 0.99, canopy - 0.36, tall ? 0.43 : 0.26, 6.44, 0.49, trim);
          }
          if (!tall) {
            part(mid + k * 1.58, b.h / 2 + 2, 0.073, 1.31, b.h - 4.14, 0.17, stone);
            for (let j = 1; j < levels; j++) part(mid + k * 1.58, (j + 0.51) * fh, 0.19, 1.17, 2.12, 0, glass);
          }
        }
        part(mid, 4.42, canopy / 2, span, 0.67, canopy, cream);
        part(mid, 4.81, canopy / 2, span + 0.14, 0.13, canopy + 0.19, iron);
        const canvas = document.createElement('canvas');
        canvas.width = 768;
        canvas.height = 96;
        const pen = canvas.getContext('2d');
        pen.fillStyle = '#eee8da';
        pen.fillRect(0, 0, 768, 96);
        pen.font = 'bold 54px Georgia';
        pen.fillStyle = iron;
        pen.textAlign = 'center';
        pen.fillText(b.name.replace(' Residence Hall', '').toUpperCase(), 384, 69);
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 0.48), new THREE.MeshBasicMaterial({ map }));
        sign.rotation.y = Math.atan2(v, -u);
        sign.position.set(x + u * mid + v * (canopy + 0.03), b.base + 4.41, z + v * mid - u * (canopy + 0.03));
        group.add(sign);
        continue;
      }

      // Offset one slab at each inside corner so the two gallery runs meet.
      const inset = wings.indexOf(i) % 2 ? 1.95 : 0;
      const length = width - inset, center = inset + length / 2;
      const count = Math.floor((width - 1) / bay);
      for (let j = 0; j <= 6; j++) {
        part(inset + 0.12 + j * (length - 0.24) / 6, b.h / 2 - 2.5, 1.87, 0.105, b.h + 4.86, 0.105, iron);
      }
      for (let floor = 0; floor < levels; floor++) {
        const y = floor * fh;
        if (floor) {
          part(center, y, 0.96, length, 0.18, 1.98, stone);
          part(center, y + 1.21, 1.84, length, 0.083, 0.1, iron);
          part(center, y + 0.2, 1.84, length, 0.06, 0.09, iron);
          for (let s = inset + 0.15; s < width; s += 0.25) part(s, y + 0.7, 1.84, 0.034, 1.02, 0, iron);
        }
        for (let j = 0; j < count; j++) {
          const s = mid + (j - (count - 1) / 2) * bay;
          if (j % 3 === 1 || (!floor && j === Math.floor(count / 2))) {
            part(s, y + 1.59, 0.07, 2.03, 3.15, 0, '#75483b');
            part(s, y + 1.51, 0.1, 1.19, 2.82, 0, cream);
            part(s, y + 1.39, 0.13, 1.01, 2.58, 0, floor % 3 ? '#9b7c68' : '#5e7781');
            part(s, y + 2.12, 0.16, 0.47, 0.66, 0, glass);
            part(s + 0.38, y + 1.28, 0.16, 0.12, 0.09, 0, stone);
          } else if (j % 3 === 0) {
            part(s, y + 1.09, 0.18, 0.91, 0.45, 0.39, stone);
            part(s, y + 1.1, 0.39, 0.77, 0.29, 0, '#6c7378');
          }
        }
      }
      part(center, b.h - 0.24, 1.04, length, 0.28, 2.15, stone);
      part(center, b.h - 0.05, 1.04, length, 0.11, 2.19, iron);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = 'galleries:' + b.id;
    group.add(mesh);
  }
  return group;
}
