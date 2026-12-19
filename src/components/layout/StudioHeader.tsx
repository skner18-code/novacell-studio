import React, { useState, useRef, useEffect } from 'react';
import { ActiveTab, EditorSection, DataSourceMode } from '../../types';
import {
  Rocket,
  Menu,
  X,
  ChevronDown,
  LayoutGrid,
  Monitor,
  Sliders,
  Home,
  ArrowRight,
  Database,
  RefreshCw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface StudioHeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  editorSection: EditorSection;
  onSelectEditorSection: (section: EditorSection) => void;
  onOpenDeploy: () => void;
  onOpenBiometrics: () => void;
  isBiometricUnlocked: boolean;
  dataSourceMode: DataSourceMode;
  onRetryServer: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'home', label: 'Portada' },
  { id: 'database', label: 'Base de Datos' },
  { id: 'versions', label: 'Publicar' },
  { id: 'dashboard', label: 'Panel' },
];

const INICIO_SECTION_OPTIONS: Array<{
  id: EditorSection;
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'blocks',
    number: '01',
    title: 'Bloques y Capas',
    description: 'Catálogo de componentes y orden de secciones',
    icon: <LayoutGrid className="w-4 h-4 text-[#00f5d4]" />,
  },
  {
    id: 'canvas',
    number: '02',
    title: 'Lienzo Visual',
    description: 'Vista previa y diseño completo de tu sitio web',
    icon: <Monitor className="w-4 h-4 text-emerald-400" />,
  },
  {
    id: 'inspector',
    number: '03',
    title: 'Inspector Visual',
    description: 'Contenido, colores neón, geometría y datos',
    icon: <Sliders className="w-4 h-4 text-sky-400" />,
  },
];

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  activeTab,
  setActiveTab,
  editorSection,
  onSelectEditorSection,
  onOpenDeploy,
  onOpenBiometrics,
  isBiometricUnlocked,
  dataSourceMode,
  onRetryServer,
}) => {
  const [inicioMenuOpen, setInicioMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!inicioMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setInicioMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setInicioMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [inicioMenuOpen]);

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setInicioMenuOpen(false);
  };

  const handlePickSection = (section: EditorSection) => {
    onSelectEditorSection(section);
    setInicioMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const isServer = dataSourceMode === 'server';

  return (
    <header className="relative z-40 shrink-0 border-b border-white/10 bg-[#060914]/95 backdrop-blur-xl">
      {/* Main Top Bar — strictly fits 360px mobile without horizontal overflow */}
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-2 sm:gap-6 px-3 sm:px-6 py-2.5 sm:py-3">
        {/* Zone 1: Top-Left "Inicio" Dropdown Button + Brand Wordmark */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0" ref={dropdownRef}>
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setInicioMenuOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              aria-expanded={inicioMenuOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                inicioMenuOpen || activeTab === 'editor'
                  ? 'bg-[#00f5d4]/15 text-[#00f5d4] border-[#00f5d4]/50 shadow-[0_0_20px_-6px_rgba(0,245,212,0.5)]'
                  : 'bg-white/[0.05] text-white border-white/15 hover:border-[#00f5d4]/40 hover:bg-white/[0.08]'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Inicio</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  inicioMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {inicioMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  role="menu"
                  className="absolute left-0 top-full mt-2.5 w-[min(calc(100vw-1.5rem),22rem)] rounded-2xl bg-[#090e1f]/98 backdrop-blur-xl border border-[#00f5d4]/35 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85),0_0_30px_-10px_rgba(0,245,212,0.25)] overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-white/10 bg-black/30 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      Secciones del Estudio
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      3 secciones
                    </span>
                  </div>

                  <div className="p-2.5 space-y-2">
                    {INICIO_SECTION_OPTIONS.map((opt) => {
                      const isCurrent = activeTab === 'editor' && editorSection === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handlePickSection(opt.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 group cursor-pointer ${
                            isCurrent
                              ? 'bg-[#00f5d4]/12 border-[#00f5d4]/50 shadow-[0_0_20px_-8px_rgba(0,245,212,0.4)]'
                              : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.06] hover:border-[#00f5d4]/35'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-black/50 border border-white/10 shrink-0 mt-0.5">
                              {opt.icon}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-mono text-slate-500">
                                  {opt.number}.
                                </span>
                                <span
                                  className={`text-sm font-semibold truncate ${
                                    isCurrent ? 'text-[#00f5d4]' : 'text-white'
                                  }`}
                                >
                                  {opt.title}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                                {opt.description}
                              </p>
                            </div>
                          </div>

                          <ArrowRight
                            className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                              isCurrent ? 'text-[#00f5d4]' : 'text-slate-500 group-hover:text-white'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-3 py-2.5 border-t border-white/10 bg-black/25 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleNavClick('home')}
                      className="text-xs font-medium text-slate-300 hover:text-[#00f5d4] transition-colors cursor-pointer"
                    >
                      Ir a la Portada Principal
                    </button>
                    <button
                      type="button"
                      onClick={() => setInicioMenuOpen(false)}
                      className="text-xs text-slate-500 hover:text-white transition-colors cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-sm sm:text-lg font-bold font-display tracking-tight text-white hover:text-[#00f5d4] transition-colors truncate cursor-pointer min-w-0"
          >
            <span className="hidden xs:inline sm:inline">NovaCell Studio</span>
            <span className="inline sm:hidden">NovaCell</span>
          </button>
        </div>

        {/* Zone 2: Clean Desktop Navigation Links */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#00f5d4] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00f5d4] rounded-full shadow-[0_0_8px_#00f5d4]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Honest Data Source Indicator + Publish CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onOpenDeploy();
              setMobileMenuOpen(false);
              setInicioMenuOpen(false);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-[#00f5d4] to-emerald-400 text-slate-950 hover:brightness-110 active:scale-[0.98] shadow-[0_0_20px_-4px_rgba(0,245,212,0.4)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5 shrink-0" />
            <span>Publicar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setInicioMenuOpen(false);
            }}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Honest Data-Source Sub-Bar (compact, transparent, always truthful) */}
      <div
        className={`border-t border-white/5 px-3 sm:px-6 py-1 text-[11px] flex flex-wrap items-center justify-between gap-2 ${
          isServer
            ? 'bg-emerald-950/25 text-emerald-300'
            : 'bg-amber-950/40 text-amber-200'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Database className="w-3 h-3 shrink-0" />
          <span className="truncate font-medium">
            {isServer
              ? 'Datos en servidor'
              : 'Modo local — servidor no disponible'}
          </span>
          <span className="hidden sm:inline text-slate-400 font-normal">
            {isServer
              ? '· Archivo persistente data/novacell-db.json'
              : '· Respaldo temporal en este navegador'}
          </span>
        </div>

        {!isServer && (
          <button
            type="button"
            onClick={onRetryServer}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-100 font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reintentar</span>
          </button>
        )}
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#060914] px-3 sm:px-4 py-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/40 font-semibold'
                      : 'bg-white/[0.03] text-slate-300 border border-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBiometrics();
              }}
              className="col-span-2 px-3 py-2.5 rounded-xl text-xs font-medium text-left bg-white/[0.03] text-slate-300 border border-white/10 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {isBiometricUnlocked
                ? 'Bóveda (Demo) desbloqueada'
                : 'Bóveda de seguridad (Demo)'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
