/**
 * Idealised pendulum-clock timing model. SI units; no dependencies.
 *
 * This is a modern explanatory model, NOT reconstructed 1672 observations.
 * In particular it does not solve verge escapement, cycloidal suspension,
 * friction, drive torque, ship motion, air density or local gravity anomalies.
 * The reference Paris / 20 °C / 4° calibration is a user-interface assumption.
 */

const TAU = 2 * Math.PI;
const DEG = Math.PI / 180;
const DAY = 86400;

export const LOCATIONS = Object.freeze({
  paris: Object.freeze({ name: 'Paryż', latitudeDeg: 48.8566 }),
  cayenne: Object.freeze({ name: 'Kajenna — 4°36′ N', latitudeDeg: 4.6 }),
  equator: Object.freeze({ name: 'Równik', latitudeDeg: 0 }),
});

export const DEFAULTS = Object.freeze({
  latitudeDeg: LOCATIONS.paris.latitudeDeg,
  tempC: 20,
  amplitudeDeg: 4,
  alpha: 12e-6,
  pendulumModel: 'simple',
  timeScale: 1,
  referenceLatitudeDeg: LOCATIONS.paris.latitudeDeg,
  referenceTempC: 20,
  referenceAmplitudeDeg: 4,
});

const LIMITS = Object.freeze({
  latitudeDeg: [-90, 90],
  tempC: [-30, 50],
  amplitudeDeg: [0, 30],
  alpha: [-50e-6, 50e-6],
  timeScale: [0, 3600],
});
const ENV_KEYS = ['latitudeDeg', 'tempC', 'amplitudeDeg', 'alpha', 'pendulumModel'];
const CLOCKS = Object.freeze({ seconds: 1, halfseconds: 0.5 });

function finite(value, fallback) {
  if (value === null || typeof value === 'boolean' || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
function clamp(value, lo, hi) { return Math.min(hi, Math.max(lo, value)); }
function checked(key, value, fallback = DEFAULTS[key]) {
  if (key === 'pendulumModel') return ['simple', 'cycloidal'].includes(value) ? value : fallback;
  const [lo, hi] = LIMITS[key];
  return clamp(finite(value, fallback), lo, hi);
}
function normalizeEnvironment(patch = {}, previous = DEFAULTS) {
  const result = {};
  for (const key of ENV_KEYS) result[key] = checked(key, patch[key], previous[key]);
  return result;
}
function normalizeReference(options = {}) {
  return {
    latitudeDeg: checked('latitudeDeg', options.referenceLatitudeDeg, DEFAULTS.referenceLatitudeDeg),
    tempC: checked('tempC', options.referenceTempC, DEFAULTS.referenceTempC),
    amplitudeDeg: checked('amplitudeDeg', options.referenceAmplitudeDeg, DEFAULTS.referenceAmplitudeDeg),
    pendulumModel: checked('pendulumModel', options.pendulumModel),
  };
}
function beatValue(value) { return clamp(finite(value, 1), 0.05, 10); }

/** Latitude-only normal gravity approximation at the reference ellipsoid. */
export function normalGravity(latitudeDeg = DEFAULTS.latitudeDeg) {
  const phi = checked('latitudeDeg', latitudeDeg) * DEG;
  return 9.780327 * (1 + 0.0053024 * Math.sin(phi) ** 2
    - 0.0000058 * Math.sin(2 * phi) ** 2);
}

/**
 * Exact finite-amplitude PERIOD factor of an ideal simple pendulum.
 * 2 K(sin(theta/2)) / pi = 1 / AGM(1, cos(theta/2)).
 * The animated path can remain sinusoidal; that path is a small-angle display
 * approximation and is not the exact finite-amplitude trajectory.
 */
export function amplitudeFactor(amplitudeDeg = DEFAULTS.amplitudeDeg) {
  const theta = checked('amplitudeDeg', Math.abs(finite(amplitudeDeg, DEFAULTS.amplitudeDeg))) * DEG;
  let a = 1;
  let b = Math.cos(theta / 2);
  for (let i = 0; i < 12; i++) {
    const nextA = (a + b) / 2;
    const nextB = Math.sqrt(a * b);
    a = nextA;
    b = nextB;
    if (Math.abs(a - b) < 2e-16) break;
  }
  return 1 / a;
}

/**
 * Effective length in metres AT calibration temperature. One beat is half
 * a full oscillation: beat 1 s => full period 2 s; beat 0.5 s => period 1 s.
 * tempC / alpha do not enter this inversion: they act after calibration.
 */
export function calibratedLength(beatSeconds = 1, reference = {}) {
  const beat = beatValue(beatSeconds);
  const lat = checked('latitudeDeg', reference.latitudeDeg, DEFAULTS.referenceLatitudeDeg);
  const amp = checked('amplitudeDeg', reference.amplitudeDeg, DEFAULTS.referenceAmplitudeDeg);
  const factor = checked('pendulumModel', reference.pendulumModel) === 'cycloidal' ? 1 : amplitudeFactor(amp);
  return normalGravity(lat) * (2 * beat / (TAU * factor)) ** 2;
}

/** Current rate of one clock, with no mutable time or historical fitting. */
export function calculateClock(options = {}) {
  const beatSeconds = beatValue(options.beatSeconds);
  const environment = normalizeEnvironment(options);
  const reference = normalizeReference(options);
  const lengthAtReference = calibratedLength(beatSeconds, reference);
  const length = lengthAtReference * (1 + environment.alpha * (environment.tempC - reference.tempC));
  const gravity = normalGravity(environment.latitudeDeg);
  const factor = environment.pendulumModel === 'cycloidal' ? 1 : amplitudeFactor(environment.amplitudeDeg);
  const nominalPeriod = 2 * beatSeconds;
  const period = TAU * Math.sqrt(length / gravity) * factor;
  const rate = nominalPeriod / period;
  return {
    beatSeconds,
    nominalPeriod,
    period,
    actualBeatSeconds: period / 2,
    frequencyHz: 1 / period,
    length,
    lengthAtReference,
    gravity,
    amplitudeFactor: factor,
    amplitudeRad: environment.amplitudeDeg * DEG,
    rate,
    errorPerDay: (rate - 1) * DAY,
    ...environment,
    reference,
  };
}

/**
 * Stateful clock pair. All time outputs are seconds. Positive error means
 * the clock runs fast. Mutation methods return a fresh JSON-friendly snapshot.
 * Environment changes preserve accumulated readings and phases.
 */
export function createSimulation(options = {}) {
  let environment = normalizeEnvironment(options.environment || options);
  let timeScale = checked('timeScale', options.timeScale);
  const initialEnvironment = { ...environment };
  const initialTimeScale = timeScale;
  let elapsed = 0;
  const references = {};
  const overrides = {};
  const accum = {};

  for (const id of Object.keys(CLOCKS)) {
    const spec = options.clocks?.[id] || {};
    overrides[id] = {};
    for (const key of ENV_KEYS) {
      if (spec[key] !== undefined && spec[key] !== null) overrides[id][key] = checked(key, spec[key]);
    }
    references[id] = normalizeReference({ ...options, ...spec });
    accum[id] = { phase: 0, displaySeconds: 0, errorSeconds: 0, cycles: 0 };
  }

  function parameters(id) {
    const ref = references[id];
    return calculateClock({
      ...environment, ...overrides[id], beatSeconds: CLOCKS[id],
      referenceLatitudeDeg: ref.latitudeDeg,
      referenceTempC: ref.tempC,
      referenceAmplitudeDeg: ref.amplitudeDeg,
    });
  }
  function getState() {
    const clocks = {};
    for (const id of Object.keys(CLOCKS)) {
      clocks[id] = { ...parameters(id), ...accum[id], overrides: { ...overrides[id] } };
    }
    return { elapsed, timeScale, environment: { ...environment }, clocks };
  }
  function advance(seconds) {
    // At most one model year per call; arbitrary long studies can be chunked.
    const dt = clamp(finite(seconds, 0), 0, 366 * DAY);
    if (dt === 0) return getState();
    elapsed += dt;
    for (const id of Object.keys(CLOCKS)) {
      const p = parameters(id);
      const a = accum[id];
      const cycles = dt / p.period;
      a.phase = (a.phase + (cycles % 1) * TAU) % TAU;
      a.cycles += cycles;
      a.displaySeconds += dt * p.rate;
      a.errorSeconds += dt * (p.rate - 1);
    }
    return getState();
  }
  function step(realDeltaSeconds) {
    return advance(clamp(finite(realDeltaSeconds, 0), 0, DAY) * timeScale);
  }
  function setEnvironment(patch = {}) {
    environment = normalizeEnvironment(patch, environment);
    return getState();
  }
  function setTimeScale(value) {
    timeScale = checked('timeScale', value, timeScale);
    return getState();
  }
  function setClock(id, patch = {}) {
    if (!Object.hasOwn(CLOCKS, id)) throw new RangeError(`Unknown clock: ${id}`);
    for (const key of ENV_KEYS) {
      if (!Object.hasOwn(patch, key)) continue;
      if (patch[key] === null) delete overrides[id][key];
      else overrides[id][key] = checked(key, patch[key], overrides[id][key] ?? environment[key]);
    }
    return getState();
  }
  function reset({ restoreEnvironment = false } = {}) {
    elapsed = 0;
    if (restoreEnvironment) {
      environment = { ...initialEnvironment };
      timeScale = initialTimeScale;
    }
    for (const id of Object.keys(CLOCKS)) Object.assign(accum[id], {
      phase: 0, displaySeconds: 0, errorSeconds: 0, cycles: 0,
    });
    return getState();
  }

  return Object.freeze({ getState, advance, step, setEnvironment, setTimeScale, setClock, reset });
}
