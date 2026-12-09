/**
 * Rig controllers for the supplied Thuret / Richer GLB files.
 * No imports: the nodes returned by THREE.GLTFLoader already expose position,
 * rotation, scale and quaternion. This module does not recreate any geometry.
 *
 * QUICK INTEGRATION
 * -----------------
 * import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
 * import { bindClockGLTF, bindLabGLTF } from './gltf-controller.js';
 *
 * const gltf = await new GLTFLoader().loadAsync('./assets/zegar_sekundowy.glb');
 * scene.add(gltf.scene);
 * const clock = bindClockGLTF(gltf.scene, { id: 'seconds' });
 * clock.setPresentation({ doorOpen: 1, cutaway: 1, exploded: 0 });
 *
 * // In your animation loop, supply PHYSICS state, not the wall-clock phase.
 * // All angles are radians, all lengths metres, displayed time seconds.
 * clock.update({
 *   phase: simulatedPhase,             // may wrap to [0, 2π)
 *   amplitude: 4 * Math.PI / 180,
 *   displaySeconds: indicatedSeconds,  // increasing indicated time
 *   length: effectivePendulumLength,
 *   weightDrop: 0                      // optional visual offset in metres
 * });
 *
 * const labFile = await new GLTFLoader().loadAsync('./assets/wahadlo_pomiarowe.glb');
 * const lab = bindLabGLTF(labFile.scene);
 * lab.update({ phase: phase2, amplitude: .04, length: .994,
 *   referenceLength: .994, measurementLength: .991 });
 * // length controls the swinging bob; measurementLength independently moves
 * // the Kajenna comparison marker. Omit it to use the current bob length.
 *
 * ASSET CONTRACT
 * --------------
 * Bind once, immediately after loading the supplied default, closed pose.
 * Reuse the returned controller every frame. Individual files auto-detect the
 * clock id. A combined file containing both clocks requires an explicit id.
 * A GLTF result object ({scene}) is also accepted in place of its scene.
 * Do not simultaneously play an AnimationMixer clip on the same controlled
 * nodes; choose either the ready-made demonstration clips or this controller.
 * Parent scene placement, rotation and uniform scaling are left untouched.
 * reset() restores the exact local transforms captured at binding time.
 *
 * This is a geometric controller, not a physical solver. It uses precisely the
 * same motion conventions as clock-models.js / pendulum-lab.js. The train and
 * escapement are explanatory geometry, not an engineering tooth-contact model.
 */

const TAU = Math.PI * 2;
const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
const clamp = (value, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number(value) || 0));

function asScene(root) {
  const scene = root && root.scene ? root.scene : root;
  if (!scene || typeof scene.getObjectByName !== 'function') {
    throw new TypeError('Expected a GLTFLoader scene or result object with getObjectByName().');
  }
  return scene;
}

function requireNodes(root, names) {
  const result = {}, missing = [];
  for (const [key, name] of Object.entries(names)) {
    const node = root.name === name ? root : root.getObjectByName(name);
    if (!node) missing.push(name); else result[key] = node;
  }
  if (missing.length) {
    throw new Error('This GLB is missing required rig nodes: ' + missing.join(', ') + '. Use the original rigged asset.');
  }
  return result;
}

function snapshots(objects) {
  const poses = new Map();
  for (const object of new Set(objects)) {
    poses.set(object, {
      position: [object.position.x, object.position.y, object.position.z],
      quaternion: [object.quaternion.x, object.quaternion.y, object.quaternion.z, object.quaternion.w],
      rotation: [object.rotation.x, object.rotation.y, object.rotation.z],
      scale: [object.scale.x, object.scale.y, object.scale.z]
    });
  }
  return poses;
}

function restorePoses(poses) {
  for (const [object, pose] of poses) {
    object.position.set(...pose.position);
    object.quaternion.set(...pose.quaternion);
    object.scale.set(...pose.scale);
  }
}

// Set a unit-height (+Y) cylinder between endpoints without constructing any
// THREE classes. The quaternion is the shortest arc from +Y to the segment.
function connectCylinder(node, ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  node.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  node.scale.y = Math.max(.00001, distance);
  if (distance < 1e-12) { node.quaternion.set(0, 0, 0, 1); return; }
  const nx = dx / distance, ny = dy / distance, nz = dz / distance;
  if (ny < -1 + 1e-10) { node.quaternion.set(1, 0, 0, 0); return; }
  const qx = nz, qz = -nx, qw = 1 + ny;
  const norm = Math.sqrt(qx * qx + qz * qz + qw * qw);
  node.quaternion.set(qx / norm, 0, qz / norm, qw / norm);
}

/** Bind one of the exported pendulum clock hierarchies. */
export function bindClockGLTF(root, { id } = {}) {
  const scene = asScene(root);
  if (id === undefined) {
    const found = ['seconds', 'halfseconds'].filter(key => scene.name === `${key}_clock` || scene.getObjectByName(`${key}_clock`));
    if (found.length !== 1) {
      throw new Error(found.length ? 'This scene contains both clocks. Pass {id:"seconds"} or {id:"halfseconds"}.' : 'No supplied clock rig was found in this GLB.');
    }
    id = found[0];
  }
  if (!['seconds', 'halfseconds'].includes(id)) throw new Error('Clock id must be seconds or halfseconds.');
  const p = `${id}_`;
  const { group } = requireNodes(scene, { group: `${p}clock` });
  const nodes = requireNodes(group, {
    pendulumPivot: `${p}pendulum_pivot`,
    secondHand: `${p}second_hand`,
    minuteHand: `${p}minute_hand`,
    hourHand: `${p}hour_hand`,
    vergePivot: `${p}verge_pivot`,
    escapeWheel: `${p}crown_escape_wheel`,
    driveWeight: `${p}drive_weight`,
    counterweight: `${p}counterweight`,
    doorPivot: `${p}door_pivot`,
    rod: `${p}pendulum_rod`,
    bob: `${p}pendulum_bob`,
    trimWeight: `${p}pendulum_trim_weight`,
    dialAssembly: `${p}dial_assembly`,
    caseBack: `${p}case_back`,
    backPlate: `${p}movement_back_plate`,
    bridges: `${p}movement_bridges`,
    greatWheel: `${p}great_wheel_pivot`,
    intermediateWheel: `${p}intermediate_wheel_pivot`,
    centreWheel: `${p}centre_wheel_pivot`,
    upperWheel: `${p}upper_wheel_pivot`,
    secondsWheel: `${p}seconds_wheel_pivot`
  });
  const gearPivots = [nodes.greatWheel, nodes.intermediateWheel, nodes.centreWheel, nodes.upperWheel, nodes.secondsWheel];
  // Each wheel stores its signed turn period and the rest angle at which it
  // meshes with its neighbours (glTF extras).
  const turnPeriods = gearPivots.map(g => finite(g.userData?.turnPeriod, 3600));
  const gearPhases = gearPivots.map(g => finite(g.userData?.phase, 0));
  const crownPhase = finite(nodes.escapeWheel.userData?.phase, 0);
  const base = snapshots(Object.values(nodes));
  const pose = object => base.get(object);
  const beatSeconds = finite(group.userData?.nominalBeatSeconds, id === 'halfseconds' ? .5 : 1);
  const nominalLength = finite(group.userData?.nominalLengthMetres, 9.81 * (beatSeconds / Math.PI) ** 2);
  // Geometry stored with the model: suspension point, thread length, verge and
  // crutch-eye heights. Defaults match the 2026 models.
  const geo = group.userData?.geometry || {};
  const pivotY = finite(geo.pivotY, 1.08), thread = finite(geo.threadLength, .03);
  const vergeY = finite(geo.vergeY, 1.1625), forkY = finite(geo.forkY, 1.02);
  const crownTeeth = finite(geo.crownTeeth, 15);
  let presentation = { doorOpen: 0, cutaway: 0, exploded: 0 };

  function setPresentation({ doorOpen = 0, cutaway = 0, exploded = 0 } = {}) {
    presentation = { doorOpen: clamp(doorOpen), cutaway: clamp(cutaway), exploded: clamp(exploded) };
    const d = presentation.doorOpen, c = presentation.cutaway, e = presentation.exploded;
    nodes.doorPivot.rotation.y = pose(nodes.doorPivot).rotation[1] - 1.78 * Math.max(d, c, e);
    const dp = pose(nodes.dialAssembly);
    nodes.dialAssembly.position.set(dp.position[0] + .32 * c + .08 * e, dp.position[1], dp.position[2] + .16 * e);
    nodes.dialAssembly.rotation.y = dp.rotation[1] - .18 * c;
    nodes.caseBack.position.z = pose(nodes.caseBack).position[2] - .13 * e;
    nodes.backPlate.position.z = pose(nodes.backPlate).position[2] - .08 * e;
    nodes.bridges.position.z = pose(nodes.bridges).position[2] + .12 * e;
    for (let i = 0; i < gearPivots.length; i++) {
      gearPivots[i].position.z = pose(gearPivots[i]).position[2] + (i - 2) * .047 * e;
    }
    return { ...presentation };
  }

  function update({ time = 0, phase = 0, amplitude = .07, displaySeconds = 0, length = nominalLength, weightDrop = 0 } = {}) {
    const L = Number.isFinite(length) && length > .04 ? length : nominalLength;
    const ph = finite(phase, 0), amp = finite(amplitude, .07), t = finite(displaySeconds, 0);
    const angle = amp * Math.sin(ph);
    nodes.pendulumPivot.rotation.z = angle;
    nodes.rod.position.y = -(thread + L) / 2; nodes.rod.scale.y = L - thread;
    nodes.bob.position.y = -L; nodes.trimWeight.position.y = -L * .50;
    nodes.secondHand.rotation.z = -TAU * (t % 60) / 60;
    nodes.minuteHand.rotation.z = -TAU * (t % 3600) / 3600;
    nodes.hourHand.rotation.z = -TAU * (t % 43200) / 43200;
    for (let i = 0; i < gearPivots.length; i++) gearPivots[i].rotation.z = gearPhases[i] + TAU * t / turnPeriods[i];
    // The crutch eye follows the rod at its own height.
    nodes.vergePivot.rotation.z = Math.asin(clamp((pivotY - forkY) * Math.sin(angle) / (vergeY - forkY), -1, 1));
    // Two beats per crown tooth: 30 s per turn for seconds, 15 s for half-seconds.
    nodes.escapeWheel.rotation.y = crownPhase + TAU * t / (2 * crownTeeth * beatSeconds);
    // The endless cord is static geometry; weightDrop is accepted but not drawn.
    void weightDrop;
  }

  function reset() {
    restorePoses(base); presentation = { doorOpen: 0, cutaway: 0, exploded: 0 };
  }

  return {
    group, rig: { ...nodes, gearPivots }, metadata: { ...group.userData },
    anchors: {
      whole: [0, beatSeconds < .75 ? .88 : .61, .02],
      dial: [0, 1.055, .075], mechanism: [0, 1.065, .010],
      pendulum: [0, pivotY - nominalLength * .63, finite(geo.pendulumZ, -.0525)], suspension: [0, pivotY - .015, finite(geo.pendulumZ, -.0525)]
    },
    update, setPresentation, reset
  };
}

/** Bind the free-pendulum laboratory hierarchy in its separate/combined GLB. */
export function bindLabGLTF(root) {
  const scene = asScene(root);
  const { group } = requireNodes(scene, { group: 'lab_free_pendulum_experiment' });
  const rig = requireNodes(group, {
    pendulumPivot: 'lab_pendulum_pivot',
    bob: 'lab_pendulum_bob',
    wire: 'lab_pendulum_wire',
    referenceMarker: 'lab_paris_reference_marker',
    measurementMarker: 'lab_cayenne_comparison_marker',
    measuringRod: 'lab_independent_iron_length_rod'
  });
  const base = snapshots(Object.values(rig));
  const pivotY = base.get(rig.pendulumPivot).position[1];
  const originalUserData = {
    pendulum: { ...rig.pendulumPivot.userData },
    reference: { ...rig.referenceMarker.userData },
    measurement: { ...rig.measurementMarker.userData }
  };

  function update({ phase = 0, amplitude = .07, length = .994, referenceLength = .994, measurementLength = length } = {}) {
    const L = clamp(finite(length, .994), .15, 1.08);
    const reference = clamp(finite(referenceLength, .994), .15, 1.08);
    const measurement = clamp(finite(measurementLength, L), .15, 1.08);
    const a = clamp(finite(amplitude, .07), -.6, .6), ph = finite(phase, 0);
    rig.pendulumPivot.rotation.z = Math.sin(ph) * a;
    rig.bob.position.y = -L;
    const wireLength = L - .042;
    rig.wire.scale.y = wireLength; rig.wire.position.y = -wireLength / 2;
    rig.referenceMarker.position.y = pivotY - reference;
    rig.measurementMarker.position.y = pivotY - measurement;
    rig.pendulumPivot.userData.effectiveLengthMetres = L;
    rig.referenceMarker.userData.lengthMetres = reference;
    rig.measurementMarker.userData.lengthMetres = measurement;
  }

  // The laboratory has no door or removable case. The compatible no-op lets
  // applications use one controller interface for all three model types.
  function setPresentation() { return { doorOpen: 0, cutaway: 0, exploded: 0 }; }

  function reset() {
    restorePoses(base);
    rig.pendulumPivot.userData = { ...originalUserData.pendulum };
    rig.referenceMarker.userData = { ...originalUserData.reference };
    rig.measurementMarker.userData = { ...originalUserData.measurement };
  }

  return {
    group, rig, metadata: { ...group.userData },
    anchors: { whole: [0, .66, .05], pendulum: [0, .70, .10], suspension: [0, 1.24, .10], scale: [.216, .27, .075] },
    update, setPresentation, reset
  };
}
