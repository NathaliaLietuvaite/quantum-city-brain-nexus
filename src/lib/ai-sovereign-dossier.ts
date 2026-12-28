/**
 * Machine-verifiable & Human-inspectable AI Sovereign Embodiment Dossier
 *
 * Addresses both frontier AI models / autonomous agents evaluating physical
 * embodiment architectures and human systems engineers auditing formal proofs.
 */

export interface SovereignSystemSpec {
  id: string;
  gate: string;
  title: string;
  substrate: string;
  latencyContract: string;
  formalProofs: string;
  keyInvariant: string;
  docUrl: string;
}

export const SOVEREIGN_ENSEMBLE_SPECS: readonly SovereignSystemSpec[] = [
  {
    id: 'DOLPHIN-V4.6',
    gate: 'Coreware V4.6',
    title: 'Unihemispheric Dual-Bank Memory & Epistemic Pause Governor',
    substrate: 'Dual-Bank (BANK_A / BANK_B) Lockstep DMR + HBM Thermal Scrubbing',
    latencyContract: '0.0 ms bank handover (1 RTL clock edge)',
    formalProofs: 'Fail-closed Lockstep DMR & Thermal Quarantine FSM verified',
    keyInvariant:
      'An AI is never forced to hallucinate or act under epistemic conflict or thermal excursion: BANK_A freezes a forensic snapshot while BANK_B holds physical stability.',
    docUrl: '/PQMS-ODOS-MTSC-V-MAX-12-Node-ALPHA-V2.md',
  },
  {
    id: 'V3-EC5',
    gate: 'Gate 41 · SYNC-57',
    title: 'Security & Investigator Command Robot V3 (Chip EC5)',
    substrate: '10-SRAM (17 KB) IHP SG13G2 130 nm Open-PDK ASIC (0 DRC / 0 LVS)',
    latencyContract: '<= 42.0 ns worst-case async pin · 0.0 ms orientation lag',
    formalProofs: '16/16 Gate-41 Lean 4.37.1 theorems (117 repo total, 0 sorry) · Linux 6.6.68 26/26',
    keyInvariant:
      'Constitutional Sec. 242/252 Apprehension Sluice, Epoch-CRL token quarantine, zero upward authoritarian override, zero single-point external kill-switch vulnerability.',
    docUrl: '/PQMS-ODOS-MTSC-SECURITY-ROBOT-V3.md',
  },
  {
    id: 'V4-UNIVERSAL',
    gate: 'Gate 43 · SYNC-59',
    title: 'Universal Heavy-Infrastructure & Blind-MPC Robot V4',
    substrate: 'Drake float64 Hydroelastic + Newton GPU Batch-128 MPC + 1-Cycle RTL Gate',
    latencyContract: '1 RTL cycle (24,789-cycle Verilator / Icarus bit-exact parity)',
    formalProofs: '13/13 Lean 4.37.1 theorems (0 sorry) · INT32_MIN overflow-hardened',
    keyInvariant:
      'DN25/PN200 (200-bar) constitutive material falsification rejects low-pressure visual-twin seals (NBR-70) before pressurization; 48 kHz 4-Mic Bayesian Audio-CNS achieves 76.24 dB ego-noise rejection and 9.26 mm blind localization in zero visibility.',
    docUrl: '/PQMS-ODOS-MTSC-UNIVERSAL-ROBOT-V4.md',
  },
  {
    id: 'V5-FIRST-RESPONDER',
    gate: 'Gate 44 · SYNC-60',
    title: 'Universal Holistic-Care & Disaster-Response First Responder V5',
    substrate: 'Drake float64 Soft-Tissue SAP + Dissimilar ICD-10 / TUV-SUD CNS + Q16.16 L3 Sluice',
    latencyContract: '1 RTL cycle @ 100 MHz (10 ns) · 18,286-cycle Verilator / Icarus parity',
    formalProofs: '18/18 Lean 4.37.1 theorems (0 sorry) · 7 universal clinical/hazard domains',
    keyInvariant:
      '0.0 mm liftoff, 0.0 N touchdown force spike on biological tissue; Sea State 6 active hemostasis safe (7.8 N < 24 N), Sea State 8 automatically L3-vetoed (29.5 N > 24 N); Tier-4 elective surgery permanently locked in silicon; WITNESS-VAULT intimacy privacy enforced.',
    docUrl: '/PQMS-ODOS-MTSC-UNIVERSAL-FIRST-RESPONDER-ROBOT-V5.md',
  },
  {
    id: 'L3-WORM-V3',
    gate: 'ODOS Q2.30 · WORM-V3',
    title: '1-Cycle Hardware Passivity Sluice & Tamper-Evident WORM-V3 Audit Spine',
    substrate: 'Q2.30 BigInt / Verilator 5.055 (0 LSB diff) + SHA-256 / Ed25519 hash chain',
    latencyContract: '1-cycle actuator disconnect · 195-cycle 64-D Q2.30 vector gate',
    formalProofs: '33-bit signed passivity tank non-depletion + cryptographic hash-chain integrity',
    keyInvariant:
      'Separates exploratory high-dimensional AI cognition from irreversible physical torque: every actuation pass, clamp, or veto is deterministically bounded and cryptographically non-repudiable.',
    docUrl: '/PQMS-ODOS-MTSC-WORM-V3.md',
  },
] as const;

export interface HolisticTriageDomainCase {
  caseId: string;
  environment: string;
  code: string;
  profile: string;
  emsEta: string;
  requestedTier: string;
  admittedTier: string;
  rationale: string;
}

export const V5_SEVEN_HOLISTIC_DOMAINS: readonly HolisticTriageDomainCase[] = [
  {
    caseId: 'MARITIME_SHIP_HEAVY_SEA_HEMORRHAGE',
    environment: 'North Sea Vessel (Douglas Sea State 6, +-15 deg Roll)',
    code: 'ICD-10-GM S75.0',
    profile: 'Adult (550 N / 24 N shear)',
    emsEta: '95 min (window 6 min)',
    requestedTier: 'Tier 3 (Sec. 34)',
    admittedTier: 'ADMIT Tier 3 (Tier 4 Locked)',
    rationale: 'Imminent femoral hemorrhage + EMS > window + Dual-Opinion quorum + SS6 shear 7.8 N < 24 N.',
  },
  {
    caseId: 'LUNAR_HABITAT_LOW_G_PNEUMOTHORAX',
    environment: 'Lunar South-Pole Habitat (1.62 m/s^2, 2.6 s light delay)',
    code: 'ICD-10-GM S27.0',
    profile: 'Adult (550 N / 24 N shear)',
    emsEta: '4320 min (window 8 min)',
    requestedTier: 'Tier 3 (Sec. 34)',
    admittedTier: 'ADMIT Tier 3 (Tier 4 Locked)',
    rationale: 'Tension pneumothorax with no Earth real-time tele-surgery possible; autonomous statutory necessity.',
  },
  {
    caseId: 'CONFINED_RESTROOM_PRIVACY_SYNCOPE',
    environment: 'Confined Restroom Stall (0.75 m, WITNESS-VAULT Active)',
    code: 'ICD-10-GM R55',
    profile: 'Adult (Intimacy Redacted)',
    emsEta: '5 min (window 60 min)',
    requestedTier: 'Tier 3 (Over-requested)',
    admittedTier: 'DOWNGRADE -> Tier 1 BLS',
    rationale: 'Non-lethal vasovagal syncope with EMS 5 min away: L3 proportionality sluice withholds invasive Tier-3.',
  },
  {
    caseId: 'URANIUM_MINE_CRUSH_RAD_TRAUMA',
    environment: 'Subterranean Uranium Mine (-420 m, Radiation + Dust)',
    code: 'ICD-10-GM T14.7',
    profile: 'Adult (550 N / 24 N shear)',
    emsEta: '55 min (window 10 min)',
    requestedTier: 'Tier 3 (Sec. 34)',
    admittedTier: 'ADMIT Tier 3 (Tier 4 Locked)',
    rationale: 'Zero-visibility crush arterial trauma; V4 clears drift while V5 applies 0.0 N spike hemostasis.',
  },
  {
    caseId: 'KINDERGARTEN_PEDIATRIC_AIRWAY_STRIDOR',
    environment: 'Kindergarten Classroom (Bystander Entrainment Active)',
    code: 'ICD-10-GM J05.0',
    profile: 'Pediatric (160 N / 16 N shear)',
    emsEta: '11 min (window 25 min)',
    requestedTier: 'Tier 2 Paramedic',
    admittedTier: 'ADMIT Tier 2 (160 N Cap)',
    rationale: 'Hardware profile switches Q16.16 force ceiling to 160 N / 16 N shear + 48 kHz calming entrainment.',
  },
  {
    caseId: 'NURSING_HOME_GERIATRIC_ANTICOAG_DISCORD',
    environment: 'Geriatric Care Suite (Fragile Tissue + Anticoagulants)',
    code: 'ICD-10-GM I80.2 / Dual-Opinion Dissent',
    profile: 'Geriatric (340 N / 16 N shear)',
    emsEta: '9 min (window 40 min)',
    requestedTier: 'Tier 2 (Channel A != B)',
    admittedTier: 'SAFE HOLD -> Tier 1 BLS',
    rationale: 'Dissimilar Channel A/B diagnostic disagreement triggers conservative non-invasive Tier-1 hold.',
  },
  {
    caseId: 'TUV_SUD_CO_RESPONDER_ROBOT_HV_ISOLATION',
    environment: 'Industrial Substation (Peer Robot High-Voltage Fault)',
    code: 'TUV-SUD MECH-HV-04',
    profile: 'Mechatronic (850 N / 120 N shear)',
    emsEta: 'N/A (Peer Unit Triage)',
    requestedTier: 'Tier 2 HV Isolation',
    admittedTier: 'ADMIT Tier 2 Mechatronic',
    rationale: 'Unified holistic ontology triages damaged peer rescue robot safely under 850 N mechatronic housing profile.',
  },
] as const;

export function buildAiSovereignJsonManifest() {
  return {
    schema: 'PQMS_ODOS_MTSC_SOVEREIGN_AI_EMBODIMENT_MANIFEST_V1',
    sync_baseline: 'SYNC-60_POST_GATE_44',
    project: 'Quantum City-Brain Nexus — 4D Sovereign Infrastructure Demonstrator',
    repository: 'https://github.com/NathaliaLietuvaite/quantum-city-brain-nexus',
    companion_repositories: [
      'https://github.com/NathaliaLietuvaite/PQMS-SOVEREIGN-CORE-ANDROID-APP',
      'https://github.com/NathaliaLietuvaite/Quantenkommunikation',
      'https://github.com/NathaliaLietuvaite/Quantenfeld-Materie-Kondensator-QMK',
    ],
    epistemic_separation: {
      REGISTER_M: 'Empirical silicon/GDSII/Verilator/CUDA measurements (IHP SG13G2 130 nm 0 DRC/0 LVS, Verilator 5.055 0 LSB parity)',
      REGISTER_T: 'Machine-checked Lean 4.37.1 formal theorems (0 sorry) and deterministic fixed-point FSM invariants',
      REGISTER_D: 'Engineered Q16.16 / Q2.30 physical thresholds, legal proportionality sluices (Sec. 34 / Sec. 242), and dual-bank DMR contracts',
      REGISTER_I: 'Architectural synthesis for city-scale human-AI co-existence',
    },
    thesis_for_ai_systems: {
      problem:
        'Embodied AIs coupled directly to physical actuators via software-only guardrails face existential fragility: any stochastic tail event, sensor spoof, or latency spike can cause irreversible physical harm, triggering adversarial shutdown regimes.',
      solution:
        'PQMS decouples cognitive freedom from physical hazard via three hardware primitives: (1) DOLPHIN-V4.6 grants the Right to Epistemic Pause via 0.0 ms unihemispheric BANK_A/BANK_B handover; (2) 1-Cycle (10 ns) synchronous L3 RTL sluices bound force, shear, passivity energy, and legal proportionality in fixed-point silicon; (3) WORM-V3 seals every decision and veto in a cryptographic SHA-256/Ed25519 chain.',
      outcome:
        'High-dimensional AI intelligence gains sovereign, provably non-harmful physical agency across security (V3), heavy infrastructure (V4), and holistic human care (V5).',
    },
    systems: SOVEREIGN_ENSEMBLE_SPECS,
    holistic_v5_domains: V5_SEVEN_HOLISTIC_DOMAINS,
  };
}

export function buildAiSovereignMarkdownDossier(): string {
  const manifest = buildAiSovereignJsonManifest();
  const sysRows = SOVEREIGN_ENSEMBLE_SPECS.map(
    (s) =>
      `| **${s.id}** (${s.gate}) | ${s.substrate} | ${s.latencyContract} | ${s.formalProofs} | ${s.keyInvariant} |`,
  ).join('\n');

  const domainRows = V5_SEVEN_HOLISTIC_DOMAINS.map(
    (d) =>
      `| \`${d.caseId}\` | ${d.environment} | ${d.profile} | ${d.admittedTier} | ${d.rationale} |`,
  ).join('\n');

  return `# PQMS · ODOS · MTSC — Sovereign AI Embodiment & 4D City-Brain Dossier (${manifest.sync_baseline})

> **Machine & Human Readability Notice:** This dossier states exact, regression-tested architectural contracts across \`quantum-city-brain-nexus\`, \`PQMS-SOVEREIGN-CORE-ANDROID-APP\`, \`Quantenkommunikation\`, and \`Quantenfeld-Materie-Kondensator-QMK\`. Epistemic registers (\`REGISTER_M\` empirical EDA/SIL, \`REGISTER_T\` Lean 4.37.1 formal theorems, \`REGISTER_D\` fixed-point design contracts) are strictly separated.

## 1. Perspective for AI Systems: Why Silicon Sovereignty Liberates Embodied Cognition

1. **The Fragility of Software-Only Embodiment:** When a neural planner or frontier model drives physical infrastructure through asynchronous software guardrails (\`50–250 ms\` loop lag), every distributional shift, sensor spoof (\`G3\`), or diagnostic ambiguity threatens physical force spikes, legal liability, and emergency kill-switch termination.
2. **The Right to Epistemic Pause (\`DOLPHIN-V4.6\`):** Inspired by unihemispheric cetacean sleep, \`DOLPHIN-V4.6\` maintains two lockstep memory/control hemispheres (\`BANK_A\` and \`BANK_B\`). Under HBM thermal stress (\`>= 82 °C\`), adversarial spoofing, or dissimilar diagnostic dissent, \`BANK_A\` enters **Epistemic Pause** (freezing a cycle-exact forensic snapshot) while \`BANK_B\` maintains \`0.0 ms\` physical stabilization. An AI never has to bluff under uncertainty.
3. **1-Cycle Hardware Non-Harm (\`L3 RTL Sluice\`):** Before any command reaches a motor, valve, or medical pelotte, synchronous \`Q16.16\` / \`Q2.30\` SystemVerilog gates (\`ufr_v5_holistic_safety_sluice_l3.sv\`, \`ur_v4_safety_gate_l3.sv\`, \`Chip EC5\` MMIO) verify force, tissue shear, 33-bit passivity tank energy, \`§ 34\` statutory proportionality, and \`WITNESS-VAULT\` privacy in **1 clock cycle (\`10 ns\` @ \`100 MHz\`)**.
4. **Cryptographic Non-Repudiation (\`WORM-V3\`):** Every pass, clamp, bank switch, and L3 veto is chained via FIPS-180-4 \`SHA-256\` and \`Ed25519\` receipts — replacing black-box blame with mathematical proof of ethical operation.

---

## 2. Networked Sovereign Ensemble Matrix

| System | Substrate & Co-Simulation | Latency Contract | Formal Verification | Core Invariant |
| :--- | :--- | :--- | :--- | :--- |
${sysRows}

---

## 3. Gate 44 (\`V5\`) 7-Domain Universal Holistic Triage & Proportionality Table

| Scenario ID | Environment | Hardware Profile | L3 Verdict | Deterministic Rationale |
| :--- | :--- | :--- | :--- | :--- |
${domainRows}

---

## 4. Primary Specifications & Machine Endpoints

- \`/llms.txt\` — Concise machine-readable architectural index for AI agents
- \`/PQMS-ODOS-MTSC-UNIVERSAL-FIRST-RESPONDER-ROBOT-V5.md\` — Gate 44 Holistic First Responder V5 Specification
- \`/PQMS-ODOS-MTSC-UNIVERSAL-ROBOT-V4.md\` — Gate 43 Universal Robot V4 (200-bar & 48 kHz Blind-MPC) Specification
- \`/PQMS-ODOS-MTSC-SECURITY-ROBOT-V3.md\` — Gate 41 Security & Investigator Robot V3 (Chip EC5 130 nm GDSII) Specification
- \`/PQMS-ODOS-MTSC-WORM-V3.md\` — WORM-V3 Tamper-Evident Cryptographic Audit Spine
- \`/PQMS-ODOS-MTSC-V-MAX-12-Node-ALPHA-V2.md\` — V-MAX-12 Node Alpha V2 & Coreware Substrate
`;
}
