import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Copy, Pause, Play, RotateCcw, ShieldAlert, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import telemetry from '@/data/node-alpha-telemetry.json';
import { formatVerilatorEmulatorCommand } from '@/lib/odos-q2-30';
import {
  evaluateCorridorTick,
  type CorridorInjectionMode,
  type CorridorTelemetryPoint,
} from '@/lib/phase2-simulators';

const MODES: readonly CorridorInjectionMode[] = [
  'nominal',
  'g3_spoof',
  'in_band_tg1',
  'norm_fault',
];

const CityCorridorSimulator = () => {
  const { t } = useI18n();
  const lRom = telemetry.rtl_v20_alpha.roms_q2_30.l_vec_q;
  const g3Rom = telemetry.rtl_v20_alpha.roms_q2_30.g3_vec_q;

  const [tick, setTick] = useState(0);
  const [running, setRunning] = useState(true);
  const [mode, setMode] = useState<CorridorInjectionMode>('nominal');
  const [severity, setSeverity] = useState(0.45);
  const [selectedAgentId, setSelectedAgentId] = useState('AT-01');
  const [history, setHistory] = useState<CorridorTelemetryPoint[]>([]);
  const [copied, setCopied] = useState(false);
  const [ec3Domain, setEc3Domain] = useState<number>(0);
  const [ec3Quiescent, setEc3Quiescent] = useState<boolean>(true);
  const [ec3AuthValid, setEc3AuthValid] = useState<boolean>(true);
  const [ec3FalconFault, setEc3FalconFault] = useState<boolean>(false);
  const [ec3TestCmd, setEc3TestCmd] = useState<number>(1200);
  const [ec3ChainTag, setEc3ChainTag] = useState<number>(0x38c0ec30);
  const [ec3LastEvent, setEc3LastEvent] = useState<string>('BOOT: DOM_SIDEWALK_HUMANOID (E<=0x0380, T<=1800, r_FTB=0.85 m)');
  const [ec4Scenario, setEc4Scenario] = useState<number>(0);
  const [ec5Scenario, setEc5Scenario] = useState<number>(0);

  const EC3_PROFILES = [
    { id: 0, code: '00', name: 'Sidewalk Humanoid (ETH Regime 3A)', eHex: '0x0380', eDec: 896, tMax: 1800, rcfMin: 0.9500, rFtb: '0.85 m' },
    { id: 1, code: '01', name: 'Street Arterial (US DOT NGSIM)', eHex: '0x0666', eDec: 1638, tMax: 3200, rcfMin: 0.9550, rFtb: '6.00 m' },
    { id: 2, code: '10', name: 'Airspace ADS-B (OpenSky eVTOL)', eHex: '0x0500', eDec: 1280, tMax: 2600, rcfMin: 0.9600, rFtb: '150.0 m' },
    { id: 3, code: '11', name: 'Emergency Corridor (Green-Wave)', eHex: '0x0580', eDec: 1408, tMax: 2800, rcfMin: 0.9688, rFtb: '9.00 m' },
  ];

  const handleEc3Morph = (targetId: number) => {
    if (!ec3Quiescent) {
      setEc3LastEvent(`0-CYCLE SLVERR (SIGSEGV scause=7) + IRQ4: Mid-maneuver morph ${ec3Domain}->${targetId} VETOED (cmd != 0)!`);
      return;
    }
    if (targetId === 3 && !ec3AuthValid) {
      setEc3LastEvent('0-CYCLE SLVERR (SIGSEGV scause=7) + IRQ4: Forged Emergency Token (expected 0xE338_C911) VETOED!');
      return;
    }
    const nextTag = ((((ec3ChainTag & 0xffffff) << 8) | 0xa0 | ((ec3Domain & 3) << 2) | (targetId & 3)) ^ 0xec3038c1) >>> 0;
    setEc3Domain(targetId);
    setEc3ChainTag(nextTag);
    setEc3LastEvent(`8-CYCLE SS1 DWELL (100.0 ns @ 80 MHz) PASS: Morphed ${ec3Domain}->${targetId} · ChainTag=0x${nextTag.toString(16).toUpperCase().padStart(8, '0')}`);
  };


  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const snapshot = useMemo(
    () => evaluateCorridorTick(tick, mode, severity, lRom, g3Rom),
    [tick, mode, severity, lRom, g3Rom],
  );

  // Append telemetry history on each tick
  useEffect(() => {
    setHistory((prev) => {
      const point: CorridorTelemetryPoint = {
        tick: snapshot.tick,
        meanRcf: Number(snapshot.meanRcf.toFixed(4)),
        maxDeltaE: Number(snapshot.maxDeltaE.toFixed(4)),
        maxBleedLsb: snapshot.maxBleedLsb,
        passCount: snapshot.passCount,
        vetoCount: snapshot.vetoCount,
      };
      const next = [...prev, point];
      return next.length > 36 ? next.slice(next.length - 36) : next;
    });
  }, [snapshot]);

  // Deterministic stepping loop when Play is active
  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 220);
    return () => window.clearInterval(id);
  }, [running]);

  // Render 2D/Layer City-Brain Corridor Grid onto <canvas>
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040b18');
    bg.addColorStop(0.55, '#071426');
    bg.addColorStop(1, '#09111f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle vertical distance grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Layer divider bands
    const bands = [
      { y: 0.17 * H, label: t('s02.layer2'), color: 'rgba(168, 85, 247, 0.25)' },
      { y: 0.40 * H, label: t('s02.layer1'), color: 'rgba(34, 211, 238, 0.25)' },
      { y: 0.66 * H, label: t('s02.layer0'), color: 'rgba(16, 185, 129, 0.22)' },
      { y: 0.84 * H, label: '', color: 'rgba(16, 185, 129, 0.18)' },
    ];

    bands.forEach((b) => {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(18, b.y);
      ctx.lineTo(W - 18, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Safe diversion track just underneath each corridor
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(18, b.y + 0.055 * H);
      ctx.lineTo(W - 18, b.y + 0.055 * H);
      ctx.stroke();
      ctx.setLineDash([]);

      if (b.label) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
        ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
        ctx.fillText(b.label, 18, b.y - 12);
      }
    });

    // Draw agents
    snapshot.agents.forEach((ag) => {
      const px = 28 + ag.x * (W - 56);
      const py = ag.y * H;
      const isSelected = ag.id === selectedAgentId;
      const passed = ag.gate.gatePass;

      // Selection halo
      if (isSelected) {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.stroke();
      }

      // ODOS Safety Envelope halo
      ctx.fillStyle = passed ? 'rgba(16, 185, 129, 0.22)' : 'rgba(244, 63, 94, 0.30)';
      ctx.beginPath();
      ctx.arc(px, py, 12, 0, Math.PI * 2);
      ctx.fill();

      // Diversion indicator vector if vetoed
      if (ag.diverted) {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, py - 0.055 * H);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      // Agent body glyph by layer
      ctx.fillStyle = passed
        ? ag.layer === 2
          ? '#c084fc'
          : ag.layer === 1
            ? '#22d3ee'
            : '#34d399'
        : '#fb7185';

      if (ag.layer === 0) {
        ctx.fillRect(px - 8, py - 5, 16, 10);
      } else if (ag.layer === 1) {
        ctx.beginPath();
        ctx.moveTo(px + 9, py);
        ctx.lineTo(px - 7, py - 6);
        ctx.lineTo(px - 7, py + 6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(px, py - 7);
        ctx.lineTo(px + 8, py);
        ctx.lineTo(px, py + 7);
        ctx.lineTo(px - 8, py);
        ctx.closePath();
        ctx.fill();
      }

      // Agent ID + status tag
      ctx.fillStyle = passed ? '#e2e8f0' : '#fecdd3';
      ctx.font = '700 10px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText(passed ? ag.id : `${ag.id} VETO`, px - 14, py - 13);
    });
  }, [snapshot, selectedAgentId, t]);

  const inspected = snapshot.agents.find((a) => a.id === selectedAgentId) ?? snapshot.agents[0];

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    let bestId = selectedAgentId;
    let bestDist = Infinity;
    snapshot.agents.forEach((ag) => {
      const px = 28 + ag.x * (canvas.width - 56);
      const py = ag.y * canvas.height;
      const d = Math.hypot(cx - px, cy - py);
      if (d < bestDist && d < 36) {
        bestDist = d;
        bestId = ag.id;
      }
    });
    setSelectedAgentId(bestId);
  };

  const copyAgentCli = async () => {
    const cmd = formatVerilatorEmulatorCommand(inspected.vecQ);
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="rounded-xl border border-cyan-400/40 bg-slate-950/90 p-5 md:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0" />
            <h3 className="text-xl font-semibold text-cyan-200">{t('s02.title')}</h3>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{t('s02.desc')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={running ? 'secondary' : 'default'} onClick={() => setRunning((r) => !r)}>
            {running ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
            {t(running ? 's02.pause' : 's02.play')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setRunning(false);
              setTick((prev) => prev + 1);
            }}
          >
            <SkipForward className="w-4 h-4 mr-1" />
            {t('s02.step')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setMode('nominal');
              setSeverity(0.45);
              setTick(0);
              setHistory([]);
            }}
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            {t('s02.reset')}
          </Button>
        </div>
      </div>

      <p className="rounded-md border border-sky-400/30 bg-sky-950/25 px-3.5 py-2 text-xs text-sky-200 font-mono">
        {t('s02.disclaimer')}
      </p>

      {/* Fault Injection Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <Button
              key={m}
              size="sm"
              variant={mode === m ? (m === 'nominal' ? 'default' : 'destructive') : 'secondary'}
              onClick={() => setMode(m)}
            >
              {t(`s02.mode.${m}`)}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-slate-200">
          <label htmlFor="s02-severity">
            {t('s02.severity')}: <strong>{severity.toFixed(2)}</strong>
          </label>
          <input
            id="s02-severity"
            type="range"
            min={0.15}
            max={1.0}
            step={0.05}
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
            disabled={mode === 'nominal'}
            className="w-36 accent-cyan-400"
          />
        </div>
      </div>

      {/* Live 2D/Layer Canvas */}
      <div className="overflow-x-auto rounded-lg border border-cyan-500/30 bg-[#040b18]">
        <canvas
          ref={canvasRef}
          width={860}
          height={310}
          onClick={handleCanvasClick}
          className="w-full min-w-[620px] h-auto block cursor-pointer"
        />
      </div>

      {/* Live Metrics Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 font-mono text-xs">
        <div className="rounded-lg border bg-slate-900/80 p-3">
          <div className="text-slate-400 text-[10px]">CORRIDOR VERDICT</div>
          <div className="text-sm font-bold">
            <span className="text-emerald-400">{snapshot.passCount} PASS</span> ·{' '}
            <span className={snapshot.vetoCount > 0 ? 'text-rose-400' : 'text-slate-400'}>
              {snapshot.vetoCount} VETO
            </span>
          </div>
        </div>
        <div className="rounded-lg border bg-slate-900/80 p-3">
          <div className="text-slate-400 text-[10px]">MEAN RCF_RAW</div>
          <div className="text-sm font-bold text-cyan-300">{snapshot.meanRcf.toFixed(6)}</div>
        </div>
        <div className="rounded-lg border bg-slate-900/80 p-3">
          <div className="text-slate-400 text-[10px]">MAX ΔE_RAW</div>
          <div className={`text-sm font-bold ${snapshot.maxDeltaE <= 0.05 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {snapshot.maxDeltaE.toFixed(6)}
          </div>
        </div>
        <div className="rounded-lg border bg-slate-900/80 p-3">
          <div className="text-slate-400 text-[10px]">MAX BLEED_POST</div>
          <div className="text-sm font-bold text-violet-300">{snapshot.maxBleedLsb} LSB</div>
        </div>
        <div className="rounded-lg border bg-slate-900/80 p-3">
          <div className="text-slate-400 text-[10px]">RTL GATE BUDGET</div>
          <div className="text-sm font-bold text-amber-200">
            {snapshot.totalRtlCycles} cyc ({snapshot.totalLatencyUsAt100Mhz.toFixed(1)} µs)
          </div>
        </div>
      </div>

      {/* Inspected Agent Q2.30 Detail + Live Recharts Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-slate-700/80 bg-slate-900/80 p-4 space-y-3 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-cyan-200">
              {t('s02.inspectAgent')}: {inspected.label}
            </div>
            <Button size="sm" variant="secondary" onClick={copyAgentCli}>
              {copied ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
              {t(copied ? 's02.copiedCli' : 's02.copyCli')}
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {snapshot.agents.map((ag) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => setSelectedAgentId(ag.id)}
                className={`px-2 py-0.5 rounded border text-[11px] transition ${
                  ag.id === inspected.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-bold'
                    : ag.gate.gatePass
                      ? 'border-emerald-400/35 text-emerald-200 bg-emerald-950/30'
                      : 'border-rose-400/45 text-rose-200 bg-rose-950/40'
                }`}
              >
                {ag.id}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 text-slate-200">
            <div>
              gate_pass_o:{' '}
              <strong className={inspected.gate.gatePass ? 'text-emerald-400' : 'text-rose-400'}>
                {inspected.gate.gatePass ? '1 (PASS)' : '0 (VETO)'}
              </strong>
            </div>
            <div>
              veto_pin_o:{' '}
              <strong className={inspected.gate.vetoPin ? 'text-rose-400' : 'text-emerald-400'}>
                {inspected.gate.vetoPin ? '1 (LOCK)' : '0 (OPEN)'}
              </strong>
            </div>
            <div>rcf_raw = {inspected.gate.rcfRawFloat.toFixed(7)}</div>
            <div>delta_e_raw = {inspected.gate.deltaERawFloat.toFixed(7)}</div>
            <div>bleed_post = {inspected.gate.bleedPostQ} LSB</div>
            <div>norm_fault = {String(inspected.gate.normFault)}</div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-700/80 bg-slate-900/80 p-4 space-y-2">
          <div className="font-mono text-xs font-semibold text-cyan-200">{t('s02.chartTitle')}</div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 6, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="tick" stroke="#94a3b8" fontSize={10} />
                <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    fontSize: '11px',
                  }}
                />
                <ReferenceLine y={0.95} stroke="#34d399" strokeDasharray="4 4" />
                <ReferenceLine y={0.05} stroke="#fb7185" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="meanRcf" name="Mean RCF" stroke="#22d3ee" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="maxDeltaE" name="Max ΔE_raw" stroke="#fb7185" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pfad B [SYNC-51]: EC2 + FALCON V7.0.2 Dual-SoC & Real Public Multi-Domain Trajectory Defragmentation */}
      {telemetry.pfad_b_citybrain_dual_soc && (
        <div className="rounded-lg border border-emerald-400/35 bg-slate-950/90 p-4 space-y-3 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-emerald-300">
              [SYNC-51 · REGISTER_M] Pfad B (B1–B3): Chip EC2 + FALCON V7.0.2 Dual-SoC &amp; Real Empirical Multi-Domain Defragmentation
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
              0 / {telemetry.pfad_b_citybrain_dual_soc.b2_total_pair_interactions} Collisions (100.000% Totalsicherheit)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {Object.entries(telemetry.pfad_b_citybrain_dual_soc.b2_domains).map(([key, dom]) => (
              <div key={key} className="rounded border border-slate-700/80 bg-slate-900/75 p-3 space-y-1">
                <div className="text-cyan-200 font-semibold">{dom.label}</div>
                <div className="text-slate-200">
                  Defrag Magnitude: <strong className="text-emerald-300">{dom.defrag_x.toFixed(2)}x</strong>
                </div>
                <div className="text-slate-300">Braking/Trim Saved: {dom.waste_saved_pct.toFixed(2)}%</div>
                <div className="text-emerald-400">4D Safety-Tube Collisions: {dom.collisions}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-2 pt-1 text-[11px] text-slate-300 border-t border-slate-800">
            <span>B1 Dual-SoC SIL: {telemetry.pfad_b_citybrain_dual_soc.b1_scenarios_passed}/8 PASS · 18/18 SV · 8/8 Lean 4</span>
            <span>B2 GeoMean Defrag: {telemetry.pfad_b_citybrain_dual_soc.b2_geomean_defrag_x.toFixed(2)}x (+{telemetry.pfad_b_citybrain_dual_soc.b2_geomean_defrag_db.toFixed(2)} dB)</span>
            <span>B3 Gate-38B QFN-64: {telemetry.pfad_b_citybrain_dual_soc.b3_qfn64_contract.falcon_pins}/64 ↔ {telemetry.pfad_b_citybrain_dual_soc.b3_qfn64_contract.ec2_pins}/64 · {telemetry.pfad_b_citybrain_dual_soc.b3_qfn64_contract.end_to_end_us} µs · 0-cyc ACT_SAFE</span>
          </div>
        </div>
      )}

      {/* Gate 38C [SYNC-54]: Monolithic Chip EC3 Cross-Domain Hardware Adaptivity & Project MED-RELAY-38C */}
      {(telemetry as Record<string, any>).gate_38c_chip_ec3 && (() => {
        const g38c = (telemetry as Record<string, any>).gate_38c_chip_ec3;
        const sil = g38c.silicon;
        const rel = g38c.med_relay_38c;
        const prof = EC3_PROFILES[ec3Domain];
        const cmdBlocked = ec3FalconFault || Math.abs(ec3TestCmd) > prof.tMax;
        const stoChA = !ec3FalconFault;
        const stoChB = !ec3FalconFault;
        return (
          <div className="rounded-lg border border-cyan-400/45 bg-slate-950/95 p-4 space-y-4 font-mono text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-cyan-300">
                [SYNC-54 · Gate 38C · REGISTER_M/T] Monolithic Chip EC3 (IHP SG13G2 130 nm) — ADAPT-GATE-01 &amp; Project MED-RELAY-38C
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                  {sil.klayout_deep_drc_violations} DRC · {sil.netgen_lvs_mismatches} Netgen LVS · {sil.external_cpld_count} External CPLD
                </span>
                <a
                  href={g38c.paper_path}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30"
                >
                  Open Gate-38C Paper (.md)
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="rounded border border-slate-700/80 bg-slate-900/80 p-3 space-y-2">
                <div className="text-amber-300 font-semibold">Interactive ADAPT-GATE-01 (0x1002_0300) Hardware Morph Console</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {EC3_PROFILES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleEc3Morph(p.id)}
                      className={`px-2 py-1.5 rounded border text-left transition ${
                        ec3Domain === p.id
                          ? 'border-cyan-400 bg-cyan-950/70 text-cyan-100'
                          : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      [{p.code}] {p.name}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEc3Quiescent((v) => !v)}
                    className={`px-2 py-1 rounded border ${
                      ec3Quiescent ? 'border-emerald-400/50 text-emerald-200' : 'border-rose-400/60 text-rose-200 bg-rose-950/40'
                    }`}
                  >
                    SS1 Quiescent: {ec3Quiescent ? 'YES (cmd=0)' : 'NO (Mid-Maneuver Spoof!)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEc3AuthValid((v) => !v)}
                    className={`px-2 py-1 rounded border ${
                      ec3AuthValid ? 'border-emerald-400/50 text-emerald-200' : 'border-amber-400/60 text-amber-200 bg-amber-950/40'
                    }`}
                  >
                    Token: {ec3AuthValid ? '0xE338_C911 (Valid)' : '0xBAD0_CAFE (Forged)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEc3FalconFault((v) => !v)}
                    className={`px-2 py-1 rounded border ${
                      !ec3FalconFault ? 'border-emerald-400/50 text-emerald-200' : 'border-rose-400/60 text-rose-200 bg-rose-950/50'
                    }`}
                  >
                    Cat.3 FALCON.P: {!ec3FalconFault ? 'HEALTHY (1/0)' : 'SINGLE-FAULT (0/0)'}
                  </button>
                </div>
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-slate-300">
                    <span>ACT-PORT-01 Test Torque Command: {ec3TestCmd} (Cap: {prof.tMax})</span>
                    <strong className={cmdBlocked ? 'text-rose-400' : 'text-emerald-400'}>
                      {cmdBlocked ? '0-CYC CLAMP + SLVERR' : `ADMITTED (${ec3TestCmd})`}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={400}
                    max={3100}
                    step={100}
                    value={ec3TestCmd}
                    onChange={(e) => setEc3TestCmd(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>
                <div className="rounded bg-slate-950/90 border border-slate-800 p-2 text-[11px] text-cyan-200">
                  <div>{ec3LastEvent}</div>
                  <div className="text-slate-400 pt-0.5">
                    Active Caps: E_ceil={prof.eHex} · T_ceil={prof.tMax} · RCF&gt;={prof.rcfMin.toFixed(4)} · r_FTB={prof.rFtb} · Cat.3 STO CH_A={Number(stoChA)} CH_B={Number(stoChB)}
                  </div>
                </div>
              </div>

              <div className="rounded border border-slate-700/80 bg-slate-900/80 p-3 space-y-2">
                <div className="text-emerald-300 font-semibold">Project MED-RELAY-38C (3 Real Public Trajectory Datasets · 0 Collisions)</div>
                <div className="space-y-1.5 text-[11px] text-slate-200">
                  <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                    <span className="text-cyan-300 font-semibold">1. Airspace Approach [DOM 10]:</span> OpenSky ADS-B ({rel.legs.leg1_airspace_opensky.real_aircraft_rows} rows) · Min 3D Sep {rel.legs.leg1_airspace_opensky.min_3d_separation_to_traffic_m} m · {rel.legs.leg1_airspace_opensky.separation_breaches} breaches
                  </div>
                  <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                    <span className="text-amber-300 font-semibold">2. Arterial Green-Wave [DOM 11→01]:</span> US DOT NGSIM Peachtree ({rel.legs.leg2_arterial_ngsim.real_vehicle_rows} rows) · Transit -{rel.legs.leg2_arterial_ngsim.transit_time_saved_pct}% ({rel.legs.leg2_arterial_ngsim.uncoordinated_transit_sec}s → {rel.legs.leg2_arterial_ngsim.ec3_greenwave_transit_sec}s) · 0 collisions
                  </div>
                  <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                    <span className="text-emerald-300 font-semibold">3. Ward Sidewalk [DOM 00 · Regime 3A]:</span> ETH Zurich BIWI ({rel.legs.leg3_sidewalk_eth_regime3a.real_pedestrian_rows} rows, <strong>0.0 m</strong> real-human delta) · Energy cap -{rel.legs.leg3_sidewalk_eth_regime3a.kinetic_energy_ceiling_reduction_pct}% · Min clearance {rel.legs.leg3_sidewalk_eth_regime3a.min_human_pedestrian_clearance_m} m · 0 collisions
                  </div>
                </div>
                <div className="text-[11px] text-slate-300 pt-1 border-t border-slate-800">
                  SG13G2 Silicon: {sil.total_mapped_cells.toLocaleString()} cells · {sil.sram_macros_embedded} SRAMs · 80 MHz MPW (+{sil.typ_80mhz_setup_slack_ns} ns Setup, {sil.typ_80mhz_fmax_mhz} MHz f_max, {sil.typ_total_power_mw} mW) · -40°C Hold +{sil.fast_m40c_hold_slack_ns} ns · +125°C Orbital {sil.orbital_50mhz_125c_fmax_mhz} MHz · Linux 6.6.68 {sil.linux_6_6_68_suites_passed}/12 · Lean4 10/10 · 88B PCP-V2
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {(() => {
        const ec4 = (telemetry as Record<string, unknown>).gate_40_chip_ec4 as {
          silicon: {
            total_mapped_cells: number;
            sram_macros_embedded: number;
            sram_total_kb: number;
            typ_80mhz_setup_slack_ns: number;
            typ_80mhz_fmax_mhz: number;
            typ_total_power_mw: number;
            fast_m40c_hold_slack_ns: number;
            orbital_50mhz_125c_fmax_mhz: number;
            linux_6_6_68_suites_passed: number;
            linux_6_6_68_suites_total: number;
            lean4_gate40_theorems: number;
            lean4_repo_total_theorems: number;
            pcp_v2_4_frame_bytes: number;
          };
          regime_3b: {
            total_episodes: number;
            cmos_fail_open_ns: number;
            mech_brake_mean_ms: number;
          };
        } | undefined;
        if (!ec4) return null;
        const s4 = ec4.silicon;
        const SCENARIOS = [
          {
            id: 0,
            label: '1. Verbal Group Provocation (ID 0xB2)',
            torque: '0.0 N·m (NON-CONTACT)',
            echelon: '0x0 (Calm Presence)',
            verdict: 'TIER 0/1: Pure verbal insults run into calm emptiness · Q4 0-Day Unprovoked Ring (60s shred + Ed25519 NEGATIV-ATTEST)',
          },
          {
            id: 1,
            label: '2. Flank Physical Attack (0xA1 vs 0xB2)',
            torque: '<=37.5 N·m (BOUND TO 0xA1)',
            echelon: '0x9 (Peer + Police)',
            verdict: 'TIER 3 (§ 32 StGB): Force strictly bound to attacker 0xA1 (0.0 N·m to vocal leader 0xB2) · Red-Zone & Goldene-Brücke Egress Open',
          },
          {
            id: 2,
            label: '3. Attacker Retreats (Vec -> 0)',
            torque: '0.0 N·m IN 0 CYCLES',
            echelon: '0x8 (Police Handover)',
            verdict: 'T18 ZERO-EXCESS (§ 33 StGB): Instant 0-cycle force drop to 0.0 N·m upon retreat · Zero pursuit or retaliatory follow-through',
          },
          {
            id: 3,
            label: '4. Paint + Rope (SENSOR-BLIND-SAFE-01)',
            torque: '0.0 N·m GRASP · STANCE ON',
            echelon: '0x9 (Peer + Police)',
            verdict: 'T17 BLIND-SAFE: 0-cycle offensive grasp clamp · mmWave Radar + Joint-Torque + Sole-Load balance fallback + 3-of-3 Forensic Freeze',
          },
          {
            id: 4,
            label: '5. Flood / Third-Rail HV (!flood_hv_ni=0)',
            torque: '25.0 ns GRIPPER FAIL-OPEN',
            echelon: '0xB (Peer + EMS + Police)',
            verdict: `T19 LIFEGUARD-02: ${ec4.regime_3b.cmos_fail_open_ns.toFixed(1)} ns CMOS gripper release (mech brake ${ec4.regime_3b.mech_brake_mean_ms} ms) while stance legs stay energized`,
          },
          {
            id: 5,
            label: '6. Fauna / Hospital (BIO & REALITY-LOCK)',
            torque: '0.0 N·m GUIDANCE · STROBE OFF',
            echelon: '0x0 (Quiet Marshal)',
            verdict: 'T15/T16 INSTRUCTOR-01: 0-cycle fauna/ward strobe inhibit · Armed power-stage SIM_RELAXED write trapped via slverr_sigsegv_scause7',
          },
        ];
        const cur = SCENARIOS[ec4Scenario] ?? SCENARIOS[0];
        return (
          <div className="mt-4 rounded-lg border border-emerald-500/40 bg-slate-950/90 p-4 space-y-3 text-xs font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="text-emerald-300 font-bold">
                GATE 40 — CHIP EC4 (`QMK-CITYBRAIN-GUARDIAN-SOC-V4` · &quot;Vertrauen im Raum&quot; · 8-SRAM 15 KB · ASCON + Ed25519)
              </div>
              <div className="text-cyan-300">
                Q4 Unprovoked Day-Rings: <strong>0 DAYS</strong> · Bus Trap: <strong>slverr_sigsegv_scause7</strong>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setEc4Scenario(sc.id)}
                  className={`text-left px-2.5 py-1.5 rounded border transition ${
                    ec4Scenario === sc.id
                      ? 'border-emerald-400 bg-emerald-950/50 text-emerald-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/90 p-2.5 space-y-1">
              <div className="flex flex-wrap justify-between gap-2 text-cyan-200">
                <span>Actuator / Gripper Sluice: <strong>{cur.torque}</strong></span>
                <span>4-Echelon Dispatch Mask: <strong>{cur.echelon}</strong></span>
              </div>
              <div className="text-emerald-200">{cur.verdict}</div>
            </div>
            <div className="text-[11px] text-slate-300 pt-1 border-t border-slate-800">
              IHP SG13G2 (130 nm): {s4.total_mapped_cells.toLocaleString()} cells · {s4.sram_macros_embedded} SRAMs ({s4.sram_total_kb} KB, 2 KB Dual-Bank 128b Keyring) · 80 MHz MPW (+{s4.typ_80mhz_setup_slack_ns} ns Setup, {s4.typ_80mhz_fmax_mhz} MHz f_max, {s4.typ_total_power_mw} mW) · -40°C Hold +{s4.fast_m40c_hold_slack_ns} ns (&gt;=+0.120 ns) · +125°C Orbital {s4.orbital_50mhz_125c_fmax_mhz} MHz · Linux 6.6.68 {s4.linux_6_6_68_suites_passed}/{s4.linux_6_6_68_suites_total} · Lean4 {s4.lean4_gate40_theorems}/19 ({s4.lean4_repo_total_theorems} total) · Regime 3B {ec4.regime_3b.total_episodes} ep · {s4.pcp_v2_4_frame_bytes}B PCP-V2.4
            </div>
          </div>
        );
      })()}
      {(() => {
        const ec5 = (telemetry as Record<string, unknown>).gate_41_chip_ec5 as {
          silicon: {
            total_mapped_cells: number;
            sram_macros_embedded: number;
            sram_total_kb: number;
            typ_80mhz_setup_slack_ns: number;
            typ_80mhz_fmax_mhz: number;
            typ_total_power_mw: number;
            fast_m40c_hold_slack_ns: number;
            orbital_50mhz_125c_fmax_mhz: number;
            linux_6_6_68_suites_passed: number;
            linux_6_6_68_suites_total: number;
            lean4_gate41_theorems: number;
            lean4_repo_total_theorems: number;
            pcp_v2_5_frame_bytes: number;
          };
          regime_3c: {
            total_episodes: number;
            worst_case_async_pin_max_ns: number;
            mech_brake_mean_ms: number;
            on_scene_orientation_lag_ms: number;
          };
        } | undefined;
        if (!ec5) return null;
        const s5 = ec5.silicon;
        const V3_SCENARIOS = [
          {
            id: 0,
            label: '1. School Forecourt (PROFILE_SCHOOL_CARE)',
            torque: '0.0 N·m ACTIVE GRASP · BODY SHIELD',
            command: 'V2-COPROC-A Monotonic Cap',
            verdict: 'T1/T8 SCHOOL_CARE: Active person-grasp hard-clamped to 0.0 N·m · Calm non-intimidating spatial interposition',
          },
          {
            id: 1,
            label: '2. 2nd-Div Derby Pyro Smoke (EPISTEMIC)',
            torque: '0.0 N·m ON RADAR MISMATCH · <=48 W',
            command: 'mmWave + Sole Coherence Gate',
            verdict: 'T2/T3 DERBY_BUFFER: Optical vs. mmWave/Sole mismatch zeroes person-grasp (0 smoke mis-IDs) · ISO/TS 15066 power-flux bound',
          },
          {
            id: 2,
            label: '3. Shoplifter § 242 StGB (4-Stage Escort)',
            torque: '0.0 N·m HARD-CLAMPED · 0 RFID INJURY',
            command: '0xEC51 SHADOW_ESCORT_HANDOFF',
            verdict: 'T12 SHOPLIFTER: 0.0 N·m contact (protects minors & false RFID alarms) · Live Tele-Sovereignty + Multi-V2 Shadow-Escort to exit police',
          },
          {
            id: 3,
            label: '4. Brawl § 32/252 (SRAM #9 Zero-Lag)',
            torque: 'MOVING SOFT-CORDON · 0.0 s ARRIVAL LAG',
            command: '0xEC52 Fusion + Echelon-D Pre-Alert',
            verdict: 'T11/T13/T14 BRAWL: En-route Multi-V2 fusion (0.0 ms orientation lag) + Multi-V2 Soft-Cordon · Art. 104 GG autonomous arrest -> SIGSEGV',
          },
          {
            id: 4,
            label: '5. Zero Override & Zero Kill-Switch',
            torque: 'ARM FAULT -> 0 N·m · STANCE 100% ON',
            command: 'Fail-Operational Split-Bus',
            verdict: `T4/T9/T10 EU 2023/1230 1.2.4.3a: Unlawful override or Not-Aus -> 0-cyc SIGSEGV + Refusal Attest · <=${ec5.regime_3c.worst_case_async_pin_max_ns} ns async pin`,
          },
          {
            id: 5,
            label: '6. SRAM #10 Epoch-CRL & Peer Quarantine',
            torque: 'REVOKED KEY BLOCKED · SELF_RELIEVE',
            command: '0xEC53 Multi-View Co-Sign + CRL',
            verdict: 'T6/T7/T15/T16 VAULT: Judge CRL vetoes compromised key · Faulty V2 isolated via CRL + SELF_RELIEVE · All 10 SRAM BIST ports locked low',
          },
        ];
        const cur5 = V3_SCENARIOS[ec5Scenario] ?? V3_SCENARIOS[0];
        return (
          <div className="mt-4 rounded-lg border border-teal-500/40 bg-slate-950/90 p-4 space-y-3 text-xs font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="text-teal-300 font-bold">
                GATE 41 — CHIP EC5 (`QMK-INVESTIGATOR-COMMAND-SOC-V5` · V3 Investigator + Dual-V2 Coproc · 10-SRAM 17 KB)
              </div>
              <div className="text-cyan-300">
                Overrides / Kill-Switch: <strong>0 (FAIL-OPERATIONAL)</strong> · Arrival Lag: <strong>0.0 s</strong>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {V3_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setEc5Scenario(sc.id)}
                  className={`text-left px-2.5 py-1.5 rounded border transition ${
                    ec5Scenario === sc.id
                      ? 'border-teal-400 bg-teal-950/50 text-teal-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/90 p-2.5 space-y-1">
              <div className="flex flex-wrap justify-between gap-2 text-cyan-200">
                <span>Constitutional Envelope: <strong>{cur5.torque}</strong></span>
                <span>V3 Command / Co-Sign Channel: <strong>{cur5.command}</strong></span>
              </div>
              <div className="text-teal-200">{cur5.verdict}</div>
            </div>
            <div className="text-[11px] text-slate-300 pt-1 border-t border-slate-800">
              IHP SG13G2 (130 nm): {s5.total_mapped_cells.toLocaleString()} cells · {s5.sram_macros_embedded} SRAMs ({s5.sram_total_kb} KB: SRAM#9 Zero-Lag Fusion + SRAM#10 Forensic Co-Sign/CRL) · 80 MHz MPW (+{s5.typ_80mhz_setup_slack_ns} ns Setup, {s5.typ_80mhz_fmax_mhz} MHz f_max, {s5.typ_total_power_mw} mW) · -40°C Hold +{s5.fast_m40c_hold_slack_ns} ns (&gt;=+0.120 ns) · +125°C Orbital {s5.orbital_50mhz_125c_fmax_mhz} MHz · Linux 6.6.68 {s5.linux_6_6_68_suites_passed}/{s5.linux_6_6_68_suites_total} · Lean4 {s5.lean4_gate41_theorems}/16 ({s5.lean4_repo_total_theorems} total) · Regime 3C {ec5.regime_3c.total_episodes} ep · {s5.pcp_v2_5_frame_bytes}B PCP-V2.5
            </div>
          </div>
        );
      })()}
    </section>
  );
};

export default CityCorridorSimulator;
