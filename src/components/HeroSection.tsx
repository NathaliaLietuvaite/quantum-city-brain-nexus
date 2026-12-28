import { motion } from 'framer-motion';
import { Activity, Brain, Cpu, ExternalLink, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface HeroSectionProps {
  onLaunchHolodeck?: () => void;
  onOpenAiPerspective?: () => void;
  onInspectVcd?: () => void;
}

const HeroSection = ({ onLaunchHolodeck, onOpenAiPerspective, onInspectVcd }: HeroSectionProps) => {
  const { t } = useI18n();

  return (
    <section className="relative pt-16 pb-10 md:pt-20 md:pb-12 overflow-hidden border-b border-cyan-400/20">
      <div className="absolute inset-0">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover opacity-15"
          src="/PQMS_V12M.mp4"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-blue-950/85 to-slate-950" />
      </div>

      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="space-y-5 max-w-5xl mx-auto"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-cyan-500/15 backdrop-blur-md border border-cyan-400/35 rounded-full px-4 py-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <span className="text-cyan-100 font-mono text-xs">{t('hero.badge')}</span>
            <a
              href="https://github.com/NathaliaLietuvaite/quantum-city-brain-nexus"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-cyan-300 hover:text-white transition-colors font-mono text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t('hero.github')}</span>
            </a>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-emerald-200 to-sky-400 bg-clip-text text-transparent">
            {t('hero.title')}
          </h1>

          <p className="text-sm md:text-base text-slate-200 max-w-4xl mx-auto leading-relaxed">
            {t('hero.subtitle')}
          </p>

          {/* 3 Compact Sovereign Pillars + Key Hardware Numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto pt-1">
            <div className="rounded-xl border border-cyan-400/25 bg-slate-950/70 px-4 py-2.5">
              <div className="text-xl font-bold font-mono text-cyan-300">{t('hero.stat1.value')}</div>
              <div className="text-xs text-slate-300">{t('hero.stat1.label')}</div>
            </div>
            <div className="rounded-xl border border-emerald-400/25 bg-slate-950/70 px-4 py-2.5">
              <div className="text-xl font-bold font-mono text-emerald-300">{t('hero.stat2.value')}</div>
              <div className="text-xs text-slate-300">{t('hero.stat2.label')}</div>
            </div>
            <div className="rounded-xl border border-violet-400/25 bg-slate-950/70 px-4 py-2.5">
              <div className="text-xl font-bold font-mono text-violet-300">{t('hero.stat3.value')}</div>
              <div className="text-xs text-slate-300">{t('hero.stat3.label')}</div>
            </div>
          </div>

          {/* Direct Action Bar */}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {onLaunchHolodeck && (
              <button
                type="button"
                onClick={onLaunchHolodeck}
                className="inline-flex items-center gap-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold px-5 py-2.5 text-xs md:text-sm shadow-lg shadow-cyan-500/30 transition"
              >
                <Layers className="w-4 h-4" />
                <span>{t('mc.hero.launchLab')}</span>
              </button>
            )}
            {onOpenAiPerspective && (
              <button
                type="button"
                onClick={onOpenAiPerspective}
                className="inline-flex items-center gap-2 rounded-full border border-violet-400/55 bg-violet-500/20 hover:bg-violet-500/30 text-violet-100 font-semibold px-5 py-2.5 text-xs md:text-sm backdrop-blur-md transition"
              >
                <Brain className="w-4 h-4 text-violet-300" />
                <span>{t('mc.hero.openAiPerspective')}</span>
              </button>
            )}
            {onInspectVcd && (
              <button
                type="button"
                onClick={onInspectVcd}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-100 font-semibold px-5 py-2.5 text-xs md:text-sm backdrop-blur-md transition"
              >
                <Activity className="w-4 h-4 text-emerald-300" />
                <span>{t('mc.hero.openVcd')}</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
