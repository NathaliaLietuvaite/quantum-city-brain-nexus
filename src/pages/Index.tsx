import { useState } from 'react';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import HeroSection from '@/components/HeroSection';
import CityBrain4DHolodeck from '@/components/CityBrain4DHolodeck';
import AiSovereignPerspectiveSection from '@/components/AiSovereignPerspectiveSection';
import SovereignFleetSection from '@/components/SovereignFleetSection';
import NodeAlphaSection from '@/components/NodeAlphaSection';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import MarkdownExport from '@/components/MarkdownExport';
import MissionControlNav from '@/components/MissionControlNav';
import { RegisterBadgeBar, TAB_REGISTERS, TRUTH_LENS_STAGE_FRAME } from '@/components/RegisterBadge';
import {
  getPrimaryRegister,
  getSectorForTab,
  MISSION_CONTROL_SECTORS,
  type MissionSectorId,
  type TruthLensFilter,
} from '@/lib/mission-control';
import { useI18n } from '@/lib/i18n';
import GitSyncStatus from '@/components/GitSyncStatus';

const Index = () => {
  const [activeSector, setActiveSector] = useState<MissionSectorId>('labs');
  const [activeSection, setActiveSection] = useState<string>('holodeck');
  const [showAllTabs, setShowAllTabs] = useState<boolean>(true);
  const [truthLensEnabled, setTruthLensEnabled] = useState<boolean>(false);
  const [truthFilter, setTruthFilter] = useState<TruthLensFilter>('ALL');
  const { t } = useI18n();

  const selectTab = (tabId: string) => {
    setActiveSection(tabId);
    setActiveSector(getSectorForTab(tabId));
  };

  const selectSector = (sector: MissionSectorId) => {
    setShowAllTabs(false);
    setActiveSector(sector);
    if (getSectorForTab(activeSection) !== sector) {
      const target = MISSION_CONTROL_SECTORS.find((s) => s.id === sector)?.defaultTab ?? 'holodeck';
      setActiveSection(target);
    }
  };

  const scrollToElement = (elementId: string) => {
    requestAnimationFrame(() => {
      document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const activeRegisters = TAB_REGISTERS[activeSection] ?? (['T'] as const);
  const primaryRegister = getPrimaryRegister(activeRegisters);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white">
      <LanguageSwitcher
        truthLensEnabled={truthLensEnabled}
        onToggleTruthLens={() => {
          setTruthLensEnabled((prev) => {
            if (prev) setTruthFilter('ALL');
            return !prev;
          });
        }}
      />
      <MarkdownExport />

      <HeroSection
        onLaunchHolodeck={() => {
          selectTab('holodeck');
          scrollToElement('mission-control');
        }}
        onOpenAiPerspective={() => {
          selectTab('ai-perspective');
          scrollToElement('mission-control');
        }}
        onInspectVcd={() => {
          selectTab('alpha');
          setTimeout(() => scrollToElement('rtl-vcd-viewer'), 80);
        }}
      />

      <main className="container mx-auto px-4 py-6 space-y-8">
        <Tabs value={activeSection} onValueChange={selectTab} className="space-y-5">
          <MissionControlNav
            activeSector={activeSector}
            activeTab={activeSection}
            showAllTabs={showAllTabs}
            truthLensEnabled={truthLensEnabled}
            truthFilter={truthFilter}
            onSelectSector={selectSector}
            onSelectTab={selectTab}
            onToggleShowAll={() => setShowAllTabs((prev) => !prev)}
            onSetTruthFilter={setTruthFilter}
          />

          <div className="space-y-2">
            <RegisterBadgeBar registers={activeRegisters} />
            {truthLensEnabled && (
              <p className="text-center font-mono text-xs text-slate-200 max-w-3xl mx-auto">
                {t(`mc.lens.activeStage.${primaryRegister}`)}
              </p>
            )}
          </div>

          <div className={truthLensEnabled ? TRUTH_LENS_STAGE_FRAME[primaryRegister] : ''}>
            <TabsContent value="holodeck">
              <CityBrain4DHolodeck
                onOpenAiPerspective={() => {
                  selectTab('ai-perspective');
                  scrollToElement('mission-control');
                }}
              />
            </TabsContent>
            <TabsContent value="ai-perspective">
              <AiSovereignPerspectiveSection />
            </TabsContent>
            <TabsContent value="fleet">
              <SovereignFleetSection />
            </TabsContent>
            <TabsContent value="alpha">
              <NodeAlphaSection />
            </TabsContent>
          </div>
        </Tabs>

        <GitSyncStatus />
      </main>
    </div>
  );
};

export default Index;
