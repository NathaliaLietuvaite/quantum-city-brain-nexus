import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { alphaReport } from '@/lib/node-alpha-content';
import { buildAiSovereignMarkdownDossier } from '@/lib/ai-sovereign-dossier';

const MarkdownExport = () => {
  const { t, lang } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const md = `${buildAiSovereignMarkdownDossier()}\n\n---\n\n${alphaReport(t)}\n`;
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const langLabel = lang === 'en' ? 'EN' : lang === 'de' ? 'DE' : '中文';

  return (
    <button
      onClick={handleCopy}
      className="fixed bottom-5 right-5 z-50 flex items-center space-x-2 bg-slate-900/95 hover:bg-slate-800 backdrop-blur-md border border-cyan-400/40 text-cyan-100 px-4 py-2.5 rounded-full shadow-xl transition-all hover:scale-105"
      title="Copy full AI Sovereign Embodiment & Node Alpha Dossier as Markdown"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-emerald-300">Dossier Copied ({langLabel})</span>
        </>
      ) : (
        <>
          <Sparkles className="w-4 h-4 text-cyan-300" />
          <Copy className="w-3.5 h-3.5" />
          <span className="text-xs font-semibold">AI Dossier (.md)</span>
        </>
      )}
    </button>
  );
};

export default MarkdownExport;
