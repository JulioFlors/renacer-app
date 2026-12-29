# Arquetipos de Plumaje y Avatares Pixel Art

Este documento define los **7 arquetipos oficiales** de plumaje de **Finca Renacer**, sus decisiones de diseño visual para los sprites SVG pixel art (`24×24`, `crispEdges`), la guía rápida para distinguir cada uno en pantalla (tanto en Macho como en Hembra) y el procedimiento seguro para limpiar los datos semilla y aplicar el cambio de enum en producción.

## 1. Catálogo Oficial (`PlumageType`)

| Enum en Base de Datos | Etiqueta UI | Swatch | Descripción |
| :--- | :--- | :--- | :--- |
| `ZAMBO_COLORADO` | Zambo Colorado | `#b82918` | Capa roja intensa con pecho y cola negro azabache; patas oscuras. |
| `ZAMBO_NEGRO` | Zambo Negro | `#1e242e` | Negro azabache uniforme con reflejos acero y verde escarabajo. |
| `JIRO` | Jiro | `#d7dae0` | Golilla, lomo y espejo alar plateado claro sobre pecho y cola negros. |
| `JABAO_CENIZO` | Jabao Cenizo | `#8b94a3` | Patrón barrado horizontal en gris plata y pizarra oscuro. |
| `JABAO_DORADO` | Jabao Dorado | `#d49e3b` | Patrón barrado horizontal en crema dorado y marrón ámbar. |
| `MARANON` | Marañón | `#a84d24` | Manto caoba rojizo, golilla ámbar dorada, pecho canela claro y patas amarillas. |
| `PINTO` | Pinto | `#6b4c3b` | Base blanca con parches grandes irregulares negros y castaños; cola bicolor. |

> [!NOTE]
> Se utiliza la grafía **Jiro** (con **J**) según la nomenclatura confirmada por Armando, y se separan explícitamente las dos variantes de Jabao (**Jabao Cenizo** y **Jabao Dorado**).

## 2. Anatomía Visual y Paletas HEX

Cada arquetipo se renderiza en [`BirdPixelSprite.tsx`](../app/src/components/birds/BirdPixelSprite.tsx) con separación anatómica real (`head`, `neck`, `neckAccent`, `back`, `breast`, `breastShade`, `wing`, `wingBar`, `tail`, `tailAccent`, `comb`, `beak`, `leg`), dimorfismo sexual (`male` y `female`) y **5 poses** (`idle`, `walkA`, `walkB`, `peck`, `hop`).

### Macho (`MALE`)

| Arquetipo | Patrón | Cabeza / Golilla | Acento Golilla | Dorso | Pecho / Sombra | Ala / Barra Alar | Cola / Brillo | Pico / Patas | Fondo Claro / Oscuro |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Zambo Colorado** | `solid` | `#d93b1f` | `#f06429` | `#a82414` | `#1c1e24` / `#111318` | `#8f1f12` / `#1c1e24` | `#141a18` / `#2a634c` | `#8f7b58` / `#4f5d3a` | `#f9ece8` / `#2e1f1d` |
| **Zambo Negro** | `solid` | `#1d222b` | `#3b4b61` | `#181c24` | `#14171f` / `#0c0e13` | `#242b36` / `#275753` | `#0f1319` / `#2d6e62` | `#49505c` / `#343a45` | `#eaedf2` / `#1a1f28` |
| **Jiro** | `solid` | `#f4f3ec` | `#d4d7de` | `#e8e7df` | `#1e222a` / `#12151b` | `#2f3540` / `#f4f3ec` | `#171b22` / `#cbd0d9` | `#e6c25a` / `#d9be5b` | `#eef2f6` / `#232933` |
| **Jabao Cenizo** | `barred` | `#dde1e8` | `#4a5260` | `#bfc5cf` | `#aeb5c2` / `#7e8694` | `#c8cdd6` / `#424957` | `#2c323d` / `#bfc5cf` | `#dfc77b` / `#c9c19b` | `#eceff4` / `#222730` |
| **Jabao Dorado** | `barred` | `#f3cf6b` | `#9a631d` | `#dea843` | `#cfa047` / `#9a6b20` | `#e8ba5a` / `#694214` | `#2e2216` / `#e2b34e` | `#ebb838` / `#d6a83a` | `#f9f2df` / `#2e2618` |
| **Marañón** | `spangled-breast` | `#e68c2e` | `#f5b749` | `#8f3d1e` | `#c4a488` / `#8f735b` | `#a84b24` / `#522312` | `#291c16` / `#cc6b2c` | `#f0be3a` / `#e6b83c` | `#f7efe6` / `#2e231b` |
| **Pinto** | `patched` | `#f5f2ea` | `#22252c` | `#f5f2ea` | `#ede9df` / `#cfc8ba` | `#f5f2ea` / `#22252c` | `#1e2128` / `#f5f2ea` | `#e6c68a` / `#e0cca0` | `#f4f1ea` / `#292622` |

### Hembra (`FEMALE`)

| Arquetipo | Patrón | Cabeza / Golilla | Acento Golilla | Dorso | Pecho / Sombra | Ala / Barra Alar | Cola / Brillo | Pico / Patas |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Zambo Colorado** | `solid` | `#8f3420` / `#a83e22` | `#3b1a14` | `#7a2e1e` | `#522219` / `#3a1711` | `#662417` / `#3a1711` | `#1e1715` / `#3b241d` | `#8f7b58` / `#4f5d3a` |
| **Zambo Negro** | `solid` | `#232833` | `#3b4657` | `#1b2029` | `#151921` / `#0e1117` | `#29303d` / `#3a4659` | `#10141b` / `#2a3b4c` | `#49505c` / `#343a45` |
| **Jiro** | `solid` | `#eae9e1` | `#9ea4af` | `#8f95a0` | `#c9b5a3` / `#9b8a7b` | `#757b87` / `#cfd3db` | `#373c47` / `#8f95a0` | `#e0be5a` / `#d4bc64` |
| **Jabao Cenizo** | `barred` | `#cfd4dc` | `#454d5c` | `#a5acb8` | `#9ba2af` / `#727987` | `#b4bac5` / `#3c4350` | `#262b35` / `#aeb5c2` | `#d8c074` / `#c2ba94` |
| **Jabao Dorado** | `barred` | `#ebc86e` | `#8c5819` | `#d4a148` | `#c4923c` / `#8c5e1a` | `#c9953b` / `#633d12` | `#3b2916` / `#d8a84c` | `#e3b237` / `#cfa237` |
| **Marañón** | `spangled-breast` | `#d9954a` | `#a65c26` | `#9c5530` | `#d4b494` / `#a88768` | `#874524` / `#b86d3e` | `#382319` / `#b86d3e` | `#e8b63a` / `#e0b43e` |
| **Pinto** | `patched` | `#f5f2ea` | `#22252c` | `#f5f2ea` | `#ede9df` / `#cfc8ba` | `#f5f2ea` / `#22252c` | `#1e2128` / `#f5f2ea` | `#e6c68a` / `#e0cca0` |

### Detalles Adicionales de Patrón

- **Ojo dorado en `ZAMBO_NEGRO`:** se usa `#e8c65a` (en lugar de `#141414`) para que el ojo sea claramente legible sobre la cabeza negro azabache tanto en macho como en hembra.
- **`barred` (Jabao Cenizo y Jabao Dorado):** franjas horizontales de `1px` alternando tono oscuro (`patternColor`) y destello claro (`patternSecondary`) sobre dorso, ala, pecho, muslos, golilla y cola.
- **`patched` (Pinto):** bloques asimétricos `2×2` y `2×1` en negro (`#22252c`) y castaño (`#9e3e22`) sobre base blanca crema (`#f5f2ea`), más plumas blancas visibles en la cola.
- **`spangled-breast` (Marañón):** salpicado cálido en el pecho claro (`#c4a488` macho / `#d4b494` hembra) que refuerza la textura característica del marañón frente a los tonos sólidos.

## 3. Guía Rápida de Diferenciación

Esta tabla ayuda a distinguir al instante los pares visualmente cercanos, incluso en avatares pequeños (`xs` de `36×36 px`).

| Comparación | Diferencia principal | Qué mirar primero en el avatar |
| :--- | :--- | :--- |
| **Zambo Colorado vs. Marañón** | Zambo Colorado tiene **pecho negro azabache**, rojo sangre más intenso y **patas oliva oscuras**; Marañón tiene **pecho canela claro moteado**, dorso caoba, golilla ámbar dorada y **patas amarillas**. | El **pecho** (negro vs. canela claro) y las **patas** (oliva oscuro vs. amarillas). |
| **Jabao Cenizo vs. Jabao Dorado** | Ambos usan el mismo patrón rayado (`barred`), pero Jabao Cenizo es **frío** (gris plata y pizarra oscuro) y Jabao Dorado es **cálido** (crema dorado y marrón ámbar). | La **temperatura del color** (plata/gris vs. dorado/ámbar). |
| **Jabao Cenizo vs. Pinto vs. Jiro** | **Jabao Cenizo** es **rayado** uniforme horizontal; **Pinto** tiene **parches grandes asimétricos** blanco/negro/castaño y cola bicolor; **Jiro** es **limpio por zonas** (golilla y lomo plateado sobre pecho y cola negros sólidos). | El **patrón** (rayas vs. manchas grandes vs. bloques limpios). |
| **Zambo Negro vs. Zambo Colorado** | **Zambo Negro** es completamente negro con reflejo azul-acero/verde petróleo y **ojo dorado**; **Zambo Colorado** muestra capa superior **roja fuego**. | La **golilla y el dorso** (negros con brillo vs. rojo intenso). |

## 4. Limpieza de Datos Semilla y Despliegue en Producción

La migración [`20261229150000_update_plumage_archetypes`](../packages/database/prisma/migrations/20261229150000_update_plumage_archetypes/migration.sql) realiza dos acciones en una secuencia segura:

1. **Limpia únicamente la tabla `"Bird"`** (primero anula `fatherId` y `motherId` por el `ON DELETE RESTRICT` de las claves autoreferenciales y luego ejecuta `DELETE FROM "Bird"`). **No modifica** las tablas de autenticación (`"User"`, `"Account"`, `"Session"`, `"Passkey"`, `"Verification"`).
2. **Reemplaza el enum `"PlumageType"`** con los 7 nuevos valores y actualiza el valor por defecto de `"Bird"."plumage"` a `'ZAMBO_COLORADO'`.

### Por Qué Falló el Primer Intento por TCP

En el archivo `.env` local, el bloque comentado `# PROD_DATABASE_URL_UNPOOLED` contenía un valor **placeholder** (de 20 caracteres, sin la contraseña real del usuario `renacer_app` en `vps.pristinoplant.com:5432`), lo que produjo el error `password authentication failed for user "renacer_app"`. La contraseña real se gestiona únicamente en **Vercel → Settings → Environment Variables**.

### Alternativa A — Estándar Prisma CLI vía TCP

Cuando tengas la contraseña real de `renacer_app` (desde Vercel → Settings → Environment Variables), puedes aplicar futuras migraciones desde PowerShell:

```powershell
$env:DATABASE_URL_UNPOOLED = "postgresql://renacer_app:<PASSWORD>@vps.pristinoplant.com:5432/renacer?schema=public&sslmode=verify-full&connect_timeout=30"
pnpm db:deploy
```

### Alternativa B — Acceso Operativo vía SSH al VPS (Usada en Esta Migración)

Cuando no se tiene a mano la contraseña TCP local, existe acceso directo al contenedor `postgres` (PostgreSQL 17.3) en `vps.pristinoplant.com` usando la llave SSH local (`~/.ssh/id_ed25519`), que utiliza autenticación local dentro del contenedor sin exponer credenciales:

```powershell
@'
BEGIN;
-- contenido exacto de migration.sql
COMMIT;
'@ | ssh -o BatchMode=yes -o ConnectTimeout=10 -i "$HOME\.ssh\id_ed25519" root@vps.pristinoplant.com "docker exec -i postgres psql -v ON_ERROR_STOP=1 -U renacer_app -d renacer"
```

Para mantener paridad con futuros `pnpm db:deploy`, al ejecutar una migración por esta vía se debe insertar también su registro en `"_prisma_migrations"` utilizando el `checksum` SHA-256 exacto generado por Prisma al aplicar la migración en local (`applied_steps_count = 1`, `finished_at = NOW()`).

> [!IMPORTANT]
> Tras aplicar el nuevo enum `"PlumageType"` en producción, despliega la versión actualizada de la aplicación en Vercel (`renacer.pristinoplant.com`) antes de registrar nuevos ejemplares desde producción.

> [!WARNING]
> Esta migración elimina todos los registros previos de la tabla `"Bird"` para limpiar los datos semilla antes de recrear el enum `"PlumageType"`. En futuros cambios con datos reales, utiliza migraciones de mapeo explícito en lugar de `DELETE FROM "Bird"`.

### Aplicar en Desarrollo Local

Con Docker (`renacer-postgres`) encendido:

```powershell
pnpm db:deploy
pnpm db:seed:demo
```

El script [`seed.ts`](../packages/database/prisma/seed.ts) con `--demo` siembra **8 ejemplares** que cubren los **7 arquetipos** (`ZAMBO_COLORADO`, `ZAMBO_NEGRO`, `JIRO`, `JABAO_CENIZO`, `JABAO_DORADO`, `MARANON` y `PINTO`).
