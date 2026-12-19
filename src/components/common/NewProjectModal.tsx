import React, { useState, useEffect } from 'react';
import { FolderPlus, X, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    description: string;
    subdomain?: string;
  }) => Promise<void>;
}

function previewSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [slug, setSlug] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setSlug('');
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const computedSlug = previewSlug(slug || name);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('El nombre del proyecto es obligatorio.');
      return;
    }
    if (trimmedName.length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }
    if (trimmedName.length > 120) {
      setError('El nombre no puede superar 120 caracteres.');
      return;
    }
    if (description.trim().length > 500) {
      setError('La descripción no puede superar 500 caracteres.');
      return;
    }
    if (slug.trim() && computedSlug.length < 3) {
      setError('El identificador URL debe tener al menos 3 caracteres válidos (a-z, 0-9, guiones).');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        description: description.trim() || 'Plataforma web creada en NovaCell Studio',
        subdomain: slug.trim() ? computedSlug : undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo crear el proyecto. Intenta de nuevo.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#090e1f] border border-[#00f5d4]/35 shadow-2xl overflow-hidden text-slate-100"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-black/30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/30 shrink-0">
              <FolderPlus className="w-4 h-4" />
            </div>
            <h2 id="new-project-title" className="text-base font-bold text-white truncate">
              Crear Nuevo Proyecto
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar ventana"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="np-name" className="block text-xs font-semibold text-slate-200">
              Nombre del proyecto <span className="text-rose-400">*</span>
            </label>
            <input
              id="np-name"
              type="text"
              autoFocus
              maxLength={120}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ej. Mi Portal Comercial"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="np-desc" className="block text-xs font-semibold text-slate-200">
              Descripción <span className="text-slate-500 font-normal">(opcional)</span>
            </label>
            <textarea
              id="np-desc"
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe brevemente el objetivo de tu sitio o app web..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4] resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="np-slug" className="block text-xs font-semibold text-slate-200">
              Identificador de enlace <span className="text-slate-500 font-normal">(opcional)</span>
            </label>
            <div className="flex items-center rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs font-mono focus-within:border-[#00f5d4]">
              <span className="text-slate-500 shrink-0">/p/</span>
              <input
                id="np-slug"
                type="text"
                maxLength={64}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder={computedSlug || 'mi-sitio'}
                className="flex-1 min-w-0 bg-transparent text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Vista previa del enlace al publicar: <span className="font-mono text-slate-400">/p/{computedSlug || 'proyecto'}</span>
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? 'Creando...' : 'Crear Proyecto'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
