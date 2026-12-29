---
name: renacer-skills
description: Protocolo maestro de desarrollo para Finca Renacer. Define convenciones git, importaciones, TypeScript, Prisma, Zod y referencia obligatoria a los estándares de UI y accesibilidad.
---

# Protocolo de Desarrollo Finca Renacer

Este documento define las directrices y flujos de trabajo estrictos para el desarrollo del proyecto **Finca Renacer**.

## 1. Principios Nucleares

- **Idioma**: Todo en **Español** (razonamiento, artefactos, mensajes al usuario, validaciones y comentarios).
- **Modo Planificación**: Antes de realizar cambios no triviales, analizar y proponer un plan claro esperando confirmación del usuario.
- **Archivos Efímeros**: Usar `.txt` en UTF-8 sin BOM (`commit.txt`, `context.txt`).

## 2. Flujo de Trabajo de Commits (Estricto)

- El agente **NO** ejecuta `git commit` ni `git push` sin instrucción explícita.
- Si existe `commit.txt`, leer y anexar; si no existe, crearlo en UTF-8 sin BOM.
- Formato de mensajes: `[Emoji] [tipo] ([área]): [Título Conciso]` (`feat`, `fix`, `refactor`, `docs`, `style`, `chore`, `build`).

## 3. Estándares de Código y Arquitectura

- **TypeScript Estricto**: Prohibido usar `any` o `as any`. Usar interfaces, tipos concretos o `unknown` con type guards.
- **Importaciones (`@/`)**: Para todas las carpetas directas dentro de `src` (`components`, `actions`, `interfaces`, `store`, `lib`, `config`, `hooks`), importar siempre desde el archivo barril de primer nivel (`index.ts`).
- **Componentes UI**: Reutilizar siempre los primitivos en `src/components/ui`. Usar `clsx` para clases condicionales y declarar explícitamente `type="button"` en todo `<button>` no-submit.
- **Formularios y Zod**: Prohibido usar asteriscos (`*`) en labels (`FormField`). Validar con Zod en español y derivar tipos con `z.infer<typeof schema>`.
- **ESLint**: Respetar `react/jsx-sort-props`, `jsx-a11y` y `react-compiler/react-compiler`. Verificar siempre con `pnpm --filter app lint` y `pnpm --filter app build`.

## 4. Base de Datos (Prisma)

- **PROHIBIDO** usar `prisma db push` en entornos compartidos o de producción.
- Todo cambio en `schema.prisma` debe generar su migración SQL en `prisma/migrations/` usando el flag `-o` de Prisma (nunca redirección `>` de PowerShell para evitar UTF-16).
- Prohibido editar migraciones ya aplicadas.

## 5. UI, Accesibilidad y Skills Obligatorias

Antes de crear o modificar cualquier componente visual, formulario, modal, header, vista o lógica de autenticación, consultar obligatoriamente:

1. `ui-standards`: Jerarquía de `z-index`, modales duales, borradores Zustand, viewport/tipografía (`h-dvh`, `tabular-nums`, `text-balance`) y **estándar único de foco sin transición** (`.focus-ring`, `.focus-ring-tight`, `.focus-ring-inset`, `.focus-field-inset`, token `--color-accessibility`, prohibición de `transition-all`).
2. `fixing-accessibility`: Nombres accesibles, navegación por teclado, ARIA, semántica nativa y errores de formulario.
3. `fixing-motion-performance`: Animaciones de compositor sin layout thrashing.
4. `better-auth-best-practices`: Referencia de configuración de Better Auth, sesiones, cookies y plugins.
5. `markdown-standards` *(skill global)*: Formato limpio para documentación y artefactos Markdown.
