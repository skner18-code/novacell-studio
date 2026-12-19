import React, { useEffect, useState } from 'react';
import { PublishedProjectPayload } from '../../types';
import { api } from '../../lib/api';
import { CanvasElementRenderer } from '../editor/CanvasElementRenderer';
import { SolarisNucleoPage } from '../solaris/SolarisNucleoPage';
import { WebsccnrFreePage } from '../websccnr/WebsccnrFreePage';
import { ArrowLeft, Check, Copy, Loader2, AlertCircle, Globe } from 'lucide-react';

interface PublishedPreviewPageProps {
  slug: string;
  onBackToStudio: () => void;
}

export const PublishedPreviewPage: React.FC<PublishedPreviewPageProps> = ({
  slug,
  onBackToStudio,
}) => {
  if (slug === 'solaris-nucleo-1-618') {
    return <SolarisNucleoPage onBackToStudio={onBackToStudio} />;
  }

  if (slug === 'websccnr-free') {
    return <WebsccnrFreePage onBackToStudio={onBackToStudio} />;
  }

  return (
    <StandardPublishedPreviewPage slug={slug} onBackToStudio={onBackToStudio} />
  );
};

const StandardPublishedPreviewPage: React.FC<PublishedPreviewPageProps> = ({
  slug,
  onBackToStudio,
}) => {
  const [project, setProject] = useState<PublishedProjectPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getPublished(slug)
      .then((res) => {
        if (active) setProject(res.project);
      })
      .catch((err) => {
        if (active) {
          setProject(null);
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar la vista previa publicada.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleCopyLink = async () => {
    const fullUrl = `${window.location.origin}/p/${slug}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen h-screen overflow-y-auto w-full bg-[#05070f] text-slate-100 flex flex-col">
      {/* Compact Top Preview Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060914]/95 backdrop-blur-xl px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToStudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00f5d4]" />
              <span>Volver al Estudio</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Vista previa publicada · solo lectura</span>
              </div>
              <div className="text-[11px] font-mono text-slate-400 truncate">
                /p/{slug}
                {project ? ` · v${project.versionNumber}` : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#00f5d4]/15 hover:bg-[#00f5d4]/25 border border-[#00f5d4]/40 text-xs font-semibold text-[#00f5d4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Enlace copiado' : 'Copiar enlace'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-300">
            <Loader2 className="w-8 h-8 text-[#00f5d4] animate-spin" />
            <p className="text-sm">Cargando vista previa publicada...</p>
          </div>
        )}

        {!loading && error && (
          <div className="max-w-lg mx-auto my-12 p-8 rounded-2xl bg-[#090e1f] border border-white/10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-xl font-bold text-white">
              Vista previa no disponible
            </h1>
            <p className="text-sm text-slate-400">{error}</p>
            <button
              type="button"
              onClick={onBackToStudio}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00f5d4] text-slate-950 font-semibold text-xs hover:brightness-110 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ir a NovaCell Studio</span>
            </button>
          </div>
        )}

        {!loading && project && (
          <div className="space-y-6">
            {project.elements.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-[#090e1f]/70 text-sm text-slate-400">
                Este proyecto publicado aún no tiene bloques visibles.
              </div>
            ) : (
              project.elements.map((el) => (
                <CanvasElementRenderer
                  key={el.id}
                  element={el}
                  isSelected={false}
                  isInteractiveMode={true}
                  isReadOnlyPreview={true}
                  onSelect={() => {}}
                  onDelete={() => {}}
                  onDuplicate={() => {}}
                  onMoveUp={() => {}}
                  onMoveDown={() => {}}
                  collections={project.collections}
                />
              ))
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-white/5 bg-[#060914] px-4 py-4 text-center text-[11px] font-mono text-slate-500">
        Vista previa interna servida por NovaCell Studio · Publicado{' '}
        {project?.publishedAt
          ? new Date(project.publishedAt).toLocaleString('es-ES')
          : ''}
      </footer>
    </div>
  );
};
