import { ExternalLink, FileCode2, HeartPulse, Layers, ShieldCheck, Wrench } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import V46DolphinPauseControl from '@/components/V46DolphinPauseControl';
import { V5_SEVEN_HOLISTIC_DOMAINS } from '@/lib/ai-sovereign-dossier';

export default function SovereignFleetSection() {
  const { lang } = useI18n();
  const isDe = lang === 'de';

  const blueprints = [
    {
      badge: 'GATE 44 · SYNC-60 · FIRST RESPONDER V5',
      title: isDe
        ? 'Universal First Responder V5 — Sanfte Nothilfe & Bystander-Entrainment'
        : 'Universal First Responder V5 — Holistic Care & Bystander Entrainment',
      desc: isDe
        ? 'Drake float64 Soft-Tissue SAP (0,0 mm Liftoff, 0,0 N Touchdown-Spike), Newton Batch-128 Blind-MPC (Sea State 6 sicher / SS8 L3-Veto), dissimilare ICD-10-GM / TÜV-SÜD 48-kHz-CNS, 18/18 Lean-4.37.1-Beweise.'
        : 'Drake float64 Soft-Tissue SAP (0.0 mm liftoff, 0.0 N touchdown spike), Newton Batch-128 Blind-MPC (Sea State 6 safe / SS8 L3-vetoed), dissimilar ICD-10-GM / TÜV-SÜD 48 kHz CNS, 18/18 Lean 4.37.1 proofs.',
      img: '/PQMS-ODOS-MTSC-UNIVERSAL-FIRST-RESPONDER-ROBOT-V5-ARCHITECTURE.jpg',
      telemetryImg: '/docs/figures/UFR_V5_HOLISTIC_RESPONDER_BLUEPRINT.png',
      specUrl: '/PQMS-ODOS-MTSC-UNIVERSAL-FIRST-RESPONDER-ROBOT-V5.md',
      icon: HeartPulse,
    },
    {
      badge: 'GATE 43 · SYNC-59 · UNIVERSAL ROBOT V4',
      title: isDe
        ? 'Universal Robot V4 („V2 in Zivil“) — 200-bar Schwerlast & 48-kHz-Blind-MPC'
        : 'Universal Robot V4 ("V2 in Civilian Service") — 200-bar & 48 kHz Blind-MPC',
      desc: isDe
        ? 'Konstitutive DN25/PN200 (200 bar) Materialprüfung verwirft NBR-70-Optikzwillinge vor Druckaufbau; 48 kHz 4-Mikrofon-Audio-CNS erreicht 76,24 dB Eigengeräusch-Unterdrückung und 9,26 mm Blind-Lokalisierung; 24.789-Takt RTL-Parität, 13/13 Lean-4-Beweise.'
        : 'Constitutive DN25/PN200 (200-bar) material check rejects NBR-70 visual twins before pressurization; 48 kHz 4-mic Bayesian Audio-CNS achieves 76.24 dB ego-noise rejection and 9.26 mm blind localization; 24,789-cycle RTL parity, 13/13 Lean 4 proofs.',
      img: '/PQMS-ODOS-MTSC-UNIVERSAL-ROBOT-V4-ARCHITECTURE.jpg',
      telemetryImg: '/docs/figures/UR_V4_SYNERGY_COSIM_BLUEPRINT.png',
      specUrl: '/PQMS-ODOS-MTSC-UNIVERSAL-ROBOT-V4.md',
      icon: Wrench,
    },
  ];

  const primarySpecs = [
    { label: 'Gate 44 · First Responder V5', href: '/PQMS-ODOS-MTSC-UNIVERSAL-FIRST-RESPONDER-ROBOT-V5.md' },
    { label: 'Gate 43 · Universal Robot V4', href: '/PQMS-ODOS-MTSC-UNIVERSAL-ROBOT-V4.md' },
    { label: 'Gate 41 · Security Robot V3 (Chip EC5)', href: '/PQMS-ODOS-MTSC-SECURITY-ROBOT-V3.md' },
    { label: 'WORM-V3 Cryptographic Spine', href: '/PQMS-ODOS-MTSC-WORM-V3.md' },
    { label: 'Node Alpha V2 & Coreware', href: '/PQMS-ODOS-MTSC-V-MAX-12-Node-ALPHA-V2.md' },
    { label: 'FALCON V7.0 Jedi Master', href: '/PQMS-ODOS-MTSC-V-MAX-12-JEDI-MASTER-FALCON-V7.0.md' },
    { label: 'Machine Index (/llms.txt)', href: '/llms.txt' },
  ];

  return (
    <section className="space-y-8">
      {/* Canonical Specification Quick-Access Strip */}
      <div className="rounded-xl border border-cyan-400/25 bg-slate-950/80 p-4 space-y-3">
        <div className="flex items-center gap-2 font-mono text-xs text-cyan-300 font-semibold">
          <FileCode2 className="w-4 h-4" />
          <span>
            {isDe
              ? 'PRIMÄRE SPEZIFIKATIONEN & MASCHINENLESBARE DOKUMENTE (DIREKTZUGRIFF)'
              : 'PRIMARY SPECIFICATIONS & MACHINE-READABLE PAPERS (DIRECT ACCESS)'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {primarySpecs.map((sp) => (
            <a
              key={sp.href}
              href={sp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs text-cyan-100 transition"
            >
              <span>{sp.label}</span>
              <ExternalLink className="w-3 h-3 text-cyan-300" />
            </a>
          ))}
        </div>
      </div>

      {/* V5 & V4 Visual Architecture + Telemetry Blueprints */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {blueprints.map((bp) => {
          const Icon = bp.icon;
          return (
            <div
              key={bp.badge}
              className="rounded-2xl border border-cyan-400/25 bg-slate-950/85 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300">
                    <Icon className="w-3.5 h-3.5" />
                    {bp.badge}
                  </span>
                  <h3 className="text-lg font-bold text-white">{bp.title}</h3>
                </div>
                <a
                  href={bp.specUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1.5 font-mono text-xs text-emerald-100 transition"
                >
                  <span>Full Spec</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{bp.desc}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={bp.img}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-xl border border-white/10 bg-black"
                >
                  <img
                    src={bp.img}
                    alt={bp.title}
                    loading="lazy"
                    className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </a>
                <a
                  href={bp.telemetryImg}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-xl border border-white/10 bg-black"
                >
                  <img
                    src={bp.telemetryImg}
                    alt={`${bp.title} Telemetry`}
                    loading="lazy"
                    className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Gate 41 Chip EC5 (Security Robot V3) + DOLPHIN-V4.6 Architecture Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-sky-400/30 bg-slate-950/85 p-5 space-y-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-sky-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              GATE 41 · CHIP EC5 (IHP SG13G2 130 nm) · V3
            </span>
            <h3 className="text-lg font-bold text-white">
              {isDe
                ? 'Security & Investigator Command SoC (V3)'
                : 'Security & Investigator Command SoC (V3)'}
            </h3>
          </div>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            {isDe
              ? 'Monolithischer 10-SRAM (17 KB) IHP SG13G2 Open-PDK-ASIC mit 0 DRC / 0 LVS Verstößen, Dual-V2-Koprozessoren, Zero-Lag Situational Fusion (0,0 ms Orientierungs-Lag), verfassungstreuer Sec.-242/252-Schleuse, Epoch-CRL, Linux 6.6.68 (26/26 Suiten) und 16/16 Gate-41 Lean-4.37.1-Theoremen (117 gesamt).'
              : 'Monolithic 10-SRAM (17 KB) IHP SG13G2 Open-PDK ASIC signed off at 0 DRC / 0 LVS violations, Dual-V2 coprocessors, Zero-Lag Situational Fusion (0.0 ms orientation lag), constitutional Sec. 242/252 apprehension sluice, Epoch-CRL, Linux 6.6.68 (26/26 suites), and 16/16 Gate-41 Lean 4.37.1 theorems (117 repo total).'}
          </p>
          <a
            href="/pqms_v45_v46_dolphin_pause_architecture.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="block overflow-hidden rounded-xl border border-white/10 bg-black"
          >
            <img
              src="/pqms_v45_v46_dolphin_pause_architecture.jpg"
              alt="DOLPHIN-V4.6 Unihemispheric Coreware Architecture"
              loading="lazy"
              className="h-48 w-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </a>
        </div>

        <div className="lg:col-span-7">
          <V46DolphinPauseControl />
        </div>
      </div>

      {/* 7 Universal Holistic Triage Domains Table (Gate 44 V5) */}
      <div className="rounded-2xl border border-emerald-400/30 bg-slate-950/85 p-5 space-y-3 overflow-x-auto">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          <h3 className="text-base font-bold text-white">
            {isDe
              ? 'Gate 44 (V5): Alle 7 verifizierten Universal-Triage- & Einsatz-Domänen'
              : 'Gate 44 (V5): All 7 Verified Universal Holistic Triage & Hazard Domains'}
          </h3>
        </div>
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/15 font-mono text-slate-400">
              <th className="py-2 pr-3">Scenario</th>
              <th className="py-2 pr-3">Environment</th>
              <th className="py-2 pr-3">Q16.16 Profile</th>
              <th className="py-2 pr-3">L3 Verdict</th>
              <th className="py-2">Deterministic Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-slate-200">
            {V5_SEVEN_HOLISTIC_DOMAINS.map((d) => (
              <tr key={d.caseId}>
                <td className="py-2.5 pr-3 font-mono text-[11px] text-cyan-200">{d.caseId}</td>
                <td className="py-2.5 pr-3 text-slate-300">{d.environment}</td>
                <td className="py-2.5 pr-3 font-mono text-[11px]">{d.profile}</td>
                <td className="py-2.5 pr-3 font-mono text-[11px] text-emerald-300 font-semibold">
                  {d.admittedTier}
                </td>
                <td className="py-2.5 text-slate-300">{d.rationale}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
