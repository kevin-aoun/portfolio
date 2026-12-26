// The processor that slots into the robot's head, in millimetres.
import * as THREE from 'three';
import { floorplan, toMM, DIE_MM } from './textures';

export function buildProcessor() {
  const group = new THREE.Group();
  const dieHeight = 0.8, base = 0.6;
  const block = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  const side = new THREE.MeshBasicMaterial();
  const dieMesh = new THREE.Mesh(block(DIE_MM, dieHeight, DIE_MM), [side, side, new THREE.MeshBasicMaterial(), side, side, side]);
  dieMesh.position.y = base;
  const interposer = new THREE.Mesh(block(57, base, 37), [side, side, new THREE.MeshBasicMaterial(), side, side, side]);

  // One overlay per streaming multiprocessor, lit as the robot boots.
  const { sms } = floorplan();
  const overlay = new THREE.InstancedMesh(block(1, 0.02, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }), sms.length);
  const matrix = new THREE.Matrix4(), black = new THREE.Color(0);
  const centers = sms.map((s, i) => {
    const pos = toMM((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2);
    matrix.makeScale((s.x1 - s.x0) * DIE_MM, 1, (s.y1 - s.y0) * DIE_MM);
    overlay.setMatrixAt(i, matrix.setPosition(pos[0], base + dieHeight + 0.004, pos[1]));
    overlay.setColorAt(i, black);
    return pos;
  });

  // Three assembled memory stacks on either side of the die.
  const memory = new THREE.InstancedMesh(block(11, 0.8, 10), new THREE.MeshBasicMaterial(), 6);
  for (let i = 0; i < 6; i++) {
    const x = (i < 3 ? -1 : 1) * (DIE_MM / 2 + 1.4 + 5.5);
    memory.setMatrixAt(i, matrix.makeTranslation(x, base, (i % 3 - 1) * 12.2));
  }
  group.add(dieMesh, interposer, overlay, memory);
  return { group, dieMesh, interposer, memory, overlay, centers };
}
