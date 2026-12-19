import React, { useState, useEffect } from 'react';
import { CloudCollection, CloudField, DataSourceMode } from '../../types';
import {
  Database,
  Plus,
  Trash2,
  Search,
  Check,
  X,
  FileSpreadsheet,
  FileCode,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface CloudDatabaseManagerProps {
  projectName: string;
  collections: CloudCollection[];
  dataSourceMode: DataSourceMode;
  onCreateCollection: (payload: Omit<CloudCollection, 'id'>) => Promise<CloudCollection>;
  onUpdateCollection: (
    collectionId: string,
    payload: Partial<Omit<CloudCollection, 'id'>>
  ) => Promise<CloudCollection>;
  onDeleteCollection: (collectionId: string) => Promise<void>;
}

export const CloudDatabaseManager: React.FC<CloudDatabaseManagerProps> = ({
  projectName,
  collections,
  dataSourceMode,
  onCreateCollection,
  onUpdateCollection,
  onDeleteCollection,
}) => {
  const [activeCollectionId, setActiveCollectionId] = useState<string>(
    collections[0]?.id || ''
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [newRecordData, setNewRecordData] = useState<Record<string, string>>({});
  const [isAddingField, setIsAddingField] = useState(false);
  const [newFieldKey, setNewFieldKey] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<CloudField['type']>('string');
  const [isCreatingCollection, setIsCreatingCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDesc, setNewCollectionDesc] = useState('');
  const [confirmDeleteColId, setConfirmDeleteColId] = useState<string | null>(null);
  const [editingCell, setEditingCell] = useState<{ recordId: string; fieldKey: string } | null>(
    null
  );
  const [editValue, setEditValue] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState<string | null>(null);

  useEffect(() => {
    if (!collections.some((c) => c.id === activeCollectionId)) {
      setActiveCollectionId(collections[0]?.id || '');
    }
  }, [collections, activeCollectionId]);

  const activeCollection =
    collections.find((c) => c.id === activeCollectionId) || collections[0];

  const notifyOk = (msg: string) => {
    setFeedbackError(null);
    setFeedbackOk(msg);
    window.setTimeout(() => setFeedbackOk(null), 2600);
  };

  const notifyErr = (err: unknown, fallback: string) => {
    setFeedbackOk(null);
    setFeedbackError(err instanceof Error ? err.message : fallback);
  };

  const coerceValue = (raw: string, type: CloudField['type']): string | number | boolean => {
    if (type === 'number') {
      const n = Number(raw);
      return Number.isFinite(n) ? n : 0;
    }
    if (type === 'boolean') {
      const normalized = raw.trim().toLowerCase();
      return ['true', '1', 'si', 'sí', 'yes', 'activo', 'verdadero'].includes(normalized);
    }
    return raw;
  };

  const handleAddRecord = async () => {
    if (!activeCollection) return;
    const newRecord: Record<string, unknown> = {
      id: `rec-${Date.now()}`,
    };
    activeCollection.fields.forEach((field) => {
      const raw = newRecordData[field.key];
      if (raw !== undefined && raw !== '') {
        newRecord[field.key] = coerceValue(raw, field.type);
      } else if (field.type === 'number') {
        newRecord[field.key] = 0;
      } else if (field.type === 'boolean') {
        newRecord[field.key] = false;
      } else if (field.type === 'date') {
        newRecord[field.key] = new Date().toISOString().split('T')[0];
      } else {
        newRecord[field.key] = '';
      }
    });

    setSaving(true);
    try {
      await onUpdateCollection(activeCollection.id, {
        records: [newRecord, ...activeCollection.records],
      });
      setIsAddingRecord(false);
      setNewRecordData({});
      notifyOk('Registro guardado.');
    } catch (err) {
      notifyErr(err, 'No se pudo guardar el registro.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (!activeCollection) return;
    setSaving(true);
    try {
      await onUpdateCollection(activeCollection.id, {
        records: activeCollection.records.filter((r) => String(r.id) !== recordId),
      });
      notifyOk('Registro eliminado.');
    } catch (err) {
      notifyErr(err, 'No se pudo eliminar el registro.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCell = async (recordId: string, field: CloudField) => {
    if (!activeCollection) return;
    const coerced = coerceValue(editValue, field.type);
    setSaving(true);
    try {
      await onUpdateCollection(activeCollection.id, {
        records: activeCollection.records.map((r) =>
          String(r.id) === recordId ? { ...r, [field.key]: coerced } : r
        ),
      });
      setEditingCell(null);
      notifyOk('Celda actualizada.');
    } catch (err) {
      notifyErr(err, 'No se pudo actualizar la celda.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddField = async () => {
    if (!activeCollection) return;
    const cleanKey = newFieldKey
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (!cleanKey || !newFieldLabel.trim()) {
      setFeedbackError('Indica una clave y una etiqueta visibles para el nuevo campo.');
      return;
    }
    if (activeCollection.fields.some((f) => f.key === cleanKey)) {
      setFeedbackError(`Ya existe un campo con la clave "${cleanKey}".`);
      return;
    }

    const newField: CloudField = {
      key: cleanKey,
      label: newFieldLabel.trim(),
      type: newFieldType,
    };

    setSaving(true);
    try {
      await onUpdateCollection(activeCollection.id, {
        fields: [...activeCollection.fields, newField],
      });
      setIsAddingField(false);
      setNewFieldKey('');
      setNewFieldLabel('');
      notifyOk(`Campo "${newField.label}" agregado.`);
    } catch (err) {
      notifyErr(err, 'No se pudo agregar el campo.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCollection = async () => {
    const name = newCollectionName.trim();
    if (!name) {
      setFeedbackError('El nombre de la colección es obligatorio.');
      return;
    }
    setSaving(true);
    try {
      const created = await onCreateCollection({
        name,
        description: newCollectionDesc.trim() || 'Colección personalizada del proyecto',
        isEncrypted: false,
        fields: [
          { key: 'title', label: 'Título', type: 'string' },
          { key: 'category', label: 'Categoría', type: 'badge' },
          { key: 'active', label: 'Activo', type: 'boolean' },
        ],
        records: [],
      });
      setActiveCollectionId(created.id);
      setIsCreatingCollection(false);
      setNewCollectionName('');
      setNewCollectionDesc('');
      notifyOk(`Colección "${created.name}" creada.`);
    } catch (err) {
      notifyErr(err, 'No se pudo crear la colección.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeleteCollection = async (collectionId: string) => {
    setSaving(true);
    try {
      await onDeleteCollection(collectionId);
      setConfirmDeleteColId(null);
      notifyOk('Colección eliminada.');
    } catch (err) {
      notifyErr(err, 'No se pudo eliminar la colección.');
    } finally {
      setSaving(false);
    }
  };

  const exportToCSV = () => {
    if (!activeCollection) return;
    const headers = activeCollection.fields.map((f) => f.label).join(',');
    const rows = activeCollection.records.map((rec) =>
      activeCollection.fields
        .map((f) => `"${String(rec[f.key] ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeCollection.name.toLowerCase().replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    if (!activeCollection) return;
    const jsonContent = JSON.stringify(activeCollection.records, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeCollection.name.toLowerCase().replace(/\s+/g, '_')}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredRecords = activeCollection
    ? activeCollection.records.filter((rec) =>
        Object.values(rec).some((val) =>
          String(val ?? '').toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : [];

  return (
    <div className="h-full flex flex-col bg-[#070b16]/80 backdrop-blur-sm text-slate-100 overflow-hidden relative z-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10 bg-[#0a0f24]/90 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/30 shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                Colecciones de Datos
              </h2>
              {saving && (
                <span className="inline-flex items-center gap-1 text-xs text-[#00f5d4] font-mono">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Guardando...
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 truncate">
              Proyecto activo: <span className="text-slate-200">{projectName}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={exportToCSV}
            disabled={!activeCollection}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={exportToJSON}
            disabled={!activeCollection}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
          >
            <FileCode className="w-4 h-4 text-[#00f5d4] shrink-0" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCreatingCollection(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nueva Colección</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Messages */}
      {(feedbackError || feedbackOk) && (
        <div
          className={`px-4 sm:px-6 py-2 text-xs flex items-center justify-between gap-2 border-b ${
            feedbackError
              ? 'bg-rose-500/15 border-rose-500/30 text-rose-200'
              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedbackError ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Check className="w-4 h-4 shrink-0" />
            )}
            {feedbackError || feedbackOk}
          </span>
          <button
            type="button"
            onClick={() => {
              setFeedbackError(null);
              setFeedbackOk(null);
            }}
            className="p-1 hover:bg-white/10 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Collections List */}
        <div className="w-full md:w-64 max-h-52 md:max-h-none border-b md:border-b-0 md:border-r border-white/10 bg-[#060913]/90 flex flex-col p-3 sm:p-4 gap-2 shrink-0 overflow-y-auto">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1 py-1">
            Colecciones ({collections.length})
          </div>

          {collections.map((col) => {
            const isSelected = col.id === activeCollection?.id;
            const isConfirming = confirmDeleteColId === col.id;
            return (
              <div
                key={col.id}
                className={`rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-[#00f5d4]/10 border-[#00f5d4]/40'
                    : 'bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveCollectionId(col.id)}
                  className="w-full text-left p-3 flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold truncate ${
                        isSelected ? 'text-[#00f5d4]' : 'text-slate-200'
                      }`}
                    >
                      {col.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>{col.records.length} reg.</span>
                    <span>{col.fields.length} campos</span>
                  </div>
                </button>
                {isSelected && (
                  <div className="px-3 pb-2.5 flex items-center justify-end gap-2">
                    {isConfirming ? (
                      <>
                        <span className="text-[10px] text-rose-300">¿Eliminar?</span>
                        <button
                          type="button"
                          onClick={() => handleConfirmDeleteCollection(col.id)}
                          disabled={saving}
                          className="px-2 py-0.5 text-[10px] font-semibold rounded bg-rose-500 text-white cursor-pointer"
                        >
                          Sí
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteColId(null)}
                          className="px-2 py-0.5 text-[10px] text-slate-300 bg-white/10 rounded cursor-pointer"
                        >
                          No
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteColId(col.id)}
                        className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Eliminar
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isCreatingCollection && (
            <div className="p-3 rounded-xl bg-white/5 border border-[#00f5d4]/40 space-y-2 mt-1">
              <span className="text-xs font-semibold text-[#00f5d4]">Nueva Colección</span>
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="Ej. Suscriptores"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4]"
              />
              <input
                type="text"
                value={newCollectionDesc}
                onChange={(e) => setNewCollectionDesc(e.target.value)}
                placeholder="Descripción (opcional)"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCreateCollection}
                  disabled={saving}
                  className="flex-1 py-1.5 text-xs font-semibold bg-[#00f5d4] text-slate-950 rounded-md cursor-pointer disabled:opacity-50"
                >
                  Crear
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreatingCollection(false)}
                  className="px-2.5 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Center: Table View */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-950/40">
          {activeCollection ? (
            <>
              <div className="p-3 sm:p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-black/20">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:flex-initial min-w-0">
                    <Search className="w-4 h-4 absolute left-3 top-2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar en registros..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 pr-3 py-1.5 text-xs rounded-lg bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4] w-full sm:w-64"
                    />
                  </div>
                  <span className="text-xs text-slate-400 font-mono whitespace-nowrap">
                    {filteredRecords.length} de {activeCollection.records.length}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingField(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#00f5d4]" />
                    <span>Campo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingRecord(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#00f5d4] text-slate-950 hover:brightness-110 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Registro</span>
                  </button>
                </div>
              </div>

              {isAddingField && (
                <div className="p-3 sm:p-4 bg-[#0a1024] border-b border-[#00f5d4]/30 flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="text-xs font-semibold text-[#00f5d4] w-full sm:w-auto">
                    Agregar Campo:
                  </span>
                  <input
                    type="text"
                    placeholder="Clave (ej. telefono)"
                    value={newFieldKey}
                    onChange={(e) => setNewFieldKey(e.target.value)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4] w-full sm:w-auto"
                  />
                  <input
                    type="text"
                    placeholder="Etiqueta (ej. Teléfono)"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4] w-full sm:w-auto"
                  />
                  <select
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as CloudField['type'])}
                    className="text-xs px-3 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white focus:outline-none focus:border-[#00f5d4]"
                  >
                    <option value="string">Texto</option>
                    <option value="number">Número</option>
                    <option value="boolean">Sí/No</option>
                    <option value="date">Fecha</option>
                    <option value="badge">Etiqueta</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddField}
                    disabled={saving}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#00f5d4] text-slate-950 rounded-lg hover:brightness-110 cursor-pointer disabled:opacity-50"
                  >
                    Guardar Campo
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingField(false)}
                    className="px-2 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {isAddingRecord && (
                <div className="p-3 sm:p-4 bg-[#0a1024] border-b border-[#00f5d4]/30 flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="text-xs font-semibold text-[#00f5d4] w-full sm:w-auto">
                    Nuevo Registro:
                  </span>
                  {activeCollection.fields.map((f) => (
                    <input
                      key={f.key}
                      type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                      placeholder={f.type === 'boolean' ? `${f.label} (sí/no)` : f.label}
                      value={newRecordData[f.key] || ''}
                      onChange={(e) =>
                        setNewRecordData({ ...newRecordData, [f.key]: e.target.value })
                      }
                      className="text-xs px-3 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white placeholder-slate-500 focus:outline-none focus:border-[#00f5d4] w-full sm:w-auto"
                    />
                  ))}
                  <button
                    type="button"
                    onClick={handleAddRecord}
                    disabled={saving}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#00f5d4] text-slate-950 rounded-lg hover:brightness-110 cursor-pointer disabled:opacity-50"
                  >
                    Guardar Fila
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingRecord(false)}
                    className="px-2 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {/* Data Table */}
              <div className="flex-1 overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#090d1f] border-b border-white/10 z-10">
                    <tr>
                      <th className="py-3 px-3 sm:px-4 font-semibold text-slate-300 w-10 text-center">
                        #
                      </th>
                      {activeCollection.fields.map((field) => (
                        <th
                          key={field.key}
                          className="py-3 px-3 sm:px-4 font-semibold text-slate-300 whitespace-nowrap"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>{field.label}</span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              ({field.type})
                            </span>
                          </div>
                        </th>
                      ))}
                      <th className="py-3 px-3 sm:px-4 font-semibold text-slate-300 w-14 text-right">
                        Acción
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan={activeCollection.fields.length + 2}
                          className="py-12 text-center text-slate-500"
                        >
                          No hay registros que mostrar en esta colección.
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((rec, index) => {
                        const recId = String(rec.id ?? index);
                        return (
                          <tr
                            key={recId}
                            className="hover:bg-white/[0.03] transition-colors group"
                          >
                            <td className="py-2.5 px-3 sm:px-4 text-slate-500 text-center select-none">
                              {index + 1}
                            </td>
                            {activeCollection.fields.map((field) => {
                              const val = rec[field.key];
                              const isEditing =
                                editingCell?.recordId === recId &&
                                editingCell?.fieldKey === field.key;

                              return (
                                <td
                                  key={field.key}
                                  onDoubleClick={() => {
                                    setEditingCell({ recordId: recId, fieldKey: field.key });
                                    setEditValue(val !== undefined && val !== null ? String(val) : '');
                                  }}
                                  className="py-2.5 px-3 sm:px-4 text-slate-200 cursor-pointer whitespace-nowrap"
                                  title="Doble clic para editar"
                                >
                                  {isEditing ? (
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="text"
                                        value={editValue}
                                        onChange={(e) => setEditValue(e.target.value)}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') handleSaveCell(recId, field);
                                          if (e.key === 'Escape') setEditingCell(null);
                                        }}
                                        autoFocus
                                        className="px-2 py-0.5 text-xs rounded bg-black border border-[#00f5d4] text-white focus:outline-none w-32"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleSaveCell(recId, field)}
                                        className="p-1 text-emerald-400 hover:bg-emerald-400/20 rounded cursor-pointer"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingCell(null)}
                                        className="p-1 text-slate-400 hover:bg-white/10 rounded cursor-pointer"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : field.type === 'badge' ? (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/30">
                                      {String(val ?? '—')}
                                    </span>
                                  ) : field.type === 'boolean' ? (
                                    <span
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        val
                                          ? 'bg-emerald-500/20 text-emerald-400'
                                          : 'bg-slate-500/20 text-slate-300'
                                      }`}
                                    >
                                      {val ? 'SÍ' : 'NO'}
                                    </span>
                                  ) : (
                                    <span className="tabular-nums">
                                      {val !== undefined && val !== null ? String(val) : '—'}
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                            <td className="py-2.5 px-3 sm:px-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteRecord(recId)}
                                className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors cursor-pointer"
                                title="Eliminar fila"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Honest Footer */}
              <div className="px-4 sm:px-6 py-2.5 bg-[#060914] border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
                <span>
                  {dataSourceMode === 'server'
                    ? 'Almacenamiento: data/novacell-db.json (servidor de esta app)'
                    : 'Modo local — servidor no disponible (respaldo en navegador)'}
                </span>
                <span className="text-slate-500">Doble clic en celda para editar</span>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400 gap-3">
              <p className="text-sm">Este proyecto aún no tiene colecciones.</p>
              <button
                type="button"
                onClick={() => setIsCreatingCollection(true)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#00f5d4] text-slate-950 cursor-pointer"
              >
                Crear Primera Colección
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
