import {
  ApiHealth,
  CloudCollection,
  Project,
  PublishedProjectPayload,
  CanvasElement,
  SolarisThoughtRecord,
  SolarisChatStatus,
  WebsccnrSubscriptionRecord,
  WebsccnrChatStatus,
} from '../types';
import { defaultProjects } from '../data/defaultProjects';


const LOCAL_PROJECTS_KEY = 'novacell_projects';
const LOCAL_COLLECTIONS_KEY = 'novacell_collections';
const MIGRATION_FLAG_KEY = 'novacell_server_migration_v1_done';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = 8000
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const body = isJson ? await response.json() : null;

    if (!response.ok) {
      const msg =
        body && typeof body.error === 'string'
          ? body.error
          : `Error del servidor (${response.status}).`;
      throw new ApiError(response.status, msg);
    }

    if (!isJson) {
      throw new ApiError(502, 'El servidor no respondió en formato JSON.');
    }

    return body as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(504, 'Tiempo de espera agotado al contactar el servidor.');
    }
    throw new ApiError(0, 'No se pudo conectar con el servidor de esta aplicación.');
  } finally {
    window.clearTimeout(timer);
  }
}

export function getProjectVersionTag(project: Pick<Project, 'versionNumber' | 'versions'>): string {
  const num =
    typeof project.versionNumber === 'number' && project.versionNumber >= 1
      ? Math.floor(project.versionNumber)
      : Math.max(1, project.versions?.length || 1);
  return `v${num}`;
}

export function normalizeProject(raw: unknown, fallbackIndex = 0): Project | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<Project>;
  if (!obj.name || typeof obj.name !== 'string') return null;

  const fallback = defaultProjects[fallbackIndex % defaultProjects.length];
  const versionNumber =
    typeof obj.versionNumber === 'number' && obj.versionNumber >= 1
      ? Math.floor(obj.versionNumber)
      : Array.isArray(obj.versions) && obj.versions.length > 0
      ? obj.versions.length
      : 1;

  const elements = Array.isArray(obj.elements) ? obj.elements : fallback.elements;
  const collections = Array.isArray(obj.collections) ? obj.collections : fallback.collections;
  const now = new Date().toISOString();

  const versions = Array.isArray(obj.versions) && obj.versions.length > 0
    ? obj.versions.map((v, idx) => {
        const num =
          typeof v.versionNumber === 'number' && v.versionNumber >= 1
            ? Math.floor(v.versionNumber)
            : Math.max(1, versionNumber - idx);
        return {
          ...v,
          versionNumber: num,
          versionTag: `v${num}`,
          elementsSnapshot: Array.isArray(v.elementsSnapshot) ? v.elementsSnapshot : elements,
        };
      })
    : [
        {
          id: `ver-${Date.now()}-${fallbackIndex}`,
          versionNumber,
          versionTag: `v${versionNumber}`,
          message: 'Versión inicial',
          timestamp: typeof obj.updatedAt === 'string' ? obj.updatedAt : now,
          author: 'Estudio',
          action: 'create' as const,
          elementsSnapshot: elements,
        },
      ];

  const isPublished = obj.status === 'published' && typeof obj.publishedSlug === 'string' && obj.publishedSlug.length > 0;

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : `proj-local-${Date.now()}-${fallbackIndex}`,
    name: obj.name,
    description: typeof obj.description === 'string' ? obj.description : '',
    subdomain: typeof obj.subdomain === 'string' && obj.subdomain ? obj.subdomain : 'sitio-local',
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : now,
    versionNumber,
    status: isPublished ? 'published' : 'draft',
    publishedSlug: isPublished ? obj.publishedSlug! : null,
    publishedAt: isPublished && typeof obj.publishedAt === 'string' ? obj.publishedAt : null,
    publishedSnapshot: Array.isArray(obj.publishedSnapshot) ? obj.publishedSnapshot : undefined,
    elements,
    collections,
    versions,
    deployedUrl: isPublished ? `/p/${obj.publishedSlug}` : null,
    collaborators: [],
  };
}

export function loadLocalProjectsRaw(): Project[] {
  try {
    const saved = localStorage.getItem(LOCAL_PROJECTS_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    const normalized = parsed
      .map((item, idx) => normalizeProject(item, idx))
      .filter((p): p is Project => p !== null);
    return normalized;
  } catch {
    return [];
  }
}

export function loadLocalProjectsWithFallback(): Project[] {
  const existing = loadLocalProjectsRaw();
  return existing.length > 0 ? existing : defaultProjects;
}

export function saveLocalProjects(projects: Project[]): void {
  try {
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function isMigrationDone(): boolean {
  try {
    return localStorage.getItem(MIGRATION_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markMigrationDone(): void {
  try {
    localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}

export function getLegacyLocalCollections(): CloudCollection[] | null {
  try {
    const raw = localStorage.getItem(LOCAL_COLLECTIONS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CloudCollection[]) : null;
  } catch {
    return null;
  }
}

export const api = {
  health: () => requestJson<ApiHealth>('/api/health'),

  listProjects: (query?: string) => {
    const qs = query && query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
    return requestJson<{ projects: Project[]; total: number }>(`/api/projects${qs}`);
  },

  getProject: (id: string) =>
    requestJson<{ project: Project }>(`/api/projects/${encodeURIComponent(id)}`),

  createProject: (payload: {
    name: string;
    description?: string;
    subdomain?: string;
    elements?: CanvasElement[];
    collections?: CloudCollection[];
  }) =>
    requestJson<{ project: Project }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  importProjects: (projects: Project[]) =>
    requestJson<{ importedCount: number; projects: Project[] }>('/api/projects/import', {
      method: 'POST',
      body: JSON.stringify({ projects }),
    }),

  updateProject: (
    id: string,
    payload: Partial<Pick<Project, 'name' | 'description' | 'subdomain' | 'elements' | 'collections'>> & {
      versionMessage?: string;
      action?: 'save' | 'restore';
    }
  ) =>
    requestJson<{ project: Project }>(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteProject: (id: string) =>
    requestJson<{ ok: boolean; id: string }>(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listCollections: (projectId: string) =>
    requestJson<{ collections: CloudCollection[] }>(
      `/api/projects/${encodeURIComponent(projectId)}/collections`
    ),

  createCollection: (projectId: string, payload: Omit<CloudCollection, 'id'> & { id?: string }) =>
    requestJson<{ collection: CloudCollection; project: Project }>(
      `/api/projects/${encodeURIComponent(projectId)}/collections`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  updateCollection: (
    projectId: string,
    collectionId: string,
    payload: Partial<Omit<CloudCollection, 'id'>>
  ) =>
    requestJson<{ collection: CloudCollection; project: Project }>(
      `/api/projects/${encodeURIComponent(projectId)}/collections/${encodeURIComponent(collectionId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    ),

  deleteCollection: (projectId: string, collectionId: string) =>
    requestJson<{ ok: boolean; id: string; project: Project }>(
      `/api/projects/${encodeURIComponent(projectId)}/collections/${encodeURIComponent(collectionId)}`,
      {
        method: 'DELETE',
      }
    ),

  publishProject: (projectId: string, slug?: string) =>
    requestJson<{ project: Project; previewPath: string }>(
      `/api/projects/${encodeURIComponent(projectId)}/publish`,
      {
        method: 'POST',
        body: JSON.stringify(slug ? { slug } : {}),
      }
    ),

  unpublishProject: (projectId: string) =>
    requestJson<{ project: Project }>(`/api/projects/${encodeURIComponent(projectId)}/unpublish`, {
      method: 'POST',
    }),

  getPublished: (slug: string) =>
    requestJson<{ project: PublishedProjectPayload }>(
      `/api/published/${encodeURIComponent(slug)}`
    ),

  getPublishedThoughts: (slug: string) =>
    requestJson<{ records: SolarisThoughtRecord[] }>(
      `/api/published/${encodeURIComponent(slug)}/thoughts`
    ),

  savePublishedThought: (
    slug: string,
    payload: {
      pensamiento: string;
      etiqueta?: string;
      hex_hash?: string;
      fecha?: string;
    }
  ) =>
    requestJson<{
      ok: boolean;
      record: SolarisThoughtRecord;
      records: SolarisThoughtRecord[];
    }>(`/api/published/${encodeURIComponent(slug)}/thoughts`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  importPublishedThoughts: (slug: string, records: unknown[]) =>
    requestJson<{
      ok: boolean;
      importedCount: number;
      totalRecords: number;
      records: SolarisThoughtRecord[];
    }>(`/api/published/${encodeURIComponent(slug)}/thoughts/import`, {
      method: 'POST',
      body: JSON.stringify({ records }),
    }),

  getSolarisChatStatus: () =>
    requestJson<SolarisChatStatus>('/api/solaris/chat/status'),

  sendSolarisChatMessage: (message: string) =>
    requestJson<{ reply: string }>(
      '/api/solaris/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message }),
      },
      60000
    ),

  getWebsccnrSubscriptions: (slug: string) =>
    requestJson<{ count: number; records: WebsccnrSubscriptionRecord[] }>(
      `/api/published/${encodeURIComponent(slug)}/subscriptions`
    ),

  addWebsccnrSubscription: (slug: string, correo: string) =>
    requestJson<{
      ok: boolean;
      subscription: WebsccnrSubscriptionRecord;
      count: number;
      records: WebsccnrSubscriptionRecord[];
    }>(`/api/published/${encodeURIComponent(slug)}/subscriptions`, {
      method: 'POST',
      body: JSON.stringify({ correo }),
    }),

  getWebsccnrChatStatus: () =>
    requestJson<WebsccnrChatStatus>('/api/websccnr/chat/status'),

  sendWebsccnrChatMessage: (message: string) =>
    requestJson<{ reply: string }>(
      '/api/websccnr/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message }),
      },
      60000
    ),
};


export function sanitizeHref(raw: string | undefined): string {
  if (!raw) return '#';
  const trimmed = raw.trim();
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}
