import React, { useState, useEffect } from 'react';
import { Project, DataSourceMode } from '../../types';
import { getProjectVersionTag } from '../../lib/api';
import {
  HardDrive,
  Download,
  FileCode,
  FileText,
  Copy,
  Check,
  Globe2,
  Layers,
  Database,
  Plus,
  Search,
  Trash2,
  ExternalLink,
  X,
  FolderOpen,
} from 'lucide-react';

interface ControlPanelProps {
  projects: Project[];
  activeProject: Project;
  dataSourceMode: DataSourceMode;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  filteredProjects: Project[];
  isSearching: boolean;
  onSelectProject: (proj: Project) => void;
  onCreateNewProject: () => void;
  onDeleteProject: (id: string) => Promise<void>;
  onOpenPreview: (slug: string) => void;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsxText(raw: string): string {
  return raw.replace(/[{}<>]/g, (ch) => {
    if (ch === '{') return '&#123;';
    if (ch === '}') return '&#125;';
    if (ch === '<') return '&lt;';
    return '&gt;';
  });
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  projects,
  activeProject,
  dataSourceMode,
  searchQuery,
  onSearchQueryChange,
  filteredProjects,
  isSearching,
  onSelectProject,
  onCreateNewProject,
  onDeleteProject,
  onOpenPreview,
}) => {
  const [activeExportFormat, setActiveExportFormat] = useState<'html' | 'react' | 'json' | 'md'>(
    'html'
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [localInput, setLocalInput] = useState(searchQuery);

  useEffect(() => {
    setLocalInput(searchQuery);
  }, [searchQuery]);

  // Real metrics derived strictly from stored project data
  const totalCollections = projects.reduce((sum, p) => sum + (p.collections?.length || 0), 0);
  const totalRecords = projects.reduce(
    (sum, p) =>
      sum +
      (p.collections || []).reduce((cSum, c) => cSum + (c.records?.length || 0), 0),
    0
  );
  const publishedCount = projects.filter(
    (p) => p.status === 'published' && Boolean(p.publishedSlug)
  ).length;
  const draftCount = projects.length - publishedCount;
  const activeVersionTag = getProjectVersionTag(activeProject);

  const generateStandaloneHTML = () => {
    const safeTitle = escapeHtml(activeProject.name);
    return `<!DOCTYPE html>
<html lang="es" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} - NovaCell Studio</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #05070f; color: #f8fafc; }
    h1, h2, h3 { font-family: 'Outfit', sans-serif; }
    .neon-cyan { border-color: rgba(0, 245, 212, 0.4); box-shadow: 0 0 25px -5px rgba(0, 245, 212, 0.3); }
    .neon-violet { border-color: rgba(168, 85, 247, 0.4); box-shadow: 0 0 25px -5px rgba(168, 85, 247, 0.3); }
  </style>
</head>
<body class="min-h-screen bg-[#05070f] p-4 sm:p-8">
  <div class="max-w-5xl mx-auto space-y-8">
    ${activeProject.elements
      .map(
        (el) => `
    <!-- Bloque: ${escapeHtml(el.type)} -->
    <section class="p-8 rounded-2xl bg-[#090e21] border border-white/10 ${
      el.style.neonColor === 'cyan' ? 'neon-cyan' : 'neon-violet'
    }">
      <h2 class="text-2xl font-bold text-white mb-2">${escapeHtml(el.title)}</h2>
      ${el.subtitle ? `<p class="text-slate-400 text-sm mb-4">${escapeHtml(el.subtitle)}</p>` : ''}
      ${
        el.buttonText
          ? `<button class="px-5 py-2.5 rounded-xl bg-[#00f5d4] text-slate-950 font-semibold text-sm hover:brightness-110 transition-all">${escapeHtml(el.buttonText)}</button>`
          : ''
      }
    </section>`
      )
      .join('\n')}
  </div>
</body>
</html>`;
  };

  const generateReactCode = () => {
    const componentName =
      activeProject.name.replace(/[^a-zA-Z0-9]/g, '') || 'NovaCell';
    return `import React from 'react';

export default function ${componentName}Platform() {
  return (
    <div className="min-h-screen bg-[#05070f] text-slate-100 p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        ${activeProject.elements
          .map(
            (el) => `
        <section key="${escapeHtml(el.id)}" className="p-8 rounded-2xl bg-[#090e21] border border-white/10 shadow-lg">
          <h2 className="text-2xl font-bold text-white mb-2">${escapeJsxText(el.title)}</h2>
          ${el.subtitle ? `<p className="text-slate-400 text-sm mb-4">${escapeJsxText(el.subtitle)}</p>` : ''}
          ${
            el.buttonText
              ? `<button className="px-5 py-2.5 rounded-xl bg-[#00f5d4] text-slate-950 font-semibold text-sm hover:brightness-110 transition-all">${escapeJsxText(el.buttonText)}</button>`
              : ''
          }
        </section>`
          )
          .join('\n')}
      </div>
    </div>
  );
}`;
  };

  const generateMarkdownDoc = () => {
    const statusLabel =
      activeProject.status === 'published' && activeProject.publishedSlug
        ? `Publicado en \`/p/${activeProject.publishedSlug}\``
        : 'Borrador';
    return `# ${activeProject.name}

> ${activeProject.description}

- **Versión actual:** ${activeVersionTag}
- **Estado:** ${statusLabel}
- **Bloques:** ${activeProject.elements.length}
- **Colecciones:** ${activeProject.collections.length}
- **Última actualización:** ${new Date(activeProject.updatedAt).toLocaleString('es-ES')}

## Estructura de Bloques
${activeProject.elements.map((el, i) => `${i + 1}. **${el.type.toUpperCase()}**: ${el.title}`).join('\n')}

---
*Generado por NovaCell Studio.*
`;
  };

  const getCodeContent = () => {
    switch (activeExportFormat) {
      case 'html':
        return generateStandaloneHTML();
      case 'react':
        return generateReactCode();
      case 'json':
        return JSON.stringify(activeProject, null, 2);
      case 'md':
        return generateMarkdownDoc();
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(getCodeContent());
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleDownloadFile = () => {
    const content = getCodeContent();
    let extension = 'html';
    let mime = 'text/html';
    if (activeExportFormat === 'react') {
      extension = 'tsx';
      mime = 'text/typescript';
    } else if (activeExportFormat === 'json') {
      extension = 'json';
      mime = 'application/json';
    } else if (activeExportFormat === 'md') {
      extension = 'md';
      mime = 'text/markdown';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeProject.subdomain || 'proyecto'}-export.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConfirmDelete = async (id: string) => {
    setDeleteError(null);
    try {
      await onDeleteProject(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'No se pudo eliminar el proyecto.'
      );
    }
  };

  return (
    <div className="h-full bg-[#070b16]/80 backdrop-blur-sm text-slate-100 overflow-y-auto relative z-10 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto w-full space-y-6">
        {/* Top Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#090e21]/90 border border-white/10 shadow-xl">
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[#00f5d4] tracking-wide">
              Panel de Proyectos y Exportación
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white mt-1">
              Resumen real del estudio
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Métricas obtenidas directamente de tus proyectos guardados{' '}
              {dataSourceMode === 'server'
                ? 'en data/novacell-db.json.'
                : 'en modo local de respaldo.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onCreateNewProject}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nuevo Proyecto</span>
          </button>
        </div>

        {/* Real Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#090e21] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Proyectos</span>
              <Layers className="w-4 h-4 text-[#00f5d4]" />
            </div>
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              {projects.length}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {publishedCount} pub. · {draftCount} borrador
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#090e21] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Colecciones</span>
              <Database className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              {totalCollections}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {totalRecords} registros totales
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#090e21] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Proyecto Activo</span>
              <Globe2 className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              {activeVersionTag}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {activeProject.elements.length} bloques
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#090e21] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Último cambio</span>
              <HardDrive className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-sm sm:text-base font-bold font-mono text-white">
              {new Date(activeProject.updatedAt).toLocaleDateString('es-ES')}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {new Date(activeProject.updatedAt).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        </div>

        {/* Projects List + Search */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#090e21] border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                Tus Proyectos ({filteredProjects.length})
              </h3>
              <p className="text-xs text-slate-400">
                Busca por nombre o descripción en {dataSourceMode === 'server' ? 'el servidor' : 'el respaldo local'}.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={localInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setLocalInput(val);
                  onSearchQueryChange(val);
                }}
                placeholder="Buscar proyectos..."
                className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-black/60 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4]"
              />
              {localInput && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalInput('');
                    onSearchQueryChange('');
                  }}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {deleteError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
              {deleteError}
            </div>
          )}

          {isSearching ? (
            <div className="py-8 text-center text-xs text-slate-400">Buscando proyectos...</div>
          ) : filteredProjects.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-white/15 rounded-xl">
              No se encontraron proyectos con &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProjects.map((proj) => {
                const isSelected = proj.id === activeProject.id;
                const isPublished =
                  proj.status === 'published' && Boolean(proj.publishedSlug);
                const isConfirming = confirmDeleteId === proj.id;
                return (
                  <div
                    key={proj.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#00f5d4]/10 border-[#00f5d4]/50'
                        : 'bg-white/[0.02] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-white break-words">
                          {proj.name}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0 ${
                            isPublished
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-slate-500/20 text-slate-300'
                          }`}
                        >
                          {isPublished ? 'PUBLICADO' : 'BORRADOR'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {proj.description || 'Sin descripción'}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 font-mono">
                        <span>{getProjectVersionTag(proj)}</span>
                        <span>{proj.elements.length} bloques</span>
                        <span>{proj.collections.length} col.</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectProject(proj)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-[#00f5d4]/15 text-[#00f5d4] hover:bg-[#00f5d4]/25 cursor-pointer"
                        >
                          <FolderOpen className="w-3 h-3" />
                          Abrir
                        </button>
                        {isPublished && proj.publishedSlug && (
                          <button
                            type="button"
                            onClick={() => onOpenPreview(proj.publishedSlug!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                          >
                            <ExternalLink className="w-3 h-3" />
                            /p/{proj.publishedSlug}
                          </button>
                        )}
                      </div>

                      {projects.length > 1 && (
                        isConfirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(proj.id)}
                              className="px-2 py-1 text-[10px] font-semibold rounded bg-rose-500 text-white cursor-pointer"
                            >
                              Sí
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-[10px] text-slate-300 bg-white/10 rounded cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(proj.id)}
                            title="Eliminar proyecto"
                            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Honest Storage Note */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#090e21]/70 border border-white/10 text-xs text-slate-400 leading-relaxed">
          <strong className="text-slate-200">Nota sobre almacenamiento:</strong> Los datos se
          guardan en el archivo del servidor de esta app (
          <span className="font-mono text-slate-300">data/novacell-db.json</span>). Para
          producción multiinstancia se requeriría una base de datos administrada{' '}
          <span className="text-amber-300">(próximamente)</span>.
        </div>

        {/* Multi-Format Export Center */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#090e21] border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                Exportación Multi-Formato ({activeProject.name})
              </h3>
              <p className="text-xs text-slate-400">
                Exporta la estructura de tu proyecto con HTML escapado de forma segura.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors cursor-pointer"
              >
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap border-b border-white/10 gap-2 pb-3">
            <button
              type="button"
              onClick={() => setActiveExportFormat('html')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                activeExportFormat === 'html'
                  ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/35'
                  : 'bg-white/[0.02] border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>HTML (.html)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveExportFormat('react')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                activeExportFormat === 'react'
                  ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/35'
                  : 'bg-white/[0.02] border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>React (.tsx)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveExportFormat('json')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                activeExportFormat === 'json'
                  ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/35'
                  : 'bg-white/[0.02] border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>JSON (.json)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveExportFormat('md')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                activeExportFormat === 'md'
                  ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/35'
                  : 'bg-white/[0.02] border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Markdown (.md)</span>
            </button>
          </div>

          <div className="relative rounded-xl bg-black/70 border border-white/10 p-4 font-mono text-xs text-slate-300 max-h-72 overflow-auto">
            <pre className="whitespace-pre-wrap break-words">{getCodeContent()}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};
