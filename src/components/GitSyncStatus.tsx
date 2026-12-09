import { GitBranch, ExternalLink, Info } from 'lucide-react';
import repository from 'virtual:repository-status';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

const copy = {
  en: { title: 'GitHub sync · app snapshot', commit: 'Commit', time: 'Commit timestamp', available: 'Commit available in this app', unavailable: 'Repository metadata unavailable', note: 'Snapshot captured when this app is built. Commit time is not sync time; live GitHub synchronization status is not verified.', open: 'View commit on GitHub' },
  de: { title: 'GitHub-Abgleich · Stand dieser App', commit: 'Commit', time: 'Commit-Zeitstempel', available: 'Commit in dieser App vorhanden', unavailable: 'Repository-Informationen nicht verfügbar', note: 'Stand beim Erstellen dieser App. Commit-Zeit ist nicht Abgleichzeit; der Live-Synchronisierungsstatus mit GitHub ist nicht verifiziert.', open: 'Commit auf GitHub ansehen' },
  zh: { title: 'GitHub 同步 · 应用快照', commit: '提交', time: '提交时间戳', available: '此应用中已包含该提交', unavailable: '仓库信息不可用', note: '快照在应用构建时记录。提交时间并非同步时间；GitHub 实时同步状态未经验证。', open: '在 GitHub 查看提交' },
};

export default function GitSyncStatus() {
  const { lang } = useI18n();
  const text = copy[lang];
  const timestamp = repository.committedAt
    ? new Date(repository.committedAt).toISOString().replace('T', ' ').replace('.000Z', ' UTC')
    : '—';

  return (
    <section aria-label={text.title} className="node-alpha border-y border-border bg-background text-foreground">
      <div className="container mx-auto px-4 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><GitBranch className="h-4 w-4 text-primary" aria-hidden="true" />{text.title}</h2>
          <span className="text-sm text-primary">{repository.status === 'available' ? text.available : text.unavailable}</span>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <div className="min-w-0"><dt className="text-muted-foreground">{text.commit}</dt><dd className="font-mono break-all">{repository.commit ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">{text.time}</dt><dd><time dateTime={repository.committedAt ?? undefined}>{timestamp}</time></dd></div>
          {repository.commit && <div className="self-end"><Button asChild variant="outline" size="sm"><a href={`https://github.com/NathaliaLietuvaite/quantum-city-brain-nexus/commit/${repository.commit}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />{text.open}</a></Button></div>}
        </dl>
        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><Info className="h-4 w-4 shrink-0" aria-hidden="true" />{text.note}</p>
      </div>
    </section>
  );
}