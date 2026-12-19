import React, { useState, useEffect } from 'react';
import { Project, CanvasElement, DataSourceMode } from '../../types';
import { getProjectVersionTag } from '../../lib/api';
import {
  GitBranch,
  Rocket,
  Clock,
  RotateCcw,
  Plus,
  Users,
  ExternalLink,
  Copy,
  Check,
  Globe,
  Loader2,
  AlertCircle,
  EyeOff,
} from 'lucide-react';

interface VersionControlDeployModalProps {
  project: Project;
  dataSourceMode: DataSourceMode;
  onPublish: (slug?: string) => Promise<void>;
  onUnpublish: () => Promise<void>;
  onSaveSnapshot: (message: string) => Promise<void>;
  onRestoreSnapshot: (elements: CanvasElement[], versionTag: string) => Promise<void>;
  onOpenPreview: (slug: string) => void;
}

export const VersionControlDeployModal: React.FC<VersionControlDeployModalProps> = ({
  project,
  dataSourceMode,
  onPublish,
  onUnpublish,
  onSaveSnapshot,
  onRestoreSnapshot,
  onOpenPreview,
}) => {
  const [activeTab, setActiveTab] = useState<'deploy' | 'history' | 'collab'>('deploy');
  const [slugInput, setSlugInput] = useState(project.publishedSlug || project.subdomain || '');
  const [isBusy, setIsBusy] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [newVersionMessage, setNewVersionMessage] = useState('');
  const [isCreatingSnapshot, setIsCreatingSnapshot] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState<string | null>(null);

  useEffect(() => {
    setSlugInput(project.publishedSlug || project.subdomain || '');
  }, [project.id, project.publishedSlug, project.subdomain]);

  const isPublished = project.status === 'published' && Boolean(project.publishedSlug);
  const previewPath = project.publishedSlug ? `/p/${project.publishedSlug}` : null;
  const fullPreviewUrl = previewPath ? `${window.location.origin}${previewPath}` : '';
  const versionTag = getProjectVersionTag(project);

  const handlePublishClick = async () => {
    setFeedbackError(null);
    setFeedbackOk(null);
    setIsBusy(true);
    try {
      await onPublish(slugInput.trim() || undefined);
      setFeedbackOk('Proyecto publicado correctamente en la ruta interna de vista previa.');
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'No se pudo publicar el proyecto.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleUnpublishClick = async () => {
    setFeedbackError(null);
    setFeedbackOk(null);
    setIsBusy(true);
    try {
      await onUnpublish();
      setFeedbackOk('El proyecto volvió a estado Borrador.');
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'No se pudo despublicar el proyecto.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateSnapshot = async () => {
    const msg = newVersionMessage.trim();
    if (!msg) {
      setFeedbackError('Escribe una breve descripción de los cambios para guardar la versión.');
      return;
    }
    setFeedbackError(null);
    setFeedbackOk(null);
    setIsBusy(true);
    try {
      await onSaveSnapshot(msg);
      setNewVersionMessage('');
      setIsCreatingSnapshot(false);
      setFeedbackOk('Nueva versión guardada en el historial.');
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'No se pudo guardar la versión.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleRestore = async (elements: CanvasElement[], tag: string) => {
    setFeedbackError(null);
    setFeedbackOk(null);
    setIsBusy(true);
    try {
      await onRestoreSnapshot(elements, tag);
      setFeedbackOk(`Se restauraron los bloques de ${tag}.`);
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'No se pudo restaurar la versión.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setFeedbackError('No se pudo copiar el enlace al portapapeles.');
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#070b16]/80 backdrop-blur-sm text-slate-100 overflow-hidden relative z-10">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10 bg-[#0a0f24]/90 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/30 shrink-0">
            <Rocket className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              Publicación e Historial
            </h2>
            <p className="text-xs text-slate-400 truncate">
              {project.name} · Versión actual{' '}
              <span className="font-mono text-[#00f5d4]">{versionTag}</span>
            </p>
          </div>
        </div>

        {/* Tab switcher — scrolls cleanly if needed at 360px */}
        <div className="flex items-center gap-1 p-1 bg-white/5 rounded-xl border border-white/10 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab('deploy')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'deploy'
                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Rocket className="w-3.5 h-3.5 shrink-0" />
            <span>Publicar</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5 shrink-0" />
            <span>Versiones ({project.versions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('collab')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'collab'
                ? 'bg-[#00f5d4] text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>Equipo</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-5xl mx-auto w-full space-y-5">
        {feedbackError && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{feedbackError}</span>
          </div>
        )}

        {feedbackOk && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center gap-2.5">
            <Check className="w-4 h-4 shrink-0" />
            <span>{feedbackOk}</span>
          </div>
        )}

        {dataSourceMode !== 'server' && (
          <div className="p-3.5 rounded-xl bg-amber-500/12 border border-amber-500/35 text-xs text-amber-200 leading-relaxed">
            Estás en <strong>Modo local</strong> porque el servidor no responde. Las rutas{' '}
            <span className="font-mono">/p/&lt;slug&gt;</span> reales solo se publican cuando el
            servidor está conectado.
          </div>
        )}

        {activeTab === 'deploy' && (
          <div className="space-y-5">
            {/* Real Publish Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#090e21] border border-white/10 shadow-xl space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${
                        isPublished
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                          : 'bg-slate-500/15 text-slate-300 border-white/15'
                      }`}
                    >
                      {isPublished ? 'PUBLICADO' : 'BORRADOR'}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Versión {versionTag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white break-words">{project.name}</h3>
                  {isPublished && project.publishedAt && (
                    <p className="text-xs text-slate-400">
                      Última publicación:{' '}
                      {new Date(project.publishedAt).toLocaleString('es-ES')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePublishClick}
                    disabled={isBusy || dataSourceMode !== 'server'}
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-[#00f5d4] to-emerald-400 text-slate-950 hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Rocket className="w-4 h-4" />
                    )}
                    <span>{isPublished ? 'Actualizar publicación' : 'Publicar vista previa'}</span>
                  </button>

                  {isPublished && (
                    <button
                      type="button"
                      onClick={handleUnpublishClick}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/15 hover:border-rose-500/35 text-slate-200 hover:text-rose-200 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Volver a borrador</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Slug Input */}
              <div className="pt-4 border-t border-white/10 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-200">
                  Ruta interna de vista previa
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-[200px] flex items-center bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono focus-within:border-[#00f5d4]">
                    <span className="text-slate-500 shrink-0">/p/</span>
                    <input
                      type="text"
                      value={slugInput}
                      onChange={(e) =>
                        setSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                      }
                      placeholder="mi-proyecto"
                      maxLength={64}
                      className="bg-transparent text-white focus:outline-none w-full min-w-0"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Al publicar, se guarda una instantánea del lienzo en el servidor de esta app y se
                  habilita la ruta de solo lectura dentro de NovaCell Studio.
                </p>
              </div>

              {/* Active Published Link Controls */}
              {isPublished && previewPath && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-mono text-emerald-200 truncate">
                      {previewPath}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(fullPreviewUrl)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
                    >
                      {copiedLink ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedLink ? 'Copiado' : 'Copiar enlace'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenPreview(project.publishedSlug!)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Abrir vista previa</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Honest Real Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[11px] text-slate-400">Versión</span>
                  <div className="text-lg font-bold text-white font-mono mt-0.5">{versionTag}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[11px] text-slate-400">Bloques</span>
                  <div className="text-lg font-bold text-white font-mono mt-0.5">
                    {project.elements.length}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[11px] text-slate-400">Colecciones</span>
                  <div className="text-lg font-bold text-white font-mono mt-0.5">
                    {project.collections.length}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[11px] text-slate-400">Dominio propio</span>
                  <div className="text-sm font-semibold text-amber-300 mt-1">Próximamente</div>
                </div>
              </div>
            </div>

            {/* Honest Scope Note */}
            <div className="p-5 rounded-2xl bg-[#090e21] border border-white/10 space-y-2 text-xs text-slate-400 leading-relaxed">
              <h4 className="text-sm font-semibold text-white">
                Alcance de publicación actual
              </h4>
              <p>
                Esta publicación funciona dentro de esta misma aplicación (<span className="font-mono text-slate-200">/p/&lt;slug&gt;</span>) leyendo los datos desde{' '}
                <span className="font-mono text-slate-200">data/novacell-db.json</span>. No
                configura DNS, certificados externos ni CDN global.
              </p>
              <p className="text-amber-300">
                Dominio propio, base de datos administrada multiinstancia y despliegue externo:
                Próximamente.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Historial de Versiones ({versionTag} actual)
                </h3>
                <p className="text-xs text-slate-400">
                  Cada guardado o publicación incrementa la versión de forma consistente en lista,
                  editor e historial.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCreatingSnapshot(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#00f5d4] text-slate-950 hover:brightness-110 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Guardar Snapshot</span>
              </button>
            </div>

            {isCreatingSnapshot && (
              <div className="p-4 rounded-xl bg-[#0a1026] border border-[#00f5d4]/40 space-y-3">
                <h4 className="text-xs font-semibold text-[#00f5d4]">
                  Guardar nueva versión (será v{project.versionNumber + 1})
                </h4>
                <input
                  type="text"
                  placeholder="Descripción del cambio (ej. Ajuste de portada y bloques)"
                  value={newVersionMessage}
                  onChange={(e) => setNewVersionMessage(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-black/60 border border-white/20 text-white focus:outline-none focus:border-[#00f5d4]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCreateSnapshot}
                    disabled={isBusy}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#00f5d4] text-slate-950 rounded-lg hover:brightness-110 cursor-pointer disabled:opacity-50"
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingSnapshot(false)}
                    className="px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {project.versions.map((version, index) => (
                <div
                  key={version.id}
                  className="p-4 rounded-xl bg-[#090e21] border border-white/10 flex flex-wrap items-center justify-between gap-4 hover:border-white/20 transition-all"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-white/5 text-[#00f5d4] mt-0.5 shrink-0">
                      <GitBranch className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white font-mono">
                          {version.versionTag}
                        </span>
                        {index === 0 && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                            ACTUAL
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 mt-1 break-words">{version.message}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-400 font-mono">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(version.timestamp).toLocaleString('es-ES')}
                        </span>
                        <span>{version.elementsSnapshot.length} bloques</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRestore(version.elementsSnapshot, version.versionTag)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#00f5d4]" />
                    <span>Restaurar</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'collab' && (
          <div className="space-y-5">
            <div className="p-6 rounded-2xl bg-[#090e21] border border-amber-500/30 space-y-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-300" />
                <h3 className="text-base font-semibold text-white">
                  Colaboración multiusuario en tiempo real — Próximamente
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Actualmente este estudio opera con un único archivo persistente en el servidor (
                <span className="font-mono text-slate-200">data/novacell-db.json</span>) sin
                edición simultánea por WebSockets ni cuentas de equipo.
              </p>
              <p className="text-xs text-slate-400">
                La sincronización multiusuario, permisos por rol y control de concurrencia en vivo
                se habilitarán junto con la base de datos administrada.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
