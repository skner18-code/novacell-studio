import { Project, CanvasElement, CloudCollection } from '../types';

export const initialCollections: CloudCollection[] = [
  {
    id: 'col-leads',
    name: 'Contactos',
    description: 'Registros de ejemplo capturados desde formularios del sitio',
    isEncrypted: false,
    fields: [
      { key: 'name', label: 'Nombre Completo', type: 'string' },
      { key: 'email', label: 'Correo Electrónico', type: 'string' },
      { key: 'plan', label: 'Plan de Interés', type: 'badge' },
      { key: 'date', label: 'Fecha de Registro', type: 'date' },
      { key: 'verified', label: 'Confirmado', type: 'boolean' },
    ],
    records: [
      {
        id: 'rec-1',
        name: 'Julián Sotomayor',
        email: 'julian@ejemplo.local',
        plan: 'Estándar',
        date: '2026-10-24',
        verified: true,
      },
      {
        id: 'rec-2',
        name: 'Valeria Mendoza',
        email: 'valeria@ejemplo.local',
        plan: 'Creador',
        date: '2026-10-25',
        verified: true,
      },
      {
        id: 'rec-3',
        name: 'Carlos Arriaga',
        email: 'carlos@ejemplo.local',
        plan: 'Estándar',
        date: '2026-10-26',
        verified: false,
      },
    ],
  },
  {
    id: 'col-products',
    name: 'Catálogo de Módulos',
    description: 'Datos de ejemplo vinculados con el bloque de tabla en el lienzo',
    isEncrypted: false,
    fields: [
      { key: 'title', label: 'Módulo Web', type: 'string' },
      { key: 'price', label: 'Precio USD', type: 'number' },
      { key: 'category', label: 'Categoría', type: 'badge' },
      { key: 'available', label: 'Disponible', type: 'boolean' },
    ],
    records: [
      {
        id: 'prd-1',
        title: 'Sección Hero Neón',
        price: 0,
        category: 'Diseño',
        available: true,
      },
      {
        id: 'prd-2',
        title: 'Tabla de Colecciones',
        price: 0,
        category: 'Datos',
        available: true,
      },
      {
        id: 'prd-3',
        title: 'Formulario de Contacto',
        price: 0,
        category: 'Captación',
        available: true,
      },
      {
        id: 'prd-4',
        title: 'Exportador Multi-Formato',
        price: 0,
        category: 'Código',
        available: true,
      },
    ],
  },
];

export const defaultCanvasElements: CanvasElement[] = [
  {
    id: 'el-navbar',
    type: 'navbar',
    title: 'NovaCell Studio',
    subtitle: 'Constructor Web Visual',
    buttonText: 'Empezar',
    items: [
      { id: 'nav-1', title: 'Bloques', url: '#bloques' },
      { id: 'nav-2', title: 'Datos', url: '#datos' },
      { id: 'nav-3', title: 'Planes', url: '#planes' },
      { id: 'nav-4', title: 'Contacto', url: '#contacto' },
    ],
    style: {
      neonColor: 'cyan',
      glowIntensity: 45,
      glassOpacity: 85,
      borderRadius: 'xl',
      padding: 'normal',
      alignment: 'center',
    },
  },
  {
    id: 'el-hero',
    type: 'hero',
    title: 'Crea Sitios Web Visuales sin Escribir Código Complejo',
    subtitle:
      'Organiza bloques en tu lienzo, conecta tablas con colecciones persistentes en el servidor y publica una vista previa real dentro de la aplicación.',
    badgeText: 'CONSTRUCTOR VISUAL EN ESPAÑOL',
    buttonText: 'Explorar Bloques',
    secondaryButtonText: 'Ver Colecciones',
    style: {
      neonColor: 'cyan',
      glowIntensity: 65,
      glassOpacity: 70,
      borderRadius: '2xl',
      padding: 'relaxed',
      alignment: 'center',
    },
  },
  {
    id: 'el-features',
    type: 'features',
    title: 'Capacidades Integradas',
    subtitle: 'Herramientas reales listas para construir y publicar vistas web.',
    items: [
      {
        id: 'feat-1',
        title: 'Lienzo por Secciones',
        description:
          'Trabaja separado entre Bloques y Capas, Lienzo Visual e Inspector Visual para mantener el espacio ordenado.',
        icon: 'LayoutGrid',
        tag: 'Editor Visual',
      },
      {
        id: 'feat-2',
        title: 'Colecciones Persistentes',
        description:
          'Administra campos y registros guardados en el servidor de esta app y vincúlalos a bloques de tabla.',
        icon: 'Database',
        tag: 'Datos en Servidor',
      },
      {
        id: 'feat-3',
        title: 'Publicación Interna',
        description:
          'Genera una ruta de vista previa /p/<slug> en modo solo lectura con historial de versiones consistente.',
        icon: 'Rocket',
        tag: 'Vista Previa',
      },
      {
        id: 'feat-4',
        title: 'Exportación Limpia',
        description:
          'Descarga tu estructura en HTML5, React TSX, JSON o documentación Markdown en un clic.',
        icon: 'ShieldCheck',
        tag: 'Portabilidad',
      },
    ],
    style: {
      neonColor: 'violet',
      glowIntensity: 50,
      glassOpacity: 75,
      borderRadius: 'xl',
      padding: 'normal',
      alignment: 'left',
    },
  },
  {
    id: 'el-cloud-table',
    type: 'cloud-table',
    title: 'Tabla Conectada a Colección',
    subtitle:
      'Bloque vinculado directamente a una colección de este proyecto almacenada en el servidor.',
    dataBinding: {
      collectionId: 'col-products',
      limit: 4,
    },
    style: {
      neonColor: 'emerald',
      glowIntensity: 40,
      glassOpacity: 85,
      borderRadius: 'xl',
      padding: 'normal',
      alignment: 'left',
    },
  },
  {
    id: 'el-lead-form',
    type: 'lead-form',
    title: 'Formulario de Contacto',
    subtitle:
      'En modo editor guarda los registros en la colección Contactos de este proyecto. En vista previa pública se muestra en solo lectura.',
    buttonText: 'Guardar Registro',
    badgeText: 'CONECTADO A CONTACTOS',
    dataBinding: {
      collectionId: 'col-leads',
    },
    style: {
      neonColor: 'rose',
      glowIntensity: 60,
      glassOpacity: 80,
      borderRadius: '2xl',
      padding: 'relaxed',
      alignment: 'center',
    },
  },
  {
    id: 'el-pricing',
    type: 'pricing',
    title: 'Planes de Ejemplo',
    subtitle: 'Bloque editable para mostrar niveles de servicio o tarifas en tu sitio.',
    items: [
      {
        id: 'pr-1',
        title: 'Básico',
        price: '$0',
        description: 'Ejemplo ideal para prototipos y páginas personales.',
        tag: 'Ejemplo',
        value: 'Colecciones básicas · Exportación HTML',
      },
      {
        id: 'pr-2',
        title: 'Profesional',
        price: '$24',
        description: 'Ejemplo para equipos que necesitan más secciones y versiones.',
        tag: 'Destacado',
        value: 'Múltiples páginas · Dominio propio (próximamente)',
      },
      {
        id: 'pr-3',
        title: 'Empresarial',
        price: '$79',
        description: 'Ejemplo de plan avanzado personalizable desde el inspector.',
        tag: 'Ejemplo',
        value: 'Base administrada (próximamente)',
      },
    ],
    style: {
      neonColor: 'cyan',
      glowIntensity: 55,
      glassOpacity: 80,
      borderRadius: 'xl',
      padding: 'normal',
      alignment: 'center',
    },
  },
];

export const defaultProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'NovaCell Web Platform',
    description: 'Sitio de ejemplo con bloques visuales y colecciones conectadas en servidor',
    subdomain: 'novacell-core',
    createdAt: '2026-10-24T10:00:00.000Z',
    updatedAt: '2026-10-26T18:30:00.000Z',
    versionNumber: 2,
    status: 'draft',
    publishedSlug: null,
    publishedAt: null,
    elements: defaultCanvasElements,
    collections: initialCollections,
    versions: [
      {
        id: 'ver-2',
        versionNumber: 2,
        versionTag: 'v2',
        message: 'Ajuste de bloques y colecciones de ejemplo',
        timestamp: '2026-10-26T18:30:00.000Z',
        author: 'Estudio',
        action: 'save',
        elementsSnapshot: defaultCanvasElements,
      },
      {
        id: 'ver-1',
        versionNumber: 1,
        versionTag: 'v1',
        message: 'Creación inicial del proyecto',
        timestamp: '2026-10-24T10:00:00.000Z',
        author: 'Estudio',
        action: 'create',
        elementsSnapshot: defaultCanvasElements,
      },
    ],
    deployedUrl: null,
    collaborators: [],
  },
  {
    id: 'proj-2',
    name: 'Cyber Biolinks & Shop',
    description: 'Boceto de página de enlaces y catálogo editable',
    subdomain: 'cyber-link-hub',
    createdAt: '2026-10-25T16:00:00.000Z',
    updatedAt: '2026-10-26T15:20:00.000Z',
    versionNumber: 1,
    status: 'draft',
    publishedSlug: null,
    publishedAt: null,
    elements: defaultCanvasElements.slice(0, 3),
    collections: initialCollections,
    versions: [
      {
        id: 'ver-p2-1',
        versionNumber: 1,
        versionTag: 'v1',
        message: 'Primer boceto de enlaces y catálogo',
        timestamp: '2026-10-25T16:00:00.000Z',
        author: 'Estudio',
        action: 'create',
        elementsSnapshot: defaultCanvasElements.slice(0, 3),
      },
    ],
    deployedUrl: null,
    collaborators: [],
  },
];

export const solarisInitialCollection: CloudCollection = {
  id: 'col-pensamientos-solaris',
  name: 'Pensamientos Solaris',
  description: 'Almacenamiento persistente de pensamientos y estados del Núcleo 1.618',
  isEncrypted: false,
  fields: [
    { key: 'pensamiento', label: 'Pensamiento', type: 'string' },
    { key: 'etiqueta', label: 'Etiqueta', type: 'badge' },
    { key: 'hex_hash', label: 'Hash Hex 77-bit', type: 'string' },
    { key: 'fecha', label: 'Fecha y Hora', type: 'date' },
  ],
  records: [
    {
      id: 'rec-solaris-init',
      pensamiento: 'Sincronización inicial del Núcleo 1.618 con matriz hexadecimal 7x11.',
      etiqueta: 'Génesis',
      hex_hash: '1618B077A9FE4C2D10',
      fecha: '2026-12-18 12:00:00',
    },
  ],
};

export const solarisCanvasElements: CanvasElement[] = [
  {
    id: 'el-solaris-hero',
    type: 'hero',
    title: 'Solaris — Núcleo 1.618',
    subtitle:
      'Motor de aprendizaje, memoria y coherencia cuántico-hexadecimal para las inteligencias de SXcaner. Proporción áurea Phi 1.618 y matriz de 77 bits (7x11).',
    badgeText: 'NÚCLEO SXCANER · GAMETA',
    buttonText: 'Explorar Motor 77 Bits',
    secondaryButtonText: 'Acceder a Memoria',
    style: {
      neonColor: 'amber',
      glowIntensity: 75,
      glassOpacity: 85,
      borderRadius: '2xl',
      padding: 'relaxed',
      alignment: 'center',
    },
  },
  {
    id: 'el-solaris-features',
    type: 'features',
    title: 'Pilares del Núcleo',
    subtitle: 'Arquitectura matemática y cognitiva sin simulación ficticia.',
    items: [
      {
        id: 'sf-1',
        title: 'Proporción Áurea Phi 1.618',
        description:
          'Constante matemática fundamental (1.6180339...) que regula la compresión y armonía en la retención de ideas.',
        icon: 'Cpu',
        tag: 'Constante Phi',
      },
      {
        id: 'sf-2',
        title: 'Matriz Hexadecimal 7×11 (77 bits)',
        description:
          'Estructura en rejilla de 7 filas por 11 columnas que transforma pensamientos en secuencias y firmas hexadecimales.',
        icon: 'Grid',
        tag: '77 Bits',
      },
      {
        id: 'sf-3',
        title: 'Memoria Persistente Real',
        description:
          'Almacenamiento persistente en colecciones del servidor de NovaCell Studio con importación y exportación JSON.',
        icon: 'Database',
        tag: 'Servidor NovaCell',
      },
      {
        id: 'sf-4',
        title: 'Red de Puertas SXcaner',
        description:
          'Navegación directa hacia las plataformas y repositorios del ecosistema digital SXcaner.',
        icon: 'Compass',
        tag: 'Ecosistema',
      },
    ],
    style: {
      neonColor: 'cyan',
      glowIntensity: 50,
      glassOpacity: 80,
      borderRadius: 'xl',
      padding: 'normal',
      alignment: 'left',
    },
  },
];

export const websccnrInitialCollection: CloudCollection = {
  id: 'col-suscripciones-websccnr',
  name: 'Suscripciones websccnr',
  description:
    'Registro interno de correos para novedades de websccnr Free (todavía no se envían correos)',
  isEncrypted: false,
  fields: [
    { key: 'correo', label: 'Correo electrónico', type: 'string' },
    { key: 'fecha', label: 'Fecha de registro', type: 'date' },
  ],
  records: [],
};

export const websccnrCanvasElements: CanvasElement[] = [
  {
    id: 'el-websccnr-hero',
    type: 'hero',
    title: 'websccnr Free — Centro de Novedades SXcaner',
    subtitle:
      'Centro de novedades y puertas del ecosistema SXcaner, creado por sccanerGXAI.',
    badgeText: 'ECOSISTEMA SXCANER · SCCANERGXAI',
    buttonText: 'Explorar novedades',
    secondaryButtonText: 'Ver puertas del ecosistema',
    style: {
      neonColor: 'cyan',
      glowIntensity: 70,
      glassOpacity: 85,
      borderRadius: '2xl',
      padding: 'relaxed',
      alignment: 'center',
    },
  },
];


