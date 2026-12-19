export type NeonColor = 'cyan' | 'violet' | 'rose' | 'emerald' | 'amber';

export interface ElementStyle {
  neonColor: NeonColor;
  glowIntensity: number; // 0 to 100
  glassOpacity: number; // 10 to 95
  borderRadius: 'none' | 'md' | 'xl' | '2xl' | 'full';
  padding: 'compact' | 'normal' | 'relaxed';
  alignment: 'left' | 'center' | 'right';
  themeMode?: 'dark-void' | 'nebula-deep' | 'cyber-noir';
}

export interface DataBindingConfig {
  collectionId: string;
  fieldMap?: Record<string, string>;
  limit?: number;
  filterValue?: string;
}

export type ElementType =
  | 'navbar'
  | 'hero'
  | 'features'
  | 'bento'
  | 'cta'
  | 'lead-form'
  | 'cloud-table'
  | 'pricing'
  | 'bio-links'
  | 'faq'
  | 'testimonial'
  | 'stats';

export interface CanvasElementItem {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  value?: string;
  price?: string;
  tag?: string;
  url?: string;
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  title: string;
  subtitle?: string;
  badgeText?: string;
  description?: string;
  buttonText?: string;
  secondaryButtonText?: string;
  items?: CanvasElementItem[];
  style: ElementStyle;
  dataBinding?: DataBindingConfig;
  isLocked?: boolean;
  isEncrypted?: boolean;
}

export type CloudFieldType = 'string' | 'number' | 'boolean' | 'date' | 'badge';

export interface CloudField {
  key: string;
  label: string;
  type: CloudFieldType;
}

export interface CloudCollection {
  id: string;
  name: string;
  description: string;
  fields: CloudField[];
  records: Array<Record<string, unknown>>;
  isEncrypted: boolean;
}

export type ProjectVersionAction =
  | 'create'
  | 'save'
  | 'collection'
  | 'publish'
  | 'unpublish'
  | 'restore'
  | 'import';

export interface ProjectVersion {
  id: string;
  versionNumber: number;
  versionTag: string;
  message: string;
  timestamp: string;
  author: string;
  action?: ProjectVersionAction;
  deploymentUrl?: string;
  elementsSnapshot: CanvasElement[];
}

export interface Collaborator {
  id: string;
  name: string;
  role: string;
  avatarColor: string;
  cursorX: number;
  cursorY: number;
  activeElementId?: string;
  status: 'active' | 'idle';
}

export type ProjectStatus = 'draft' | 'published';

export interface Project {
  id: string;
  name: string;
  description: string;
  subdomain: string; // base slug identifier
  createdAt: string;
  updatedAt: string;
  /** Fuente única de verdad para la versión del proyecto en lista, editor e historial */
  versionNumber: number;
  status: ProjectStatus;
  publishedSlug: string | null;
  publishedAt: string | null;
  publishedSnapshot?: CanvasElement[];
  elements: CanvasElement[];
  collections: CloudCollection[];
  versions: ProjectVersion[];
  /** Campos heredados/demo opcionales para compatibilidad con respaldos antiguos */
  e2eEncrypted?: boolean;
  encryptionKeyFingerprint?: string;
  deployedUrl?: string | null;
  collaborators?: Collaborator[];
}

export interface PublishedProjectPayload {
  id: string;
  name: string;
  description: string;
  slug: string;
  versionNumber: number;
  publishedAt: string;
  updatedAt: string;
  elements: CanvasElement[];
  collections: CloudCollection[];
}

export interface ApiHealth {
  ok: boolean;
  storage: 'archivo-json-servidor';
  storagePath: string;
  projectCount: number;
  publishedCount: number;
  timestamp: string;
  note: string;
}

export type DataSourceMode = 'server' | 'local-fallback';

export interface SolarisThoughtRecord {
  id: string;
  pensamiento: string;
  etiqueta?: string;
  hex_hash?: string;
  fecha: string;
}

export interface SolarisChatStatus {
  available: boolean;
  reason?: string;
  model?: string;
}

export interface WebsccnrSubscriptionRecord {
  id: string;
  correo: string;
  fecha: string;
}

export interface WebsccnrChatStatus {
  available: boolean;
  reason?: string;
  model?: string;
}

export type ActiveTab = 'home' | 'editor' | 'database' | 'dashboard' | 'versions';
export type EditorSection = 'blocks' | 'canvas' | 'inspector';
export type ViewportMode = 'desktop' | 'tablet' | 'mobile';


