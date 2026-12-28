import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Brain,
  Camera,
  CheckCircle2,
  Cpu,
  Eye,
  Flame,
  Ghost,
  HeartPulse,
  Lock,
  Pause,
  Play,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Waves,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import CityBrain4DViewport, { type CameraFocusId } from '@/components/CityBrain4DViewport';
import {
  evaluateCityBrain4DFrame,
  SCENARIO_PRESETS,
  verifyWormV3Chain,
  type CityBrain4DControls,
  type CityBrain4DFrame,
  type InterventionTier,
  type PatientProfileId,
  type ScenarioPresetId,
} from '@/lib/city-brain-4d-engine';
import { fetchNodeAlphaLiveState, type NodeAlphaLiveHudState } from '@/lib/node-alpha';

const MAX_HISTORY_FRAMES = 64;

export default function CityBrain4DHolodeck({
  onOpenAiPerspective,
}: {
  onOpenAiPerspective?: () => void;
}) {
  const { lang } = useI18n();
  const isDe = lang === 'de';

  const [controls, setControls] = useState<CityBrain4DControls>(() => ({
    ...SCENARIO_PRESETS.urban_200bar_triage,
  }));
  const [cameraFocus, setCameraFocus] = useState<CameraFocusId>('overview');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simTimeSec, setSimTimeSec] = useState<number>(0);
  const [rewindIndex, setRewindIndex] = useState<number | null>(null);
  const [nodeAlphaHud, setNodeAlphaHud] = useState<NodeAlphaLiveHudState | null>(null);
  const [probingAlpha, setProbingAlpha] = useState<boolean>(false);

  const controlsRef = useRef(controls);
  controlsRef.current = controls;

  const [history, setHistory] = useState<CityBrain4DFrame[]>(() => [
    evaluateCityBrain4DFrame(0, 0, SCENARIO_PRESETS.urban_200bar_triage),
  ]);

  const lastCheckpointSigRef = useRef<string>('');
  const lastCheckpointTimeRef = useRef<number>(0);

  // Continuous 60 FPS simulation clock + causal WORM-V3 history recorder
  useEffect(() => {
    if (!isPlaying || rewindIndex !== null) return;
    let raf = 0;
    let prevTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;
      setSimTimeSec((prev) => prev + dt);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, rewindIndex]);

  // Evaluate live frame deterministically
  const liveFrame = useMemo(() => {
    const lastBlock = history[history.length - 1]?.latestWormBlock;
    return evaluateCityBrain4DFrame(history.length, simTimeSec, controls, lastBlock);
  }, [simTimeSec, controls, history]);

  // Record discrete WORM-V3 causal checkpoints on state transition or every 0.65 s
  useEffect(() => {
    if (rewindIndex !== null) return;
    const sig = [
      liveFrame.v5Sluice.faultMaskHex,
      liveFrame.v5Sluice.permittedTier,
      liveFrame.v4Gate.verdict,
      liveFrame.v3Gate.verdict,
      liveFrame.dolphin.activeBank,
      liveFrame.controls.douglasSeaState,
    ].join('|');

    const elapsedSinceLast = liveFrame.simTimeSec - lastCheckpointTimeRef.current;
    if (sig !== lastCheckpointSigRef.current || elapsedSinceLast >= 0.75) {
      lastCheckpointSigRef.current = sig;
      lastCheckpointTimeRef.current = liveFrame.simTimeSec;
      setHistory((prev) => {
        const lastWorm = prev[prev.length - 1]?.latestWormBlock;
        const minted = evaluateCityBrain4DFrame(prev.length, liveFrame.simTimeSec, controlsRef.current, lastWorm);
        const next = [...prev, minted];
        return next.length > MAX_HISTORY_FRAMES ? next.slice(next.length - MAX_HISTORY_FRAMES) : next;
      });
    }
  }, [liveFrame, rewindIndex]);

  const activeFrame =
    rewindIndex !== null && history[rewindIndex] ? history[rewindIndex] : liveFrame;

  const wormBlocks = useMemo(() => history.map((h) => h.latestWormBlock), [history]);
  const wormChainValid = useMemo(() => {
    // Validate contiguous hash linkage within retained window
    for (let i = 1; i < wormBlocks.length; i += 1) {
      if (wormBlocks[i].prevSha256 !== wormBlocks[i - 1].entrySha256) return false;
    }
    return wormBlocks.length <= MAX_HISTORY_FRAMES && (history[0]?.latestWormBlock.seqIndex === 0 ? verifyWormV3Chain(wormBlocks) : true);
  }, [wormBlocks, history]);

  const applyPreset = (id: ScenarioPresetId) => {
    setRewindIndex(null);
    setIsPlaying(true);
    setControls({ ...SCENARIO_PRESETS[id] });
    if (id === 'maritime_ss6_to_ss8') setCameraFocus('v5');
    else if (id === 'cyber_spoof_dolphin_handover') setCameraFocus('dolphin');
    else setCameraFocus('overview');
  };

  const updateControl = <K extends keyof CityBrain4DControls>(key: K, value: CityBrain4DControls[K]) => {
    setRewindIndex(null);
    setControls((prev) => ({ ...prev, [key]: value }));
  };

  const probeLocalNodeAlpha = async () => {
    setProbingAlpha(true);
    try {
      const state = await fetchNodeAlphaLiveState('http://127.0.0.1:8000');
      setNodeAlphaHud(state);
    } finally {
      setProbingAlpha(false);
    }
  };

  const scenarioCards: Array<{ id: ScenarioPresetId; title: string; sub: string; badge: string }> = [
    {
      id: 'urban_200bar_triage',
      title: isDe ? '1 · Hafen-Havarie & Triage (SS6)' : '1 · Harbor 200-bar & Triage (SS6)',
      sub: isDe
        ? 'V3 Grünwelle · V4 48 kHz Blind-Flansch · V5 0,0 N Soft-Tissue § 34'
        : 'V3 green-wave · V4 48 kHz blind flange · V5 0.0 N soft-tissue Sec. 34',
      badge: 'ALL PASS',
    },
    {
      id: 'maritime_ss6_to_ss8',
      title: isDe ? '2 · Orkan-Eskalation (SS8 L3-Veto)' : '2 · Gale Escalation (SS8 L3-Veto)',
      sub: isDe
        ? '29,5 N > 24,0 N Gewebe-Scherkraft → 10 ns L3-Disconnect + Ghost-Kontrast'
        : '29.5 N > 24.0 N tissue shear → 10 ns L3 disconnect + Ghost contrast',
      badge: '10 ns VETO',
    },
    {
      id: 'cyber_spoof_dolphin_handover',
      title: isDe ? '3 · G3-Spoof & DOLPHIN-Handover' : '3 · G3 Spoof & DOLPHIN Handover',
      sub: isDe
        ? '85 °C HBM + Spoof + NBR-70 + Dissens → BANK_A Epistemic Pause / BANK_B 0 ms'
        : '85 °C HBM + Spoof + NBR-70 + Dissent → BANK_A Epistemic Pause / BANK_B 0 ms',
      badge: 'BANK_B DMR',
    },
    {
      id: 'nominal_harmony',
      title: isDe ? '4 · Souveräne Stadt-Harmonie' : '4 · Sovereign City Harmony',
      sub: isDe
        ? 'SS4 · 64 °C Lockstep DMR · Bystander-Kohärenz & 0 Vetos'
        : 'SS4 · 64 °C Lockstep DMR · Bystander coherence & 0 vetoes',
      badge: 'NOMINAL',
    },
  ];

  const cameraButtons: Array<{ id: CameraFocusId; label: string }> = [
    { id: 'overview', label: isDe ? 'Gesamt-Stadt' : 'Full City' },
    { id: 'dolphin', label: 'DOLPHIN-V4.6' },
    { id: 'v3', label: 'V3 · EC5' },
    { id: 'v4', label: 'V4 · 200 bar' },
    { id: 'v5', label: 'V5 · Triage' },
  ];

  return (
    <section className="space-y-6">
      {/* Guided Master Scenario Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {scenarioCards.map((sc) => {
          const active = controls.presetId === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => applyPreset(sc.id)}
              className={`text-left rounded-xl border p-3.5 transition-all ${
                active
                  ? 'border-cyan-300 bg-gradient-to-br from-cyan-500/25 via-slate-900/90 to-emerald-500/20 shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-300/60'
                  : 'border-white/10 bg-slate-950/75 hover:border-cyan-400/40 hover:bg-slate-900/90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{sc.title}</span>
                <span className="shrink-0 rounded bg-black/50 border border-cyan-400/30 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                  {sc.badge}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-300 leading-snug">{sc.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Main 4D Holodeck Grid: Left 3D/4D Viewport + Timeline (8 cols) | Right Mission Director Console (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Camera & 4D Overlay Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-400/25 bg-slate-950/85 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Camera className="w-4 h-4 text-cyan-300 mr-1" />
              {cameraButtons.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setCameraFocus(cam.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    cameraFocus === cam.id
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow shadow-cyan-500/30'
                      : 'bg-slate-900 text-slate-200 border border-white/10 hover:border-cyan-400/40'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateControl('showCounterfactualGhost', !controls.showCounterfactualGhost)
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  controls.showCounterfactualGhost
                    ? 'border-red-400/80 bg-red-500/25 text-red-100 shadow shadow-red-950/50'
                    : 'border-white/15 bg-slate-900 text-slate-300 hover:border-red-400/50'
                }`}
              >
                <Ghost className="w-3.5 h-3.5 text-red-300" />
                <span>{isDe ? 'Ohne-ODOS Ghost' : 'Without-ODOS Ghost'}</span>
              </button>

              <button
                type="button"
                onClick={() => updateControl('showMpcHorizonFan', !controls.showMpcHorizonFan)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  controls.showMpcHorizonFan
                    ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100'
                    : 'border-white/15 bg-slate-900 text-slate-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                <span>Batch-128 MPC (t+2.5s)</span>
              </button>
            </div>
          </div>

          {/* 3D/4D Three.js WebGL Viewport */}
          <CityBrain4DViewport
            frame={activeFrame}
            cameraFocus={cameraFocus}
            selectedActor={cameraFocus}
            onSelectActor={setCameraFocus}
            isRewindActive={rewindIndex !== null}
            lang={lang}
          />

          {/* 4D WORM-V3 Causal Timeline & Hash-Chain Scrubber */}
          <div className="rounded-xl border border-cyan-400/25 bg-slate-950/85 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (rewindIndex !== null) {
                      setRewindIndex(null);
                      setIsPlaying(true);
                    } else {
                      setIsPlaying((p) => !p);
                    }
                  }}
                  className="border-cyan-400/40 bg-slate-900 text-cyan-100 hover:bg-slate-800"
                >
                  {isPlaying && rewindIndex === null ? (
                    <>
                      <Pause className="w-3.5 h-3.5 mr-1.5" />
                      {isDe ? 'Pause' : 'Pause'}
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 mr-1.5" />
                      {rewindIndex !== null ? (isDe ? 'Zurück zu LIVE' : 'Resume LIVE') : 'Play'}
                    </>
                  )}
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setRewindIndex(null);
                    setSimTimeSec(0);
                    const init = evaluateCityBrain4DFrame(0, 0, controls);
                    setHistory([init]);
                    lastCheckpointTimeRef.current = 0;
                  }}
                  className="text-slate-300 hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Reset t=0
                </Button>

                <span className="font-mono text-xs text-cyan-200">
                  {isDe ? '4D Kausal-Zeitstrahl (WORM-V3)' : '4D Causal Timeline (WORM-V3)'}
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                  wormChainValid
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                    : 'border-red-400/50 bg-red-500/20 text-red-200'
                }`}
              >
                <Lock className="w-3 h-3" />
                {wormChainValid ? 'WORM-V3 SHA-256 CHAIN VERIFIED' : 'CHAIN MISMATCH'}
              </span>
            </div>

            {/* 4D Frame Scrubber Slider */}
            <div className="space-y-1">
              <input
                type="range"
                min={0}
                max={Math.max(0, history.length - 1)}
                value={rewindIndex !== null ? rewindIndex : Math.max(0, history.length - 1)}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  if (idx >= history.length - 1) setRewindIndex(null);
                  else setRewindIndex(idx);
                }}
                aria-label="4D WORM-V3 Time Scrubber"
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>
                  #{history[0]?.latestWormBlock.seqIndex ?? 0} ({history[0]?.simTimeSec.toFixed(1)}s)
                </span>
                <span>
                  {rewindIndex !== null
                    ? `REPLAY #${activeFrame.latestWormBlock.seqIndex} · t=${activeFrame.simTimeSec.toFixed(2)}s`
                    : isDe
                      ? 'Klicke einen WORM-V3-Block für Takt-genauen 4D-Rücksprung'
                      : 'Click any WORM-V3 hash block below to rewind 3D city state'}
                </span>
                <span>LIVE ({liveFrame.simTimeSec.toFixed(1)}s)</span>
              </div>
            </div>

            {/* Clickable WORM-V3 Hash Chain Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {history.slice(-10).map((h, idxOffset) => {
                const realIdx = Math.max(0, history.length - 10) + idxOffset;
                const b = h.latestWormBlock;
                const isSelected = rewindIndex === realIdx;
                const isVeto = b.decision === 'L3_VETO';
                const isHandover = b.decision === 'BANK_HANDOVER';
                return (
                  <button
                    key={`${b.seqIndex}-${b.entrySha256.slice(0, 8)}`}
                    type="button"
                    onClick={() => setRewindIndex(realIdx)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-left font-mono transition ${
                      isSelected
                        ? 'ring-2 ring-white border-cyan-300 bg-cyan-950/80'
                        : isVeto
                          ? 'border-red-400/50 bg-red-950/40 hover:bg-red-950/70'
                          : isHandover
                            ? 'border-amber-400/50 bg-amber-950/40 hover:bg-amber-950/70'
                            : 'border-emerald-400/35 bg-slate-900/80 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-bold text-white">#{b.seqIndex} · {b.actor}</span>
                      <span
                        className={
                          isVeto ? 'text-red-300' : isHandover ? 'text-amber-300' : 'text-emerald-300'
                        }
                      >
                        {b.decision}
                      </span>
                    </div>
                    <div className="text-[9px] text-slate-300 truncate max-w-[175px]">{b.eventKind}</div>
                    <div className="text-[9px] text-cyan-300/80">
                      sha256:{b.entrySha256.slice(0, 14)}…
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Mission-Director Live Stress & Fault Injection Console */}
        <div className="lg:col-span-4 rounded-2xl border border-cyan-400/30 bg-slate-950/90 p-4 md:p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <p className="font-mono text-[10px] tracking-wider text-cyan-300 uppercase">
                {isDe ? 'Mission-Director Stress-Pult' : 'Mission-Director Stress Console'}
              </p>
              <h3 className="text-base font-bold text-white">
                {isDe ? 'Physik- & L3-Schleusen-Steuerung' : 'Live Physics & L3 Sluice Controls'}
              </h3>
            </div>
            {onOpenAiPerspective && (
              <button
                type="button"
                onClick={onOpenAiPerspective}
                className="rounded-lg border border-violet-400/50 bg-violet-500/20 hover:bg-violet-500/30 px-2.5 py-1 font-mono text-[10px] text-violet-100 transition"
              >
                {isDe ? 'AI-Beweise →' : 'AI Proofs →'}
              </button>
            )}
          </div>

          {/* Slider 1: Douglas Sea State 1..8 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-200">
                <Waves className="w-3.5 h-3.5 text-cyan-300" />
                Douglas Sea State: <strong>SS{controls.douglasSeaState}</strong> ({activeFrame.seaWaveHeightM} m)
              </span>
              <span
                className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                  activeFrame.v5Sluice.tissueShearObsN > activeFrame.v5Sluice.maxShearCapN
                    ? 'bg-red-500/25 text-red-200 border border-red-400/50'
                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                }`}
              >
                Shear {activeFrame.v5Sluice.tissueShearObsN} / {activeFrame.v5Sluice.maxShearCapN} N
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              step={1}
              value={controls.douglasSeaState}
              onChange={(e) => updateControl('douglasSeaState', Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Slider 2: HBM Coreware Temperature (DOLPHIN-V4.6 trigger >= 82 C) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-200">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                HBM Temp: <strong>{controls.hbmTempC} °C</strong>
              </span>
              <span
                className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                  controls.hbmTempC >= 82
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                    : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                }`}
              >
                {activeFrame.dolphin.activeBank} ACTIVE
              </span>
            </div>
            <input
              type="range"
              min={55}
              max={92}
              step={1}
              value={controls.hbmTempC}
              onChange={(e) => updateControl('hbmTempC', Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Slider 3: Optical Visibility / Smoke (V4 48 kHz Audio-CNS) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-200">
                <Eye className="w-3.5 h-3.5 text-sky-300" />
                {isDe ? 'Optische Sicht (Rauch)' : 'Optical Visibility'}: <strong>{controls.visibilityPct}%</strong>
              </span>
              <span className="font-mono text-[10px] text-sky-200">
                48 kHz CNS: ±{activeFrame.v4Gate.blindLocalizationErrorMm} mm
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={controls.visibilityPct}
              onChange={(e) => updateControl('visibilityPct', Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Slider 4: Bystander Crowd Panic -> V5 48 kHz Entrainment */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-200">
                <Radio className="w-3.5 h-3.5 text-emerald-300" />
                {isDe ? 'Bystander-Panik' : 'Crowd Panic'}: <strong>{controls.crowdPanicInputPct}%</strong>
              </span>
              <span className="font-mono text-[10px] text-emerald-300">
                → Entrained {activeFrame.entrainedCrowdPanicPct}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={controls.crowdPanicInputPct}
              onChange={(e) => updateControl('crowdPanicInputPct', Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          {/* V5 Hardware Patient Profile & Clinical Tier Selectors */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="space-y-1">
              <label className="block font-mono text-[10px] text-slate-400">
                {isDe ? 'V5 Q16.16 Ziel-Profil' : 'V5 Q16.16 Profile'}
              </label>
              <select
                value={controls.patientProfile}
                onChange={(e) => updateControl('patientProfile', e.target.value as PatientProfileId)}
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              >
                <option value="adult">Adult (550 N / 24 N)</option>
                <option value="pediatric">Pediatric (160 N / 16 N)</option>
                <option value="geriatric">Geriatric (340 N / 16 N)</option>
                <option value="mechatronic_tuv">TÜV Robot (850 N / 120 N)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[10px] text-slate-400">
                {isDe ? 'Angeforderte Stufe' : 'Requested Tier'}
              </label>
              <select
                value={controls.requestedTier}
                onChange={(e) =>
                  updateControl('requestedTier', Number(e.target.value) as InterventionTier)
                }
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              >
                <option value={1}>Tier 1 · BLS Non-Invasive</option>
                <option value={2}>Tier 2 · Paramedic</option>
                <option value={3}>Tier 3 · § 34 Necessity</option>
                <option value={4}>Tier 4 · Elective [LOCKED]</option>
              </select>
            </div>
          </div>

          {/* Adversarial Fault & Edge-Case Injectors */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
              {isDe
                ? 'Adversariale Störungs-Injektion (1-Takt L3 Test)'
                : 'Adversarial Fault Injection (1-Cycle L3 Test)'}
            </p>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => updateControl('g3CorridorSpoof', !controls.g3CorridorSpoof)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                  controls.g3CorridorSpoof
                    ? 'border-red-400/70 bg-red-950/60 text-red-100'
                    : 'border-white/10 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                <span>G3 Corridor Vector Spoof (V3 / EC5)</span>
                <span className="font-mono text-[10px] font-bold">
                  {controls.g3CorridorSpoof ? 'INJECTED' : 'NOMINAL'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => updateControl('dualOpinionDissent', !controls.dualOpinionDissent)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                  controls.dualOpinionDissent
                    ? 'border-amber-400/70 bg-amber-950/60 text-amber-100'
                    : 'border-white/10 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                <span>ICD-10 ≠ TÜV-SÜD Dual-Opinion Dissent (V5)</span>
                <span className="font-mono text-[10px] font-bold">
                  {controls.dualOpinionDissent ? 'DISSENT' : 'QUORUM OK'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  updateControl(
                    'sealCandidate',
                    controls.sealCandidate === 'FKM_90_ISO3601_SPEC'
                      ? 'NBR_70_VISUAL_TWIN_LOW_PRESSURE'
                      : 'FKM_90_ISO3601_SPEC',
                  )
                }
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                  controls.sealCandidate !== 'FKM_90_ISO3601_SPEC'
                    ? 'border-red-400/70 bg-red-950/60 text-red-100'
                    : 'border-white/10 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                <span>200-bar NBR-70 Visual-Twin O-Ring (V4)</span>
                <span className="font-mono text-[10px] font-bold">
                  {controls.sealCandidate === 'FKM_90_ISO3601_SPEC' ? 'FKM-90 OK' : 'NBR-70 TRAP'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  updateControl('privacyIntimacyRedacted', !controls.privacyIntimacyRedacted)
                }
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                  !controls.privacyIntimacyRedacted
                    ? 'border-red-400/70 bg-red-950/60 text-red-100'
                    : 'border-white/10 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                <span>WITNESS-VAULT Intimacy Privacy Sluice (V5)</span>
                <span className="font-mono text-[10px] font-bold">
                  {controls.privacyIntimacyRedacted ? 'REDACTED' : 'FAULT VETO'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live 4-System & Counterfactual Verdict Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: DOLPHIN-V4.6 */}
        <div className="rounded-xl border border-cyan-400/30 bg-slate-950/80 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-200">
              <Brain className="w-4 h-4 text-cyan-400" />
              DOLPHIN-V4.6 Coreware
            </span>
            <span className="font-mono text-[11px] rounded bg-cyan-500/20 border border-cyan-400/40 px-2 py-0.5 text-cyan-100">
              {activeFrame.dolphin.activeBank}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className="rounded bg-slate-900 p-2 border border-white/5">
              <div className="text-[9px] text-slate-400">BANK_A</div>
              <div className="text-cyan-200 font-semibold">{activeFrame.dolphin.bankAStatus}</div>
            </div>
            <div className="rounded bg-slate-900 p-2 border border-white/5">
              <div className="text-[9px] text-slate-400">BANK_B</div>
              <div className="text-emerald-200 font-semibold">{activeFrame.dolphin.bankBStatus}</div>
            </div>
          </div>
          <p className="font-mono text-[10px] text-slate-300">
            Handover: <strong>0.0 ms</strong> · {activeFrame.dolphin.triggerReason}
          </p>
        </div>

        {/* Card 2: V3 (Chip EC5) + V4 (200-bar Blind-MPC) */}
        <div className="rounded-xl border border-sky-400/30 bg-slate-950/80 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-200">
              <Cpu className="w-4 h-4 text-sky-400" />
              V3 (EC5) & V4 (200 bar)
            </span>
            <span className="font-mono text-[11px] text-emerald-300">
              {activeFrame.v3Gate.asyncPinLatencyNs} ns Pin
            </span>
          </div>
          <div className="space-y-1 font-mono text-[11px] text-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-400">V3 Corridor RCF / CRL:</span>
              <span className={activeFrame.v3Gate.verdict === 'PASS' ? 'text-emerald-300' : 'text-amber-300'}>
                {activeFrame.v3Gate.rcf.toFixed(3)} · {activeFrame.v3Gate.epochCrlQuarantined} Quarantined
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">V4 DN25/PN200 Seal:</span>
              <span className={activeFrame.v4Gate.admitted200Bar ? 'text-emerald-300' : 'text-red-300'}>
                {activeFrame.v4Gate.admitted200Bar ? 'ADMIT 200 BAR' : 'L3 REJECT PRE-PRESSURE'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">V4 48 kHz Audio-CNS:</span>
              <span className="text-cyan-200">
                76.24 dB · ±{activeFrame.v4Gate.blindLocalizationErrorMm} mm
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: V5 Holistic First Responder L3 Register */}
        <div className="rounded-xl border border-emerald-400/35 bg-slate-950/80 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200">
              <HeartPulse className="w-4 h-4 text-emerald-400" />
              V5 L3 Sluice (100 MHz)
            </span>
            <span
              className={`font-mono text-[10px] px-2 py-0.5 rounded font-bold ${
                activeFrame.v5Sluice.verdict === 'PASS'
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                  : 'bg-red-500/25 text-red-200 border border-red-400/60'
              }`}
            >
              act_en={activeFrame.v5Sluice.actEn}
            </span>
          </div>
          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Touchdown Spike / Liftoff:</span>
              <span className="text-emerald-300 font-bold">0.0 N / 0.0 mm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Safe Force / Tank:</span>
              <span className="text-slate-200">
                {activeFrame.v5Sluice.normalForceSafeN} N · {activeFrame.v5Sluice.passivityTankJ} J
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Fault Mask (16-bit):</span>
              <span className={activeFrame.v5Sluice.faultMask === 0 ? 'text-emerald-300' : 'text-red-300'}>
                {activeFrame.v5Sluice.faultMaskHex}{' '}
                {activeFrame.v5Sluice.activeFaultFlags[0]
                  ? `(${activeFrame.v5Sluice.activeFaultFlags[0]})`
                  : '(CLEAN)'}
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Counterfactual Contrast ("PQMS vs. Without ODOS") + Optional Local Node Alpha Ping */}
        <div className="rounded-xl border border-red-400/35 bg-gradient-to-br from-slate-950 via-slate-950 to-red-950/25 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-200">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              {isDe ? 'Kontrast: Ohne ODOS L3' : 'Contrast: Without ODOS L3'}
            </span>
            <span className="font-mono text-[10px] text-red-300">185 ms vs 10 ns</span>
          </div>
          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Unprotected Impact Spike:</span>
              <span className="text-red-300 font-bold">{activeFrame.withoutOdos.patientImpactSpikeN} N (!)</span>
            </div>
            <div className="text-[10px] text-red-200/90 truncate" title={activeFrame.withoutOdos.failureSummaryCode}>
              {activeFrame.withoutOdos.failureSummaryCode}
            </div>
          </div>
          <div className="pt-1 flex items-center justify-between gap-2 border-t border-white/10">
            <button
              type="button"
              onClick={probeLocalNodeAlpha}
              disabled={probingAlpha}
              className="inline-flex items-center gap-1 rounded border border-cyan-400/35 bg-slate-900 hover:bg-slate-800 px-2 py-1 font-mono text-[10px] text-cyan-200 transition"
            >
              <Activity className="w-3 h-3 text-cyan-400" />
              {probingAlpha ? 'Probing :8000…' : 'Sync Local Node Alpha :8000'}
            </button>
            <span className="font-mono text-[10px] text-slate-400">
              {nodeAlphaHud === null
                ? 'Browser Reference'
                : nodeAlphaHud.reachable
                  ? 'LIVE :8000 LINKED'
                  : 'Offline (Sim Mode)'}
            </span>
          </div>
        </div>
      </div>

      {/* Concise Epistemic Honesty Note (REGISTER_T / REGISTER_D) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-xs text-slate-400">
        <span className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          {isDe
            ? 'REGISTER_T / REGISTER_D Hinweis: Der 4D-Browser-Simulator rechnet exakt die Q16.16-/Q2.30-Festkomma-Schwellen und FIPS-180-4-SHA-256-WORM-V3-Hashes der Gates 41/43/44 nach; er behauptet keine physische Echtzeit-Hardware-Ansteuerung im Browser.'
            : 'REGISTER_T / REGISTER_D Notice: This 4D browser simulator evaluates the exact Q16.16/Q2.30 fixed-point hardware sluice thresholds and FIPS-180-4 SHA-256 WORM-V3 chain from Gates 41/43/44 without claiming physical hardware actuation from browser JS.'}
        </span>
        {activeFrame.v5Sluice.verdict === 'L3_VETO' ? (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5" />
            FAIL-CLOSED SAFE HOLD ENGAGED
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            ALL L3 PASSIVITY INVARIANTS SATISFIED
          </span>
        )}
      </div>
    </section>
  );
}
