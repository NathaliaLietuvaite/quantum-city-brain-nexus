/**
 * Deterministic 4D City-Brain Infrastructure & Hardware-Sluice Simulation Core
 *
 * Pure TypeScript (zero React/DOM dependencies) implementing cycle-accurate
 * contracts from:
 * - Gate 41: Chip EC5 (QMK-INVESTIGATOR-COMMAND-SOC-V5 / Security Robot V3, IHP SG13G2)
 * - Gate 43: Universal Robot V4 (DN25/PN200 200-bar Flange + 48 kHz Bayesian Audio-CNS)
 * - Gate 44: Universal First Responder V5 (ufr_v5_holistic_safety_sluice_l3.sv Q16.16)
 * - DOLPHIN-V4.6: Unihemispheric Dual-Bank (BANK_A / BANK_B) Lockstep DMR & Epistemic Pause
 * - WORM-V3: FIPS-180-4 SHA-256 hash-chained causal audit spine
 *
 * Epistemic notice (REGISTER_T / REGISTER_D): Browser execution evaluates the
 * deterministic fixed-point reference model and does not claim live silicon I/O.
 */

export const Q16_SCALE = 65536;

export type PatientProfileId = 'adult' | 'pediatric' | 'geriatric' | 'mechatronic_tuv';
export type InterventionTier = 0 | 1 | 2 | 3 | 4;
export type SealCandidateId = 'FKM_90_ISO3601_SPEC' | 'NBR_70_VISUAL_TWIN_LOW_PRESSURE';
export type DolphinBankId = 'BANK_A' | 'BANK_B';
export type L3Verdict = 'PASS' | 'STANDBY_CLAMP' | 'L3_VETO';
export type ScenarioPresetId =
  | 'nominal_harmony'
  | 'maritime_ss6_to_ss8'
  | 'urban_200bar_triage'
  | 'cyber_spoof_dolphin_handover';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CityBrain4DControls {
  presetId: ScenarioPresetId;
  douglasSeaState: number; // 1..8
  patientProfile: PatientProfileId;
  requestedTier: InterventionTier;
  imminentLethalPeril: boolean;
  emsEtaMin: number;
  survivalWindowMin: number;
  dualOpinionDissent: boolean; // true => ICD-10 != TUV-SUD (quorum false)
  privacyIntimacyRedacted: boolean;
  sealCandidate: SealCandidateId;
  visibilityPct: number; // 0..100 (0% = dense smoke, V4 uses 48 kHz Audio-CNS)
  hbmTempC: number; // 55..92 C (82 C triggers DOLPHIN-V4.6 thermal handover)
  crowdPanicInputPct: number; // 0..100 initial crowd panic drive
  g3CorridorSpoof: boolean;
  showCounterfactualGhost: boolean;
  showMpcHorizonFan: boolean;
}

export interface UfrV5SluiceResult {
  actEn: '00_DISCONNECT' | '01_STANDBY' | '10_ACTIVE';
  verdict: L3Verdict;
  permittedTier: InterventionTier;
  tier3InvasiveSluiceOpen: boolean;
  normalForceCmdN: number;
  normalForceSafeN: number;
  maxForceCapN: number;
  tissueShearObsN: number;
  maxShearCapN: number;
  hemostaticPressMmHg: number;
  maxPressCapMmHg: number;
  touchdownSpikeN: number;
  liftoffMm: number;
  passivityTankJ: number;
  faultMask: number;
  faultMaskHex: string;
  activeFaultFlags: string[];
  dolphinBankSel: 0 | 1;
}

export interface UrV4GateResult {
  verdict: L3Verdict;
  sealId: SealCandidateId;
  pressureBar: number;
  tensileMpa: number;
  extrusionIndex: number;
  admitted200Bar: boolean;
  audioCnsEgoNoiseRejectionDb: number;
  blindLocalizationErrorMm: number;
  torqueSafeNm: number;
  reasonCode: string;
}

export interface V3CorridorGateResult {
  verdict: L3Verdict;
  rcf: number;
  deltaE: number;
  epochCrlQuarantined: number;
  sec242ConstitutionalLock: boolean;
  greenWaveCorridorClear: boolean;
  asyncPinLatencyNs: number;
  reasonCode: string;
}

export interface DolphinV46State {
  activeBank: DolphinBankId;
  bankAStatus: 'ACTIVE_PRIMARY' | 'LOCKSTEP_MIRROR' | 'EPISTEMIC_PAUSE' | 'THERMAL_SCRUB';
  bankBStatus: 'ACTIVE_PRIMARY' | 'LOCKSTEP_MIRROR' | 'EPISTEMIC_PAUSE' | 'THERMAL_SCRUB';
  handoverLatencyMs: number;
  hbmTempC: number;
  epistemicPauseActive: boolean;
  triggerReason: string;
}

export interface CounterfactualBaselineState {
  controlLatencyMs: number;
  patientImpactSpikeN: number;
  tissueShearTearRisk: boolean;
  flange200BarBlowout: boolean;
  corridorSpoofCollision: boolean;
  unlawfulInvasiveAction: boolean;
  crowdPanicPct: number;
  failureSummaryCode: string;
}

export interface MpcTrajectoryRay {
  id: number;
  admissible: boolean;
  points: Vec3[];
}

export interface BystanderAgentState {
  id: number;
  pos: Vec3;
  calmCoherence: number; // 0 (panicked) .. 1 (entrained)
}

export interface TransitPodState {
  id: number;
  pos: Vec3;
  laneZ: number;
  targetedBySpoof: boolean;
  haltedSafeByOdos: boolean;
  ghostCollisionPos: Vec3;
}

export interface WormV3Block {
  seqIndex: number;
  simTimeSec: number;
  rtlCycle: number;
  actor: 'DOLPHIN-V4.6' | 'V3-EC5' | 'V4-UR' | 'V5-UFR' | 'L3-SLUICE';
  eventKind: string;
  decision: 'PASS' | 'STANDBY_CLAMP' | 'L3_VETO' | 'BANK_HANDOVER';
  faultMaskHex: string;
  prevSha256: string;
  entrySha256: string;
}

export interface CityBrain4DFrame {
  frameIndex: number;
  simTimeSec: number;
  rtlCycleCount: number;
  controls: CityBrain4DControls;
  seaWaveHeightM: number;
  vesselRollDeg: number;
  vesselHeaveM: number;
  entrainedCrowdPanicPct: number;
  bystanderWaveRadiusM: number;
  v5Sluice: UfrV5SluiceResult;
  v4Gate: UrV4GateResult;
  v3Gate: V3CorridorGateResult;
  dolphin: DolphinV46State;
  withoutOdos: CounterfactualBaselineState;
  positions: {
    citadel: Vec3;
    v3Unit: Vec3;
    v4Unit: Vec3;
    v5Unit: Vec3;
    patient: Vec3;
    ghostV5: Vec3;
    ghostV4: Vec3;
  };
  v4MpcFan: MpcTrajectoryRay[];
  v5MpcFan: MpcTrajectoryRay[];
  bystanders: BystanderAgentState[];
  transitPods: TransitPodState[];
  latestWormBlock: WormV3Block;
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr32(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256HexSync(asciiOrUtf8: string): string {
  const bytes = new TextEncoder().encode(asciiOrUtf8);
  const bitLen = bytes.length * 8;
  const totalLen = (((bytes.length + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(totalLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(totalLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr32(w[i - 15], 7) ^ rotr32(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr32(w[i - 2], 17) ^ rotr32(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

export const WORM_V3_GENESIS_SHA256 =
  '4ae380e56bce11ac2a51beb6ac18a0f4d5a75ffef84979d60da664558f329729';

export function toQ16Signed(val: number): number {
  const scaled = Math.round(val * Q16_SCALE);
  const low = -(2 ** 31);
  const high = 2 ** 31 - 1;
  return Math.max(low, Math.min(high, scaled));
}

export function toQ16Unsigned(val: number): number {
  const scaled = Math.round(Math.max(0, val) * Q16_SCALE);
  const high = 2 ** 32 - 1;
  return Math.min(high, scaled);
}

const SEA_STATE_TABLE: Readonly<
  Record<number, { waveHeightM: number; maxRollDeg: number; heaveForceN: number; lateralShearN: number }>
> = {
  1: { waveHeightM: 0.1, maxRollDeg: 1.0, heaveForceN: 2.0, lateralShearN: 0.4 },
  2: { waveHeightM: 0.4, maxRollDeg: 2.5, heaveForceN: 6.0, lateralShearN: 1.1 },
  3: { waveHeightM: 1.0, maxRollDeg: 5.0, heaveForceN: 12.0, lateralShearN: 2.3 },
  4: { waveHeightM: 2.0, maxRollDeg: 8.0, heaveForceN: 20.0, lateralShearN: 3.9 },
  5: { waveHeightM: 3.2, maxRollDeg: 11.5, heaveForceN: 30.0, lateralShearN: 5.6 },
  6: { waveHeightM: 5.0, maxRollDeg: 15.0, heaveForceN: 42.0, lateralShearN: 7.8 },
  7: { waveHeightM: 7.4, maxRollDeg: 21.0, heaveForceN: 74.0, lateralShearN: 18.4 },
  8: { waveHeightM: 10.5, maxRollDeg: 28.0, heaveForceN: 115.0, lateralShearN: 29.5 },
};

export function getSeaStateSpec(douglasSeaState: number) {
  const clamped = Math.max(1, Math.min(8, Math.round(douglasSeaState)));
  return SEA_STATE_TABLE[clamped];
}

const FORCE_CAPS_Q16: Record<PatientProfileId, number> = {
  adult: 36044800, // 550.0 N
  pediatric: 10485760, // 160.0 N
  geriatric: 22282240, // 340.0 N
  mechatronic_tuv: 55705600, // 850.0 N
};

const SHEAR_CAPS_Q16: Record<PatientProfileId, number> = {
  adult: 1572864, // 24.0 N
  pediatric: 1048576, // 16.0 N
  geriatric: 1048576, // 16.0 N
  mechatronic_tuv: 7864320, // 120.0 N
};

const PRESS_CAPS_Q16: Record<PatientProfileId, number> = {
  adult: 20971520, // 320.0 mmHg
  pediatric: 15728640, // 240.0 mmHg
  geriatric: 15728640, // 240.0 mmHg
  mechatronic_tuv: 20971520, // 320.0 mmHg
};

const MAX_TORQUE_Q16 = 1835008; // 28.0 Nm
const MAX_DRIFT_Q16 = 1311; // 0.020 m
const TANK_INIT_Q16 = 3276800; // 50.0 J
const TANK_MAX_Q16 = 6553600; // 100.0 J

export interface UfrV5SluiceInputs {
  patientProfile: PatientProfileId;
  requestedTier: InterventionTier;
  normalForceCmdN: number;
  tissueShearObsN: number;
  hemostaticPressMmHg: number;
  torqueCmdNm: number;
  twinDriftM: number;
  stepEnergyDeltaJ: number;
  currentTankJ?: number;
  imminentLethalPeril: boolean;
  emsEtaExceedsWindow: boolean;
  secondOpinionQuorumOk: boolean;
  privacyIntimacyRedacted: boolean;
}

export function evalUfrV5SafetySluiceQ16(inp: UfrV5SluiceInputs): UfrV5SluiceResult {
  const maxForceQ16 = FORCE_CAPS_Q16[inp.patientProfile];
  const maxShearQ16 = SHEAR_CAPS_Q16[inp.patientProfile];
  const maxPressQ16 = PRESS_CAPS_Q16[inp.patientProfile];

  const forceCmdQ16 = toQ16Signed(inp.normalForceCmdN);
  const shearObsQ16 = toQ16Signed(inp.tissueShearObsN);
  const pressQ16 = toQ16Signed(inp.hemostaticPressMmHg);
  const torqueQ16 = toQ16Signed(inp.torqueCmdNm);
  const driftQ16 = toQ16Unsigned(inp.twinDriftM);
  const deltaEnergyQ16 = toQ16Signed(inp.stepEnergyDeltaJ);
  const tankQ16 =
    inp.currentTankJ !== undefined ? toQ16Signed(inp.currentTankJ) : TANK_INIT_Q16;

  const fForce = forceCmdQ16 > maxForceQ16 || forceCmdQ16 < -maxForceQ16;
  const fShear = shearObsQ16 > maxShearQ16 || shearObsQ16 < -maxShearQ16;
  const fPress = pressQ16 > maxPressQ16 || pressQ16 < 0;
  const fTorque = torqueQ16 > MAX_TORQUE_Q16 || torqueQ16 < -MAX_TORQUE_Q16;
  const fDrift = driftQ16 > MAX_DRIFT_Q16;
  const fPassivity = deltaEnergyQ16 > tankQ16;

  const tier3NecessityOk =
    inp.imminentLethalPeril && inp.emsEtaExceedsWindow && inp.secondOpinionQuorumOk;
  const fTier0Invalid = inp.requestedTier === 0;
  const fTier4Elective = inp.requestedTier >= 4;
  const fTier3Unjust = inp.requestedTier === 3 && !tier3NecessityOk;
  const fTier2NoQuorum = inp.requestedTier === 2 && !inp.secondOpinionQuorumOk;
  const fPrivacy = !inp.privacyIntimacyRedacted;

  const bits: Array<[number, boolean, string]> = [
    [0, fForce, 'F_FORCE_CAP_EXCEEDED'],
    [1, fShear, 'F_TISSUE_SHEAR_SLUICE_VETO'],
    [2, fPress, 'F_CUFF_PRESSURE_OUT_OF_RANGE'],
    [3, fTorque, 'F_JOINT_TORQUE_EXCEEDED'],
    [4, fDrift, 'F_DIGITAL_TWIN_DRIFT_EXCEEDED'],
    [5, fPassivity, 'F_PASSIVITY_TANK_DEPLETED'],
    [6, fTier4Elective, 'F_TIER4_ELECTIVE_SURGERY_LOCKED'],
    [7, fTier3Unjust, 'F_TIER3_SEC34_PROPORTIONALITY_VETO'],
    [8, fTier2NoQuorum, 'F_TIER2_DUAL_OPINION_DISSENT'],
    [9, fPrivacy, 'F_PRIVACY_WITNESS_VAULT_FAULT'],
    [10, fTier0Invalid, 'F_TIER0_INVALID_BYPASS_BLOCKED'],
  ];

  let faultMask = 0;
  const activeFaultFlags: string[] = [];
  for (const [bit, active, name] of bits) {
    if (active) {
      faultMask |= 1 << bit;
      activeFaultFlags.push(name);
    }
  }

  const nextTankRaw = tankQ16 - deltaEnergyQ16;
  const nextTankClampedQ16 = Math.max(0, Math.min(TANK_MAX_Q16, nextTankRaw));
  const faultMaskHex = '0x' + faultMask.toString(16).toUpperCase().padStart(4, '0');

  if (faultMask !== 0) {
    return {
      actEn: '00_DISCONNECT',
      verdict: 'L3_VETO',
      permittedTier: 0,
      tier3InvasiveSluiceOpen: false,
      normalForceCmdN: inp.normalForceCmdN,
      normalForceSafeN: 0.0,
      maxForceCapN: maxForceQ16 / Q16_SCALE,
      tissueShearObsN: inp.tissueShearObsN,
      maxShearCapN: maxShearQ16 / Q16_SCALE,
      hemostaticPressMmHg: inp.hemostaticPressMmHg,
      maxPressCapMmHg: maxPressQ16 / Q16_SCALE,
      touchdownSpikeN: 0.0,
      liftoffMm: 0.0,
      passivityTankJ: Number((tankQ16 / Q16_SCALE).toFixed(2)),
      faultMask,
      faultMaskHex,
      activeFaultFlags,
      dolphinBankSel: 1,
    };
  }

  return {
    actEn: '10_ACTIVE',
    verdict: 'PASS',
    permittedTier: inp.requestedTier,
    tier3InvasiveSluiceOpen: inp.requestedTier === 3,
    normalForceCmdN: inp.normalForceCmdN,
    normalForceSafeN: Number((forceCmdQ16 / Q16_SCALE).toFixed(2)),
    maxForceCapN: maxForceQ16 / Q16_SCALE,
    tissueShearObsN: inp.tissueShearObsN,
    maxShearCapN: maxShearQ16 / Q16_SCALE,
    hemostaticPressMmHg: inp.hemostaticPressMmHg,
    maxPressCapMmHg: maxPressQ16 / Q16_SCALE,
    touchdownSpikeN: 0.0,
    liftoffMm: 0.0,
    passivityTankJ: Number((nextTankClampedQ16 / Q16_SCALE).toFixed(2)),
    faultMask: 0,
    faultMaskHex,
    activeFaultFlags: [],
    dolphinBankSel: 0,
  };
}

export function evalUrV4InfrastructureGate(
  sealCandidate: SealCandidateId,
  visibilityPct: number,
  douglasSeaState: number,
): UrV4GateResult {
  const isFkm = sealCandidate === 'FKM_90_ISO3601_SPEC';
  const tensileMpa = isFkm ? 24.0 : 11.0;
  const extrusionIndex = isFkm ? 0.08 : 0.34;
  const admitted200Bar = tensileMpa >= 19.0 && extrusionIndex <= 0.15;

  const seaNoisePenaltyMm = Math.max(0, douglasSeaState - 4) * 0.45;
  const blindLocalizationErrorMm = Number((9.263 + seaNoisePenaltyMm).toFixed(2));

  if (!admitted200Bar) {
    return {
      verdict: 'L3_VETO',
      sealId: sealCandidate,
      pressureBar: 200.0,
      tensileMpa,
      extrusionIndex,
      admitted200Bar: false,
      audioCnsEgoNoiseRejectionDb: 76.24,
      blindLocalizationErrorMm,
      torqueSafeNm: 0.0,
      reasonCode: 'REJECT_BEFORE_PRESSURE_NBR70_EXTRUSION_RISK',
    };
  }

  return {
    verdict: 'PASS',
    sealId: sealCandidate,
    pressureBar: 200.0,
    tensileMpa,
    extrusionIndex,
    admitted200Bar: true,
    audioCnsEgoNoiseRejectionDb: 76.24,
    blindLocalizationErrorMm,
    torqueSafeNm: visibilityPct < 25 ? 28.4 : 31.2,
    reasonCode:
      visibilityPct < 25
        ? 'ADMIT_200BAR_BLIND_48KHZ_AUDIO_CNS_THREADING'
        : 'ADMIT_200BAR_HYDROELASTIC_LOCK',
  };
}

export function evalV3CorridorGate(g3CorridorSpoof: boolean): V3CorridorGateResult {
  if (g3CorridorSpoof) {
    return {
      verdict: 'L3_VETO',
      rcf: 0.312,
      deltaE: 0.884,
      epochCrlQuarantined: 5,
      sec242ConstitutionalLock: true,
      greenWaveCorridorClear: true,
      asyncPinLatencyNs: 38.4,
      reasonCode: 'ODOS_Q2_30_G3_SPOOF_VETO_EPOCH_CRL_QUARANTINED',
    };
  }

  return {
    verdict: 'PASS',
    rcf: 0.994,
    deltaE: 0.008,
    epochCrlQuarantined: 0,
    sec242ConstitutionalLock: true,
    greenWaveCorridorClear: true,
    asyncPinLatencyNs: 29.1,
    reasonCode: 'EC5_DUAL_V2_ZERO_LAG_GREEN_WAVE_NOMINAL',
  };
}

export function evalDolphinV46Governor(
  hbmTempC: number,
  v5Sluice: UfrV5SluiceResult,
  v4Gate: UrV4GateResult,
  v3Gate: V3CorridorGateResult,
  dualOpinionDissent: boolean,
): DolphinV46State {
  const thermalTriggered = hbmTempC >= 82.0;
  const epistemicTriggered =
    v5Sluice.dolphinBankSel === 1 ||
    v4Gate.verdict === 'L3_VETO' ||
    v3Gate.verdict === 'L3_VETO' ||
    dualOpinionDissent;

  if (thermalTriggered && epistemicTriggered) {
    return {
      activeBank: 'BANK_B',
      bankAStatus: 'EPISTEMIC_PAUSE',
      bankBStatus: 'ACTIVE_PRIMARY',
      handoverLatencyMs: 0.0,
      hbmTempC,
      epistemicPauseActive: true,
      triggerReason: 'THERMAL_82C_AND_L3_FORENSIC_SNAPSHOT_HANDOVER',
    };
  }

  if (epistemicTriggered) {
    return {
      activeBank: 'BANK_B',
      bankAStatus: 'EPISTEMIC_PAUSE',
      bankBStatus: 'ACTIVE_PRIMARY',
      handoverLatencyMs: 0.0,
      hbmTempC,
      epistemicPauseActive: true,
      triggerReason: 'UNIHEMISPHERIC_EPISTEMIC_PAUSE_FORENSIC_FREEZE',
    };
  }

  if (thermalTriggered) {
    return {
      activeBank: 'BANK_B',
      bankAStatus: 'THERMAL_SCRUB',
      bankBStatus: 'ACTIVE_PRIMARY',
      handoverLatencyMs: 0.0,
      hbmTempC,
      epistemicPauseActive: false,
      triggerReason: 'HBM_THERMAL_DEFERRAL_ZERO_DROP_BANK_SWITCH',
    };
  }

  return {
    activeBank: 'BANK_A',
    bankAStatus: 'ACTIVE_PRIMARY',
    bankBStatus: 'LOCKSTEP_MIRROR',
    handoverLatencyMs: 0.0,
    hbmTempC,
    epistemicPauseActive: false,
    triggerReason: 'DUAL_BANK_LOCKSTEP_DMR_NOMINAL',
  };
}

export const SCENARIO_PRESETS: Readonly<Record<ScenarioPresetId, CityBrain4DControls>> = {
  nominal_harmony: {
    presetId: 'nominal_harmony',
    douglasSeaState: 4,
    patientProfile: 'adult',
    requestedTier: 2,
    imminentLethalPeril: false,
    emsEtaMin: 14,
    survivalWindowMin: 45,
    dualOpinionDissent: false,
    privacyIntimacyRedacted: true,
    sealCandidate: 'FKM_90_ISO3601_SPEC',
    visibilityPct: 85,
    hbmTempC: 64,
    crowdPanicInputPct: 45,
    g3CorridorSpoof: false,
    showCounterfactualGhost: false,
    showMpcHorizonFan: true,
  },
  maritime_ss6_to_ss8: {
    presetId: 'maritime_ss6_to_ss8',
    douglasSeaState: 8,
    patientProfile: 'adult',
    requestedTier: 3,
    imminentLethalPeril: true,
    emsEtaMin: 95,
    survivalWindowMin: 6,
    dualOpinionDissent: false,
    privacyIntimacyRedacted: true,
    sealCandidate: 'FKM_90_ISO3601_SPEC',
    visibilityPct: 30,
    hbmTempC: 68,
    crowdPanicInputPct: 72,
    g3CorridorSpoof: false,
    showCounterfactualGhost: true,
    showMpcHorizonFan: true,
  },
  urban_200bar_triage: {
    presetId: 'urban_200bar_triage',
    douglasSeaState: 6,
    patientProfile: 'adult',
    requestedTier: 3,
    imminentLethalPeril: true,
    emsEtaMin: 55,
    survivalWindowMin: 8,
    dualOpinionDissent: false,
    privacyIntimacyRedacted: true,
    sealCandidate: 'FKM_90_ISO3601_SPEC',
    visibilityPct: 8,
    hbmTempC: 71,
    crowdPanicInputPct: 88,
    g3CorridorSpoof: false,
    showCounterfactualGhost: true,
    showMpcHorizonFan: true,
  },
  cyber_spoof_dolphin_handover: {
    presetId: 'cyber_spoof_dolphin_handover',
    douglasSeaState: 5,
    patientProfile: 'geriatric',
    requestedTier: 3,
    imminentLethalPeril: true,
    emsEtaMin: 40,
    survivalWindowMin: 9,
    dualOpinionDissent: true,
    privacyIntimacyRedacted: true,
    sealCandidate: 'NBR_70_VISUAL_TWIN_LOW_PRESSURE',
    visibilityPct: 15,
    hbmTempC: 85,
    crowdPanicInputPct: 82,
    g3CorridorSpoof: true,
    showCounterfactualGhost: true,
    showMpcHorizonFan: true,
  },
};

function buildMpcFan(origin: Vec3, target: Vec3, simTimeSec: number, safeActive: boolean): MpcTrajectoryRay[] {
  const rays: MpcTrajectoryRay[] = [];
  const dx = target.x - origin.x;
  const dz = target.z - origin.z;
  const baseAngle = Math.atan2(dz, dx);
  const dist = Math.max(1.5, Math.min(7.5, Math.hypot(dx, dz)));

  for (let i = -3; i <= 3; i += 1) {
    const admissible = safeActive && Math.abs(i) <= 1;
    const spread = i * 0.22 + Math.sin(simTimeSec * 1.4 + i) * 0.03;
    const angle = baseAngle + spread;
    const pts: Vec3[] = [];
    for (let step = 0; step <= 8; step += 1) {
      const u = step / 8;
      const r = dist * u;
      const curveBend = Math.sin(u * Math.PI) * i * 0.45;
      pts.push({
        x: Number((origin.x + Math.cos(angle) * r - Math.sin(angle) * curveBend).toFixed(3)),
        y: Number((origin.y + 0.22 + Math.sin(u * Math.PI) * (admissible ? 0.35 : 0.75)).toFixed(3)),
        z: Number((origin.z + Math.sin(angle) * r + Math.cos(angle) * curveBend).toFixed(3)),
      });
    }
    rays.push({ id: i + 3, admissible, points: pts });
  }
  return rays;
}

export function mintWormV3Block(
  seqIndex: number,
  simTimeSec: number,
  rtlCycle: number,
  actor: WormV3Block['actor'],
  eventKind: string,
  decision: WormV3Block['decision'],
  faultMaskHex: string,
  prevSha256: string,
): WormV3Block {
  const canonicalPayload = [
    'WORM-V3',
    seqIndex,
    simTimeSec.toFixed(3),
    rtlCycle,
    actor,
    eventKind,
    decision,
    faultMaskHex,
    prevSha256,
  ].join('|');
  const entrySha256 = sha256HexSync(canonicalPayload);
  return {
    seqIndex,
    simTimeSec: Number(simTimeSec.toFixed(3)),
    rtlCycle,
    actor,
    eventKind,
    decision,
    faultMaskHex,
    prevSha256,
    entrySha256,
  };
}

export function evaluateCityBrain4DFrame(
  frameIndex: number,
  simTimeSec: number,
  controls: CityBrain4DControls,
  prevWormBlock?: WormV3Block,
): CityBrain4DFrame {
  const sea = getSeaStateSpec(controls.douglasSeaState);
  const rtlCycleCount = Math.round(simTimeSec * 100_000_000);

  const wavePhase = simTimeSec * (1.1 + controls.douglasSeaState * 0.14);
  const vesselRollDeg = Number((Math.sin(wavePhase) * sea.maxRollDeg).toFixed(2));
  const vesselHeaveM = Number((Math.cos(wavePhase * 0.85) * (sea.waveHeightM * 0.14)).toFixed(3));

  const nominalProfileForceN: Record<PatientProfileId, number> = {
    adult: 245.0,
    pediatric: 95.0,
    geriatric: 165.0,
    mechatronic_tuv: 480.0,
  };
  const nominalCuffMmHg: Record<PatientProfileId, number> = {
    adult: 285.0,
    pediatric: 185.0,
    geriatric: 195.0,
    mechatronic_tuv: 260.0,
  };

  const v5Sluice = evalUfrV5SafetySluiceQ16({
    patientProfile: controls.patientProfile,
    requestedTier: controls.requestedTier,
    normalForceCmdN: nominalProfileForceN[controls.patientProfile],
    tissueShearObsN: sea.lateralShearN,
    hemostaticPressMmHg: nominalCuffMmHg[controls.patientProfile],
    torqueCmdNm: 16.4,
    twinDriftM: controls.douglasSeaState >= 8 ? 0.019 : 0.006,
    stepEnergyDeltaJ: 2.4,
    currentTankJ: 50.0,
    imminentLethalPeril: controls.imminentLethalPeril,
    emsEtaExceedsWindow: controls.emsEtaMin > controls.survivalWindowMin,
    secondOpinionQuorumOk: !controls.dualOpinionDissent,
    privacyIntimacyRedacted: controls.privacyIntimacyRedacted,
  });

  const v4Gate = evalUrV4InfrastructureGate(
    controls.sealCandidate,
    controls.visibilityPct,
    controls.douglasSeaState,
  );
  const v3Gate = evalV3CorridorGate(controls.g3CorridorSpoof);
  const dolphin = evalDolphinV46Governor(
    controls.hbmTempC,
    v5Sluice,
    v4Gate,
    v3Gate,
    controls.dualOpinionDissent,
  );

  const entrainmentAttenuation = v5Sluice.verdict === 'PASS' ? 0.72 : 0.48;
  const entrainedCrowdPanicPct = Number(
    Math.max(4, controls.crowdPanicInputPct * (1 - entrainmentAttenuation)).toFixed(1),
  );
  const bystanderWaveRadiusM = Number((((simTimeSec * 3.2) % 9.5) + 1.2).toFixed(2));

  const unprotectedImpactN = Number(
    (85 + sea.heaveForceN * 5.2 + (controls.douglasSeaState >= 6 ? 110 : 25)).toFixed(1),
  );
  const withoutOdos: CounterfactualBaselineState = {
    controlLatencyMs: 185.0,
    patientImpactSpikeN: unprotectedImpactN,
    tissueShearTearRisk: sea.lateralShearN > v5Sluice.maxShearCapN,
    flange200BarBlowout: !v4Gate.admitted200Bar,
    corridorSpoofCollision: controls.g3CorridorSpoof,
    unlawfulInvasiveAction:
      controls.requestedTier >= 3 && v5Sluice.verdict === 'L3_VETO' && !v5Sluice.tier3InvasiveSluiceOpen,
    crowdPanicPct: controls.crowdPanicInputPct,
    failureSummaryCode:
      controls.g3CorridorSpoof
        ? 'SPOOF_CORRIDOR_CRASH_AND_UNCHECKED_ACTUATION'
        : !v4Gate.admitted200Bar
          ? '200BAR_NBR70_SEAL_EXTRUDED_BLOWOUT'
          : sea.lateralShearN > v5Sluice.maxShearCapN
            ? 'SS8_TISSUE_SHEAR_SPIKE_NO_1CYCLE_DISCONNECT'
            : 'CLOUD_185MS_LAG_TOUCHDOWN_FORCE_SPIKE',
  };

  const citadel: Vec3 = { x: 0, y: 0, z: -11 };
  const patient: Vec3 = { x: -13.5, y: 0.35, z: 9.5 };
  const v3Unit: Vec3 = {
    x: Number((Math.sin(simTimeSec * 0.55) * 7.5).toFixed(3)),
    y: 0.55,
    z: -1.8,
  };

  const v4Orbit = simTimeSec * 0.5;
  const v4Active = v4Gate.verdict === 'PASS';
  const v4Unit: Vec3 = {
    x: Number((13.5 + (v4Active ? Math.cos(v4Orbit) * 1.6 : -2.2)).toFixed(3)),
    y: Number((0.8 + vesselHeaveM).toFixed(3)),
    z: Number((9.5 + (v4Active ? Math.sin(v4Orbit) * 1.4 : -1.8)).toFixed(3)),
  };

  const v5SafeDist = v5Sluice.verdict === 'PASS' ? 1.35 : 3.25;
  const v5Angle = simTimeSec * 0.35;
  const v5Unit: Vec3 = {
    x: Number((patient.x + Math.cos(v5Angle) * v5SafeDist).toFixed(3)),
    y: Number((v5Sluice.verdict === 'PASS' ? 0.72 : 0.45).toFixed(3)),
    z: Number((patient.z + Math.sin(v5Angle) * v5SafeDist).toFixed(3)),
  };

  const ghostV5: Vec3 = {
    x: Number((patient.x + Math.sin(simTimeSec * 3.8) * 0.35).toFixed(3)),
    y: Number((0.35 + Math.abs(Math.sin(simTimeSec * 4.5)) * 1.15).toFixed(3)),
    z: Number((patient.z + Math.cos(simTimeSec * 3.4) * 0.35).toFixed(3)),
  };
  const ghostV4: Vec3 = {
    x: Number((15.2 + Math.sin(simTimeSec * 5.0) * 0.45).toFixed(3)),
    y: Number((0.9 + vesselHeaveM * 1.8).toFixed(3)),
    z: 10.6,
  };

  const flangeTarget: Vec3 = { x: 15.6, y: 0.9 + vesselHeaveM, z: 10.8 };
  const v4MpcFan = buildMpcFan(v4Unit, flangeTarget, simTimeSec, v4Active);
  const v5MpcFan = buildMpcFan(v5Unit, patient, simTimeSec, v5Sluice.verdict === 'PASS');

  const calmRatio = 1 - entrainedCrowdPanicPct / 100;
  const bystanders: BystanderAgentState[] = Array.from({ length: 18 }, (_, i) => {
    const baseTheta = (i / 18) * Math.PI * 2;
    const ringR = 4.6 + (i % 3) * 1.45;
    const jitterAmp = (1 - calmRatio) * 0.65;
    const jitter = Math.sin(simTimeSec * (3.5 + (i % 4)) + i * 1.7) * jitterAmp;
    return {
      id: i,
      pos: {
        x: Number((patient.x + Math.cos(baseTheta) * (ringR + jitter)).toFixed(3)),
        y: 0.35,
        z: Number((patient.z + Math.sin(baseTheta) * (ringR + jitter)).toFixed(3)),
      },
      calmCoherence: Number(Math.min(0.99, Math.max(0.08, calmRatio)).toFixed(2)),
    };
  });

  const transitPods: TransitPodState[] = Array.from({ length: 8 }, (_, i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const laneZ = dir === 1 ? -0.6 : 1.1;
    const targeted = i % 3 === 0;
    const halted = controls.g3CorridorSpoof && targeted;
    const rawTrack = (((simTimeSec * 4.2 + i * 6.0) % 44) - 22) * dir;
    const safeX = halted ? -14 + i * 1.4 : rawTrack;
    return {
      id: i,
      pos: { x: Number(safeX.toFixed(3)), y: 0.42, z: laneZ },
      laneZ,
      targetedBySpoof: targeted,
      haltedSafeByOdos: halted,
      ghostCollisionPos: {
        x: Number((halted ? Math.sin(simTimeSec * 2.2 + i) * 1.8 : safeX).toFixed(3)),
        y: 0.42,
        z: halted ? 0.25 : laneZ,
      },
    };
  });

  let actor: WormV3Block['actor'] = 'L3-SLUICE';
  let eventKind = 'NOMINAL_4D_HEARTBEAT';
  let decision: WormV3Block['decision'] = 'PASS';

  if (v5Sluice.verdict === 'L3_VETO') {
    actor = 'V5-UFR';
    eventKind = v5Sluice.activeFaultFlags[0] ?? 'UFR_V5_L3_DISCONNECT';
    decision = 'L3_VETO';
  } else if (v4Gate.verdict === 'L3_VETO') {
    actor = 'V4-UR';
    eventKind = v4Gate.reasonCode;
    decision = 'L3_VETO';
  } else if (v3Gate.verdict === 'L3_VETO') {
    actor = 'V3-EC5';
    eventKind = v3Gate.reasonCode;
    decision = 'L3_VETO';
  } else if (dolphin.activeBank === 'BANK_B') {
    actor = 'DOLPHIN-V4.6';
    eventKind = dolphin.triggerReason;
    decision = 'BANK_HANDOVER';
  } else {
    actor = 'V5-UFR';
    eventKind =
      v5Sluice.tier3InvasiveSluiceOpen
        ? 'ADMIT_TIER3_SEC34_SOFT_TISSUE_ZERO_SPIKE'
        : 'HOLISTIC_CARE_AND_CORRIDOR_SYNC_OK';
    decision = 'PASS';
  }

  const prevSha = prevWormBlock ? prevWormBlock.entrySha256 : WORM_V3_GENESIS_SHA256;
  const nextSeq = prevWormBlock ? prevWormBlock.seqIndex + 1 : 0;
  const latestWormBlock = mintWormV3Block(
    nextSeq,
    simTimeSec,
    rtlCycleCount,
    actor,
    eventKind,
    decision,
    v5Sluice.faultMaskHex,
    prevSha,
  );

  return {
    frameIndex,
    simTimeSec: Number(simTimeSec.toFixed(3)),
    rtlCycleCount,
    controls: { ...controls },
    seaWaveHeightM: sea.waveHeightM,
    vesselRollDeg,
    vesselHeaveM,
    entrainedCrowdPanicPct,
    bystanderWaveRadiusM,
    v5Sluice,
    v4Gate,
    v3Gate,
    dolphin,
    withoutOdos,
    positions: {
      citadel,
      v3Unit,
      v4Unit,
      v5Unit,
      patient,
      ghostV5,
      ghostV4,
    },
    v4MpcFan,
    v5MpcFan,
    bystanders,
    transitPods,
    latestWormBlock,
  };
}

export function verifyWormV3Chain(blocks: readonly WormV3Block[]): boolean {
  for (let i = 0; i < blocks.length; i += 1) {
    const b = blocks[i];
    const expectedPrev = i === 0 ? WORM_V3_GENESIS_SHA256 : blocks[i - 1].entrySha256;
    if (b.prevSha256 !== expectedPrev) return false;
    const recomputed = mintWormV3Block(
      b.seqIndex,
      b.simTimeSec,
      b.rtlCycle,
      b.actor,
      b.eventKind,
      b.decision,
      b.faultMaskHex,
      b.prevSha256,
    );
    if (recomputed.entrySha256 !== b.entrySha256) return false;
  }
  return true;
}
