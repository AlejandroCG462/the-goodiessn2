# The Goodies

## Publicar (unos 20 minutos)
1. **Base de datos (supabase.com):** crea un proyecto > SQL Editor > ejecuta `supabase/schema.sql` y luego `supabase/seed.sql`.
2. **Administrador:** Authentication > Users > Add user. Copia su UID y ejecuta:
   `insert into public.admins values ('UID-AQUI');`
   En Authentication desactiva el registro público (Allow new users to sign up).
3. **Llaves:** Project Settings > API Keys. En `public/config.js` pon la URL y la llave **publishable/anon**.
   La **secret/service_role** no va en ningún archivo de este proyecto.
4. **Hosting:** en Cloudflare Pages sube la carpeta `public/`. Los pedidos se ven en `/admin.html`.

## Pruebas
- `npm test` — validación de entradas
- `npm run seguridad` — llaves secretas, XSS, dependencias (`npm audit`)
- `cp .env.example .env`, llénalo y `node --env-file=.env tests/carga.js 250 30` — prueba de carga (solo lectura)
- `tests/rls_local.sql` + `tests/rls_pruebas.sql` — reglas RLS en un Postgres local (no en Supabase)

## Qué protege qué
| Requisito | Dónde |
|---|---|
| Llaves secretas | `config.js` solo lleva la pública; `.env` está en `.gitignore` |
| Validar inputs | `validar.js` (navegador) y `check` en `schema.sql` (servidor) |
| RLS | Las 3 tablas; el público solo lee el menú y crea pedidos |
| Anti-spam | 3 pedidos por teléfono por hora, 60 en total por minuto, campo trampa |
| Dependencias | Cero paquetes npm; CSP bloquea scripts externos |
| Si la base falla | El menú usa `menu.js` y el pedido se manda por WhatsApp |

## Ojo
- El plan gratis de Supabase se pausa tras una semana casi sin actividad.
- Si cambias precios en la base, actualiza también `menu.js` (es el respaldo).
