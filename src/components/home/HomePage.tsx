import React, { useState } from 'react';
import { ActiveTab, Project, DataSourceMode } from '../../types';
import { getProjectVersionTag } from '../../lib/api';
import {
  Layout,
  Database,
  Rocket,
  Activity,
  ShieldCheck,
  ArrowRight,
  Lock,
  Layers,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'motion/react';

interface HomePageProps {
  activeProject: Project;
  projectCount: number;
  collectionCount: number;
  recordCount: number;
  dataSourceMode: DataSourceMode;
  onNavigate: (tab: ActiveTab) => void;
  onOpenBiometrics: () => void;
  onCreateNewProject: () => void;
  onOpenPreview: (slug: string) => void;
}

const HERO_IMAGE_PATH =
  '/assets/aistudio/Meta_AI_939705247_2294615881939633_2623869649553427684_n_20261218_023756_d83d3186.webp';

export const HomePage: React.FC<HomePageProps> = ({
  activeProject,
  projectCount,
  collectionCount,
  recordCount,
  dataSourceMode,
  onNavigate,
  onOpenBiometrics,
  onCreateNewProject,
  onOpenPreview,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const workspaces: Array<{
    number: string;
    tab: ActiveTab;
    title: string;
    description: string;
    actionLabel: string;
    icon: React.ReactNode;
    accentClass: string;
  }> = [
    {
      number: '01.',
      tab: 'editor',
      title: 'Lienzo Visual No-Code',
      description:
        'Organiza y personaliza secciones, tipografía geométrica y estilos de neón en vistas separadas de Bloques, Lienzo e Inspector.',
      actionLabel: 'Abrir Editor',
      icon: <Layout className="w-5 h-5" />,
      accentClass: 'text-[#00f5d4]',
    },
    {
      number: '02.',
      tab: 'database',
      title: 'Colecciones en Servidor',
      description:
        'Crea colecciones, campos y registros persistidos en el servidor de esta app y conéctalos con bloques de tabla y formularios.',
      actionLabel: 'Gestionar Datos',
      icon: <Database className="w-5 h-5" />,
      accentClass: 'text-emerald-400',
    },
    {
      number: '03.',
      tab: 'versions',
      title: 'Publicación y Versionado',
      description:
        'Publica una vista previa real en /p/<slug>, gestiona borradores y restaura snapshots anteriores con versión consistente.',
      actionLabel: 'Publicar / Versiones',
      icon: <Rocket className="w-5 h-5" />,
      accentClass: 'text-sky-400',
    },
    {
      number: '04.',
      tab: 'dashboard',
      title: 'Panel y Exportación',
      description:
        'Busca y administra tus proyectos reales, revisa sus conteos y exporta código limpio a HTML, React TSX, JSON o Markdown.',
      actionLabel: 'Ir al Panel',
      icon: <Activity className="w-5 h-5" />,
      accentClass: 'text-violet-400',
    },
  ];

  const versionTag = getProjectVersionTag(activeProject);
  const isPublished =
    activeProject.status === 'published' && Boolean(activeProject.publishedSlug);

  return (
    <div className="h-full w-full overflow-y-auto bg-[#05070f]/55 backdrop-blur-[2px] text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 py-8 lg:py-14 space-y-12 sm:space-y-16">
        {/* Section 1: Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col items-start gap-5 sm:gap-6 min-w-0"
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-emerald-400 tracking-wide">
              <span>wwbookscaner</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-300">NovaCell Studio</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400">Constructor Web Visual</span>
            </div>

            <h1
              className="font-display font-bold text-white tracking-tight leading-[1.08]"
              style={{
                fontSize: 'clamp(1.9rem, 4vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              Diseña, conecta y publica plataformas web sin escribir código complejo
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Construye interfaces con bloques visuales, administra colecciones persistentes en el
              servidor de esta aplicación y genera una vista previa real en{' '}
              <span className="font-mono text-[#00f5d4]">/p/&lt;slug&gt;</span> con historial de
              versiones integrado.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#00f5d4] to-emerald-400 text-slate-950 font-semibold text-sm hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_0_28px_-4px_rgba(0,245,212,0.45)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Abrir Lienzo Visual</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onCreateNewProject}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Nuevo Proyecto</span>
              </button>

              {isPublished && activeProject.publishedSlug && (
                <button
                  type="button"
                  onClick={() => onOpenPreview(activeProject.publishedSlug!)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 font-medium text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir /p/{activeProject.publishedSlug}</span>
                </button>
              )}
            </div>

            {/* Real inline project summary metadata */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3 border-t border-white/10 w-full text-xs text-slate-400 font-mono tabular-nums">
              <span className="text-slate-200 truncate max-w-full">
                Activo: {activeProject.name} ({versionTag})
              </span>
              <span aria-hidden="true" className="text-slate-600">
                /
              </span>
              <span>{projectCount} proyectos</span>
              <span aria-hidden="true" className="text-slate-600">
                /
              </span>
              <span>
                {collectionCount} colecciones ({recordCount} registros)
              </span>
            </div>
          </motion.div>

          {/* Right Column: Presentation Artwork */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <div className="w-full max-w-[540px] rounded-2xl p-2 bg-[#07111a]/90 border border-emerald-400/30 shadow-[0_0_50px_-14px_rgba(16,185,129,0.4)]">
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#040a0e]">
                {!imageFailed ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Presentación principal de wwbookscaner en NovaCell Studio: globo holográfico digital sobre estación portátil con moléculas luminosas"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover object-center block"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#061816] via-[#071120] to-[#05070f] p-8 text-center">
                    <Globe className="w-16 h-16 text-emerald-400" />
                    <span className="font-display text-2xl font-bold text-white">
                      wwbookscaner
                    </span>
                    <span className="text-xs text-slate-400">
                      Ecosistema Web No-Code
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </section>

        {/* Section 2: Direct Workspace Access Grid */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Espacios de Trabajo Integrados
              </h2>
              <p className="text-sm text-slate-400 max-w-2xl">
                Cada módulo opera en su propia vista dedicada para mantener el área de diseño
                limpia, ordenada y sin elementos superpuestos.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {workspaces.map((ws) => (
              <div
                key={ws.tab}
                className="flex flex-col justify-between gap-6 p-6 rounded-2xl bg-[#090e1f]/85 border border-white/10 hover:border-[#00f5d4]/35 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-500">{ws.number}</span>
                    <span className={ws.accentClass}>{ws.icon}</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-white">
                      {ws.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {ws.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(ws.tab)}
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-[#00f5d4]/15 border border-white/10 hover:border-[#00f5d4]/40 text-xs font-semibold text-slate-200 hover:text-[#00f5d4] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{ws.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Honest Architecture & Roadmap Notice */}
        <section className="p-5 sm:p-8 rounded-2xl bg-[#090e1f]/85 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 text-sky-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Estado real de almacenamiento y seguridad
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Estado actual:{' '}
                <span className="text-slate-200 font-medium">
                  {dataSourceMode === 'server'
                    ? 'Datos en servidor (archivo data/novacell-db.json)'
                    : 'Modo local — servidor no disponible'}
                </span>
                . Para producción multiinstancia se requerirá una base de datos administrada{' '}
                <span className="text-amber-300">(Próximamente)</span>. La bóveda biométrica y el
                cifrado E2EE incluidos en la interfaz son una vista{' '}
                <span className="text-amber-300">Demo</span> sin autenticación real ni cifrado en
                hardware.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBiometrics}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-amber-400" />
              <span>Bóveda (Demo)</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('versions')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs sm:text-sm font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4 text-sky-400" />
              <span>
                Historial ({activeProject.versions.length} · {versionTag})
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
