export type EpistemicRegister = 'M' | 'D' | 'T' | 'I';
export type TruthLensFilter = 'ALL' | EpistemicRegister;
export type MissionSectorId = 'labs' | 'evidence' | 'vision';

export interface MissionTabMeta {
  id: string;
  sector: MissionSectorId;
  navKey: string;
  registers: readonly EpistemicRegister[];
  simStatus?: 'LIVE' | 'NEXT';
  simCode?: string;
}

export interface MissionSectorMeta {
  id: MissionSectorId;
  indexRoman: 'I' | 'II' | 'III';
  titleKey: string;
  subtitleKey: string;
  defaultTab: string;
  accentClass: string;
}

export const MISSION_CONTROL_SECTORS: readonly MissionSectorMeta[] = [
  {
    id: 'labs',
    indexRoman: 'I',
    titleKey: 'mc.sector.labs.title',
    subtitleKey: 'mc.sector.labs.sub',
    defaultTab: 'holodeck',
    accentClass: 'from-cyan-500/25 to-emerald-500/20 border-cyan-400/50',
  },
  {
    id: 'vision',
    indexRoman: 'II',
    titleKey: 'mc.sector.vision.title',
    subtitleKey: 'mc.sector.vision.sub',
    defaultTab: 'ai-perspective',
    accentClass: 'from-violet-500/25 to-cyan-500/20 border-violet-400/45',
  },
  {
    id: 'evidence',
    indexRoman: 'III',
    titleKey: 'mc.sector.evidence.title',
    subtitleKey: 'mc.sector.evidence.sub',
    defaultTab: 'fleet',
    accentClass: 'from-emerald-500/25 to-sky-500/20 border-emerald-400/45',
  },
] as const;

/**
 * Focused post-Gate-44 Sovereign Demonstrator architecture:
 * 4 high-signal modules partitioned cleanly across 3 sectors.
 */
export const MISSION_CONTROL_TABS: readonly MissionTabMeta[] = [
  {
    id: 'holodeck',
    sector: 'labs',
    navKey: 'nav.holodeck',
    registers: ['T', 'D', 'M'],
    simStatus: 'LIVE',
    simCode: '4D · WEBGL · L3',
  },
  {
    id: 'ai-perspective',
    sector: 'vision',
    navKey: 'nav.aiPerspective',
    registers: ['T', 'D', 'I'],
    simStatus: 'LIVE',
    simCode: 'LEAN 4 · LLMS.TXT',
  },
  {
    id: 'fleet',
    sector: 'evidence',
    navKey: 'nav.fleet',
    registers: ['M', 'D', 'T'],
    simStatus: 'LIVE',
    simCode: 'V3 · V4 · V5 · V4.6',
  },
  {
    id: 'alpha',
    sector: 'evidence',
    navKey: 'nav.alpha',
    registers: ['M', 'D', 'T'],
    simStatus: 'LIVE',
    simCode: 'Q2.30 · VCD',
  },
] as const;

export const TAB_META_BY_ID: Readonly<Record<string, MissionTabMeta>> = Object.fromEntries(
  MISSION_CONTROL_TABS.map((tab) => [tab.id, tab]),
);

export const TAB_REGISTERS_MAP: Readonly<Record<string, readonly EpistemicRegister[]>> = Object.fromEntries(
  MISSION_CONTROL_TABS.map((tab) => [tab.id, tab.registers]),
);

export function getSectorForTab(tabId: string): MissionSectorId {
  return TAB_META_BY_ID[tabId]?.sector ?? 'labs';
}

export function getTabMeta(tabId: string): MissionTabMeta | undefined {
  return TAB_META_BY_ID[tabId];
}

export function getTabsBySector(sector: MissionSectorId): readonly MissionTabMeta[] {
  return MISSION_CONTROL_TABS.filter((tab) => tab.sector === sector);
}

export function tabMatchesTruthFilter(tabId: string, filter: TruthLensFilter): boolean {
  if (filter === 'ALL') return true;
  const meta = TAB_META_BY_ID[tabId];
  return meta ? meta.registers.includes(filter) : false;
}

export function getPrimaryRegister(registers: readonly EpistemicRegister[]): EpistemicRegister {
  if (registers.includes('M')) return 'M';
  if (registers.includes('T')) return 'T';
  if (registers.includes('D')) return 'D';
  return 'I';
}

export function countTabsByRegister(): Record<EpistemicRegister, number> {
  const counts: Record<EpistemicRegister, number> = { M: 0, D: 0, T: 0, I: 0 };
  for (const tab of MISSION_CONTROL_TABS) {
    for (const reg of tab.registers) {
      counts[reg] += 1;
    }
  }
  return counts;
}

/**
 * Samples a run-length encoded Verilator VCD track [[cycle, value], ...] at an exact clock cycle.
 */
export function sampleVcdTrackAtCycle<T>(
  runs: ReadonlyArray<readonly [number, T]>,
  cycle: number,
): T | undefined {
  if (runs.length === 0) return undefined;
  let value = runs[0][1];
  for (let i = 0; i < runs.length; i += 1) {
    if (runs[i][0] <= cycle) {
      value = runs[i][1];
    } else {
      break;
    }
  }
  return value;
}
