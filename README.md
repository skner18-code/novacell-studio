# NovaCell Studio

Estudio visual no-code en español con **servidor Express + Vite** y almacenamiento persistente en archivo JSON del servidor.

## Almacenamiento real de datos

- Los proyectos, sus bloques, colecciones, registros, historial de versiones y estado de publicación se guardan en **`data/novacell-db.json`** mediante escritura atómica (archivo temporal + `rename`) y cola serializada para evitar colisiones.
- El archivo se crea automáticamente si no existe y se inicializa con datos de ejemplo solo si está vacío.
- Si el servidor no responde, la interfaz cambia a **`Modo local — servidor no disponible`** usando `localStorage` solo como respaldo temporal y muestra el botón **Reintentar**.
- Cuando el servidor se conecta por primera vez y hay proyectos previos en `localStorage`, se importan una sola vez sin duplicarlos.

> **Nota:** Los datos se guardan en el archivo del servidor de esta app. Para producción multiinstancia se requeriría una base de datos administrada *(próximamente)*.

## API REST disponible

- `GET /api/health` — estado y tipo de almacenamiento
- `GET /api/projects?q=texto` — listar y buscar proyectos por nombre o descripción
- `POST /api/projects` — crear proyecto validado
- `POST /api/projects/import` — importación única sin duplicados desde respaldo local
- `GET /api/projects/:id` — obtener proyecto
- `PUT` / `PATCH /api/projects/:id` — actualizar proyecto e incrementar versión (`vN`)
- `DELETE /api/projects/:id` — eliminar proyecto
- `GET` / `POST /api/projects/:id/collections` — listar y crear colecciones
- `PUT` / `PATCH` / `DELETE /api/projects/:id/collections/:collectionId` — actualizar y eliminar colecciones y sus registros
- `POST /api/projects/:id/publish` — publicar instantánea en `/p/<slug>`
- `POST /api/projects/:id/unpublish` — volver proyecto a borrador
- `GET /api/published/:slug` — leer instantánea pública de solo lectura

## Publicación dentro de la app

Al publicar un proyecto se genera una ruta real y abrible dentro de la misma aplicación: **`/p/<slug>`**. Renderiza los bloques y colecciones vinculadas en modo solo lectura. No configura DNS externos ni CDN global.

## Funciones marcadas como Demo / Próximamente

- Bóveda biométrica y cifrado E2EE *(Demo visual — próximamente)*
- Dominio propio y publicación externa *(Próximamente)*
- Colaboración multiusuario en tiempo real *(Próximamente)*
- Base de datos administrada para múltiples instancias *(Próximamente)*
- Envío de formularios públicos desde `/p/<slug>` *(Próximamente)*

## Cómo ejecutar en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```
2. **Desarrollo (Express + Vite en el puerto 3000):**
   ```bash
   npm run dev
   ```
   Al iniciar, el servidor crea automáticamente `data/novacell-db.json` si no existe.
3. **Compilar y ejecutar en producción:**
   ```bash
   npm run build
   npm start
   ```
4. **Verificar tipos:**
   ```bash
   npm run lint
   ```

Si necesitas variables de entorno en el futuro, copia `.env.example` a `.env` y nunca subas `.env` ni `data/novacell-db.json` al repositorio.

