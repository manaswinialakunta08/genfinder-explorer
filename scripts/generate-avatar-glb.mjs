/**
 * Generates a locally bundled, rigged 3D stylized human character GLB
 * (`public/assets/models/celebration-avatar.glb`) with a full bone hierarchy
 * and 7 skeletal AnimationClips:
 * Idle, Walking, Dancing, Clapping, Cheering, Waving, Celebrating.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

if (typeof FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        this.onloadend?.();
        this.onload?.({ target: this });
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = `data:application/octet-stream;base64,${Buffer.from(buf).toString('base64')}`;
        this.onloadend?.();
        this.onload?.({ target: this });
      });
    }
  };
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/assets/models');
const OUT_FILE = path.join(OUT_DIR, 'celebration-avatar.glb');

// Build Skeleton Bone Hierarchy (total height ~1.78m, feet on y = 0)
const hips = new THREE.Bone();
hips.name = 'Hips';
hips.position.set(0, 0.92, 0);

const spine = new THREE.Bone();
spine.name = 'Spine';
spine.position.set(0, 0.16, 0);
hips.add(spine);

const chest = new THREE.Bone();
chest.name = 'Chest';
chest.position.set(0, 0.24, 0);
spine.add(chest);

const neck = new THREE.Bone();
neck.name = 'Neck';
neck.position.set(0, 0.22, 0);
chest.add(neck);

const head = new THREE.Bone();
head.name = 'Head';
head.position.set(0, 0.12, 0);
neck.add(head);

const leftShoulder = new THREE.Bone();
leftShoulder.name = 'LeftShoulder';
leftShoulder.position.set(0.2, 0.16, 0);
chest.add(leftShoulder);

const leftUpperArm = new THREE.Bone();
leftUpperArm.name = 'LeftUpperArm';
leftUpperArm.position.set(0.06, -0.02, 0);
leftShoulder.add(leftUpperArm);

const leftForeArm = new THREE.Bone();
leftForeArm.name = 'LeftForeArm';
leftForeArm.position.set(0, -0.27, 0);
leftUpperArm.add(leftForeArm);

const rightShoulder = new THREE.Bone();
rightShoulder.name = 'RightShoulder';
rightShoulder.position.set(-0.2, 0.16, 0);
chest.add(rightShoulder);

const rightUpperArm = new THREE.Bone();
rightUpperArm.name = 'RightUpperArm';
rightUpperArm.position.set(-0.06, -0.02, 0);
rightShoulder.add(rightUpperArm);

const rightForeArm = new THREE.Bone();
rightForeArm.name = 'RightForeArm';
rightForeArm.position.set(0, -0.27, 0);
rightUpperArm.add(rightForeArm);

const leftUpLeg = new THREE.Bone();
leftUpLeg.name = 'LeftUpLeg';
leftUpLeg.position.set(0.11, -0.06, 0);
hips.add(leftUpLeg);

const leftLeg = new THREE.Bone();
leftLeg.name = 'LeftLeg';
leftLeg.position.set(0, -0.42, 0);
leftUpLeg.add(leftLeg);

const rightUpLeg = new THREE.Bone();
rightUpLeg.name = 'RightUpLeg';
rightUpLeg.position.set(-0.11, -0.06, 0);
hips.add(rightUpLeg);

const rightLeg = new THREE.Bone();
rightLeg.name = 'RightLeg';
rightLeg.position.set(0, -0.42, 0);
rightUpLeg.add(rightLeg);

const bones = [
  hips,          // 0
  spine,         // 1
  chest,         // 2
  neck,          // 3
  head,          // 4
  leftShoulder,  // 5
  leftUpperArm,  // 6
  leftForeArm,   // 7
  rightShoulder, // 8
  rightUpperArm, // 9
  rightForeArm,  // 10
  leftUpLeg,     // 11
  leftLeg,       // 12
  rightUpLeg,    // 13
  rightLeg,      // 14
];

hips.updateMatrixWorld(true);
const skeleton = new THREE.Skeleton(bones);

/**
 * Helper to create a geometry part bound cleanly to a single bone in bind pose.
 */
function makeBoundPart(geo, boneIndex, localOffset = [0, 0, 0], localScale = [1, 1, 1]) {
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo.clone();
  nonIndexed.scale(localScale[0], localScale[1], localScale[2]);

  const boneWorldPos = new THREE.Vector3();
  bones[boneIndex].getWorldPosition(boneWorldPos);
  nonIndexed.translate(
    boneWorldPos.x + localOffset[0],
    boneWorldPos.y + localOffset[1],
    boneWorldPos.z + localOffset[2]
  );

  const count = nonIndexed.attributes.position.count;
  const skinIndices = new Uint16Array(count * 4);
  const skinWeights = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    skinIndices[i * 4] = boneIndex;
    skinWeights[i * 4] = 1.0;
  }
  nonIndexed.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  nonIndexed.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  return nonIndexed;
}

function createSkinnedPartGroup(name, parts, material) {
  const merged = mergeGeometries(parts, false);
  const mesh = new THREE.SkinnedMesh(merged, material);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.bind(skeleton);
  return mesh;
}

// Materials (named cleanly so runtime clones can customize outfit/skin/hair per avatar!)
const matSkin = new THREE.MeshStandardMaterial({ name: 'MatSkin', color: '#f3c6a5', roughness: 0.55 });
const matHair = new THREE.MeshStandardMaterial({ name: 'MatHair', color: '#1e293b', roughness: 0.45 });
const matTop = new THREE.MeshStandardMaterial({ name: 'MatTop', color: '#3b82f6', roughness: 0.42 });
const matBottom = new THREE.MeshStandardMaterial({ name: 'MatBottom', color: '#1e293b', roughness: 0.5 });
const matShoes = new THREE.MeshStandardMaterial({ name: 'MatShoes', color: '#f8fafc', roughness: 0.35 });
const matDetails = new THREE.MeshStandardMaterial({ name: 'MatDetails', color: '#0f172a', roughness: 0.3 });

// 1. Skin parts (Head, Neck, Hands)
const skinParts = [
  makeBoundPart(new THREE.SphereGeometry(0.15, 18, 16), 4, [0, 0.13, 0], [0.95, 1.05, 0.98]), // Head
  makeBoundPart(new THREE.CylinderGeometry(0.052, 0.06, 0.11, 12), 3, [0, 0.04, 0]),          // Neck
  makeBoundPart(new THREE.SphereGeometry(0.048, 12, 10), 7, [0, -0.25, 0]),                  // Left Hand
  makeBoundPart(new THREE.SphereGeometry(0.048, 12, 10), 10, [0, -0.25, 0]),                 // Right Hand
];

// 2. Hair cap + side tuft
const hairParts = [
  makeBoundPart(new THREE.SphereGeometry(0.158, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), 4, [0, 0.15, -0.015]),
  makeBoundPart(new THREE.BoxGeometry(0.24, 0.08, 0.14), 4, [0, 0.24, 0.04]),
];

// 3. Facial features (Eyes + Smile)
const detailParts = [
  makeBoundPart(new THREE.SphereGeometry(0.018, 8, 8), 4, [0.052, 0.14, 0.138]),  // Left eye
  makeBoundPart(new THREE.SphereGeometry(0.018, 8, 8), 4, [-0.052, 0.14, 0.138]), // Right eye
  makeBoundPart(new THREE.TorusGeometry(0.036, 0.008, 8, 12, Math.PI), 4, [0, 0.09, 0.138]).rotateZ(Math.PI), // Smile
];
// Fix smile orientation before translate
detailParts[2] = makeBoundPart(
  new THREE.TorusGeometry(0.034, 0.008, 8, 12, Math.PI).rotateZ(Math.PI),
  4,
  [0, 0.085, 0.135]
);

// 4. Top clothing (Chest, Spine torso, Upper arms, Forearms)
const topParts = [
  makeBoundPart(new THREE.CylinderGeometry(0.185, 0.155, 0.3, 16), 2, [0, 0.07, 0], [1.1, 1, 0.72]), // Chest
  makeBoundPart(new THREE.CylinderGeometry(0.155, 0.145, 0.22, 16), 1, [0, 0.08, 0], [1.05, 1, 0.72]), // Mid torso
  makeBoundPart(new THREE.CapsuleGeometry(0.052, 0.2, 6, 12), 6, [0, -0.13, 0]),  // Left upper arm
  makeBoundPart(new THREE.CapsuleGeometry(0.044, 0.18, 6, 12), 7, [0, -0.12, 0]), // Left forearm
  makeBoundPart(new THREE.CapsuleGeometry(0.052, 0.2, 6, 12), 9, [0, -0.13, 0]),  // Right upper arm
  makeBoundPart(new THREE.CapsuleGeometry(0.044, 0.18, 6, 12), 10, [0, -0.12, 0]), // Right forearm
];

// 5. Bottom clothing (Hips/pelvis + Thighs + Calves)
const bottomParts = [
  makeBoundPart(new THREE.CylinderGeometry(0.148, 0.155, 0.14, 16), 0, [0, -0.02, 0], [1.05, 1, 0.75]),
  makeBoundPart(new THREE.CapsuleGeometry(0.068, 0.28, 6, 12), 11, [0, -0.2, 0]), // Left thigh
  makeBoundPart(new THREE.CapsuleGeometry(0.056, 0.28, 6, 12), 12, [0, -0.19, 0]), // Left calf
  makeBoundPart(new THREE.CapsuleGeometry(0.068, 0.28, 6, 12), 13, [0, -0.2, 0]), // Right thigh
  makeBoundPart(new THREE.CapsuleGeometry(0.056, 0.28, 6, 12), 14, [0, -0.19, 0]), // Right calf
];

// 6. Shoes
const shoeParts = [
  makeBoundPart(new THREE.BoxGeometry(0.1, 0.08, 0.19), 12, [0, -0.4, 0.04]),
  makeBoundPart(new THREE.BoxGeometry(0.1, 0.08, 0.19), 14, [0, -0.4, 0.04]),
];

const avatarRoot = new THREE.Group();
avatarRoot.name = 'CelebrationAvatarRoot';
avatarRoot.add(hips);
avatarRoot.add(createSkinnedPartGroup('AvatarSkin', skinParts, matSkin));
avatarRoot.add(createSkinnedPartGroup('AvatarHair', hairParts, matHair));
avatarRoot.add(createSkinnedPartGroup('AvatarDetails', detailParts, matDetails));
avatarRoot.add(createSkinnedPartGroup('AvatarTop', topParts, matTop));
avatarRoot.add(createSkinnedPartGroup('AvatarBottom', bottomParts, matBottom));
avatarRoot.add(createSkinnedPartGroup('AvatarShoes', shoeParts, matShoes));

// Build Keyframe AnimationClips using Euler -> Quaternion tracks
function quatTrack(boneName, times, eulerAngles) {
  const values = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulerAngles) {
    e.set(rx, ry, rz, 'XYZ');
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values);
}

function posTrack(boneName, times, positions) {
  const values = [];
  for (const [x, y, z] of positions) {
    values.push(x, y, z);
  }
  return new THREE.VectorKeyframeTrack(`${boneName}.position`, times, values);
}

const animations = [
  // 1. Idle
  new THREE.AnimationClip('Idle', 2.0, [
    posTrack('Hips', [0, 1.0, 2.0], [[0, 0.92, 0], [0, 0.94, 0], [0, 0.92, 0]]),
    quatTrack('Chest', [0, 1.0, 2.0], [[0, 0, 0], [0.03, 0, 0], [0, 0, 0]]),
    quatTrack('LeftUpperArm', [0, 1.0, 2.0], [[0, 0, -0.08], [0.04, 0, -0.11], [0, 0, -0.08]]),
    quatTrack('RightUpperArm', [0, 1.0, 2.0], [[0, 0, 0.08], [0.04, 0, 0.11], [0, 0, 0.08]]),
  ]),

  // 2. Walking
  new THREE.AnimationClip('Walking', 0.8, [
    posTrack('Hips', [0, 0.2, 0.4, 0.6, 0.8], [
      [0, 0.92, 0], [0, 0.96, 0], [0, 0.92, 0], [0, 0.96, 0], [0, 0.92, 0],
    ]),
    quatTrack('LeftUpLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [0.48, 0, 0], [0, 0, 0], [-0.48, 0, 0], [0, 0, 0], [0.48, 0, 0],
    ]),
    quatTrack('RightUpLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [-0.48, 0, 0], [0, 0, 0], [0.48, 0, 0], [0, 0, 0], [-0.48, 0, 0],
    ]),
    quatTrack('LeftLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [0.12, 0, 0], [0.55, 0, 0], [0.1, 0, 0], [0.1, 0, 0], [0.12, 0, 0],
    ]),
    quatTrack('RightLeg', [0, 0.2, 0.4, 0.6, 0.8], [
      [0.1, 0, 0], [0.1, 0, 0], [0.12, 0, 0], [0.55, 0, 0], [0.1, 0, 0],
    ]),
    quatTrack('LeftUpperArm', [0, 0.4, 0.8], [[-0.42, 0, -0.08], [0.42, 0, -0.08], [-0.42, 0, -0.08]]),
    quatTrack('RightUpperArm', [0, 0.4, 0.8], [[0.42, 0, 0.08], [-0.42, 0, 0.08], [0.42, 0, 0.08]]),
  ]),

  // 3. Dancing
  new THREE.AnimationClip('Dancing', 1.2, [
    posTrack('Hips', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0.92, 0], [0.05, 0.85, 0], [0, 0.94, 0], [-0.05, 0.85, 0], [0, 0.92, 0],
    ]),
    quatTrack('Hips', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0, 0], [0, 0.18, 0.06], [0, 0, 0], [0, -0.18, -0.06], [0, 0, 0],
    ]),
    quatTrack('Chest', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0, 0], [0.06, -0.2, 0.05], [0, 0, 0], [0.06, 0.2, -0.05], [0, 0, 0],
    ]),
    quatTrack('LeftUpperArm', [0, 0.3, 0.6, 0.9, 1.2], [
      [-0.6, 0, -0.5], [-1.3, 0, -0.9], [-0.6, 0, -0.4], [-1.1, 0, -0.7], [-0.6, 0, -0.5],
    ]),
    quatTrack('RightUpperArm', [0, 0.3, 0.6, 0.9, 1.2], [
      [-1.1, 0, 0.7], [-0.6, 0, 0.4], [-1.3, 0, 0.9], [-0.6, 0, 0.5], [-1.1, 0, 0.7],
    ]),
    quatTrack('LeftForeArm', [0, 0.6, 1.2], [[-0.8, 0, 0], [-1.2, 0, 0], [-0.8, 0, 0]]),
    quatTrack('RightForeArm', [0, 0.6, 1.2], [[-1.2, 0, 0], [-0.8, 0, 0], [-1.2, 0, 0]]),
  ]),

  // 4. Clapping
  new THREE.AnimationClip('Clapping', 0.6, [
    quatTrack('LeftUpperArm', [0, 0.3, 0.6], [[-0.7, 0.35, -0.15], [-0.7, 0.15, -0.25], [-0.7, 0.35, -0.15]]),
    quatTrack('RightUpperArm', [0, 0.3, 0.6], [[-0.7, -0.35, 0.15], [-0.7, -0.15, 0.25], [-0.7, -0.35, 0.15]]),
    quatTrack('LeftForeArm', [0, 0.3, 0.6], [[-1.05, 0.45, 0], [-0.9, 0.15, 0], [-1.05, 0.45, 0]]),
    quatTrack('RightForeArm', [0, 0.3, 0.6], [[-1.05, -0.45, 0], [-0.9, -0.15, 0], [-1.05, -0.45, 0]]),
    quatTrack('Head', [0, 0.3, 0.6], [[0.05, 0, 0], [-0.03, 0, 0], [0.05, 0, 0]]),
  ]),

  // 5. Cheering
  new THREE.AnimationClip('Cheering', 0.9, [
    posTrack('Hips', [0, 0.25, 0.5, 0.9], [[0, 0.92, 0], [0, 1.08, 0], [0, 0.91, 0], [0, 0.92, 0]]),
    quatTrack('LeftUpperArm', [0, 0.45, 0.9], [[-2.4, 0, -0.35], [-2.75, 0, -0.45], [-2.4, 0, -0.35]]),
    quatTrack('RightUpperArm', [0, 0.45, 0.9], [[-2.4, 0, 0.35], [-2.75, 0, 0.45], [-2.4, 0, 0.35]]),
    quatTrack('Head', [0, 0.45, 0.9], [[-0.12, 0, 0], [-0.18, 0, 0], [-0.12, 0, 0]]),
  ]),

  // 6. Waving
  new THREE.AnimationClip('Waving', 1.0, [
    quatTrack('RightUpperArm', [0, 0.5, 1.0], [[-2.35, 0, 0.45], [-2.35, 0, 0.45], [-2.35, 0, 0.45]]),
    quatTrack('RightForeArm', [0, 0.25, 0.5, 0.75, 1.0], [
      [0, 0, 0.35], [0, 0, -0.35], [0, 0, 0.35], [0, 0, -0.35], [0, 0, 0.35],
    ]),
    quatTrack('Head', [0, 0.5, 1.0], [[0, -0.1, 0.06], [0, 0.08, -0.05], [0, -0.1, 0.06]]),
  ]),

  // 7. Celebrating
  new THREE.AnimationClip('Celebrating', 1.1, [
    posTrack('Hips', [0, 0.28, 0.55, 0.82, 1.1], [
      [0, 0.92, 0], [0, 1.12, 0], [0, 0.9, 0], [0, 1.05, 0], [0, 0.92, 0],
    ]),
    quatTrack('Hips', [0, 0.55, 1.1], [[0, -0.16, 0], [0, 0.16, 0], [0, -0.16, 0]]),
    quatTrack('LeftUpperArm', [0, 0.55, 1.1], [[-2.6, 0, -0.5], [-2.1, 0, -0.3], [-2.6, 0, -0.5]]),
    quatTrack('RightUpperArm', [0, 0.55, 1.1], [[-2.1, 0, 0.3], [-2.6, 0, 0.5], [-2.1, 0, 0.3]]),
    quatTrack('LeftUpLeg', [0, 0.28, 0.55, 1.1], [[0, 0, 0], [-0.25, 0, 0], [0, 0, 0], [0, 0, 0]]),
    quatTrack('RightUpLeg', [0, 0.55, 0.82, 1.1], [[0, 0, 0], [0, 0, 0], [-0.25, 0, 0], [0, 0, 0]]),
  ]),
];

fs.mkdirSync(OUT_DIR, { recursive: true });
const exporter = new GLTFExporter();
exporter.parse(
  avatarRoot,
  (buffer) => {
    fs.writeFileSync(OUT_FILE, Buffer.from(buffer));
    console.log(`Generated rigged avatar GLB: ${OUT_FILE} (${buffer.byteLength} bytes, ${animations.length} animation clips)`);
  },
  (err) => {
    console.error('GLTF export failed:', err);
    process.exit(1);
  },
  { binary: true, animations }
);
