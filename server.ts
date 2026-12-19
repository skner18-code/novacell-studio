import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  Project,
  CanvasElement,
  CloudCollection,
  CloudField,
  CloudFieldType,
  ProjectVersion,
  ProjectVersionAction,
  ElementType,
  NeonColor,
} from './src/types';
import { defaultProjects, initialCollections } from './src/data/defaultProjects';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'novacell-db.json');

const LIMITS = {
  maxNameLength: 120,
  maxDescriptionLength: 500,
  maxSlugLength: 64,
  minSlugLength: 3,
  maxElements: 100,
  maxCollections: 50,
  maxFields: 40,
  maxRecords: 1000,
  maxVersions: 50,
  maxTextLength: 2000,
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const VALID_ELEMENT_TYPES = new Set<ElementType>([
  'navbar',
  'hero',
  'features',
  'bento',
  'cta',
  'lead-form',
  'cloud-table',
  'pricing',
  'bio-links',
  'faq',
  'testimonial',
  'stats',
]);

const VALID_NEON_COLORS = new Set<NeonColor>(['cyan', 'violet', 'rose', 'emerald', 'amber']);
const VALID_FIELD_TYPES = new Set<CloudFieldType>(['string', 'number', 'boolean', 'date', 'badge']);
const VALID_RADII = new Set(['none', 'md', 'xl', '2xl', 'full']);
const VALID_PADDING = new Set(['compact', 'normal', 'relaxed']);
const VALID_ALIGN = new Set(['left', 'center', 'right']);

interface DatabaseSchema {
  schemaVersion: number;
  initializedAt: string;
  projects: Project[];
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, LIMITS.maxSlugLength);
}

function sanitizeSafeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '#';
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed.slice(0, 500);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    return '#';
  }
  return '#';
}

function sanitizeString(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function sanitizeKey(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  if (!cleaned || FORBIDDEN_KEYS.has(cleaned)) return '';
  return cleaned;
}

function sanitizePlainValue(value: unknown): string | number | boolean | null {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value === null || value === undefined) return null;
  return String(value).slice(0, LIMITS.maxTextLength);
}

function sanitizeRecord(raw: unknown): Record<string, string | number | boolean | null> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, 'Cada registro debe ser un objeto válido.');
  }
  const source = raw as Record<string, unknown>;
  const out: Record<string, string | number | boolean | null> = {};
  const keys = Object.keys(source).slice(0, 80);
  for (const k of keys) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    const cleanKey = k === 'id' ? 'id' : sanitizeKey(k);
    if (!cleanKey) continue;
    out[cleanKey] = sanitizePlainValue(source[k]);
  }
  if (!out.id || typeof out.id !== 'string') {
    out.id = `rec-${crypto.randomUUID().slice(0, 8)}`;
  }
  return out;
}

function sanitizeFields(raw: unknown): CloudField[] {
  if (!Array.isArray(raw)) {
    throw new HttpError(400, 'Los campos de la colección deben ser una lista.');
  }
  if (raw.length > LIMITS.maxFields) {
    throw new HttpError(400, `Máximo ${LIMITS.maxFields} campos por colección.`);
  }
  const seen = new Set<string>();
  const fields: CloudField[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const key = sanitizeKey(obj.key);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const label = sanitizeString(obj.label, 80, key);
    const type: CloudFieldType = VALID_FIELD_TYPES.has(obj.type as CloudFieldType)
      ? (obj.type as CloudFieldType)
      : 'string';
    fields.push({ key, label, type });
  }
  return fields;
}

function sanitizeCollection(raw: unknown, existingId?: string): CloudCollection {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, 'La colección enviada no es válida.');
  }
  const obj = raw as Record<string, unknown>;
  const name = sanitizeString(obj.name, LIMITS.maxNameLength);
  if (!name) {
    throw new HttpError(400, 'El nombre de la colección es obligatorio.');
  }
  const description = sanitizeString(obj.description, LIMITS.maxDescriptionLength);
  const fields = obj.fields !== undefined ? sanitizeFields(obj.fields) : [];
  if (obj.records !== undefined && !Array.isArray(obj.records)) {
    throw new HttpError(400, 'Los registros de la colección deben ser una lista.');
  }
  const rawRecords = Array.isArray(obj.records) ? obj.records : [];
  if (rawRecords.length > LIMITS.maxRecords) {
    throw new HttpError(400, `Máximo ${LIMITS.maxRecords} registros por colección.`);
  }
  const records = rawRecords.map((rec) => sanitizeRecord(rec));
  const id =
    existingId ||
    (typeof obj.id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(obj.id)
      ? obj.id
      : `col-${crypto.randomUUID().slice(0, 8)}`);

  return {
    id,
    name,
    description,
    fields,
    records,
    isEncrypted: false,
  };
}

function sanitizeElement(raw: unknown): CanvasElement {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, 'Cada bloque del lienzo debe ser un objeto válido.');
  }
  const obj = raw as Record<string, unknown>;
  const type: ElementType = VALID_ELEMENT_TYPES.has(obj.type as ElementType)
    ? (obj.type as ElementType)
    : 'hero';

  const id =
    typeof obj.id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(obj.id)
      ? obj.id
      : `el-${crypto.randomUUID().slice(0, 8)}`;

  const styleObj =
    obj.style && typeof obj.style === 'object' ? (obj.style as Record<string, unknown>) : {};
  const glowIntensity = Number(styleObj.glowIntensity);
  const glassOpacity = Number(styleObj.glassOpacity);

  const neonColor: NeonColor = VALID_NEON_COLORS.has(styleObj.neonColor as NeonColor)
    ? (styleObj.neonColor as NeonColor)
    : 'cyan';

  const borderRadius = VALID_RADII.has(String(styleObj.borderRadius))
    ? (styleObj.borderRadius as CanvasElement['style']['borderRadius'])
    : 'xl';
  const padding = VALID_PADDING.has(String(styleObj.padding))
    ? (styleObj.padding as CanvasElement['style']['padding'])
    : 'normal';
  const alignment = VALID_ALIGN.has(String(styleObj.alignment))
    ? (styleObj.alignment as CanvasElement['style']['alignment'])
    : 'center';

  const element: CanvasElement = {
    id,
    type,
    title: sanitizeString(obj.title, 200, 'Bloque sin título'),
    style: {
      neonColor,
      glowIntensity: Number.isFinite(glowIntensity) ? Math.min(100, Math.max(0, glowIntensity)) : 50,
      glassOpacity: Number.isFinite(glassOpacity) ? Math.min(95, Math.max(10, glassOpacity)) : 80,
      borderRadius,
      padding,
      alignment,
    },
  };

  if (obj.subtitle !== undefined) element.subtitle = sanitizeString(obj.subtitle, 800);
  if (obj.badgeText !== undefined) element.badgeText = sanitizeString(obj.badgeText, 120);
  if (obj.description !== undefined) element.description = sanitizeString(obj.description, 800);
  if (obj.buttonText !== undefined) element.buttonText = sanitizeString(obj.buttonText, 80);
  if (obj.secondaryButtonText !== undefined) {
    element.secondaryButtonText = sanitizeString(obj.secondaryButtonText, 80);
  }
  if (typeof obj.isLocked === 'boolean') element.isLocked = obj.isLocked;
  if (typeof obj.isEncrypted === 'boolean') element.isEncrypted = obj.isEncrypted;

  if (Array.isArray(obj.items)) {
    element.items = obj.items.slice(0, 40).map((it, idx) => {
      const itemObj = it && typeof it === 'object' ? (it as Record<string, unknown>) : {};
      const cleanItem: NonNullable<CanvasElement['items']>[number] = {
        id:
          typeof itemObj.id === 'string' && /^[a-zA-Z0-9_-]{1,60}$/.test(itemObj.id)
            ? itemObj.id
            : `item-${idx + 1}`,
        title: sanitizeString(itemObj.title, 160, 'Elemento'),
      };
      if (itemObj.description !== undefined) {
        cleanItem.description = sanitizeString(itemObj.description, 400);
      }
      if (itemObj.icon !== undefined) cleanItem.icon = sanitizeString(itemObj.icon, 40);
      if (itemObj.value !== undefined) cleanItem.value = sanitizeString(itemObj.value, 200);
      if (itemObj.price !== undefined) cleanItem.price = sanitizeString(itemObj.price, 40);
      if (itemObj.tag !== undefined) cleanItem.tag = sanitizeString(itemObj.tag, 60);
      if (itemObj.url !== undefined) cleanItem.url = sanitizeSafeUrl(itemObj.url);
      return cleanItem;
    });
  }

  if (obj.dataBinding && typeof obj.dataBinding === 'object') {
    const dbObj = obj.dataBinding as Record<string, unknown>;
    const collectionId = sanitizeString(dbObj.collectionId, 80);
    if (collectionId) {
      element.dataBinding = {
        collectionId,
        limit:
          typeof dbObj.limit === 'number' && Number.isFinite(dbObj.limit)
            ? Math.min(100, Math.max(1, Math.floor(dbObj.limit)))
            : undefined,
      };
    }
  }

  return element;
}

function sanitizeElements(raw: unknown): CanvasElement[] {
  if (!Array.isArray(raw)) {
    throw new HttpError(400, 'Los bloques del lienzo deben ser una lista.');
  }
  if (raw.length > LIMITS.maxElements) {
    throw new HttpError(400, `Máximo ${LIMITS.maxElements} bloques por proyecto.`);
  }
  return raw.map((el) => sanitizeElement(el));
}

function ensureProjectShape(raw: Project): Project {
  const versionNumber =
    typeof raw.versionNumber === 'number' && raw.versionNumber >= 1
      ? Math.floor(raw.versionNumber)
      : Array.isArray(raw.versions) && raw.versions.length > 0
      ? raw.versions.length
      : 1;

  const versions: ProjectVersion[] = Array.isArray(raw.versions)
    ? raw.versions.map((v, idx) => {
        const num =
          typeof v.versionNumber === 'number' && v.versionNumber >= 1
            ? Math.floor(v.versionNumber)
            : Math.max(1, versionNumber - idx);
        return {
          ...v,
          versionNumber: num,
          versionTag: `v${num}`,
          elementsSnapshot: Array.isArray(v.elementsSnapshot) ? v.elementsSnapshot : [],
        };
      })
    : [
        {
          id: `ver-${crypto.randomUUID().slice(0, 8)}`,
          versionNumber,
          versionTag: `v${versionNumber}`,
          message: 'Versión inicial',
          timestamp: raw.updatedAt || new Date().toISOString(),
          author: 'Estudio',
          action: 'create',
          elementsSnapshot: Array.isArray(raw.elements) ? raw.elements : [],
        },
      ];

  return {
    ...raw,
    versionNumber,
    status: raw.status === 'published' && raw.publishedSlug ? 'published' : 'draft',
    publishedSlug: raw.status === 'published' && raw.publishedSlug ? raw.publishedSlug : null,
    publishedAt: raw.status === 'published' && raw.publishedAt ? raw.publishedAt : null,
    elements: Array.isArray(raw.elements) ? raw.elements : [],
    collections: Array.isArray(raw.collections) ? raw.collections : [],
    versions,
    collaborators: [],
  };
}

function ensureDbExists(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed: DatabaseSchema = {
      schemaVersion: 1,
      initializedAt: new Date().toISOString(),
      projects: deepClone(defaultProjects).map(ensureProjectShape),
    };
    writeDbAtomicSync(seed);
    return;
  }

  try {
    const rawText = fs.readFileSync(DB_FILE, 'utf-8').trim();
    if (!rawText) {
      const seed: DatabaseSchema = {
        schemaVersion: 1,
        initializedAt: new Date().toISOString(),
        projects: deepClone(defaultProjects).map(ensureProjectShape),
      };
      writeDbAtomicSync(seed);
      return;
    }
    const parsed = JSON.parse(rawText) as Partial<DatabaseSchema>;
    if (!parsed || !Array.isArray(parsed.projects)) {
      throw new Error('Estructura inválida');
    }
  } catch (err) {
    // Preserve corrupted file as backup before re-initializing safely
    const backupFile = path.join(DATA_DIR, `novacell-db.corrupt.${Date.now()}.json`);
    try {
      fs.copyFileSync(DB_FILE, backupFile);
    } catch {
      // Ignore copy failure
    }
    console.error('Archivo de base de datos corrupto, se creó respaldo y se reinicializó:', err);
    const seed: DatabaseSchema = {
      schemaVersion: 1,
      initializedAt: new Date().toISOString(),
      projects: deepClone(defaultProjects).map(ensureProjectShape),
    };
    writeDbAtomicSync(seed);
  }
}

function readDb(): DatabaseSchema {
  ensureDbExists();
  const content = fs.readFileSync(DB_FILE, 'utf-8');
  const parsed = JSON.parse(content) as DatabaseSchema;
  return {
    schemaVersion: parsed.schemaVersion || 1,
    initializedAt: parsed.initializedAt || new Date().toISOString(),
    projects: (parsed.projects || []).map(ensureProjectShape),
  };
}

function writeDbAtomicSync(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = path.join(
    DATA_DIR,
    `novacell-db.json.tmp.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}`
  );
  const payload = JSON.stringify(db, null, 2);
  fs.writeFileSync(tmpFile, payload, 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

let writeQueue: Promise<void> = Promise.resolve();

function withDbLock<T>(fn: (db: DatabaseSchema) => { result: T; save?: boolean }): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    writeQueue = writeQueue
      .then(() => {
        const db = readDb();
        const outcome = fn(db);
        if (outcome.save) {
          writeDbAtomicSync(db);
        }
        resolve(outcome.result);
      })
      .catch((err) => {
        reject(err);
      });
  });
}

function bumpProjectVersion(
  project: Project,
  message: string,
  action: ProjectVersionAction,
  author = 'Estudio'
): Project {
  const now = new Date().toISOString();
  const nextVersion = (project.versionNumber || 0) + 1;
  const entry: ProjectVersion = {
    id: `ver-${crypto.randomUUID().slice(0, 8)}`,
    versionNumber: nextVersion,
    versionTag: `v${nextVersion}`,
    message: sanitizeString(message, 240, 'Actualización guardada'),
    timestamp: now,
    author: sanitizeString(author, 80, 'Estudio'),
    action,
    deploymentUrl:
      project.status === 'published' && project.publishedSlug
        ? `/p/${project.publishedSlug}`
        : undefined,
    elementsSnapshot: deepClone(project.elements),
  };

  project.versionNumber = nextVersion;
  project.updatedAt = now;
  project.versions = [entry, ...(project.versions || [])].slice(0, LIMITS.maxVersions);
  return project;
}

function generateUniquePublishedSlug(
  db: DatabaseSchema,
  preferred: string,
  excludeProjectId: string
): string {
  const base = slugify(preferred);
  const normalizedBase =
    base.length >= LIMITS.minSlugLength ? base : `sitio-${crypto.randomUUID().slice(0, 6)}`;
  const taken = new Set(
    db.projects
      .filter((p) => p.id !== excludeProjectId && p.status === 'published' && p.publishedSlug)
      .map((p) => p.publishedSlug as string)
  );
  if (!taken.has(normalizedBase)) return normalizedBase;
  for (let i = 2; i < 1000; i++) {
    const suffix = `-${i}`;
    const candidate = `${normalizedBase.slice(0, LIMITS.maxSlugLength - suffix.length)}${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${normalizedBase.slice(0, 50)}-${crypto.randomUUID().slice(0, 6)}`;
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

async function startServer() {
  ensureDbExists();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '5mb' }));

  // Malformed JSON handler
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      res.status(400).json({ error: 'El cuerpo JSON enviado no es válido.' });
      return;
    }
    if (err.type === 'entity.too.large') {
      res.status(413).json({ error: 'El tamaño de la solicitud supera el límite permitido (5 MB).' });
      return;
    }
    next(err);
  });

  // =========================================================================
  // API REST REAL — Almacenamiento persistente en data/novacell-db.json
  // =========================================================================

  app.get(
    '/api/health',
    asyncHandler(async (_req, res) => {
      const data = await withDbLock((db) => ({
        result: {
          ok: true,
          storage: 'archivo-json-servidor' as const,
          storagePath: 'data/novacell-db.json',
          projectCount: db.projects.length,
          publishedCount: db.projects.filter((p) => p.status === 'published' && p.publishedSlug).length,
          timestamp: new Date().toISOString(),
          note: 'Los datos se guardan en el archivo del servidor de esta app; para producción multiinstancia se requeriría una base administrada (próximamente).',
        },
      }));
      res.json(data);
    })
  );

  app.get(
    '/api/projects',
    asyncHandler(async (req, res) => {
      const rawQ = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const projects = await withDbLock((db) => {
        const list = rawQ
          ? db.projects.filter(
              (p) =>
                p.name.toLowerCase().includes(rawQ) ||
                p.description.toLowerCase().includes(rawQ) ||
                (p.publishedSlug && p.publishedSlug.toLowerCase().includes(rawQ))
            )
          : db.projects;
        return { result: deepClone(list) };
      });
      res.json({ projects, total: projects.length });
    })
  );

  app.post(
    '/api/projects',
    asyncHandler(async (req, res) => {
      const body = req.body as Record<string, unknown>;
      if (!body || typeof body !== 'object') {
        throw new HttpError(400, 'Datos de proyecto inválidos.');
      }

      const name = sanitizeString(body.name, LIMITS.maxNameLength);
      if (!name) {
        throw new HttpError(400, 'El nombre del proyecto es obligatorio.');
      }
      if (name.length < 2) {
        throw new HttpError(400, 'El nombre del proyecto debe tener al menos 2 caracteres.');
      }

      const description = sanitizeString(
        body.description,
        LIMITS.maxDescriptionLength,
        'Plataforma web creada en NovaCell Studio'
      );

      const rawSubdomain =
        typeof body.subdomain === 'string' && body.subdomain.trim()
          ? body.subdomain
          : name;
      const cleanSubdomain = slugify(rawSubdomain);
      const subdomain =
        cleanSubdomain.length >= LIMITS.minSlugLength
          ? cleanSubdomain
          : `proyecto-${crypto.randomUUID().slice(0, 6)}`;

      const elements =
        body.elements !== undefined
          ? sanitizeElements(body.elements)
          : deepClone(defaultProjects[0].elements.slice(0, 3));

      const collections =
        body.collections !== undefined
          ? (Array.isArray(body.collections)
              ? body.collections.slice(0, LIMITS.maxCollections).map((c) => sanitizeCollection(c))
              : (() => {
                  throw new HttpError(400, 'Las colecciones deben ser una lista.');
                })())
          : deepClone(initialCollections);

      const now = new Date().toISOString();
      const project: Project = {
        id: `proj-${crypto.randomUUID().slice(0, 8)}`,
        name,
        description,
        subdomain,
        createdAt: now,
        updatedAt: now,
        versionNumber: 1,
        status: 'draft',
        publishedSlug: null,
        publishedAt: null,
        elements,
        collections,
        versions: [
          {
            id: `ver-${crypto.randomUUID().slice(0, 8)}`,
            versionNumber: 1,
            versionTag: 'v1',
            message: 'Creación inicial del proyecto',
            timestamp: now,
            author: 'Estudio',
            action: 'create',
            elementsSnapshot: deepClone(elements),
          },
        ],
        deployedUrl: null,
        collaborators: [],
      };

      const saved = await withDbLock((db) => {
        db.projects.unshift(project);
        return { result: deepClone(project), save: true };
      });

      res.status(201).json({ project: saved });
    })
  );

  // One-time import from localStorage backups without duplicating existing IDs
  app.post(
    '/api/projects/import',
    asyncHandler(async (req, res) => {
      const body = req.body as Record<string, unknown>;
      if (!body || !Array.isArray(body.projects)) {
        throw new HttpError(400, 'Se esperaba una lista de proyectos para importar.');
      }

      const incoming = body.projects.slice(0, 50);
      const outcome = await withDbLock((db) => {
        const existingIds = new Set(db.projects.map((p) => p.id));
        const existingNames = new Set(db.projects.map((p) => p.name.toLowerCase()));
        let importedCount = 0;

        for (const rawItem of incoming) {
          if (!rawItem || typeof rawItem !== 'object') continue;
          const obj = rawItem as Record<string, unknown>;
          const id =
            typeof obj.id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(obj.id)
              ? obj.id
              : null;
          const name = sanitizeString(obj.name, LIMITS.maxNameLength);
          if (!name) continue;
          if ((id && existingIds.has(id)) || existingNames.has(name.toLowerCase())) {
            continue;
          }

          const elements = Array.isArray(obj.elements)
            ? sanitizeElements(obj.elements)
            : deepClone(defaultProjects[0].elements.slice(0, 3));
          const collections = Array.isArray(obj.collections)
            ? obj.collections.slice(0, LIMITS.maxCollections).map((c) => sanitizeCollection(c))
            : deepClone(initialCollections);
          const now = new Date().toISOString();
          const newId = id || `proj-${crypto.randomUUID().slice(0, 8)}`;
          const newProj: Project = {
            id: newId,
            name,
            description: sanitizeString(obj.description, LIMITS.maxDescriptionLength),
            subdomain: slugify(typeof obj.subdomain === 'string' ? obj.subdomain : name) || `sitio-${crypto.randomUUID().slice(0, 6)}`,
            createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
            updatedAt: now,
            versionNumber: 1,
            status: 'draft',
            publishedSlug: null,
            publishedAt: null,
            elements,
            collections,
            versions: [
              {
                id: `ver-${crypto.randomUUID().slice(0, 8)}`,
                versionNumber: 1,
                versionTag: 'v1',
                message: 'Importado desde respaldo local previo',
                timestamp: now,
                author: 'Importación local',
                action: 'import',
                elementsSnapshot: deepClone(elements),
              },
            ],
            deployedUrl: null,
            collaborators: [],
          };

          db.projects.push(newProj);
          existingIds.add(newId);
          existingNames.add(name.toLowerCase());
          importedCount++;
        }

        return {
          result: { importedCount, projects: deepClone(db.projects) },
          save: importedCount > 0,
        };
      });

      res.json(outcome);
    })
  );

  app.get(
    '/api/projects/:id',
    asyncHandler(async (req, res) => {
      const id = req.params.id;
      const project = await withDbLock((db) => {
        const found = db.projects.find((p) => p.id === id);
        if (!found) {
          throw new HttpError(404, 'Proyecto no encontrado.');
        }
        return { result: deepClone(found) };
      });
      res.json({ project });
    })
  );

  const handleUpdateProject = asyncHandler(async (req, res) => {
    const id = req.params.id;
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      throw new HttpError(400, 'Datos de actualización inválidos.');
    }

    const updated = await withDbLock((db) => {
      const project = db.projects.find((p) => p.id === id);
      if (!project) {
        throw new HttpError(404, 'Proyecto no encontrado.');
      }

      if (body.name !== undefined) {
        const name = sanitizeString(body.name, LIMITS.maxNameLength);
        if (!name || name.length < 2) {
          throw new HttpError(400, 'El nombre del proyecto debe tener entre 2 y 120 caracteres.');
        }
        project.name = name;
      }

      if (body.description !== undefined) {
        project.description = sanitizeString(body.description, LIMITS.maxDescriptionLength);
      }

      if (body.subdomain !== undefined) {
        const slug = slugify(String(body.subdomain));
        if (slug.length < LIMITS.minSlugLength) {
          throw new HttpError(
            400,
            `El identificador/slug debe tener al menos ${LIMITS.minSlugLength} caracteres válidos (a-z, 0-9, guiones).`
          );
        }
        project.subdomain = slug;
      }

      if (body.elements !== undefined) {
        project.elements = sanitizeElements(body.elements);
      }

      if (body.collections !== undefined) {
        if (!Array.isArray(body.collections)) {
          throw new HttpError(400, 'Las colecciones deben ser una lista.');
        }
        if (body.collections.length > LIMITS.maxCollections) {
          throw new HttpError(400, `Máximo ${LIMITS.maxCollections} colecciones por proyecto.`);
        }
        project.collections = body.collections.map((c) => sanitizeCollection(c));
      }

      const message = sanitizeString(
        body.versionMessage,
        200,
        body.action === 'restore' ? 'Versión restaurada en el lienzo' : 'Cambios guardados en servidor'
      );
      const action: ProjectVersionAction =
        body.action === 'restore' ? 'restore' : 'save';

      bumpProjectVersion(project, message, action);

      return { result: deepClone(project), save: true };
    });

    res.json({ project: updated });
  });

  app.put('/api/projects/:id', handleUpdateProject);
  app.patch('/api/projects/:id', handleUpdateProject);

  app.delete(
    '/api/projects/:id',
    asyncHandler(async (req, res) => {
      const id = req.params.id;
      await withDbLock((db) => {
        const index = db.projects.findIndex((p) => p.id === id);
        if (index === -1) {
          throw new HttpError(404, 'Proyecto no encontrado.');
        }
        db.projects.splice(index, 1);
        return { result: true, save: true };
      });
      res.json({ ok: true, id });
    })
  );

  // =========================================================================
  // Collections REST endpoints scoped per project
  // =========================================================================

  app.get(
    '/api/projects/:id/collections',
    asyncHandler(async (req, res) => {
      const collections = await withDbLock((db) => {
        const project = db.projects.find((p) => p.id === req.params.id);
        if (!project) {
          throw new HttpError(404, 'Proyecto no encontrado.');
        }
        return { result: deepClone(project.collections) };
      });
      res.json({ collections });
    })
  );

  app.post(
    '/api/projects/:id/collections',
    asyncHandler(async (req, res) => {
      const outcome = await withDbLock((db) => {
        const project = db.projects.find((p) => p.id === req.params.id);
        if (!project) {
          throw new HttpError(404, 'Proyecto no encontrado.');
        }
        if (project.collections.length >= LIMITS.maxCollections) {
          throw new HttpError(400, `Máximo ${LIMITS.maxCollections} colecciones por proyecto.`);
        }
        const collection = sanitizeCollection(req.body);
        // Ensure unique collection id within the project
        if (project.collections.some((c) => c.id === collection.id)) {
          collection.id = `col-${crypto.randomUUID().slice(0, 8)}`;
        }
        project.collections.push(collection);
        bumpProjectVersion(project, `Colección creada: ${collection.name}`, 'collection');
        return {
          result: { collection: deepClone(collection), project: deepClone(project) },
          save: true,
        };
      });
      res.status(201).json(outcome);
    })
  );

  const handleUpdateCollection = asyncHandler(async (req, res) => {
    const outcome = await withDbLock((db) => {
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) {
        throw new HttpError(404, 'Proyecto no encontrado.');
      }
      const idx = project.collections.findIndex((c) => c.id === req.params.collectionId);
      if (idx === -1) {
        throw new HttpError(404, 'Colección no encontrada.');
      }
      const existing = project.collections[idx];
      const body = req.body as Record<string, unknown>;
      if (!body || typeof body !== 'object') {
        throw new HttpError(400, 'Datos de colección inválidos.');
      }

      const merged = sanitizeCollection(
        {
          id: existing.id,
          name: body.name !== undefined ? body.name : existing.name,
          description: body.description !== undefined ? body.description : existing.description,
          fields: body.fields !== undefined ? body.fields : existing.fields,
          records: body.records !== undefined ? body.records : existing.records,
        },
        existing.id
      );

      project.collections[idx] = merged;
      bumpProjectVersion(project, `Colección actualizada: ${merged.name}`, 'collection');
      return {
        result: { collection: deepClone(merged), project: deepClone(project) },
        save: true,
      };
    });
    res.json(outcome);
  });

  app.put('/api/projects/:id/collections/:collectionId', handleUpdateCollection);
  app.patch('/api/projects/:id/collections/:collectionId', handleUpdateCollection);

  app.delete(
    '/api/projects/:id/collections/:collectionId',
    asyncHandler(async (req, res) => {
      const outcome = await withDbLock((db) => {
        const project = db.projects.find((p) => p.id === req.params.id);
        if (!project) {
          throw new HttpError(404, 'Proyecto no encontrado.');
        }
        const idx = project.collections.findIndex((c) => c.id === req.params.collectionId);
        if (idx === -1) {
          throw new HttpError(404, 'Colección no encontrada.');
        }
        const removedName = project.collections[idx].name;
        project.collections.splice(idx, 1);
        bumpProjectVersion(project, `Colección eliminada: ${removedName}`, 'collection');
        return {
          result: { ok: true, id: req.params.collectionId, project: deepClone(project) },
          save: true,
        };
      });
      res.json(outcome);
    })
  );

  // =========================================================================
  // Real in-app Publishing & Preview routes (/p/<slug>)
  // =========================================================================

  app.post(
    '/api/projects/:id/publish',
    asyncHandler(async (req, res) => {
      const body = (req.body || {}) as Record<string, unknown>;
      const updated = await withDbLock((db) => {
        const project = db.projects.find((p) => p.id === req.params.id);
        if (!project) {
          throw new HttpError(404, 'Proyecto no encontrado.');
        }

        const requestedSlugRaw =
          typeof body.slug === 'string' && body.slug.trim() ? body.slug.trim() : '';

        let finalSlug: string;
        if (requestedSlugRaw) {
          const clean = slugify(requestedSlugRaw);
          if (clean.length < LIMITS.minSlugLength) {
            throw new HttpError(
              400,
              `El enlace público debe tener al menos ${LIMITS.minSlugLength} caracteres (a-z, 0-9, guiones).`
            );
          }
          const conflict = db.projects.find(
            (p) => p.id !== project.id && p.status === 'published' && p.publishedSlug === clean
          );
          if (conflict) {
            throw new HttpError(
              409,
              `El enlace "/p/${clean}" ya está en uso por otro proyecto publicado. Elige otro.`
            );
          }
          finalSlug = clean;
        } else {
          finalSlug = generateUniquePublishedSlug(
            db,
            project.publishedSlug || project.subdomain || project.name,
            project.id
          );
        }

        const now = new Date().toISOString();
        project.status = 'published';
        project.subdomain = finalSlug;
        project.publishedSlug = finalSlug;
        project.publishedAt = now;
        project.publishedSnapshot = deepClone(project.elements);
        project.deployedUrl = `/p/${finalSlug}`;

        bumpProjectVersion(project, `Publicado en vista previa /p/${finalSlug}`, 'publish');
        return { result: deepClone(project), save: true };
      });

      res.json({
        project: updated,
        previewPath: `/p/${updated.publishedSlug}`,
      });
    })
  );

  app.post(
    '/api/projects/:id/unpublish',
    asyncHandler(async (req, res) => {
      const updated = await withDbLock((db) => {
        const project = db.projects.find((p) => p.id === req.params.id);
        if (!project) {
          throw new HttpError(404, 'Proyecto no encontrado.');
        }
        const prevSlug = project.publishedSlug;
        project.status = 'draft';
        project.publishedSlug = null;
        project.publishedAt = null;
        project.publishedSnapshot = undefined;
        project.deployedUrl = null;
        bumpProjectVersion(
          project,
          prevSlug ? `Despublicado (se retiró /p/${prevSlug})` : 'Proyecto vuelto a borrador',
          'unpublish'
        );
        return { result: deepClone(project), save: true };
      });

      res.json({ project: updated });
    })
  );

  app.get(
    '/api/published/:slug',
    asyncHandler(async (req, res) => {
      const cleanSlug = slugify(req.params.slug || '');
      if (!cleanSlug) {
        throw new HttpError(404, 'Enlace publicado no válido.');
      }

      const payload = await withDbLock((db) => {
        const project = db.projects.find(
          (p) => p.status === 'published' && p.publishedSlug === cleanSlug
        );
        if (!project || !project.publishedSlug || !project.publishedAt) {
          throw new HttpError(
            404,
            `No existe ningún proyecto publicado en "/p/${cleanSlug}".`
          );
        }
        return {
          result: {
            id: project.id,
            name: project.name,
            description: project.description,
            slug: project.publishedSlug,
            versionNumber: project.versionNumber,
            publishedAt: project.publishedAt,
            updatedAt: project.updatedAt,
            elements: deepClone(project.publishedSnapshot || project.elements),
            collections: deepClone(project.collections),
          },
        };
      });

      res.json({ project: payload });
    })
  );

  // Unknown API routes return clean JSON 404 (never index.html)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta de API no encontrada.' });
  });

  // Global API error handler
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      const status = err instanceof HttpError ? err.status : 500;
      const message =
        err instanceof HttpError
          ? err.message
          : 'Error interno del servidor al procesar la solicitud.';
      if (status >= 500) {
        console.error('[API Error]', err);
      }
      res.status(status).json({ error: message });
      return;
    }
    next(err);
  });

  // =========================================================================
  // Frontend Serving: Vite middleware (dev) or dist/ static + SPA fallback
  // =========================================================================
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NovaCell Studio servidor activo en http://localhost:${PORT}`);
    console.log(`Almacenamiento persistente: ${DB_FILE}`);
  });
}

startServer().catch((err) => {
  console.error('No se pudo iniciar el servidor de NovaCell Studio:', err);
  process.exit(1);
});
