import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Database,
  Grid,
  Send,
  Download,
  Upload,
  RefreshCw,
  Search,
  ExternalLink,
  Cpu,
  Layers,
  Terminal,
  Copy,
  Check,
  Compass,
  AlertCircle,
  FileCode,
  Shield,
  Binary,
} from 'lucide-react';
import {
  generateMatrixFromText,
  invertMatrixBits,
  bitsToHex,
  computeMasterHex,
  Matrix77State,
} from '../../utils/matrix77';
import { api } from '../../lib/api';
import { SolarisThoughtRecord, SolarisChatStatus } from '../../types';

interface SolarisNucleoPageProps {
  onBackToStudio: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'solaris';
  text: string;
  timestamp: string;
}

// 8 Puertas reales (cada una una vez, en pestaña nueva)
const PUERTAS_REALES = [
  {
    name: 'Sistemobile',
    url: 'https://sistemobile.ai.studio',
    badge: 'Móvil / Táctil',
    description: 'Ecosistema móvil táctil integrado y navegación de interfaz unificada SXcaner.',
    icon: Compass,
    accent: 'cyan',
  },
  {
    name: 'MSN correo digital',
    url: 'https://msn-digital.ai.studio',
    badge: 'Comunicaciones',
    description: 'Buzón de mensajería y correo digital con transmisión directa y protocolos seguros.',
    icon: Send,
    accent: 'amber',
  },
  {
    name: 'NovaCell Studio',
    url: 'https://novacell-studio.ai.studio',
    badge: 'Constructor Web',
    description: 'Estudio de creación visual no-code, arquitectura por bloques y bases de datos en nube.',
    icon: Layers,
    accent: 'emerald',
  },
  {
    name: 'Scaner muse AI',
    url: 'https://scaner-muse-ai.ai.studio',
    badge: 'Musa Creativa',
    description: 'Inteligencia algorítmica orientada a la síntesis estética, creatividad y diseño SXcaner.',
    icon: Sparkles,
    accent: 'violet',
  },
  {
    name: 'Devil AI',
    url: 'https://devil-ai-sxcaner.ai.studio',
    badge: 'Análisis Disruptivo',
    description: 'Motor de cálculo crítico, análisis no lineal y resolución profunda de problemas.',
    icon: Cpu,
    accent: 'rose',
  },
  {
    name: 'Opnibotx AI',
    url: 'https://opnibotx-ai.ai.studio',
    badge: 'Agentes / Automatización',
    description: 'Plataforma de agentes autónomos y automatización de flujos de trabajo inteligentes.',
    icon: Terminal,
    accent: 'cyan',
  },
  {
    name: 'Repo Solaris',
    url: 'https://github.com/henrybojorquez24-sys/solaris-nucleo-1-618-sxcaner',
    badge: 'Código Abierto',
    description: 'Repositorio oficial del Núcleo Solaris 1.618 en GitHub con especificaciones y código.',
    icon: FileCode,
    accent: 'amber',
  },
  {
    name: 'Repo Cubo',
    url: 'https://github.com/henrybojorquez24-sys/cubo-hexadecimal-matrix',
    badge: 'Código Abierto',
    description: 'Repositorio oficial del Cubo Hexadecimal Matrix 7x11=77 bits en GitHub.',
    icon: Grid,
    accent: 'emerald',
  },
];

export const SolarisNucleoPage: React.FC<SolarisNucleoPageProps> = ({ onBackToStudio }) => {
  // -------------------------------------------------------------
  // Sección 2: Motor 77 Bits (Cubo Hexadecimal Matrix 7x11)
  // -------------------------------------------------------------
  const [thoughtInput, setThoughtInput] = useState<string>(
    'Sincronización del Núcleo 1.618 con la matriz áurea y resonancia cuántica'
  );
  const [matrixState, setMatrixState] = useState<Matrix77State>(() =>
    generateMatrixFromText('Sincronización del Núcleo 1.618 con la matriz áurea y resonancia cuántica')
  );
  const [copiedHex, setCopiedHex] = useState(false);

  const handleProcessThought = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const next = generateMatrixFromText(thoughtInput);
    setMatrixState(next);
  };

  const handleCellToggle = (rowIndex: number, colIndex: number) => {
    const updatedBits = matrixState.bits.map((r, rIdx) =>
      rIdx === rowIndex ? r.map((c, cIdx) => (cIdx === colIndex ? (c === 1 ? 0 : 1) : c)) : [...r]
    );
    const activeCount = updatedBits.flat().filter((b) => b === 1).length;
    const rowHex = updatedBits.map((row) => bitsToHex(row));
    const masterHex = computeMasterHex(updatedBits);

    setMatrixState({
      rawText: matrixState.rawText,
      bits: updatedBits,
      rowHex,
      masterHex,
      activeBitsCount: activeCount,
      totalBits: 77,
      phiHarmonic: Number((activeCount / 77).toFixed(4)),
    });
  };

  const handleInvert = () => {
    setMatrixState((prev) => invertMatrixBits(prev.bits));
  };

  const handleCopyHex = async () => {
    try {
      await navigator.clipboard.writeText(matrixState.masterHex);
      setCopiedHex(true);
      window.setTimeout(() => setCopiedHex(false), 2000);
    } catch {
      setCopiedHex(false);
    }
  };

  // -------------------------------------------------------------
  // Sección 3: Memoria REAL en Servidor (Colección Pensamientos)
  // -------------------------------------------------------------
  const [thoughts, setThoughts] = useState<SolarisThoughtRecord[]>([]);
  const [isMemoryLoading, setIsMemoryLoading] = useState(true);
  const [memorySearch, setMemorySearch] = useState('');
  const [newThoughtText, setNewThoughtText] = useState('');
  const [newThoughtTag, setNewThoughtTag] = useState('Génesis');
  const [isSavingThought, setIsSavingThought] = useState(false);
  const [thoughtSaveFeedback, setThoughtSaveFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Import / Export JSON
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadThoughtsFromServer = async () => {
    setIsMemoryLoading(true);
    try {
      const res = await api.getPublishedThoughts('solaris-nucleo-1-618');
      setThoughts(res.records || []);
    } catch (err) {
      console.error('Error al cargar pensamientos:', err);
    } finally {
      setIsMemoryLoading(false);
    }
  };

  useEffect(() => {
    void loadThoughtsFromServer();
  }, []);

  const handleSaveThought = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = newThoughtText.trim();
    if (!cleanText) return;

    setIsSavingThought(true);
    setThoughtSaveFeedback(null);

    try {
      const res = await api.savePublishedThought('solaris-nucleo-1-618', {
        pensamiento: cleanText,
        etiqueta: newThoughtTag.trim() || 'General',
        hex_hash: matrixState.masterHex,
        fecha: new Date().toLocaleString('es-ES', {
          dateStyle: 'short',
          timeStyle: 'medium',
        }),
      });

      if (res.ok) {
        setThoughts(res.records);
        setNewThoughtText('');
        setThoughtSaveFeedback({
          type: 'success',
          text: 'Pensamiento anclado a la memoria del servidor de NovaCell.',
        });
        window.setTimeout(() => setThoughtSaveFeedback(null), 4000);
      }
    } catch (err) {
      setThoughtSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error al guardar en el servidor.',
      });
    } finally {
      setIsSavingThought(false);
    }
  };

  const handleSendMatrixToMemory = () => {
    setNewThoughtText(thoughtInput);
    setNewThoughtTag('Motor 77 bits');
    const memoryEl = document.getElementById('memoria');
    if (memoryEl) {
      memoryEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExportJson = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(thoughts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadAnchor.setAttribute('download', `solaris-pensamientos-${dateStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJsonText(content);
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJsonText.trim()) return;

    let parsed: unknown;
    try {
      const raw = JSON.parse(importJsonText) as unknown;
      if (Array.isArray(raw)) {
        parsed = raw;
      } else if (raw && typeof raw === 'object' && Array.isArray((raw as { records?: unknown }).records)) {
        parsed = (raw as { records: unknown[] }).records;
      } else {
        throw new Error('El JSON debe ser un arreglo de pensamientos o un objeto con "records".');
      }
    } catch (err) {
      setImportFeedback(
        err instanceof Error ? err.message : 'El formato JSON introducido no es válido.'
      );
      return;
    }

    setIsImporting(true);
    setImportFeedback(null);

    try {
      const res = await api.importPublishedThoughts('solaris-nucleo-1-618', parsed as unknown[]);
      if (res.ok) {
        setThoughts(res.records);
        setImportFeedback(
          `Fusión exitosa: se integraron ${res.importedCount} pensamientos a la memoria existente.`
        );
        window.setTimeout(() => {
          setIsImportModalOpen(false);
          setImportJsonText('');
          setImportFeedback(null);
        }, 2500);
      }
    } catch (err) {
      setImportFeedback(
        err instanceof Error ? err.message : 'Error al importar los pensamientos al servidor.'
      );
    } finally {
      setIsImporting(false);
    }
  };

  const filteredThoughts = useMemo(() => {
    const q = memorySearch.trim().toLowerCase();
    if (!q) return thoughts;
    return thoughts.filter(
      (t) =>
        t.pensamiento.toLowerCase().includes(q) ||
        (t.etiqueta && t.etiqueta.toLowerCase().includes(q)) ||
        (t.hex_hash && t.hex_hash.toLowerCase().includes(q))
    );
  }, [thoughts, memorySearch]);

  // -------------------------------------------------------------
  // Sección 4: Chat Solaris (Servidor / IA / DEMO)
  // -------------------------------------------------------------
  const [chatStatus, setChatStatus] = useState<SolarisChatStatus | null>(null);
  const [isStatusLoading, setIsStatusLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'solaris',
      text: 'Saludos. Has ingresado al Núcleo 1.618 de Solaris (identidad SXcaner). Coordino aprendizaje, memoria matricial de 77 bits y armonización conceptual bajo la proporción áurea. ¿Qué aspecto o consulta deseas procesar hoy?',
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    api
      .getSolarisChatStatus()
      .then((status) => {
        if (active) setChatStatus(status);
      })
      .catch(() => {
        if (active) {
          setChatStatus({
            available: false,
            reason:
              'No se pudo contactar el estado del servicio en el servidor. El chat permanece en modo DEMO / en preparación.',
          });
        }
      })
      .finally(() => {
        if (active) setIsStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isSendingMessage]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || isSendingMessage) return;

    if (!chatStatus?.available) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsSendingMessage(true);

    try {
      const res = await api.sendSolarisChatMessage(text);
      const replyMsg: ChatMessage = {
        id: `sol-${Date.now()}`,
        sender: 'solaris',
        text: res.reply || 'Respuesta procesada en el Núcleo 1.618.',
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'solaris',
        text:
          err instanceof Error
            ? `Aviso del sistema: ${err.message}`
            : 'Error temporal al comunicar con el motor de IA del servidor.',
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleQuickQuestion = (q: string) => {
    setChatInput(q);
  };

  return (
    <div className="min-h-screen h-screen overflow-y-auto w-full bg-[#030611] text-slate-100 font-sans selection:bg-[#00f5d4]/30 selection:text-white">

      {/* -------------------------------------------------------------
          Header de Navegación y Estado
      ------------------------------------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#040816]/90 backdrop-blur-xl px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToStudio}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white transition-all hover:border-[#00f5d4]/40 cursor-pointer shrink-0"
              title="Volver al constructor NovaCell Studio"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00f5d4]" />
              <span>NovaCell Studio</span>
            </button>

            <div className="h-4 w-px bg-white/15 shrink-0" />

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400/20 via-cyan-400/20 to-violet-500/20 border border-amber-400/40 flex items-center justify-center shrink-0 shadow-[0_0_15px_-3px_rgba(251,191,36,0.3)]">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-display font-bold text-sm tracking-wide text-white truncate">
                    Solaris — Núcleo 1.618
                  </h1>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300 uppercase shrink-0">
                    SXcaner
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-400 truncate">
                  /p/solaris-nucleo-1-618 · GAMETA
                </p>
              </div>
            </div>
          </div>

          {/* Quick anchor pills */}
          <nav className="hidden md:flex items-center gap-1.5 text-xs font-medium">
            <a
              href="#nucleo"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Núcleo & Φ
            </a>
            <a
              href="#motor-77bits"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Motor 77 bits
            </a>
            <a
              href="#memoria"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Memoria Servidor
            </a>
            <a
              href="#chat"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Chat Solaris
            </a>
            <a
              href="#puertas"
              className="px-2.5 py-1 rounded-lg text-[#00f5d4] hover:bg-[#00f5d4]/10 transition-colors"
            >
              Puertas
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Publicado Real</span>
            </span>
          </div>
        </div>
      </header>

      {/* -------------------------------------------------------------
          Contenedor Principal
      ------------------------------------------------------------- */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-16">
        {/* =========================================================
            SECCIÓN 1: Inicio / Núcleo
        ========================================================= */}
        <section
          id="nucleo"
          className="relative rounded-3xl p-6 sm:p-10 border border-white/10 bg-gradient-to-b from-[#080d22]/90 via-[#060a1b]/80 to-[#040715]/95 shadow-[0_0_50px_-15px_rgba(245,158,11,0.12)] overflow-hidden"
        >
          {/* Subtle cosmic glow accents */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider bg-amber-400/15 border border-amber-400/30 text-amber-300 uppercase">
                Arquitectura SXcaner
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-cyan-400/10 border border-cyan-400/25 text-cyan-300">
                Identidad GAMETA
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-violet-400/10 border border-violet-400/25 text-violet-300">
                Constante Φ = 1.618
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Solaris — <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-200 to-cyan-300">Núcleo 1.618</span>
              </h2>
              <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
                El centro unificado de coherencia, aprendizaje y memoria continua para el ecosistema de inteligencias artificiales de <strong>SXcaner</strong>.
              </p>
            </div>

            {/* Tres Pilares Fundamentales (Honestos, sin métricas inventadas) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-4">
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex items-center gap-2.5 text-amber-300">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/25 flex items-center justify-center font-mono font-bold text-sm">
                    Φ
                  </div>
                  <h3 className="font-display font-bold text-base text-white">
                    Proporción Áurea 1.618
                  </h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Constante matemática irracional (φ = (1 + √5) / 2 ≈ 1.6180339…) utilizada como regla de compresión armónica para balancear la retención y la dispersión conceptual.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex items-center gap-2.5 text-cyan-300">
                  <div className="w-8 h-8 rounded-lg bg-cyan-400/10 border border-cyan-400/25 flex items-center justify-center font-mono font-bold text-sm">
                    77b
                  </div>
                  <h3 className="font-display font-bold text-base text-white">
                    Matriz 7×11 (77 bits)
                  </h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Estructura en rejilla de 7 ciclos por 11 canales binarios (7 × 11 = 77). Cada pensamiento se transforma en un mapa de estados y firmas hexadecimales de alta precisión.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex items-center gap-2.5 text-emerald-300">
                  <div className="w-8 h-8 rounded-lg bg-emerald-400/10 border border-emerald-400/25 flex items-center justify-center font-mono font-bold text-sm">
                    <Database className="w-4 h-4" />
                  </div>
                  <h3 className="font-display font-bold text-base text-white">
                    Memoria para IAs SXcaner
                  </h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Estrato de memoria persistente conectado en el servidor de NovaCell. Sirve de ancla y contexto para Scaner muse, Devil AI, Opnibotx AI y Sistemobile.
                </p>
              </div>
            </div>

            {/* Nota de transparencia técnica */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-3 text-xs text-slate-400">
              <Shield className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong>Transparencia de sistema:</strong> Plataforma real dentro de NovaCell Studio. Sin precios inventados, clientes simulados ni cifras infladas. Los componentes locales ejecutan algoritmos deterministas y los componentes de memoria se guardan de forma persistente en las colecciones del servidor.
              </span>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECCIÓN 2: Motor 77 bits (Cubo Hexadecimal Matrix 7x11=77)
        ========================================================= */}
        <section
          id="motor-77bits"
          className="rounded-3xl p-6 sm:p-10 border border-white/10 bg-[#070b1c]/90 space-y-8 shadow-[0_0_40px_-15px_rgba(0,245,212,0.1)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Grid className="w-5 h-5 text-[#00f5d4]" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Motor 77 bits — Cubo Hexadecimal Matrix
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Transforma cualquier pensamiento en una rejilla interactiva de 7 filas por 11 columnas (7 × 11 = 77 bits).
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-mono text-cyan-300">
              <Binary className="w-3.5 h-3.5" />
              <span>Representación determinista local (Navegador)</span>
            </div>
          </div>

          {/* Formulario del pensamiento generador */}
          <form onSubmit={handleProcessThought} className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Pensamiento para procesamiento cuántico/hexadecimal
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={thoughtInput}
                onChange={(e) => setThoughtInput(e.target.value)}
                placeholder="Escribe un pensamiento, idea o postulado para procesar en la matriz..."
                className="flex-1 px-4 py-3 rounded-xl bg-[#030612] border border-white/15 focus:border-[#00f5d4] focus:outline-none text-sm text-white placeholder-slate-500 font-mono"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#00f5d4] hover:bg-[#00f5d4]/90 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_20px_-3px_rgba(0,245,212,0.4)]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Calcular 77 Bits</span>
              </button>
            </div>

            {/* Quick thought examples */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-slate-500 text-[11px]">Sugerencias:</span>
              <button
                type="button"
                onClick={() => {
                  setThoughtInput('La constante Phi 1.618 armoniza el flujo cuántico.');
                  setMatrixState(generateMatrixFromText('La constante Phi 1.618 armoniza el flujo cuántico.'));
                }}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-white/10 text-[11px] font-mono transition-colors cursor-pointer"
              >
                Flujo Phi 1.618
              </button>
              <button
                type="button"
                onClick={() => {
                  setThoughtInput('Memoria persistente SXcaner en sincronía con GAMETA.');
                  setMatrixState(generateMatrixFromText('Memoria persistente SXcaner en sincronía con GAMETA.'));
                }}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-white/10 text-[11px] font-mono transition-colors cursor-pointer"
              >
                Memoria SXcaner
              </button>
              <button
                type="button"
                onClick={() => {
                  setThoughtInput('Matriz 7x11: 77 bits de estabilidad algorítmica.');
                  setMatrixState(generateMatrixFromText('Matriz 7x11: 77 bits de estabilidad algorítmica.'));
                }}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-white/10 text-[11px] font-mono transition-colors cursor-pointer"
              >
                Estabilidad 77b
              </button>
            </div>
          </form>

          {/* Rejilla Interactiva 7x11 */}
          <div className="p-6 rounded-2xl bg-[#030612] border border-white/10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="text-slate-400">
                  Bits activos:{' '}
                  <strong className="text-emerald-400 font-bold">
                    {matrixState.activeBitsCount}/77
                  </strong>{' '}
                  ({Math.round((matrixState.activeBitsCount / 77) * 100)}%)
                </span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-400">
                  Factor Áureo Φ:{' '}
                  <strong className="text-amber-400 font-bold">{matrixState.phiHarmonic}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleInvert}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 text-xs font-mono hover:text-white transition-colors cursor-pointer"
                >
                  Invertir Bits
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const rndText = `Pulso-${Date.now().toString(16)}-${Math.random().toString(36).slice(2, 6)}`;
                    setThoughtInput(rndText);
                    setMatrixState(generateMatrixFromText(rndText));
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 text-xs font-mono hover:text-white transition-colors cursor-pointer"
                >
                  Pulso Aleatorio
                </button>
              </div>
            </div>

            {/* Matriz 7x11 de celdas */}
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[580px] space-y-2">
                {matrixState.bits.map((row, rIdx) => (
                  <div key={rIdx} className="flex items-center gap-3">
                    {/* Indicador de fila y constante armónica */}
                    <div className="w-20 shrink-0 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                      <span className="text-slate-500">Fila {rIdx + 1}</span>
                      <span className="text-amber-400/80">Φ<sup>{rIdx + 1}</sup></span>
                    </div>

                    {/* 11 Celdas interactivas */}
                    <div className="flex-1 grid grid-cols-11 gap-1.5">
                      {row.map((bit, cIdx) => (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => handleCellToggle(rIdx, cIdx)}
                          className={`h-9 rounded-lg font-mono text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center ${
                            bit === 1
                              ? 'bg-[#00f5d4]/20 border border-[#00f5d4]/80 text-[#00f5d4] shadow-[0_0_12px_-2px_rgba(0,245,212,0.6)] scale-[1.02]'
                              : 'bg-white/[0.03] border border-white/10 text-slate-600 hover:border-white/30 hover:text-slate-400'
                          }`}
                          title={`Fila ${rIdx + 1}, Columna ${cIdx + 1}: ${bit} (clic para cambiar)`}
                        >
                          {bit}
                        </button>
                      ))}
                    </div>

                    {/* Hexadecimal de la fila */}
                    <div className="w-20 shrink-0 text-right">
                      <span className="px-2 py-1 rounded bg-white/5 border border-white/10 font-mono text-xs text-amber-300">
                        {matrixState.rowHex[rIdx]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Master Hex Fingerprint */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  Firma Hexadecimal Maestra de 77 Bits
                </span>
                <div className="font-mono text-sm sm:text-base font-bold text-amber-300 break-all">
                  {matrixState.masterHex}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyHex}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-slate-200 transition-colors cursor-pointer"
                >
                  {copiedHex ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Hex</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSendMatrixToMemory}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-xs font-semibold text-amber-300 transition-colors cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Anclar a Memoria</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECCIÓN 3: Memoria REAL en Servidor (Colección Pensamientos)
        ========================================================= */}
        <section
          id="memoria"
          className="rounded-3xl p-6 sm:p-10 border border-white/10 bg-[#070b1c]/90 space-y-8 shadow-[0_0_40px_-15px_rgba(251,191,36,0.1)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-400" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Memoria REAL en Servidor
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Guardado persistente en la colección «<strong>Pensamientos Solaris</strong>» de NovaCell Studio. Los datos persisten tras recargar.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                title="Descargar archivo JSON con toda la memoria"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Exportar JSON</span>
              </button>

              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                title="Importar pensamientos desde archivo o texto JSON y fusionar"
              >
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                <span>Importar JSON</span>
              </button>

              <button
                type="button"
                onClick={() => void loadThoughtsFromServer()}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 transition-colors cursor-pointer"
                title="Actualizar desde servidor"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isMemoryLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Formulario de registro en servidor */}
          <form onSubmit={handleSaveThought} className="p-6 rounded-2xl bg-[#030612] border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Anclar Nuevo Pensamiento a la Memoria
              </span>
              <span className="text-[11px] font-mono text-emerald-400">
                Almacenamiento persistente activo en servidor
              </span>
            </div>

            <div className="space-y-3">
              <textarea
                value={newThoughtText}
                onChange={(e) => setNewThoughtText(e.target.value)}
                rows={3}
                placeholder="Escribe el pensamiento o registro analítico que se guardará en la base de datos de NovaCell..."
                className="w-full px-4 py-3 rounded-xl bg-[#060a1a] border border-white/15 focus:border-amber-400 focus:outline-none text-sm text-white placeholder-slate-500 font-mono resize-none"
                required
              />

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Etiqueta:</span>
                  <select
                    value={newThoughtTag}
                    onChange={(e) => setNewThoughtTag(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#060a1a] border border-white/15 text-xs font-mono text-amber-300 focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    <option value="">Sin etiqueta</option>
                    <option value="Génesis">Génesis</option>
                    <option value="Algoritmo">Algoritmo</option>
                    <option value="Visión">Visión</option>
                    <option value="Memoria">Memoria</option>
                    <option value="Lógica">Lógica</option>
                    <option value="Motor 77 bits">Motor 77 bits</option>
                    <option value="Reflexión">Reflexión</option>
                  </select>
                </div>

                <div className="flex-1 min-w-[200px] text-[11px] font-mono text-slate-400 truncate">
                  Hash asociado:{' '}
                  <span className="text-slate-300">{matrixState.masterHex}</span>
                </div>

                <button
                  type="submit"
                  disabled={isSavingThought || !newThoughtText.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-400/90 disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_-3px_rgba(251,191,36,0.4)] shrink-0 ml-auto"
                >
                  {isSavingThought ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Database className="w-3.5 h-3.5" />
                  )}
                  <span>{isSavingThought ? 'Guardando...' : 'Guardar en Servidor'}</span>
                </button>
              </div>

              {thoughtSaveFeedback && (
                <div
                  className={`p-3 rounded-lg border text-xs font-mono flex items-center gap-2 ${
                    thoughtSaveFeedback.type === 'error'
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  }`}
                >
                  {thoughtSaveFeedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <Check className="w-4 h-4 shrink-0" />
                  )}
                  <span>{thoughtSaveFeedback.text}</span>
                </div>
              )}
            </div>
          </form>

          {/* Buscador y lista de pensamientos */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={memorySearch}
                  onChange={(e) => setMemorySearch(e.target.value)}
                  placeholder="Buscar en la memoria por texto, etiqueta o hash..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#030612] border border-white/10 focus:border-white/30 text-xs text-white placeholder-slate-500 font-mono"
                />
              </div>
              <div className="text-xs font-mono text-slate-400 shrink-0">
                Registros en servidor: <strong>{filteredThoughts.length}</strong> de {thoughts.length}
              </div>
            </div>

            {/* Listado de tarjetas de pensamientos */}
            <div className="space-y-3">
              {isMemoryLoading && thoughts.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#030612] border border-white/10 text-center text-xs text-slate-400">
                  <RefreshCw className="w-5 h-5 text-amber-400 animate-spin mx-auto mb-2" />
                  <span>Leyendo colección «Pensamientos Solaris» desde el servidor...</span>
                </div>
              ) : filteredThoughts.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#030612] border border-dashed border-white/10 text-center text-xs text-slate-400">
                  No se encontraron pensamientos con el criterio de búsqueda.
                </div>
              ) : (
                filteredThoughts.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 sm:p-5 rounded-2xl bg-[#030612] border border-white/10 hover:border-white/20 transition-all space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-400/15 border border-amber-400/30 text-amber-300">
                          {t.etiqueta || 'General'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          ID: {t.id}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">
                        {t.fecha}
                      </span>
                    </div>

                    <p className="text-sm text-slate-200 leading-relaxed font-sans">
                      {t.pensamiento}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/5 text-[11px] font-mono text-slate-500">
                      <div className="flex items-center gap-1.5 truncate">
                        <Binary className="w-3 h-3 text-cyan-400/70" />
                        <span className="text-slate-400 truncate">{t.hex_hash || 'Sin hash'}</span>
                      </div>
                      <span className="text-emerald-400/80">Guardado en servidor</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Modal de Importación de Memoria JSON */}
        {isImportModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-2xl bg-[#080d22] border border-white/15 p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-amber-400" />
                  <h4 className="font-display font-bold text-base text-white">
                    Importar Memoria a Servidor (Fusión)
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="text-slate-400 hover:text-white text-xs font-mono cursor-pointer"
                >
                  Cerrar
                </button>
              </div>

              <p className="text-xs text-slate-300">
                Selecciona un archivo JSON o pega el contenido a continuación. Se fusionará con la memoria existente del servidor sin borrar los registros actuales.
              </p>

              <form onSubmit={handleImportSubmit} className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Desde archivo (.json):</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white cursor-pointer"
                    >
                      Elegir archivo JSON
                    </button>
                  </div>

                  <textarea
                    value={importJsonText}
                    onChange={(e) => setImportJsonText(e.target.value)}
                    rows={6}
                    placeholder='Pega aquí el arreglo JSON de pensamientos, por ejemplo:
[
  { "pensamiento": "Ejemplo de memoria", "etiqueta": "Prueba" }
]'
                    className="w-full px-4 py-2.5 rounded-xl bg-[#030612] border border-white/15 text-xs text-white font-mono placeholder-slate-600 focus:border-amber-400 focus:outline-none resize-none"
                  />
                </div>

                {importFeedback && (
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-amber-300">
                    {importFeedback}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsImportModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isImporting || !importJsonText.trim()}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-400/90 disabled:opacity-50 text-slate-950 font-bold text-xs uppercase cursor-pointer"
                  >
                    {isImporting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{isImporting ? 'Fusionando...' : 'Fusionar en Servidor'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================================
            SECCIÓN 4: Chat Solaris
        ========================================================= */}
        <section
          id="chat"
          className="rounded-3xl p-6 sm:p-10 border border-white/10 bg-[#070b1c]/90 space-y-6 shadow-[0_0_40px_-15px_rgba(168,85,247,0.1)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-400" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Chat Solaris — Diálogo con el Núcleo
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Canal analítico y reflexivo sobre la proporción áurea, aprendizaje de SXcaner y memoria del Núcleo 1.618.
              </p>
            </div>

            {/* Honest disclaimer badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono text-violet-300">
              <Shield className="w-3.5 h-3.5" />
              <span>
                {chatStatus?.available
                  ? 'Motor de IA activo vía servidor (no es modelo propio SXcaner)'
                  : 'Modo DEMO / En preparación'}
              </span>
            </div>
          </div>

          {/* Contenedor del Chat */}
          <div className="rounded-2xl bg-[#030612] border border-white/10 overflow-hidden flex flex-col h-[520px]">
            {/* Aviso transparente superior */}
            <div className="px-4 py-2.5 bg-white/[0.02] border-b border-white/10 text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span>Identidad: <strong>Solaris / GAMETA (SXcaner)</strong></span>
              <span className="text-slate-500">
                {chatStatus?.available
                  ? 'Conexión servidor activa'
                  : 'Sin clave de IA configurada'}
              </span>
            </div>

            {/* Lista de Mensajes */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-2xl ${
                    msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-mono text-xs font-bold ${
                      msg.sender === 'user'
                        ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300'
                        : 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {msg.sender === 'user' ? 'Tú' : 'Φ'}
                  </div>

                  <div
                    className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed space-y-1.5 ${
                      msg.sender === 'user'
                        ? 'bg-[#00f5d4]/15 border border-[#00f5d4]/30 text-white font-sans'
                        : 'bg-white/[0.04] border border-white/10 text-slate-200 font-sans'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[10px] font-mono opacity-60">
                      <span>{msg.sender === 'user' ? 'Visitante' : 'Solaris / GAMETA'}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  </div>
                </div>
              ))}

              {isSendingMessage && (
                <div className="flex gap-3 max-w-md mr-auto">
                  <div className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-mono text-xs font-bold bg-amber-500/20 border border-amber-500/40 text-amber-300">
                    Φ
                  </div>
                  <div className="rounded-2xl p-3.5 bg-white/[0.04] border border-white/10 text-xs text-slate-400 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    <span className="font-mono">Sintetizando en el Núcleo 1.618...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Prompt suggestions */}
            {chatStatus?.available && (
              <div className="px-4 py-2 border-t border-white/5 bg-[#040816] flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono text-slate-500">Consultas:</span>
                <button
                  type="button"
                  onClick={() => handleQuickQuestion('¿Qué significado matemático tiene Phi 1.618 en este núcleo?')}
                  className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors cursor-pointer"
                >
                  Significado de Phi 1.618
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickQuestion('¿Cómo interactúa la matriz 7x11 con la memoria de 77 bits?')}
                  className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors cursor-pointer"
                >
                  Matriz 7x11 y 77 bits
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickQuestion('¿Cuál es la función de Solaris respecto a las demás IAs de SXcaner?')}
                  className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors cursor-pointer"
                >
                  Rol en IAs SXcaner
                </button>
              </div>
            )}

            {/* Formulario de entrada o estado DEMO */}
            <div className="p-3 sm:p-4 border-t border-white/10 bg-[#040816]">
              {isStatusLoading ? (
                <div className="text-center py-2 text-xs font-mono text-slate-500">
                  Verificando disponibilidad del motor de IA en el servidor...
                </div>
              ) : chatStatus?.available ? (
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Escribe una pregunta para Solaris / GAMETA..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#070c20] border border-white/15 focus:border-violet-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-500 font-mono"
                    disabled={isSendingMessage}
                  />
                  <button
                    type="submit"
                    disabled={isSendingMessage || !chatInput.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-500/90 disabled:opacity-50 text-white font-bold text-xs transition-all cursor-pointer shadow-[0_0_15px_-3px_rgba(168,85,247,0.4)]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Enviar</span>
                  </button>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Chat en modo DEMO / En preparación</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {chatStatus?.reason ||
                      'El chat con IA en tiempo real requiere una clave de API configurada en el servidor. Por honestidad técnica, no se simulan respuestas ficticias ni enlatadas.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* =========================================================
            SECCIÓN 5: Puertas reales (una vez cada una, pestaña nueva)
        ========================================================= */}
        <section
          id="puertas"
          className="rounded-3xl p-6 sm:p-10 border border-white/10 bg-[#070b1c]/90 space-y-8 shadow-[0_0_40px_-15px_rgba(0,245,212,0.08)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Red de Puertas Reales SXcaner
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Enlaces oficiales del ecosistema digital SXcaner. Cada puerta se abre de forma independiente en una pestaña nueva.
              </p>
            </div>

            <div className="text-xs font-mono text-slate-500">
              8 Puertas verificadas
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PUERTAS_REALES.map((puerta) => {
              const IconComp = puerta.icon;
              return (
                <a
                  key={puerta.url}
                  href={puerta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-5 rounded-2xl bg-[#030612] border border-white/10 hover:border-[#00f5d4]/40 hover:bg-white/[0.03] transition-all duration-200 flex flex-col justify-between space-y-3 cursor-pointer shadow-sm hover:shadow-[0_0_20px_-5px_rgba(0,245,212,0.15)]"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#00f5d4] group-hover:scale-105 group-hover:border-[#00f5d4]/30 transition-all">
                        <IconComp className="w-4 h-4" />
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-white/5 text-slate-400 group-hover:text-cyan-300 transition-colors">
                        {puerta.badge}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-display font-bold text-sm text-white group-hover:text-[#00f5d4] transition-colors flex items-center gap-1.5">
                        <span>{puerta.name}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                        {puerta.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-500 group-hover:text-slate-300 transition-colors">
                    <span className="truncate max-w-[170px]">{puerta.url.replace(/^https?:\/\//, '')}</span>
                    <span className="text-[#00f5d4] opacity-80 group-hover:translate-x-0.5 transition-transform">
                      →
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      </main>

      {/* -------------------------------------------------------------
          Footer de Solaris
      ------------------------------------------------------------- */}
      <footer className="mt-16 border-t border-white/10 bg-[#02040b] px-4 sm:px-8 py-8 text-center text-xs font-mono text-slate-500 space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-4 text-slate-400">
          <span>Solaris — Núcleo 1.618</span>
          <span>·</span>
          <span>Identidad SXcaner</span>
          <span>·</span>
          <span>Cubo Hexadecimal Matrix 7×11=77 bits</span>
          <span>·</span>
          <span>Almacenado en NovaCell Studio</span>
        </div>
        <p className="text-[11px] text-slate-600">
          Esta plataforma reside dentro de NovaCell Studio en la ruta /p/solaris-nucleo-1-618. Las respuestas del chat las genera una IA vía servidor cuando está configurada y no un modelo propio entrenado.
        </p>
      </footer>
    </div>
  );
};
