import React, { useState } from 'react';
import { CanvasElement, CloudCollection } from '../../types';
import {
  getElementContainerStyle,
  getBorderRadiusClass,
  getPaddingClass,
  neonColorMap,
} from '../../utils/neonStyles';
import { sanitizeHref } from '../../lib/api';
import { Database, CheckCircle, Info } from 'lucide-react';

interface CanvasElementRendererProps {
  element: CanvasElement;
  isSelected: boolean;
  isInteractiveMode: boolean;
  isReadOnlyPreview?: boolean;
  onSelect: () => void;
  onEditInInspector?: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  collections: CloudCollection[];
  onFormSubmitToCloudDb?: (
    collectionId: string,
    record: Record<string, unknown>
  ) => Promise<void> | void;
}

export const CanvasElementRenderer: React.FC<CanvasElementRendererProps> = ({
  element,
  isSelected,
  isInteractiveMode,
  isReadOnlyPreview = false,
  onSelect,
  onEditInInspector,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  collections,
  onFormSubmitToCloudDb,
}) => {
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const neon = neonColorMap[element.style.neonColor] || neonColorMap.cyan;
  const containerStyle = getElementContainerStyle(element.style);
  const radiusClass = getBorderRadiusClass(element.style.borderRadius);
  const paddingClass = getPaddingClass(element.style.padding);

  const boundCollection = element.dataBinding?.collectionId
    ? collections.find((c) => c.id === element.dataBinding?.collectionId)
    : null;

  const targetFormCollectionId =
    element.dataBinding?.collectionId ||
    collections.find((c) => c.id === 'col-leads')?.id ||
    collections[0]?.id ||
    '';

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnlyPreview) return;
    if (!formEmail.trim()) return;
    if (!onFormSubmitToCloudDb || !targetFormCollectionId) {
      setFormError('No hay una colección vinculada para guardar el registro.');
      return;
    }

    setFormError(null);
    setFormSubmitting(true);
    try {
      await onFormSubmitToCloudDb(targetFormCollectionId, {
        name: formName.trim() || 'Contacto',
        email: formEmail.trim(),
        plan: 'Estándar',
        date: new Date().toISOString().split('T')[0],
        verified: false,
      });
      setFormSubmitted(true);
      setFormName('');
      setFormEmail('');
      window.setTimeout(() => setFormSubmitted(false), 3500);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar el registro.'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (!isInteractiveMode) {
          e.stopPropagation();
          onSelect();
        }
      }}
      className={`relative group transition-all duration-200 ${radiusClass} ${
        !isInteractiveMode && isSelected
          ? 'ring-2 ring-[#00f5d4] shadow-[0_0_30px_rgba(0,245,212,0.35)]'
          : !isInteractiveMode
          ? 'hover:ring-1 hover:ring-white/20 cursor-pointer'
          : ''
      }`}
    >
      {/* Inline Non-Overlapping Control Bar in Design Mode */}
      {!isInteractiveMode && isSelected && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#0a0f24]/95 border border-[#00f5d4]/60 shadow-lg text-xs font-mono text-white">
          <span className="font-semibold text-[#00f5d4] uppercase tracking-wide whitespace-nowrap">
            Bloque: {element.type}
          </span>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {onEditInInspector && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditInInspector();
                }}
                title="Abrir en Inspector Visual"
                className="px-2.5 py-1 bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/35 hover:bg-[#00f5d4]/25 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Inspector
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMoveUp();
              }}
              title="Mover arriba"
              className="px-2 py-1 hover:text-[#00f5d4] hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              ↑ Subir
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMoveDown();
              }}
              title="Mover abajo"
              className="px-2 py-1 hover:text-[#00f5d4] hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              ↓ Bajar
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate();
              }}
              title="Duplicar"
              className="px-2 py-1 hover:text-[#00f5d4] hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Duplicar
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Eliminar"
              className="px-2 py-1 text-rose-400 hover:bg-rose-400/20 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        </div>
      )}

      {/* Main Container Render */}
      <div
        style={containerStyle}
        className={`border backdrop-blur-xl transition-all ${radiusClass} ${paddingClass} text-slate-100 overflow-hidden relative`}
      >
        <div
          className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ backgroundColor: neon.hex }}
        />

        {element.type === 'navbar' && (
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`text-base sm:text-xl font-bold font-display tracking-tight truncate ${neon.text}`}
              >
                {element.title}
              </span>
              {element.subtitle && (
                <span className="text-xs text-slate-400 hidden lg:inline whitespace-nowrap">
                  · {element.subtitle}
                </span>
              )}
            </div>

            <nav className="hidden md:flex flex-wrap items-center gap-5 text-sm font-medium text-slate-300">
              {element.items?.map((item) => (
                <a
                  key={item.id}
                  href={sanitizeHref(item.url)}
                  onClick={(e) => {
                    if (!item.url || item.url.startsWith('#')) e.preventDefault();
                  }}
                  className="hover:text-white transition-colors whitespace-nowrap"
                >
                  {item.title}
                </a>
              ))}
            </nav>

            <button
              type="button"
              className={`px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 transition-all hover:brightness-110 shadow-sm whitespace-nowrap shrink-0 ${neon.bg}`}
              style={{ boxShadow: `0 0 20px -3px ${neon.glow}` }}
            >
              {element.buttonText || 'Comenzar'}
            </button>
          </div>
        )}

        {element.type === 'hero' && (
          <div
            className={`flex flex-col gap-5 ${
              element.style.alignment === 'center'
                ? 'items-center text-center max-w-3xl mx-auto'
                : 'items-start text-left'
            }`}
          >
            {element.badgeText && (
              <span className="text-[11px] font-mono tracking-wider px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                {element.badgeText}
              </span>
            )}

            <h1 className="text-2xl sm:text-5xl font-extrabold font-display text-white tracking-tight leading-tight text-balance">
              {element.title}
            </h1>

            {element.subtitle && (
              <p className="text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {element.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {element.buttonText && (
                <button
                  type="button"
                  className={`px-6 py-3 rounded-xl text-sm font-bold text-slate-950 transition-all hover:brightness-110 active:scale-[0.98] ${neon.bg}`}
                  style={{ boxShadow: `0 0 25px -4px ${neon.glow}` }}
                >
                  {element.buttonText}
                </button>
              )}
              {element.secondaryButtonText && (
                <button
                  type="button"
                  className="px-5 py-3 rounded-xl text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
                >
                  {element.secondaryButtonText}
                </button>
              )}
            </div>
          </div>
        )}

        {element.type === 'features' && (
          <div className="space-y-6 sm:space-y-8">
            <div
              className={`${
                element.style.alignment === 'center' ? 'text-center max-w-2xl mx-auto' : ''
              }`}
            >
              <h2 className="text-xl sm:text-3xl font-bold font-display text-white tracking-tight">
                {element.title}
              </h2>
              {element.subtitle && (
                <p className="text-sm text-slate-400 mt-2">{element.subtitle}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {element.items?.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all space-y-2 flex flex-col justify-between"
                >
                  <div>
                    {item.tag && (
                      <span className="text-[10px] font-mono text-slate-400">
                        {item.tag}
                      </span>
                    )}
                    <h3 className="text-base font-semibold text-white mt-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {element.type === 'cloud-table' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#00f5d4] shrink-0" />
                  <h3 className="text-base sm:text-lg font-bold font-display text-white truncate">
                    {element.title}
                  </h3>
                </div>
                {element.subtitle && (
                  <p className="text-xs text-slate-400 mt-0.5">{element.subtitle}</p>
                )}
              </div>

              {boundCollection && (
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  {boundCollection.name} ({boundCollection.records.length} registros)
                </span>
              )}
            </div>

            {boundCollection ? (
              <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/40">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900/80 border-b border-white/10 text-slate-300">
                    <tr>
                      {boundCollection.fields.map((f) => (
                        <th key={f.key} className="py-2.5 px-4 font-semibold whitespace-nowrap">
                          {f.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {boundCollection.records.length === 0 ? (
                      <tr>
                        <td
                          colSpan={Math.max(1, boundCollection.fields.length)}
                          className="py-6 px-4 text-center text-slate-500"
                        >
                          Esta colección aún no tiene registros.
                        </td>
                      </tr>
                    ) : (
                      boundCollection.records
                        .slice(0, element.dataBinding?.limit || 10)
                        .map((rec, i) => (
                          <tr key={String(rec.id ?? i)} className="hover:bg-white/[0.02]">
                            {boundCollection.fields.map((f) => (
                              <td key={f.key} className="py-2 px-4 text-slate-300 whitespace-nowrap">
                                {f.type === 'badge' ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/20">
                                    {String(rec[f.key] ?? '—')}
                                  </span>
                                ) : f.type === 'boolean' ? (
                                  <span
                                    className={`text-[10px] ${
                                      rec[f.key] ? 'text-emerald-400' : 'text-slate-400'
                                    }`}
                                  >
                                    {rec[f.key] ? 'SÍ' : 'NO'}
                                  </span>
                                ) : (
                                  <span>{String(rec[f.key] ?? '—')}</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-white/10 rounded-xl">
                Selecciona una colección en el Inspector Visual para vincular sus datos.
              </div>
            )}
          </div>
        )}

        {element.type === 'lead-form' && (
          <div className="max-w-xl mx-auto text-center space-y-4">
            {element.badgeText && (
              <span className="text-[11px] font-mono tracking-wider px-3 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/30">
                {element.badgeText}
              </span>
            )}
            <h2 className="text-xl sm:text-3xl font-bold font-display text-white">
              {element.title}
            </h2>
            {element.subtitle && (
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                {element.subtitle}
              </p>
            )}

            {isReadOnlyPreview ? (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 flex items-center justify-center gap-2">
                <Info className="w-4 h-4 text-[#00f5d4] shrink-0" />
                <span>
                  Vista previa pública en modo solo lectura. El envío de formularios públicos estará disponible próximamente.
                </span>
              </div>
            ) : formSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5 shrink-0" />
                <span>Registro guardado en la colección vinculada.</span>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-3 pt-2 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Nombre completo"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4]"
                  />
                </div>
                {formError && (
                  <p className="text-xs text-rose-300">{formError}</p>
                )}
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className={`w-full py-3 rounded-xl text-xs font-bold text-slate-950 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 cursor-pointer ${neon.bg}`}
                  style={{ boxShadow: `0 0 20px -3px ${neon.glow}` }}
                >
                  {formSubmitting ? 'Guardando...' : element.buttonText || 'Enviar Información'}
                </button>
              </form>
            )}
          </div>
        )}

        {element.type === 'pricing' && (
          <div className="space-y-6 sm:space-y-8">
            <div
              className={`${
                element.style.alignment === 'center' ? 'text-center max-w-2xl mx-auto' : ''
              }`}
            >
              <h2 className="text-xl sm:text-3xl font-bold font-display text-white tracking-tight">
                {element.title}
              </h2>
              {element.subtitle && (
                <p className="text-sm text-slate-400 mt-2">{element.subtitle}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {element.items?.map((item, idx) => {
                const isHighlight = idx === 1;
                return (
                  <div
                    key={item.id}
                    className={`p-5 sm:p-6 rounded-2xl flex flex-col justify-between transition-all ${
                      isHighlight
                        ? 'bg-[#0a1226] border border-[#00f5d4]/50 shadow-[0_0_30px_rgba(0,245,212,0.15)]'
                        : 'bg-white/[0.02] border border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-bold text-white">{item.title}</span>
                        {item.tag && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300 whitespace-nowrap">
                            {item.tag}
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-white font-mono">
                          {item.price}
                        </span>
                        <span className="text-xs text-slate-400">/mes</span>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.description}
                      </p>

                      {item.value && (
                        <div className="pt-2 text-[11px] text-slate-300 font-mono border-t border-white/5">
                          {item.value}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className={`w-full mt-6 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isHighlight
                          ? 'bg-[#00f5d4] text-slate-950 font-bold hover:brightness-110 shadow-[0_0_15px_rgba(0,245,212,0.3)]'
                          : 'bg-white/10 text-white hover:bg-white/15'
                      }`}
                    >
                      Seleccionar {item.title}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {element.type === 'bento' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 p-5 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
              <span className="text-[11px] font-mono text-[#00f5d4]">BLOQUE DESTACADO</span>
              <h3 className="text-lg sm:text-xl font-bold text-white">{element.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {element.subtitle ||
                  'Mosaico adaptable para destacar secciones clave, resúmenes o llamadas a la acción.'}
              </p>
            </div>
            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3 flex flex-col justify-between">
              <span className="text-[11px] font-mono text-emerald-400">RESUMEN</span>
              <div className="text-xl font-bold font-mono text-white">
                {boundCollection ? `${boundCollection.records.length} reg.` : 'Editable'}
              </div>
              <p className="text-xs text-slate-400">
                {boundCollection
                  ? `Vinculado a ${boundCollection.name}.`
                  : 'Conecta una colección desde el inspector.'}
              </p>
            </div>
          </div>
        )}

        {element.type === 'cta' && (
          <div className="text-center py-6 space-y-4 max-w-2xl mx-auto">
            <h2 className="text-xl sm:text-4xl font-bold font-display text-white">
              {element.title}
            </h2>
            {element.subtitle && (
              <p className="text-sm text-slate-300">{element.subtitle}</p>
            )}
            <button
              type="button"
              className={`px-8 py-3.5 rounded-xl text-sm font-bold text-slate-950 transition-all hover:brightness-110 ${neon.bg}`}
              style={{ boxShadow: `0 0 30px -4px ${neon.glow}` }}
            >
              {element.buttonText || 'Comenzar Ahora'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
