import React, { useState } from 'react';
import {
  Project,
  CanvasElement,
  ElementType,
  NeonColor,
  ViewportMode,
  CloudCollection,
  EditorSection,
} from '../../types';
import { CanvasElementRenderer } from './CanvasElementRenderer';
import { neonColorMap } from '../../utils/neonStyles';
import {
  Layout,
  Layers,
  Smartphone,
  Tablet,
  Monitor,
  Eye,
  Edit3,
  Plus,
  Trash2,
  Sliders,
  Database,
  Shield,
  Lock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Save,
  Loader2,
  Check,
} from 'lucide-react';
import { getProjectVersionTag } from '../../lib/api';

interface VisualBuilderProps {
  project: Project;
  setProject: React.Dispatch<React.SetStateAction<Project>>;
  collections: CloudCollection[];
  onFormSubmitToCollection: (
    collectionId: string,
    record: Record<string, unknown>
  ) => Promise<void>;
  onSaveProject: () => Promise<void>;
  saveState: 'idle' | 'dirty' | 'saving' | 'saved' | 'error';
  onRequestBiometrics: (action: string) => void;
  isBiometricUnlocked: boolean;
  activeSection: EditorSection;
  onChangeSection: (section: EditorSection) => void;
  onGoHome: () => void;
}

export const VisualBuilder: React.FC<VisualBuilderProps> = ({
  project,
  setProject,
  collections,
  onFormSubmitToCollection,
  onSaveProject,
  saveState,
  onRequestBiometrics,
  isBiometricUnlocked,
  activeSection,
  onChangeSection,
  onGoHome,
}) => {
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    project.elements[0]?.id || null
  );
  const [activeBlocksSubTab, setActiveBlocksSubTab] = useState<'catalog' | 'layers'>('catalog');
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [isInteractiveMode, setIsInteractiveMode] = useState(false);
  const [recentAddedLabel, setRecentAddedLabel] = useState<string | null>(null);

  const selectedElement =
    project.elements.find((el) => el.id === selectedElementId) || project.elements[0] || null;

  const catalogItems: Array<{
    type: ElementType;
    label: string;
    description: string;
    defaultTitle: string;
    defaultSubtitle?: string;
  }> = [
    {
      type: 'navbar',
      label: 'Barra de Navegación',
      description: 'Menú superior con logotipo, enlaces y botón CTA',
      defaultTitle: `${project.name}`,
      defaultSubtitle: 'Plataforma Web',
    },
    {
      type: 'hero',
      label: 'Sección Principal (Hero)',
      description: 'Gran titular con subtítulo, insignias y botones de acción',
      defaultTitle: 'Construye el Futuro en la Nube Nova',
      defaultSubtitle: 'Plataformas web de alto rendimiento sin fricción de código.',
    },
    {
      type: 'features',
      label: 'Cuadrícula de Características',
      description: '4 tarjetas modulares con etiquetas y descripciones',
      defaultTitle: 'Arquitectura Modular Cuántica',
      defaultSubtitle: 'Todo lo que necesitas para escalar tu plataforma.',
    },
    {
      type: 'cloud-table',
      label: 'Tabla de Colección',
      description: 'Muestra registros de una colección guardada en el servidor',
      defaultTitle: 'Tabla Conectada a Colección',
      defaultSubtitle: 'Datos reales de la colección vinculada.',
    },
    {
      type: 'lead-form',
      label: 'Formulario de Captación',
      description: 'Entrada de datos que guarda registros en la colección vinculada',
      defaultTitle: 'Formulario de Contacto',
      defaultSubtitle: 'Guarda contactos directamente en este proyecto.',
    },
    {
      type: 'pricing',
      label: 'Matriz de Precios',
      description: '3 planes con comparación de características y neón',
      defaultTitle: 'Planes Editables',
      defaultSubtitle: 'Personaliza precios y etiquetas desde el inspector.',
    },
    {
      type: 'bento',
      label: 'Caja Bento Dinámica',
      description: 'Mosaico asimétrico vinculado opcionalmente a una colección',
      defaultTitle: 'Resumen Destacado',
    },
    {
      type: 'cta',
      label: 'Llamada a la Acción (CTA)',
      description: 'Bloque enfocado con botón de conversión y resplandor',
      defaultTitle: '¿Listo para Publicar tu Vista?',
      defaultSubtitle: 'Genera una ruta de vista previa /p/<slug> en segundos.',
    },
  ];

  const handleAddElement = (catalog: typeof catalogItems[0]) => {
    const newId = `el-${Date.now()}`;
    const newElement: CanvasElement = {
      id: newId,
      type: catalog.type,
      title: catalog.defaultTitle,
      subtitle: catalog.defaultSubtitle,
      buttonText: 'Explorar Más',
      secondaryButtonText: 'Detalles',
      items:
        catalog.type === 'features'
          ? [
              { id: '1', title: 'Sección Modular', description: 'Personaliza texto, neón y espaciado.', tag: 'Diseño' },
              { id: '2', title: 'Colecciones', description: 'Conecta tablas y formularios del proyecto.', tag: 'Datos' },
              { id: '3', title: 'Vista Previa', description: 'Publica en una ruta interna /p/<slug>.', tag: 'Publicación' },
              { id: '4', title: 'Exportación', description: 'Descarga HTML, React TSX, JSON o Markdown.', tag: 'Código' },
            ]
          : catalog.type === 'pricing'
          ? [
              { id: 'p1', title: 'Básico', price: '$0', description: 'Ejemplo para prototipos', tag: 'Ejemplo' },
              { id: 'p2', title: 'Pro', price: '$24', description: 'Ejemplo para proyectos activos', tag: 'Destacado' },
              { id: 'p3', title: 'Empresarial', price: '$79', description: 'Ejemplo personalizable', tag: 'Ejemplo' },
            ]
          : catalog.type === 'navbar'
          ? [
              { id: 'n1', title: 'Inicio', url: '#' },
              { id: 'n2', title: 'Servicios', url: '#' },
              { id: 'n3', title: 'Precios', url: '#' },
            ]
          : undefined,
      dataBinding:
        catalog.type === 'cloud-table' ? { collectionId: collections[0]?.id || '' } : undefined,
      style: {
        neonColor: 'cyan',
        glowIntensity: 50,
        glassOpacity: 80,
        borderRadius: 'xl',
        padding: 'normal',
        alignment: 'center',
      },
    };

    setProject((prev) => ({
      ...prev,
      elements: [...prev.elements, newElement],
    }));
    setSelectedElementId(newId);
    setRecentAddedLabel(catalog.label);
    window.setTimeout(() => setRecentAddedLabel(null), 3500);
  };

  const handleDeleteElement = (id: string) => {
    setProject((prev) => ({
      ...prev,
      elements: prev.elements.filter((el) => el.id !== id),
    }));
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  };

  const handleDuplicateElement = (id: string) => {
    const target = project.elements.find((el) => el.id === id);
    if (!target) return;
    const duplicated: CanvasElement = {
      ...JSON.parse(JSON.stringify(target)),
      id: `el-${Date.now()}`,
      title: `${target.title} (Copia)`,
    };
    setProject((prev) => ({
      ...prev,
      elements: [...prev.elements, duplicated],
    }));
    setSelectedElementId(duplicated.id);
  };

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    setProject((prev) => {
      const newElements = [...prev.elements];
      const temp = newElements[index - 1];
      newElements[index - 1] = newElements[index];
      newElements[index] = temp;
      return { ...prev, elements: newElements };
    });
  };

  const handleMoveDown = (index: number) => {
    if (index >= project.elements.length - 1) return;
    setProject((prev) => {
      const newElements = [...prev.elements];
      const temp = newElements[index + 1];
      newElements[index + 1] = newElements[index];
      newElements[index] = temp;
      return { ...prev, elements: newElements };
    });
  };

  const handleUpdateSelected = (updates: Partial<CanvasElement>) => {
    const targetId = selectedElement?.id;
    if (!targetId) return;
    setProject((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        el.id === targetId ? { ...el, ...updates } : el
      ),
    }));
  };

  const handleUpdateSelectedStyle = (styleUpdates: Partial<CanvasElement['style']>) => {
    if (!selectedElement) return;
    handleUpdateSelected({
      style: {
        ...selectedElement.style,
        ...styleUpdates,
      },
    });
  };

  const handleFormSubmitToCloudDb = async (collectionId: string, record: Record<string, unknown>) => {
    await onFormSubmitToCollection(collectionId, record);
  };

  const openInspectorFor = (id: string) => {
    setSelectedElementId(id);
    onChangeSection('inspector');
  };

  return (
    <div className="h-full flex flex-col bg-[#070b16]/80 backdrop-blur-sm text-slate-100 overflow-hidden relative z-10">
      {/* Clean Dedicated Section Bar — Fits 360px cleanly with horizontal scroll if needed */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-white/10 bg-[#0a0f24]/90 backdrop-blur-md shrink-0">
        {/* Left: 3-section switcher */}
        <div className="flex items-center gap-1 p-1 bg-black/45 rounded-xl border border-white/10 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => onChangeSection('blocks')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'blocks'
                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Layout className="w-3.5 h-3.5 shrink-0" />
            <span>1. Bloques</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('canvas')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'canvas'
                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 shrink-0" />
            <span>2. Lienzo</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('inspector')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'inspector'
                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            <span>3. Inspector</span>
          </button>
        </div>

        {/* Right: Save button + Version tag + Contextual controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full">
          {activeSection === 'canvas' && (
            <>
              <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setViewportMode('desktop')}
                  className={`px-2 py-1.5 rounded-lg text-xs transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    viewportMode === 'desktop'
                      ? 'bg-[#00f5d4]/20 text-[#00f5d4] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Vista Escritorio"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Escritorio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('tablet')}
                  className={`px-2 py-1.5 rounded-lg text-xs transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    viewportMode === 'tablet'
                      ? 'bg-[#00f5d4]/20 text-[#00f5d4] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Vista Tableta"
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tableta</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('mobile')}
                  className={`px-2 py-1.5 rounded-lg text-xs transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    viewportMode === 'mobile'
                      ? 'bg-[#00f5d4]/20 text-[#00f5d4] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Vista Móvil"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Móvil</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsInteractiveMode(!isInteractiveMode)}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isInteractiveMode
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {isInteractiveMode ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                <span>{isInteractiveMode ? 'Vista' : 'Diseño'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => void onSaveProject()}
            disabled={saveState === 'saving'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
              saveState === 'dirty'
                ? 'bg-[#00f5d4] text-slate-950 border-[#00f5d4]'
                : saveState === 'saved'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : saveState === 'error'
                ? 'bg-rose-500/20 text-rose-200 border-rose-500/40'
                : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
            }`}
          >
            {saveState === 'saving' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : saveState === 'saved' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>
              {saveState === 'saving'
                ? 'Guardando...'
                : saveState === 'saved'
                ? `Guardado ${getProjectVersionTag(project)}`
                : saveState === 'error'
                ? 'Reintentar'
                : `Guardar (${getProjectVersionTag(project)})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onRequestBiometrics('Bóveda de seguridad (vista Demo)')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isBiometricUnlocked
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
            }`}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Demo</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* PAGE 1: BLOQUES Y CAPAS (Dedicated Full-Screen Page)                  */}
      {/* ===================================================================== */}
      {activeSection === 'blocks' && (
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onGoHome}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#00f5d4] shrink-0" />
                  <span>Atrás</span>
                </button>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Bloques y Capas
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Agrega secciones a <span className="text-slate-200 font-medium">{project.name}</span> o reordena las capas existentes.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 p-1 bg-black/45 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveBlocksSubTab('catalog')}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeBlocksSubTab === 'catalog'
                        ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/35 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Layout className="w-3.5 h-3.5" />
                    <span>Bloques</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveBlocksSubTab('layers')}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeBlocksSubTab === 'layers'
                        ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/35 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Capas ({project.elements.length})</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onChangeSection('canvas')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Ir al Lienzo Visual</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Instant feedback banner when a block is added */}
            {recentAddedLabel && (
              <div className="p-3.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-emerald-300 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Se agregó &ldquo;{recentAddedLabel}&rdquo; a tu proyecto.</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeSection('canvas')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold hover:brightness-110 whitespace-nowrap cursor-pointer"
                  >
                    Ver en Lienzo
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSection('inspector')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-white hover:bg-white/15 whitespace-nowrap cursor-pointer"
                  >
                    Editar en Inspector
                  </button>
                </div>
              </div>
            )}

            {activeBlocksSubTab === 'catalog' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {catalogItems.map((item) => (
                  <button
                    type="button"
                    key={item.type}
                    onClick={() => handleAddElement(item)}
                    className="w-full text-left p-5 rounded-2xl bg-[#090e1f]/90 border border-white/10 hover:border-[#00f5d4]/45 hover:bg-[#00f5d4]/[0.04] transition-all group flex items-start gap-4 cursor-pointer"
                  >
                    <div className="p-3 rounded-xl bg-white/5 text-slate-300 group-hover:text-[#00f5d4] group-hover:bg-[#00f5d4]/15 transition-colors shrink-0">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-semibold text-white group-hover:text-[#00f5d4] transition-colors">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-400 leading-relaxed">
                        {item.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {project.elements.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-black/30 space-y-3">
                    <p className="text-sm text-slate-400">Aún no hay capas en este proyecto.</p>
                    <button
                      type="button"
                      onClick={() => setActiveBlocksSubTab('catalog')}
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#00f5d4] text-slate-950 cursor-pointer"
                    >
                      Explorar Bloques
                    </button>
                  </div>
                ) : (
                  project.elements.map((el, index) => {
                    const isSelected = el.id === selectedElement?.id;
                    return (
                      <div
                        key={el.id}
                        onClick={() => setSelectedElementId(el.id)}
                        className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#00f5d4]/10 border-[#00f5d4]/45 text-white'
                            : 'bg-[#090e1f]/85 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs text-slate-500 w-6 text-center shrink-0">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-white truncate">
                              {el.title || el.type}
                            </div>
                            <div className="text-xs font-mono text-slate-400">
                              Tipo: {el.type}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openInspectorFor(el.id);
                            }}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/30 hover:bg-[#00f5d4]/25 whitespace-nowrap cursor-pointer"
                          >
                            Editar en Inspector
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveUp(index);
                            }}
                            disabled={index === 0}
                            className="px-2.5 py-1.5 text-xs rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                            title="Subir"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveDown(index);
                            }}
                            disabled={index === project.elements.length - 1}
                            className="px-2.5 py-1.5 text-xs rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                            title="Bajar"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteElement(el.id);
                            }}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PAGE 2: LIENZO VISUAL (Dedicated Full-Width Framed Preview Page)      */}
      {/* ===================================================================== */}
      {activeSection === 'canvas' && (
        <div
          onClick={() => {
            if (!isInteractiveMode) setSelectedElementId(null);
          }}
          className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-8 flex flex-col items-center gap-5 bg-[#040711]/70 relative"
        >
          {/* Dedicated Page Header with Atrás button */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#00f5d4] shrink-0" />
                <span>Atrás</span>
              </button>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Lienzo Visual
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onChangeSection('blocks')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#00f5d4]" />
              <span>Agregar Bloques</span>
            </button>
          </div>

          <div
            className={`w-full h-fit transition-all duration-300 rounded-2xl border border-white/12 bg-[#060a16]/95 shadow-2xl overflow-hidden ${
              viewportMode === 'desktop'
                ? 'max-w-5xl'
                : viewportMode === 'tablet'
                ? 'max-w-2xl'
                : 'max-w-sm'
            }`}
          >
            {/* Browser Preview Frame Header */}
            <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-white/10 bg-[#0a0f22]">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              </div>
              <div className="flex-1 max-w-md mx-auto px-3 py-1 rounded-lg bg-black/50 border border-white/10 text-[11px] font-mono text-slate-400 text-center truncate">
                {project.status === 'published' && project.publishedSlug
                  ? `/p/${project.publishedSlug} · ${getProjectVersionTag(project)}`
                  : `Borrador · ${getProjectVersionTag(project)}`}
              </div>
              <span className="text-[11px] font-mono text-slate-500 shrink-0 hidden sm:inline">
                {viewportMode === 'desktop' ? '1440px' : viewportMode === 'tablet' ? '768px' : '375px'}
              </span>
            </div>

            {/* Site Canvas Blocks */}
            <div className="p-4 sm:p-6 space-y-6">
              {project.elements.length === 0 ? (
                <div className="p-14 text-center rounded-2xl border border-dashed border-white/20 space-y-4 bg-black/40">
                  <Layout className="w-10 h-10 text-slate-500 mx-auto" />
                  <h3 className="text-base font-semibold text-white">Tu Lienzo Está Vacío</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Entra a la sección de Bloques y Capas para agregar componentes a tu plataforma web.
                  </p>
                  <button
                    type="button"
                    onClick={() => onChangeSection('blocks')}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#00f5d4] text-slate-950 hover:brightness-110 cursor-pointer"
                  >
                    Abrir Bloques y Capas
                  </button>
                </div>
              ) : (
                project.elements.map((el, index) => (
                  <CanvasElementRenderer
                    key={el.id}
                    element={el}
                    isSelected={selectedElementId === el.id}
                    isInteractiveMode={isInteractiveMode}
                    onSelect={() => setSelectedElementId(el.id)}
                    onEditInInspector={() => openInspectorFor(el.id)}
                    onDelete={() => handleDeleteElement(el.id)}
                    onDuplicate={() => handleDuplicateElement(el.id)}
                    onMoveUp={() => handleMoveUp(index)}
                    onMoveDown={() => handleMoveDown(index)}
                    collections={collections}
                    onFormSubmitToCloudDb={handleFormSubmitToCloudDb}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PAGE 3: INSPECTOR VISUAL (Dedicated Full-Screen Inspector Page)       */}
      {/* ===================================================================== */}
      {activeSection === 'inspector' && (
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Section Header + Block Selector */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onGoHome}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#00f5d4] shrink-0" />
                  <span>Atrás</span>
                </button>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Inspector Visual
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Personaliza contenido, colores de neón, geometría y vinculación con colecciones.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onChangeSection('canvas')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver Resultado en Lienzo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Block Selector */}
            {project.elements.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#090e1f]/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                  Bloque seleccionado para editar:
                </label>
                <select
                  value={selectedElement?.id || ''}
                  onChange={(e) => setSelectedElementId(e.target.value)}
                  className="flex-1 sm:max-w-md px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white focus:outline-none focus:border-[#00f5d4]"
                >
                  {project.elements.map((el, idx) => (
                    <option key={el.id} value={el.id}>
                      {String(idx + 1).padStart(2, '0')}. [{el.type.toUpperCase()}] {el.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedElement ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                {/* Column 1: Content & Cloud DB */}
                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-[#090e1f]/90 border border-white/10 space-y-4">
                    <h3 className="text-sm font-semibold text-white">
                      Contenido del Elemento
                    </h3>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400">Título Principal</label>
                      <input
                        type="text"
                        value={selectedElement.title}
                        onChange={(e) => handleUpdateSelected({ title: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-[#00f5d4]"
                      />
                    </div>

                    {selectedElement.subtitle !== undefined && (
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">Subtítulo / Bajada</label>
                        <textarea
                          rows={3}
                          value={selectedElement.subtitle || ''}
                          onChange={(e) => handleUpdateSelected({ subtitle: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-[#00f5d4] resize-none"
                        />
                      </div>
                    )}

                    {selectedElement.badgeText !== undefined && (
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">Texto de Insignia</label>
                        <input
                          type="text"
                          value={selectedElement.badgeText || ''}
                          onChange={(e) => handleUpdateSelected({ badgeText: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-[#00f5d4]"
                        />
                      </div>
                    )}

                    {selectedElement.buttonText !== undefined && (
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">Texto de Botón Primario</label>
                        <input
                          type="text"
                          value={selectedElement.buttonText || ''}
                          onChange={(e) => handleUpdateSelected({ buttonText: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-[#00f5d4]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Cloud Database Binding & Security */}
                  <div className="p-6 rounded-2xl bg-[#090e1f]/90 border border-white/10 space-y-5">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <Database className="w-4 h-4 text-[#00f5d4]" />
                        <span>Vincular con Base de Datos Cloud</span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Conecta los datos de este bloque con una colección en tiempo real.
                      </p>

                      <select
                        value={selectedElement.dataBinding?.collectionId || ''}
                        onChange={(e) =>
                          handleUpdateSelected({
                            dataBinding: e.target.value
                              ? { collectionId: e.target.value }
                              : undefined,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-[#00f5d4]"
                      >
                        <option value="">Sin vinculación (Estático)</option>
                        {collections.map((col) => (
                          <option key={col.id} value={col.id}>
                            {col.name} ({col.records.length} registros)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs">
                          <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>Marca visual de bloqueo (Demo)</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={!!selectedElement.isEncrypted}
                          onChange={(e) =>
                            handleUpdateSelected({ isEncrypted: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#00f5d4] cursor-pointer"
                        />
                      </div>
                      <p className="text-xs text-slate-400">
                        Solo etiqueta visual de demostración. El cifrado real estará disponible
                        próximamente.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Column 2: Neon Style & Geometry */}
                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-[#090e1f]/90 border border-white/10 space-y-5">
                    <h3 className="text-sm font-semibold text-white">
                      Color de Neón Vibrante
                    </h3>

                    <div className="grid grid-cols-5 gap-3">
                      {(Object.keys(neonColorMap) as NeonColor[]).map((cKey) => {
                        const colorData = neonColorMap[cKey];
                        const isCurrent = selectedElement.style.neonColor === cKey;
                        return (
                          <button
                            type="button"
                            key={cKey}
                            onClick={() => handleUpdateSelectedStyle({ neonColor: cKey })}
                            className={`h-11 rounded-xl flex items-center justify-center transition-all border cursor-pointer ${
                              isCurrent
                                ? 'border-white scale-105 shadow-md'
                                : 'border-white/15 hover:scale-105'
                            }`}
                            style={{
                              backgroundColor: colorData.hex,
                              boxShadow: isCurrent ? `0 0 18px ${colorData.glow}` : 'none',
                            }}
                            title={colorData.name}
                          />
                        );
                      })}
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Intensidad de Resplandor Neón</span>
                        <span className="font-mono text-white">
                          {selectedElement.style.glowIntensity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={selectedElement.style.glowIntensity}
                        onChange={(e) =>
                          handleUpdateSelectedStyle({ glowIntensity: Number(e.target.value) })
                        }
                        className="w-full accent-[#00f5d4] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Opacidad Glassmorphism</span>
                        <span className="font-mono text-white">
                          {selectedElement.style.glassOpacity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="95"
                        value={selectedElement.style.glassOpacity}
                        onChange={(e) =>
                          handleUpdateSelectedStyle({ glassOpacity: Number(e.target.value) })
                        }
                        className="w-full accent-[#00f5d4] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-[#090e1f]/90 border border-white/10 space-y-5">
                    <h3 className="text-sm font-semibold text-white">
                      Geometría y Espaciado
                    </h3>

                    <div className="space-y-2">
                      <label className="text-xs text-slate-400">Radio de Bordes</label>
                      <div className="grid grid-cols-4 gap-1.5 p-1 bg-black/45 rounded-xl border border-white/10">
                        {(['none', 'md', 'xl', '2xl'] as const).map((rad) => (
                          <button
                            type="button"
                            key={rad}
                            onClick={() => handleUpdateSelectedStyle({ borderRadius: rad })}
                            className={`py-2 text-xs rounded-lg transition-colors cursor-pointer ${
                              selectedElement.style.borderRadius === rad
                                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {rad}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs text-slate-400">Relleno (Padding)</label>
                      <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/45 rounded-xl border border-white/10">
                        {(['compact', 'normal', 'relaxed'] as const).map((pad) => (
                          <button
                            type="button"
                            key={pad}
                            onClick={() => handleUpdateSelectedStyle({ padding: pad })}
                            className={`py-2 text-xs rounded-lg transition-colors cursor-pointer ${
                              selectedElement.style.padding === pad
                                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {pad}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-black/30 space-y-3">
                <p className="text-sm text-slate-400">
                  No hay ningún bloque en el proyecto para inspeccionar.
                </p>
                <button
                  type="button"
                  onClick={() => onChangeSection('blocks')}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#00f5d4] text-slate-950 cursor-pointer"
                >
                  Agregar Primer Bloque
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
