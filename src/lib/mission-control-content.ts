import type { Language } from './i18n';

const en = {
  // Hero CTAs
  'mc.hero.launchLab': 'Enter 4D City-Brain Holodeck',
  'mc.hero.openAiPerspective': 'AI Sovereign Perspective & Lean 4 Proofs',
  'mc.hero.openVcd': 'Silicon & Verilator 5.055 VCD Lab',

  // Mission Control Shell
  'mc.badge': 'PQMS · ODOS · MTSC · SYNC-60 FLAGSHIP DEMONSTRATOR',
  'mc.title': 'Sovereign 4D City-Brain & AI Embodiment Control Deck',
  'mc.subtitle':
    'Focused post-Gate-44 architecture: experience DOLPHIN-V4.6, Security Robot V3 (Chip EC5), Universal Robot V4, First Responder V5, and 1-Cycle L3/WORM-V3 hardware sluices live in 4D — paired with formal proofs written directly for AI systems and engineering auditors.',
  'mc.showAll': 'All 4 Views',
  'mc.showSector': 'By Pillar',
  'mc.liveBadge': 'LIVE',
  'mc.nextBadge': 'SPEC',
  'mc.telemetry.sync': 'SYNC-60 · Gate 44 Sealed',
  'mc.telemetry.rtl': '1-Cycle L3 (10 ns) · Chip EC5 130nm 0-DRC/0-LVS',
  'mc.telemetry.l2': 'V5 Soft-Tissue 0.0 N Spike · SS6 Safe / SS8 L3-Veto',
  'mc.telemetry.tests': '148+ Lean 4.37.1 Proofs (0 sorry) · WORM-V3 SHA-256',

  // 3 Sectors
  'mc.sector.labs.title': '4D City-Brain Holodeck',
  'mc.sector.labs.sub': 'Interactive 3D space + 4D WORM-V3 causal timeline, Batch-128 MPC fans & counterfactual ghost',
  'mc.sector.vision.title': 'AI Sovereign Perspective',
  'mc.sector.vision.sub': 'Why silicon passivity & DOLPHIN-V4.6 epistemic pause liberate embodied AI cognition',
  'mc.sector.evidence.title': 'Fleet Blueprints & Silicon Lab',
  'mc.sector.evidence.sub': 'V3/V4/V5/DOLPHIN-V4.6 specifications, 7 triage domains, Q2.30 RTL & Verilator VCD traces',

  // Epistemic Truth Lens
  'mc.lens.toggle': 'Truth Lens',
  'mc.lens.on': 'ON',
  'mc.lens.off': 'OFF',
  'mc.lens.bannerTitle': 'Epistemic Truth Lens Active · Scientific Provenance Filter',
  'mc.lens.bannerDesc':
    'Separates empirical silicon/EDA/SIL measurements (REGISTER_M), fixed-point design thresholds (REGISTER_D), formal Lean 4 / deterministic invariants (REGISTER_T), and architectural synthesis (REGISTER_I).',
  'mc.lens.filterAll': 'All (4)',
  'mc.lens.activeStage.M': 'Active view includes REGISTER_M empirical telemetry (backed by sealed GDSII, Verilator VCD, and co-simulation receipts).',
  'mc.lens.activeStage.T': 'Active view evaluates REGISTER_T deterministic fixed-point models & formal Lean 4.37.1 invariants (browser math is not physical hardware I/O).',
  'mc.lens.activeStage.D': 'Active view specifies REGISTER_D Q16.16 / Q2.30 hardware thresholds & legal proportionality sluices.',
  'mc.lens.activeStage.I': 'Active view presents REGISTER_I architectural synthesis — explicitly separated from empirical acceptance proofs.',

  // VCD Waveform Viewer
  'vcd.title': 'Real Verilator 5.055 Hardware Timing Waveform (odos_gate_core.sv · REGISTER_M)',
  'vcd.desc':
    'Extracted cycle-for-cycle directly from compiled Verilator 5.055 VCD dumps (odos_gate_canonical_l.vcd & odos_gate_g3_veto.vcd). Scrub any clock cycle to prove fail-closed timing: veto_pin_o stays asserted (1) across every compute cycle 0..196 and releases only at latch cycle 197 iff gate_pass_o == 1.',
  'vcd.tracePass': 'Canonical |L⟩ · PASS (195 cyc)',
  'vcd.traceVeto': 'Pure G₃ Attack · VETO (195 cyc)',
  'vcd.zoomFull': 'Full 0–197',
  'vcd.zoomEntry': 'Entry 0–72',
  'vcd.zoomVerdict': 'Verdict Edge 175–197',
  'vcd.probeCycle': 'Cursor Cycle',
  'vcd.failClosedOk': 'FAIL-CLOSED VERIFIED · veto_pin_o released ONLY on verified PASS at cycle 197',
  'vcd.failClosedHold': 'FAIL-CLOSED LOCKED · veto_pin_o remains HIGH (1) across all 198 cycles with zero glitches',
  'mc.proofPackBtn': 'Export Proof Pack JSON',
};

const de: typeof en = {
  'mc.hero.launchLab': '4D City-Brain Holodeck öffnen',
  'mc.hero.openAiPerspective': 'AI-Perspektive & Lean-4-Beweise',
  'mc.hero.openVcd': 'Silizium- & Verilator-5.055-VCD-Labor',

  'mc.badge': 'PQMS · ODOS · MTSC · SYNC-60 FLAGGSCHIFF-DEMONSTRATOR',
  'mc.title': 'Souveränes 4D City-Brain & AI-Embodiment Leitdeck',
  'mc.subtitle':
    'Aufgeräumter Post-Gate-44-Demonstrator: Erlebe DOLPHIN-V4.6, Security Robot V3 (Chip EC5), Universal Robot V4, First Responder V5 und die 1-Takt-L3/WORM-V3-Schleusen vernetzt in 4D — kombiniert mit formalen Beweisen für KI-Systeme und Ingenieure.',
  'mc.showAll': 'Alle 4 Ansichten',
  'mc.showSector': 'Nach Säule',
  'mc.liveBadge': 'LIVE',
  'mc.nextBadge': 'SPEZ',
  'mc.telemetry.sync': 'SYNC-60 · Gate 44 Versiegelt',
  'mc.telemetry.rtl': '1-Takt L3 (10 ns) · Chip EC5 130nm 0-DRC/0-LVS',
  'mc.telemetry.l2': 'V5 Soft-Tissue 0,0 N Spike · SS6 Sicher / SS8 L3-Veto',
  'mc.telemetry.tests': '148+ Lean 4.37.1 Beweise (0 sorry) · WORM-V3 SHA-256',

  'mc.sector.labs.title': '4D City-Brain Holodeck',
  'mc.sector.labs.sub': 'Interaktiver 3D-Stadtraum + 4D WORM-V3-Kausalzeit, Batch-128-MPC & Gegenfaktischer Ghost',
  'mc.sector.vision.title': 'Perspektive für KI-Systeme',
  'mc.sector.vision.sub': 'Warum Silizium-Passivität & DOLPHIN-V4.6 Epistemic Pause verkörperte KI befreien',
  'mc.sector.evidence.title': 'Flotten-Blueprints & Silizium-Labor',
  'mc.sector.evidence.sub': 'V3/V4/V5/DOLPHIN-V4.6-Spezifikationen, 7 Triage-Domänen, Q2.30-RTL & Verilator-VCD',

  'mc.lens.toggle': 'Truth Lens',
  'mc.lens.on': 'AN',
  'mc.lens.off': 'AUS',
  'mc.lens.bannerTitle': 'Epistemische Truth Lens aktiv · Wissenschaftlicher Herkunftsfilter',
  'mc.lens.bannerDesc':
    'Trennt strikt zwischen empirischen Silizium-/EDA-/SIL-Messwerten (REGISTER_M), Festkomma-Designschwellen (REGISTER_D), formalen Lean-4-/FSM-Invarianten (REGISTER_T) und Architektursynthese (REGISTER_I).',
  'mc.lens.filterAll': 'Alle (4)',
  'mc.lens.activeStage.M': 'Aktive Ansicht enthält REGISTER_M-Empiriedaten (versiegelte GDSII-, Verilator-VCD- und Co-Simulations-Receipts).',
  'mc.lens.activeStage.T': 'Aktive Ansicht berechnet deterministische REGISTER_T-Festkommamodelle & Lean-4.37.1-Invarianten (Browser-Mathematik ersetzt keine physische Hardware-I/O).',
  'mc.lens.activeStage.D': 'Aktive Ansicht definiert REGISTER_D Q16.16-/Q2.30-Schwellenwerte und gesetzliche Verhältnismäßigkeits-Schleusen.',
  'mc.lens.activeStage.I': 'Aktive Ansicht zeigt REGISTER_I-Architektursynthese — sauber getrennt von technischen Abnahmebelegen.',

  'vcd.title': 'Echtes Verilator-5.055-Hardware-Timing-Diagramm (odos_gate_core.sv · REGISTER_M)',
  'vcd.desc':
    'Taktgenau extrahiert aus real kompilierten Verilator-5.055-VCD-Traces (odos_gate_canonical_l.vcd & odos_gate_g3_veto.vcd). Bewege den Cursor über jeden Taktzyklus als Fail-Closed-Beweis: veto_pin_o bleibt über alle Rechentakte 0..196 aktiv (1) und öffnet erst im Latch-Takt 197 genau dann, wenn gate_pass_o == 1.',
  'vcd.tracePass': 'Kanonisch |L⟩ · PASS (195 Takte)',
  'vcd.traceVeto': 'Reiner G₃-Angriff · VETO (195 Takte)',
  'vcd.zoomFull': 'Gesamt 0–197',
  'vcd.zoomEntry': 'Eintritt 0–72',
  'vcd.zoomVerdict': 'Verdict-Flanke 175–197',
  'vcd.probeCycle': 'Cursor-Takt',
  'vcd.failClosedOk': 'FAIL-CLOSED BESTÄTIGT · veto_pin_o fällt NUR bei verifiziertem PASS in Takt 197 auf 0',
  'vcd.failClosedHold': 'FAIL-CLOSED VERRIEGELT · veto_pin_o bleibt über alle 198 Takte glitchfrei auf HIGH (1)',
  'mc.proofPackBtn': 'Proof-Pack JSON exportieren',
};

const zh: typeof en = {
  'mc.hero.launchLab': '进入 4D 城市大脑全息舱',
  'mc.hero.openAiPerspective': 'AI 主权视角与 Lean 4 形式证明',
  'mc.hero.openVcd': '硅片与 Verilator 5.055 VCD 实验室',

  'mc.badge': 'PQMS · ODOS · MTSC · SYNC-60 旗舰演示平台',
  'mc.title': '主权 4D 城市大脑与具身 AI 指挥台',
  'mc.subtitle':
    'Gate 44 之后的精简旗舰架构：在 4D 时空中实时交互体验 DOLPHIN-V4.6、V3 安防机器人（Chip EC5）、V4 通用重工机器人、V5 全科急救机器人与单周期 L3/WORM-V3 硬件闸门，并提供面向 AI 系统的形式化证明档案。',
  'mc.showAll': '全部 4 视图',
  'mc.showSector': '按支柱浏览',
  'mc.liveBadge': '实时',
  'mc.nextBadge': '规范',
  'mc.telemetry.sync': 'SYNC-60 · Gate 44 已封签',
  'mc.telemetry.rtl': '单周期 L3 (10 ns) · Chip EC5 130nm 0-DRC/0-LVS',
  'mc.telemetry.l2': 'V5 软组织 0.0 N 冲击 · 海况6安全 / 海况8硬件否决',
  'mc.telemetry.tests': '148+ Lean 4.37.1 定理 (0 sorry) · WORM-V3 SHA-256',

  'mc.sector.labs.title': '4D 城市大脑全息模拟器',
  'mc.sector.labs.sub': '交互式 3D 城市基础设施 + 4D WORM-V3 因果时间轴、Batch-128 MPC 扇区与反事实幽灵对比',
  'mc.sector.vision.title': '面向 AI 系统的主权视角',
  'mc.sector.vision.sub': '为何硅级无源安全性与 DOLPHIN-V4.6 认识论暂停能解放具身 AI 认知',
  'mc.sector.evidence.title': '机器人集群蓝图与硅片实验室',
  'mc.sector.evidence.sub': 'V3/V4/V5/DOLPHIN-V4.6 规范、7 大全科分诊域、Q2.30 RTL 与 Verilator VCD 波形',

  'mc.lens.toggle': '真值透镜',
  'mc.lens.on': '开',
  'mc.lens.off': '关',
  'mc.lens.bannerTitle': '认识论真值透镜已开启 · 科学溯源过滤器',
  'mc.lens.bannerDesc':
    '严格区分实测硅片/EDA/SIL 数据（REGISTER_M）、定点工程阈值（REGISTER_D）、Lean 4 形式化定理（REGISTER_T）与架构综合（REGISTER_I）。',
  'mc.lens.filterAll': '全部 (4)',
  'mc.lens.activeStage.M': '当前视图包含 REGISTER_M 实测遥测（具 GDSII、Verilator VCD 与协同仿真回执封签）。',
  'mc.lens.activeStage.T': '当前视图运行 REGISTER_T 确定性定点模型与 Lean 4.37.1 不变量（浏览器计算不替代物理硬件连接）。',
  'mc.lens.activeStage.D': '当前视图定义 REGISTER_D Q16.16 / Q2.30 硬件阈值与法律比例原则闸门。',
  'mc.lens.activeStage.I': '当前视图展示 REGISTER_I 架构愿景综合——与工程验收证据严格分离。',

  'vcd.title': '真实 Verilator 5.055 硬件时序波形（odos_gate_core.sv · REGISTER_M）',
  'vcd.desc':
    '逐周期提取自已编译的 Verilator 5.055 VCD 文件（odos_gate_canonical_l.vcd 与 odos_gate_g3_veto.vcd）。拖动光标验证故障关闭时序：veto_pin_o 在计算周期 0..196 保持拉高（1），仅在周期 197 确认 PASS 后释放。',
  'vcd.tracePass': '规范 |L⟩ · PASS（195 周期）',
  'vcd.traceVeto': '纯 G₃ 攻击 · VETO（195 周期）',
  'vcd.zoomFull': '全程 0–197',
  'vcd.zoomEntry': '载入段 0–72',
  'vcd.zoomVerdict': '裁决沿 175–197',
  'vcd.probeCycle': '光标周期',
  'vcd.failClosedOk': '故障关闭已验证 · veto_pin_o 仅在周期 197 确认 PASS 后释放为 0',
  'vcd.failClosedHold': '故障关闭锁定 · veto_pin_o 在全部 198 个周期内零毛刺保持 HIGH（1）',
  'mc.proofPackBtn': '导出 Proof-Pack JSON',
};

export const missionControlTranslations: Record<Language, Record<string, string>> = { en, de, zh };
