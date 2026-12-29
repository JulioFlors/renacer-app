# Renacer — Gestión Genética y Gallera

Aplicación privada y minimalista para **Finca Renacer** (uso personal de **Armando Martínez**), construida como fork limpio del sistema de diseño de **PristinoPlant**.

## Alcance V1

- **Acceso privado** (Better Auth con `disableSignUp: true` y cookies aisladas `renacer.session_token`).
- **Landing minimalista (`/`)** de acceso rápido a las acciones principales.
- **Ejemplares (`/ejemplares`)**: registro, edición, búsqueda instantánea y filtros por estatus, sexo y plumaje.
- **Genealogía relacional estricta (`/genealogia` y `/ejemplares/[id]`)**: padres, abuelos, hermanos completos, medios hermanos e hijos, con creación rápida de padre/madre y protección contra ciclos.
- **Avatares Pixel Art** por género (`Macho` / `Hembra`) y 7 arquetipos de plumaje (`Zambo Colorado`, `Zambo Negro`, `Jiro`, `Jabao Cenizo`, `Jabao Dorado`, `Marañón`, `Pinto`). Ver guía visual y técnica en [docs/arquetipos-plumaje.md](docs/arquetipos-plumaje.md).
- **Desincorporación sin borrado (`/desincorporados`)**: registro de motivo estructurado, fecha de baja y observación obligatoria, preservando siempre la genealogía.

## Hoja de Ruta (Fases Futuras)

- **Fase 2 — Registro de peleas**: tabla `FightRecord` vinculada a `Bird.id` (rival, fecha, lugar, peso, resultado, duración y opción de baja por `DIED_IN_FIGHT`).
- **Fase 3 — Módulo sanitario y calendario**: botiquín de medicamentos, vacunas y productos veterinarios con calendario de aplicación (inspirado en el módulo `(lab)` de PristinoPlant).

## Aislamiento respecto a PristinoPlant

1. **Base de datos lógica separada (`renacer`)** dentro del mismo motor PostgreSQL 17 (sin duplicar contenedores ni mezclar tablas con `pristinoplant`).
2. **Pool ligero en Vercel (`max: 2`, `idleTimeoutMillis: 10000`)** para evitar consumo innecesario de conexiones en el VPS.
3. **Cookies independientes (`cookiePrefix: 'renacer'`)** para despliegue en `https://renacer.pristinoplant.com`.

## Puesta en Marcha Local

### 1. Levantar PostgreSQL local con Docker (puerto `5433`)

Para no colisionar con otros proyectos en `5432`, Renacer incluye su propio `docker-compose.yml` (`renacer-postgres` en `127.0.0.1:5433`):

```bash
pnpm db:up
```

*(En producción/VPS, Renacer usa una **BD lógica separada** llamada `renacer` dentro del mismo motor PostgreSQL de PristinoPlant sin duplicar contenedores):*

```sql
CREATE USER renacer_app WITH PASSWORD 'password_segura';
CREATE DATABASE renacer OWNER renacer_app;
GRANT ALL PRIVILEGES ON DATABASE renacer TO renacer_app;
```

### 2. Configurar variables de entorno

Copia `.env.template` a `.env` y completa `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET` y `ADMIN_PASSWORD`.

### 3. Instalar, migrar y sembrar

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

El seed crea los usuarios `ADMIN`:
- `amartinez.ve@gmail.com` (Armando Martínez)
- `noesjulio@gmail.com` (Julio Flores)

Para cargar datos de ejemplo en desarrollo (solo si la tabla `Bird` está vacía):

```bash
pnpm db:seed:demo
```

### 4. Ejecutar en desarrollo

```bash
pnpm dev
```

## Despliegue en Vercel (`renacer.pristinoplant.com`)

1. Crear un nuevo proyecto en Vercel apuntando al repositorio de Renacer con **Root Directory**: `app`.
2. Configurar las variables de entorno de producción (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://renacer.pristinoplant.com`, `NEXT_PUBLIC_APP_URL=https://renacer.pristinoplant.com`).
3. Ejecutar `pnpm db:deploy` y `pnpm db:seed` contra la base de datos `renacer` del VPS.
4. Agregar el dominio `renacer.pristinoplant.com` en Vercel y crear el registro `CNAME` correspondiente en DNS.
