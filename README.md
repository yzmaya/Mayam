# Sitio web MAYAM · mayam.lat

Sitio estático publicado en Cloudflare desde la rama `main`. El blog y el editor usan Supabase (proyecto "Blog mayam").

## Cómo editar

- El código de cada página está en `pages/*.jsx`; los componentes compartidos, en `components/*.jsx`.
- Los `.html` de la raíz solo cargan los scripts ya compilados de `js/`.
- **Después de cualquier cambio corre `npm run build`** (la primera vez, `npm install`). Esto:
  - compila `components/` y `pages/` a `js/` (sin Babel en el navegador);
  - regenera `sitemap.xml` con todos los artículos publicados en Supabase.
- Haz commit de los `.jsx` **y** de `js/` y `sitemap.xml`. Lo que no se compile no se publica.

## SEO / GEO

- `sitemap.xml`: generado por `npm run build`.
- `robots.txt`: abierto a buscadores y asistentes de IA; bloquea `/edicion`, `/gestor` e `/index-print`.
- `llms.txt`: resumen de MAYAM para asistentes de IA. Actualízalo si cambian los servicios.

## Acceso al editor del blog

- Solo se pueden crear cuentas con correo `@mayam.lat` (lo valida la página y un trigger en Supabase).
- La cuenta se activa con el código que Supabase envía al correo ("Confirm email" activo).
- Solo las cuentas `@mayam.lat` pueden crear o editar artículos (política `mayam_lat_full_access`).
- Las migraciones están en `supabase/migrations/`.
