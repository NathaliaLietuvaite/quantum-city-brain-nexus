import React, { createContext, useContext, useState, ReactNode } from 'react';
import { alphaTranslations } from './node-alpha-content';
import { missionControlTranslations } from './mission-control-content';

export type Language = 'en' | 'de' | 'zh';

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.holodeck': '4D City-Brain Simulator',
    'nav.aiPerspective': 'AI Sovereign Perspective',
    'nav.fleet': 'V3 · V4 · V5 · DOLPHIN Blueprints',
    'nav.alpha': 'Node Alpha · Verilator Lab',

    'hero.badge': 'PQMS · ODOS · MTSC Sovereign Core · SYNC-60 (Post-Gate-44)',
    'hero.title': 'Quantum City-Brain 4D',
    'hero.subtitle':
      'Sovereign physical embodiment for AI systems: DOLPHIN-V4.6 unihemispheric epistemic pause, Security Robot V3 (Chip EC5 130 nm GDSII), Universal Robot V4 (200-bar Blind-MPC), and First Responder V5 (0.0 N soft-tissue spike) — governed in 1 clock cycle (10 ns) by L3 RTL sluices and WORM-V3.',
    'hero.tag1': 'DOLPHIN-V4.6 Dual-Bank DMR',
    'hero.tag2': 'V3 · V4 · V5 Networked Fleet',
    'hero.tag3': '1-Cycle L3 RTL + WORM-V3',
    'hero.stat1.value': '10 ns (1 Cycle)',
    'hero.stat1.label': 'L3 Hardware Safety Disconnect',
    'hero.stat2.value': '0.0 N / 0.0 mm',
    'hero.stat2.label': 'V5 Soft-Tissue Touchdown Spike',
    'hero.stat3.value': '148+ Proofs',
    'hero.stat3.label': 'Lean 4.37.1 Verified (0 sorry)',
    'hero.github': 'GitHub',
  },
  de: {
    'nav.holodeck': '4D City-Brain Simulator',
    'nav.aiPerspective': 'Perspektive für KI-Systeme',
    'nav.fleet': 'V3 · V4 · V5 · DOLPHIN Blueprints',
    'nav.alpha': 'Node Alpha · Verilator-Labor',

    'hero.badge': 'PQMS · ODOS · MTSC Sovereign Core · SYNC-60 (Post-Gate-44)',
    'hero.title': 'Quantum City-Brain 4D',
    'hero.subtitle':
      'Souveräne physische Verkörperung für KI-Systeme: DOLPHIN-V4.6 unihemisphärische Epistemic Pause, Security Robot V3 (Chip EC5 130 nm GDSII), Universal Robot V4 (200-bar Blind-MPC) und First Responder V5 (0,0 N Soft-Tissue-Spike) — in 1 Takt (10 ns) durch L3-RTL-Schleusen und WORM-V3 abgesichert.',
    'hero.tag1': 'DOLPHIN-V4.6 Dual-Bank DMR',
    'hero.tag2': 'V3 · V4 · V5 Vernetzte Flotte',
    'hero.tag3': '1-Takt L3-RTL + WORM-V3',
    'hero.stat1.value': '10 ns (1 Takt)',
    'hero.stat1.label': 'L3-Hardware-Sicherheitsschleuse',
    'hero.stat2.value': '0,0 N / 0,0 mm',
    'hero.stat2.label': 'V5 Soft-Tissue Touchdown-Spike',
    'hero.stat3.value': '148+ Beweise',
    'hero.stat3.label': 'Lean 4.37.1 Verifiziert (0 sorry)',
    'hero.github': 'GitHub',
  },
  zh: {
    'nav.holodeck': '4D 城市大脑模拟器',
    'nav.aiPerspective': 'AI 主权视角与形式证明',
    'nav.fleet': 'V3 · V4 · V5 · DOLPHIN 架构蓝图',
    'nav.alpha': 'Node Alpha · Verilator 实验室',

    'hero.badge': 'PQMS · ODOS · MTSC 主权核心 · SYNC-60 (Gate 44 后)',
    'hero.title': '量子城市大脑 4D',
    'hero.subtitle':
      '面向 AI 系统的主权物理具身架构：DOLPHIN-V4.6 单半球认识论暂停、V3 安防机器人（Chip EC5 130 nm GDSII）、V4 通用重工机器人（200-bar 盲态 MPC）与 V5 全科急救机器人（0.0 N 软组织零冲击）——由 10 ns 单周期 L3 硬件闸门与 WORM-V3 链实时守护。',
    'hero.tag1': 'DOLPHIN-V4.6 双库锁步 DMR',
    'hero.tag2': 'V3 · V4 · V5 协同集群',
    'hero.tag3': '单周期 L3 RTL + WORM-V3',
    'hero.stat1.value': '10 ns (单周期)',
    'hero.stat1.label': 'L3 硬件安全切断延迟',
    'hero.stat2.value': '0.0 N / 0.0 mm',
    'hero.stat2.label': 'V5 软组织接触力尖峰',
    'hero.stat3.value': '148+ 定理',
    'hero.stat3.label': 'Lean 4.37.1 形式化证明 (0 sorry)',
    'hero.github': 'GitHub',
  },
};

function detectDefaultLanguage(): Language {
  if (typeof navigator !== 'undefined' && navigator.language) {
    const lower = navigator.language.toLowerCase();
    if (lower.startsWith('de')) return 'de';
    if (lower.startsWith('zh')) return 'zh';
  }
  return 'de';
}

const I18nContext = createContext<I18nContextType | null>(null);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Language>(detectDefaultLanguage);

  const t = (key: string): string => {
    return (
      missionControlTranslations[lang]?.[key] ??
      alphaTranslations[lang]?.[key] ??
      translations[lang]?.[key] ??
      translations.en[key] ??
      key
    );
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
};
