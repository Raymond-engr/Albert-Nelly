import * as THREE from "three-r128";

// Brand constants for 3D art (raw hex is allowed here, as in the Stage scenes).
const GR = 0x12b76a, DP = 0x0a7d4a, SU = 0xf7b733, CO = 0xff6f59, BR = 0xdcefe5, WH = 0xffffff;

/** Same material as the Stage's GLB scenes: vertex colours on a rough metal, flat shaded. */
const metal = () => new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 1, vertexColors: true, flatShading: true, transparent: true, side: THREE.DoubleSide });

/** Bake a transform into the geometry and paint every vertex one colour. */
function part(g: THREE.BufferGeometry, hex: number, at: [number, number, number], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1]): THREE.Mesh {
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
  const c = new THREE.Color(hex), n = g.getAttribute("position").count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, metal());
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/**
 * Art and Painting: a small easel holding a canvas with a green brushstroke, a brush leaning on it and a paint palette.
 * Like the GLB scenes, every top-level child is one piece with its place already baked in, so the What we do row can
 * scatter and assemble it piece by piece. `lite` (Light and Still) uses fewer curve segments.
 */
export function buildEasel(lite: boolean): THREE.Group {
  const root = new THREE.Group();
  const seg = lite ? 24 : 48, rad = lite ? 6 : 10;
  const stroke = (pts: [number, number, number][], r: number, hex: number, flat: number, z: number) => {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rad, false);
    return part(g, hex, [0, 0, z], [0, 0, 0], [1, 1, flat]); // flattened along z, then lifted onto the canvas
  };
  const cyl = (rt: number, rb: number, h: number) => new THREE.CylinderGeometry(rt, rb, h, lite ? 8 : 14);

  // Easel: two front legs, one back leg and a ledge.
  root.add(part(box(0.1, 3.1, 0.1), DP, [-0.78, 0, 0.05], [0, 0, -0.1]));
  root.add(part(box(0.1, 3.1, 0.1), DP, [0.78, 0, 0.05], [0, 0, 0.1]));
  root.add(part(box(0.1, 2.9, 0.1), DP, [0, 0.1, -0.55], [0.28, 0, 0]));
  root.add(part(box(1.95, 0.1, 0.36), DP, [0, -0.88, 0.26]));
  // Canvas: a mint frame behind a white board.
  root.add(part(box(1.9, 2.3, 0.07), BR, [0, 0.4, 0.04]));
  root.add(part(box(1.68, 2.08, 0.08), WH, [0, 0.4, 0.09]));
  // The painting: one big stroke, a thin deep-green line along it, and two dabs.
  const wave: [number, number, number][] = [[-0.6, 0.95, 0], [-0.15, 1.2, 0], [0.2, 0.7, 0], [-0.3, 0.3, 0], [0.15, -0.1, 0], [0.55, 0.1, 0]];
  root.add(stroke(wave, 0.1, GR, 0.35, 0.17));
  root.add(stroke(wave.map(([x, y]) => [x + 0.07, y - 0.09, 0] as [number, number, number]), 0.02, DP, 1, 0.2));
  root.add(part(new THREE.SphereGeometry(0.1, lite ? 8 : 14, lite ? 6 : 10), SU, [-0.5, -0.25, 0.2], [0, 0, 0], [1, 1, 0.5]));
  root.add(part(new THREE.SphereGeometry(0.07, lite ? 8 : 14, lite ? 6 : 10), CO, [-0.28, -0.5, 0.2], [0, 0, 0], [1, 1, 0.5]));
  // The brush: handle, ferrule and bristles, leaning on the canvas.
  // Tilted 0.62 rad to the right at the top; the bristles end on the canvas, where the stroke ends.
  const lean: [number, number, number] = [0, 0, -0.62];
  root.add(part(cyl(0.05, 0.065, 1.2), SU, [1.05, 0.77, 0.27], lean));
  root.add(part(cyl(0.075, 0.075, 0.26), BR, [0.627, 0.179, 0.27], lean));
  root.add(part(new THREE.ConeGeometry(0.075, 0.34, lite ? 8 : 14), GR, [0.453, -0.064, 0.27], [0, 0, Math.PI - 0.62]));
  // The palette with three blobs of paint.
  root.add(part(cyl(0.52, 0.52, 0.05), BR, [-1.05, -1.15, 0.7], [1.2, 0, 0.3]));
  root.add(part(new THREE.SphereGeometry(0.09, lite ? 8 : 12, lite ? 6 : 8), GR, [-1.2, -1.1, 0.78]));
  root.add(part(new THREE.SphereGeometry(0.09, lite ? 8 : 12, lite ? 6 : 8), SU, [-1.02, -1.02, 0.78]));
  root.add(part(new THREE.SphereGeometry(0.09, lite ? 8 : 12, lite ? 6 : 8), CO, [-0.86, -1.12, 0.78]));
  return root;
}
