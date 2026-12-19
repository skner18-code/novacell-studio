import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  ExternalLink,
  Mail,
  Newspaper,
  Search,
  Send,
  Shield,
  Sparkles,
  Check,
  AlertCircle,
  RefreshCw,
  Globe,
  Cpu,
  Layers,
  Terminal,
  BookOpen,
  Smartphone,
  Bot,
  MessageSquare,
} from 'lucide-react';
import { api } from '../../lib/api';
import { WebsccnrChatStatus, WebsccnrSubscriptionRecord } from '../../types';

interface WebsccnrFreePageProps {
  onBackToStudio: () => void;
}

type NewsCategory = 'Todas' | 'Plataformas' | 'Ecosistema' | 'Dominio';

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: Exclude<NewsCategory, 'Todas'>;
  date: string;
  highlight?: string;
}

const NEWS_CATEGORIES: NewsCategory[] = ['Todas', 'Plataformas', 'Ecosistema', 'Dominio'];

const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'novacell-activa',
    title: 'NovaCell Studio publicada y operativa',
    summary:
      'NovaCell Studio funciona como estudio y constructor visual del ecosistema SXcaner, con gestión de proyectos, colecciones persistentes en servidor y publicación interna de vistas.',
    category: 'Plataformas',
    date: '2026-12-18',
    highlight: 'Estudio activo',
  },
  {
    id: 'solaris-nucleo',
    title: 'Solaris — Núcleo 1.618 integrado con memoria en servidor',
    summary:
      'La plataforma Solaris — Núcleo 1.618 vive dentro de NovaCell Studio con su rejilla interactiva y memoria persistente guardada en las colecciones del servidor.',
    category: 'Plataformas',
    date: '2026-12-18',
    highlight: 'Memoria en servidor',
  },
  {
    id: 'msn-puertas',
    title: 'Puertas conectadas en MSN correo digital',
    summary:
      'MSN correo digital presenta 29 puertas visibles conectadas dentro del ecosistema, con mapa interno disponible en la cuenta de propietario.',
    category: 'Ecosistema',
    date: '2026-12-18',
    highlight: '29 puertas visibles',
  },
  {
    id: 'sistemobile-nodos',
    title: 'Estado actual de nodos en Sistemobile',
    summary:
      'La red de Sistemobile registra 17 nodos en línea · 1 pendiente dentro del entorno del ecosistema SXcaner.',
    category: 'Ecosistema',
    date: '2026-12-18',
    highlight: '17 nodos en línea · 1 pendiente',
  },
  {
    id: 'ecosistema-apps',
    title: 'Publicaciones activas en las cuentas del ecosistema',
    summary:
      'El ecosistema reúne 30 apps publicadas entre las tres cuentas vinculadas de SXcaner / sccanerGXAI.',
    category: 'Ecosistema',
    date: '2026-12-18',
    highlight: '30 apps publicadas',
  },
  {
    id: 'dominio-sxcaner',
    title: 'Plan de dominio propio sxcaner.company',
    summary:
      'La integración del dominio propio sxcaner.company continúa en preparación como siguiente paso para centralizar el acceso público del ecosistema.',
    category: 'Dominio',
    date: '2026-12-18',
    highlight: 'En preparación',
  },
];

// Cada enlace aparece exactamente UNA vez en toda la página
const ECOSYSTEM_DOORS = [
  {
    name: 'Sistemobile',
    url: 'https://sistemobile.ai.studio',
    tag: 'Red móvil',
    description: 'Interfaz móvil unificada del ecosistema SXcaner.',
    icon: Smartphone,
  },
  {
    name: 'MSN correo digital',
    url: 'https://msn-digital.ai.studio',
    tag: 'Comunicaciones',
    description: 'Puerta de correo digital y mapa de accesos del ecosistema.',
    icon: Mail,
  },
  {
    name: 'NovaCell Studio',
    url: 'https://novacell-studio.ai.studio',
    tag: 'Constructor',
    description: 'Estudio visual para construir y publicar plataformas en el ecosistema.',
    icon: Layers,
  },
  {
    name: 'Solaris',
    url: 'https://novacell-studio.ai.studio/p/solaris-nucleo-1-618',
    tag: 'Núcleo 1.618',
    description: 'Núcleo de memoria persistente y rejilla determinista dentro de NovaCell.',
    icon: Sparkles,
  },
  {
    name: 'Scaner muse AI',
    url: 'https://scaner-muse-ai.ai.studio',
    tag: 'Creatividad',
    description: 'Espacio de síntesis estética y exploración creativa SXcaner.',
    icon: Compass,
  },
  {
    name: 'Devil AI',
    url: 'https://devil-ai-sxcaner.ai.studio',
    tag: 'Análisis',
    description: 'Entorno de análisis crítico y resolución estructurada.',
    icon: Cpu,
  },
  {
    name: 'Leo new AI bot',
    url: 'https://leo-new-ai-bot.ai.studio',
    tag: 'Bot',
    description: 'Asistente conversacional experimental del ecosistema.',
    icon: Bot,
  },
  {
    name: 'Opnibotx AI',
    url: 'https://opnibotx-ai.ai.studio',
    tag: 'Automatización',
    description: 'Plataforma de agentes y flujos automatizados.',
    icon: Terminal,
  },
  {
    name: 'ChromobilSX',
    url: 'https://chromobilsx.ai.studio',
    tag: 'Navegación',
    description: 'Entorno web y navegación móvil de la línea SXcaner.',
    icon: Globe,
  },
  {
    name: 'WWBookscaner',
    url: 'https://wwbookscaner-search.ai.studio',
    tag: 'Consulta',
    description: 'Búsqueda y exploración de referencias y lectura.',
    icon: BookOpen,
  },
];

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const WebsccnrFreePage: React.FC<WebsccnrFreePageProps> = ({ onBackToStudio }) => {
  // Buscador y filtro de novedades
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('Todas');

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NEWS_ITEMS.filter((item) => {
      const matchesCategory = selectedCategory === 'Todas' || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.highlight && item.highlight.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory]);

  // Suscripción real en servidor
  const [emailInput, setEmailInput] = useState('');
  const [subscriptions, setSubscriptions] = useState<WebsccnrSubscriptionRecord[]>([]);
  const [subCount, setSubCount] = useState<number>(0);
  const [isLoadingSubs, setIsLoadingSubs] = useState(true);
  const [isSubmittingSub, setIsSubmittingSub] = useState(false);
  const [subFeedback, setSubFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadSubscriptions = async () => {
    setIsLoadingSubs(true);
    try {
      const res = await api.getWebsccnrSubscriptions('websccnr-free');
      setSubscriptions(res.records || []);
      setSubCount(typeof res.count === 'number' ? res.count : (res.records || []).length);
    } catch {
      setSubFeedback({
        type: 'error',
        text: 'No se pudo leer el registro de suscripciones desde el servidor.',
      });
    } finally {
      setIsLoadingSubs(false);
    }
  };

  useEffect(() => {
    void loadSubscriptions();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim().toLowerCase();
    if (!cleaned) return;

    setIsSubmittingSub(true);
    setSubFeedback(null);

    try {
      const res = await api.addWebsccnrSubscription('websccnr-free', cleaned);
      if (res.ok) {
        setSubscriptions(res.records || []);
        setSubCount(typeof res.count === 'number' ? res.count : (res.records || []).length);
        setEmailInput('');
        setSubFeedback({
          type: 'success',
          text: 'Correo guardado en el registro interno del servidor. Todavía no se envían correos.',
        });
      }
    } catch (err) {
      setSubFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo registrar el correo en el servidor.',
      });
    } finally {
      setIsSubmittingSub(false);
    }
  };

  // Asistente IA vía servidor (mismo mecanismo que Solaris)
  const [chatStatus, setChatStatus] = useState<WebsccnrChatStatus | null>(null);
  const [isChatStatusLoading, setIsChatStatusLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'ws-welcome',
      sender: 'assistant',
      text: 'Bienvenido a websccnr Free, centro de novedades y puertas del ecosistema SXcaner / sccanerGXAI. ¿Qué novedad o puerta del ecosistema deseas consultar?',
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    api
      .getWebsccnrChatStatus()
      .then((status) => {
        if (active) setChatStatus(status);
      })
      .catch(() => {
        if (active) {
          setChatStatus({
            available: false,
            reason:
              'No se pudo verificar el estado del asistente en el servidor. Sección en preparación.',
          });
        }
      })
      .finally(() => {
        if (active) setIsChatStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isSendingChat]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || isSendingChat || !chatStatus?.available) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsSendingChat(true);

    try {
      const res = await api.sendWebsccnrChatMessage(text);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: res.reply,
          timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'assistant',
          text:
            err instanceof Error
              ? `Aviso del sistema: ${err.message}`
              : 'No se pudo obtener respuesta del servidor en este momento.',
          timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <div className="relative min-h-screen h-screen overflow-y-auto w-full bg-[#030712] text-slate-100 selection:bg-cyan-400/30 selection:text-white">
      {/* Fondo neón holográfico: cuadrícula sutil y orbes azul cielo/cian */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56, 189, 248, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none fixed -top-32 -left-24 z-0 h-[420px] w-[420px] rounded-full bg-sky-500/20 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/3 -right-28 z-0 h-[380px] w-[380px] rounded-full bg-cyan-400/15 blur-[130px]" />
      <div className="pointer-events-none fixed -bottom-36 left-1/3 z-0 h-[360px] w-[360px] rounded-full bg-sky-400/15 blur-[120px]" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-sky-400/15 bg-[#030816]/85 backdrop-blur-xl px-4 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToStudio}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-sky-400/15 border border-white/15 hover:border-cyan-400/40 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
              <span>Volver al Estudio</span>
            </button>

            <div className="h-4 w-px bg-white/15 shrink-0" />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-sm text-white truncate">
                  websccnr Free
                </h1>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-cyan-400/15 border border-cyan-400/35 text-cyan-300 shrink-0">
                  SXcaner
                </span>
              </div>
              <p className="text-[11px] font-mono text-sky-300/75 truncate">
                /p/websccnr-free · sccanerGXAI
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1.5 text-xs font-medium">
            <a
              href="#inicio"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-cyan-200 hover:bg-sky-400/10 transition-colors"
            >
              Inicio
            </a>
            <a
              href="#novedades"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-cyan-200 hover:bg-sky-400/10 transition-colors"
            >
              Novedades
            </a>
            <a
              href="#ecosistema"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-cyan-200 hover:bg-sky-400/10 transition-colors"
            >
              Ecosistema
            </a>
            <a
              href="#suscripcion"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-cyan-200 hover:bg-sky-400/10 transition-colors"
            >
              Suscripción
            </a>
            <a
              href="#planes"
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-cyan-200 hover:bg-sky-400/10 transition-colors"
            >
              Planes
            </a>
            <a
              href="#asistente"
              className="px-2.5 py-1 rounded-lg text-cyan-300 hover:bg-cyan-400/15 transition-colors"
            >
              Asistente
            </a>
          </nav>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-14">
        {/* 1) INICIO + BUSCADOR EN VIVO */}
        <section
          id="inicio"
          className="relative rounded-3xl p-6 sm:p-10 border border-sky-400/25 bg-gradient-to-b from-[#07152e]/85 via-[#050e20]/85 to-[#040a18]/90 backdrop-blur-xl shadow-[0_0_60px_-20px_rgba(34,211,238,0.3)] space-y-6 overflow-hidden"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-cyan-400/15 border border-cyan-400/35 text-cyan-200">
              Centro de Novedades SXcaner
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-sky-500/10 border border-sky-400/25 text-sky-300">
              Creado por sccanerGXAI
            </span>
          </div>

          <div className="space-y-3 max-w-3xl">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              websccnr{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-300 to-teal-200">
                Free
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Centro de novedades y directorio de puertas del ecosistema <strong>SXcaner</strong>,
              creado por <strong>sccanerGXAI</strong> y alojado dentro de NovaCell Studio. Reúne
              actualizaciones reales del ecosistema, accesos directos y registro interno de
              suscripciones en servidor.
            </p>
          </div>

          {/* Buscador real en vivo conectado a Novedades */}
          <div className="pt-2 space-y-2 max-w-2xl">
            <label
              htmlFor="websccnr-search"
              className="block text-xs font-mono uppercase tracking-wider text-sky-300/90"
            >
              Buscador de novedades en vivo
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-cyan-300/80 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="websccnr-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Busca por título, texto o categoría (ej. Solaris, MSN, sxcaner.company)..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#020612]/90 border border-sky-400/30 focus:border-cyan-300 focus:outline-none text-sm text-white placeholder-slate-400 font-mono shadow-[0_0_25px_-10px_rgba(34,211,238,0.4)]"
              />
            </div>
            {(searchQuery.trim() || selectedCategory !== 'Todas') && (
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-sky-300">
                <span>
                  Mostrando resultados filtrados en la sección{' '}
                  <a href="#novedades" className="underline text-cyan-300">
                    Novedades
                  </a>
                  .
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Todas');
                  }}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 2) NOVEDADES REALES */}
        <section
          id="novedades"
          className="rounded-3xl p-6 sm:p-10 border border-sky-400/20 bg-[#050d1e]/85 backdrop-blur-xl space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sky-400/15 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-cyan-300">
                <Newspaper className="w-5 h-5" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Novedades del ecosistema
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Actualizaciones propias redactadas para el registro de fecha 2026-12-18.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar novedades">
              {NEWS_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-mono border transition-colors cursor-pointer ${
                      active
                        ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-200 shadow-[0_0_16px_-4px_rgba(34,211,238,0.5)]'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-sky-400/35 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredNews.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-sky-400/25 bg-[#030816]/80 text-center text-sm text-slate-400">
              No hay novedades que coincidan con tu búsqueda o categoría seleccionada.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNews.map((item) => (
                <article
                  key={item.id}
                  className="p-5 rounded-2xl bg-[#030816]/85 border border-sky-400/15 hover:border-cyan-300/45 transition-colors flex flex-col justify-between space-y-4 shadow-[0_0_30px_-18px_rgba(56,189,248,0.4)]"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-sky-400/15 border border-sky-400/30 text-sky-200">
                        {item.category}
                      </span>
                      <time dateTime={item.date} className="text-slate-400">
                        {item.date}
                      </time>
                    </div>
                    <h4 className="font-display font-bold text-base text-white leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  {item.highlight && (
                    <div className="pt-2.5 border-t border-white/5 text-[11px] font-mono text-cyan-300">
                      {item.highlight}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 3) ECOSISTEMA: PUERTAS REALES (cada URL UNA sola vez) */}
        <section
          id="ecosistema"
          className="rounded-3xl p-6 sm:p-10 border border-sky-400/20 bg-[#050d1e]/85 backdrop-blur-xl space-y-6"
        >
          <div className="space-y-1 border-b border-sky-400/15 pb-5">
            <div className="flex items-center gap-2 text-cyan-300">
              <Compass className="w-5 h-5" />
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Puertas del ecosistema SXcaner
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Accesos directos a las plataformas publicadas del ecosistema. Cada puerta abre en una pestaña nueva.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ECOSYSTEM_DOORS.map((door) => {
              const Icon = door.icon;
              return (
                <a
                  key={door.url}
                  href={door.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-5 rounded-2xl bg-[#030816]/85 border border-sky-400/15 hover:border-cyan-300/55 hover:bg-sky-400/[0.06] transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-xl bg-cyan-400/10 border border-cyan-400/25 flex items-center justify-center text-cyan-300">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-sky-200/80 border border-white/10">
                        {door.tag}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-white group-hover:text-cyan-200 transition-colors flex items-center gap-1.5">
                        <span>{door.name}</span>
                        <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {door.description}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/5 text-[11px] font-mono text-sky-300/70 group-hover:text-cyan-200 truncate">
                    {door.url.replace(/^https?:\/\//, '')}
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* 4) SUSCRIPCIÓN REAL EN SERVIDOR */}
        <section
          id="suscripcion"
          className="rounded-3xl p-6 sm:p-10 border border-sky-400/20 bg-[#050d1e]/85 backdrop-blur-xl space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-400/15 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-cyan-300">
                <Mail className="w-5 h-5" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Suscripción interna de novedades
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Registro interno de novedades; todavía no se envían correos. No se solicitan contraseñas.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadSubscriptions()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-sky-200 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSubs ? 'animate-spin' : ''}`} />
              <span>Actualizar registro</span>
            </button>
          </div>

          <form onSubmit={handleSubscribe} className="space-y-3 max-w-2xl">
            <label
              htmlFor="websccnr-email"
              className="block text-xs font-mono uppercase tracking-wider text-slate-300"
            >
              Correo electrónico (colección «Suscripciones websccnr»)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="websccnr-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="tu-correo@ejemplo.com"
                className="flex-1 px-4 py-3 rounded-xl bg-[#020612] border border-sky-400/25 focus:border-cyan-300 focus:outline-none text-sm text-white placeholder-slate-500 font-mono"
              />
              <button
                type="submit"
                disabled={isSubmittingSub || !emailInput.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shrink-0"
              >
                {isSubmittingSub ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{isSubmittingSub ? 'Guardando...' : 'Registrar correo'}</span>
              </button>
            </div>

            {subFeedback && (
              <div
                className={`p-3 rounded-xl border text-xs font-mono flex items-center gap-2 ${
                  subFeedback.type === 'error'
                    ? 'bg-rose-500/10 border-rose-400/35 text-rose-200'
                    : 'bg-cyan-400/10 border-cyan-300/35 text-cyan-200'
                }`}
              >
                {subFeedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <Check className="w-4 h-4 shrink-0" />
                )}
                <span>{subFeedback.text}</span>
              </div>
            )}
          </form>

          {/* Lectura real del registro desde servidor */}
          <div className="p-5 rounded-2xl bg-[#030816]/85 border border-sky-400/15 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-sky-200">Registros leídos desde el servidor</span>
              <span className="text-cyan-300">
                Total en colección: <strong>{subCount}</strong>
              </span>
            </div>

            {isLoadingSubs ? (
              <p className="text-xs font-mono text-slate-400">Consultando servidor...</p>
            ) : subscriptions.length === 0 ? (
              <p className="text-xs text-slate-400">
                Aún no hay correos registrados en el archivo del servidor.
              </p>
            ) : (
              <ul className="divide-y divide-white/5 text-xs font-mono">
                {subscriptions.map((rec) => (
                  <li
                    key={rec.id}
                    className="py-2 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-slate-200">{rec.correo}</span>
                    <span className="text-slate-400">{rec.fecha}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* 5) PLANES (sin precios ni pagos) */}
        <section
          id="planes"
          className="rounded-3xl p-6 sm:p-10 border border-sky-400/20 bg-[#050d1e]/85 backdrop-blur-xl space-y-4"
        >
          <div className="flex items-center gap-2 text-cyan-300">
            <Shield className="w-5 h-5" />
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Planes
            </h3>
          </div>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Planes en preparación, cotización por proyecto. Esta plataforma no incluye precios
            fijos, carrito de compras ni procesamiento de pagos.
          </p>
        </section>

        {/* 6) ASISTENTE WEBSCCNR (mismo mecanismo IA del servidor que Solaris) */}
        <section
          id="asistente"
          className="rounded-3xl p-6 sm:p-10 border border-sky-400/20 bg-[#050d1e]/85 backdrop-blur-xl space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-400/15 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-cyan-300">
                <MessageSquare className="w-5 h-5" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Asistente websccnr
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Orientación sobre las novedades y puertas de websccnr Free dentro del ecosistema SXcaner.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-400/10 border border-sky-400/30 text-[11px] font-mono text-sky-200">
              <Shield className="w-3.5 h-3.5 text-cyan-300" />
              <span>
                {chatStatus?.available
                  ? 'Motor de IA vía servidor, no es modelo propio SXcaner'
                  : 'En preparación'}
              </span>
            </span>
          </div>

          <div className="rounded-2xl bg-[#030816]/90 border border-sky-400/15 overflow-hidden flex flex-col h-[460px]">
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex max-w-2xl ${
                    msg.sender === 'user' ? 'ml-auto justify-end' : 'mr-auto justify-start'
                  }`}
                >
                  <div
                    className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed space-y-1 ${
                      msg.sender === 'user'
                        ? 'bg-cyan-400/15 border border-cyan-300/35 text-white'
                        : 'bg-white/[0.04] border border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 text-[10px] font-mono text-sky-300/75">
                      <span>{msg.sender === 'user' ? 'Visitante' : 'Asistente websccnr'}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  </div>
                </div>
              ))}

              {isSendingChat && (
                <div className="flex max-w-md mr-auto">
                  <div className="rounded-2xl px-4 py-3 bg-white/[0.04] border border-white/10 text-xs font-mono text-sky-200 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-300" />
                    <span>Consultando motor de IA del servidor...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 sm:p-4 border-t border-sky-400/15 bg-[#020612]">
              {isChatStatusLoading ? (
                <div className="text-center py-2 text-xs font-mono text-slate-400">
                  Verificando disponibilidad del asistente en el servidor...
                </div>
              ) : chatStatus?.available ? (
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Pregunta sobre las novedades o puertas de websccnr Free..."
                    disabled={isSendingChat}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#061026] border border-sky-400/25 focus:border-cyan-300 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-500 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={isSendingChat || !chatInput.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Enviar</span>
                  </button>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-400/25 space-y-1.5">
                  <div className="flex items-center gap-2 text-sky-200 font-bold text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Asistente en preparación</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {chatStatus?.reason ||
                      'El asistente requiere una clave de IA configurada en el servidor. No se simulan respuestas prefabricadas.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 mt-12 border-t border-sky-400/15 bg-[#020612]/90 px-4 sm:px-8 py-8 text-center text-xs font-mono text-slate-400 space-y-1.5">
        <div>
          websccnr Free — Centro de Novedades SXcaner · sccanerGXAI · Alojado en NovaCell Studio
        </div>
        <p className="text-[11px] text-slate-500">
          Registro interno de novedades en servidor; todavía no se envían correos. Asistente con motor de IA vía servidor cuando está disponible, no es un modelo propio SXcaner.
        </p>
      </footer>
    </div>
  );
};
