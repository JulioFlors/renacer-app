---
name: ui-standards
description: Estándar de diseño y UI de Finca Renacer. Jerarquía de capas (z-index), menús locales, modales accesibles, persistencia de borradores con Zustand y estándar único de foco sin transición.
---

# Estándares de Diseño y UI - Finca Renacer

Este documento define la **fuente de verdad arquitectónica** para la creación y mantenimiento de interfaces de usuario en el proyecto Finca Renacer. Toda IA y desarrollador debe consultar y respetar estas reglas antes de implementar o alterar componentes visuales.

## 1. Jerarquía Global de Capas (`z-index`)

El proyecto utiliza una escala estricta de apilamiento para evitar que elementos de la página compitan con el marco de navegación o modales:

| Capa / Componente | Clase Z-Index | Propósito |
| :--- | :--- | :--- |
| **Toast** | `z-9999` | Alertas globales flotantes en esquina inferior. |
| **Modal / Dialog** | `z-60` en `Backdrop` (`z-10` interno) | Diálogos emergentes con trampa de foco. |
| **SelectDropdown / ParentCombobox abierto** | `z-50` | Desplegable activo flotando sobre campos vecinos. |
| **Sidebar / Drawer** | `z-30` (panel) / `z-20` (overlay) | Menú lateral deslizable. |
| **Header (Reposo)** | `z-10` | Barra de navegación superior fija. |
| **Dropdowns / ActionMenu** | `z-5` | Menús contextuales en tarjetas o tablas. |
| **Tarjeta Activa / Enfocada** | `focus-within:z-5` | Eleva la tarjeta activa sobre las hermanas adyacentes. |
| **Contenido Base / Tarjetas** | `z-0` (`z-auto`) | Elementos normales del flujo de la página. |

## 2. Reglas para Menús Flotantes y Dropdowns

### A. Aislamiento Local vs Portales

- **Menús de Tarjetas / Listas (`ActionMenu`)**: Deben renderizarse **localmente** con `position: absolute` y `z-5`. **PROHIBIDO** usar portales a `document.body`, ya que escapan del contexto y se superponen al Header (`z-10`).
- **Selectores de Formulario (`SelectDropdown`, `ParentCombobox`)**: Renderizan su menú con `absolute` dentro de su contenedor relativo. Cuando `isOpen === true`, el contenedor adquiere `z-50` para flotar sobre inputs adyacentes.

### B. Rendimiento y Antialiasing en Chromium

- Todo menú desplegable animado debe incluir `transform-gpu antialiased backface-hidden`.
- Los contenedores y controles interactivos deben usar transiciones atómicas (`transition-colors duration-200`, `transition-transform duration-200`) y **NUNCA** `transition-all`.
- **PROHIBIDO** usar `hover:z-2` en tarjetas hermanas; usar `focus-within:z-5`.

## 3. Estándar de Modales y Formularios

### A. Estructura Canónica del Modal

- Uso obligatorio de `Modal.tsx` con doble layout responsivo (centrado en desktop `> tds-sm` y anclado al fondo `rounded-t-3xl` con altura auto-adaptativa en mobile `<= tds-sm`).
- Trampa de foco (`focus trapping`) integrada con `Tab` y `Shift+Tab`, cierre con `Escape` y click en `Backdrop`.
- Botones de acción en footer usando `Button` (`ghost` / `primary` / `destructive`).

### B. Persistencia de Borradores con Zustand

- Los formularios de creación/edición deben sincronizar su estado con `useFormDraftStore` usando una clave descriptiva (ej. `'bird-new-draft'`, `'bird-edit-draft-<id>'`).
- El borrador se restaura al montar el modal y se limpia (`clearDraft`) únicamente tras guardar exitosamente.

### C. Validaciones con Zod y Sin Asteriscos

- Validación estricta con esquemas Zod en español y tipos derivados con `z.infer<typeof schema>` (**PROHIBIDO** `any`).
- **PROHIBIDO** usar asteriscos (`*`) en labels de formularios (`FormField`).

## 4. Estándar Único de Accesibilidad y Foco (Sin Transición)

Para evitar parpadeos blanco/negro, anillos dobles y grosores inconsistentes entre pantallas, **todo indicador de foco en Renacer sigue un único contrato visual**.

### A. Reglas Innegociables

- **Color único**: Usar exclusivamente el token `--color-accessibility` (`#8E8E8E`). **PROHIBIDO** usar `white`, `black`, `primary`, `action`, `secondary`, `ring-black-and-white` o colores de estado para indicadores de foco.
- **Cero transición sobre foco**: El anillo de foco debe aparecer y desaparecer **de forma instantánea**. **PROHIBIDO** usar `transition-all` en controles interactivos o animar `outline`, `outline-color`, `outline-width` o `box-shadow`. Usar solo `transition-colors` (o `transition-[color,background-color,opacity]` si aplica).
- **Sin doble anillo / sin `ring-offset`**: **PROHIBIDO** usar `ring-2 ring-offset-2 ring-offset-canvas` o `shadow-[inset_0_0_0_2px_...]`, ya que generan un doble borde visual (blanco/negro + gris) y se montan sobre controles vecinos.
- **Pseudo-clase correcta**:
  - Usar **`:focus-visible`** en botones, iconos, enlaces, tarjetas, menús y sidebar (evita que el foco quede pegado tras un clic de ratón).
  - Usar **`:focus`** únicamente en campos editables o triggers de campo (`Input`, `Textarea`, `SelectDropdown`, `ParentCombobox`, `.focus-input`).
- **Sin wrappers no semánticos**: **PROHIBIDO** envolver botones o enlaces en `<span onClick>` o `<div onClick>`. Pasar callbacks (`onInteract`) directamente al componente interactivo.
- **Nombres accesibles**: Todo botón de solo icono debe incluir `aria-label`. Los grupos de selección tipo toggle (`Sexo`, `Plumaje`) deben exponer `aria-pressed={active}`.

### B. Cuándo Usar `1px` Interior vs `2px` (Exterior, Al Ras o Interior)

Los dos grosores responden a restricciones geométricas reales de cada componente y están centralizados en `app/src/app/globals.css`:

| Clase / Patrón | Geometría | Cuándo usar | Motivo técnico |
| :--- | :--- | :--- | :--- |
| `.focus-field-inset` (`1px` interior) | `outline: 1px solid var(--color-accessibility); outline-offset: -1px;` | `FilterSliceBar`, botones compactos dentro de inputs (ej. ojo de contraseña, limpiar búsqueda, quitar progenitor), opciones de dropdown/combobox, botones de borrador y selectores compactos (`Sexo`, `Plumaje`). | Viven en contenedores densos o con `overflow-x-auto` / `overflow-y-auto` o padding mínimo; un anillo exterior se recortaría o chocaría con bordes vecinos. En selectores con borde propio, usar `border` para estado seleccionado y `.focus-field-inset` para foco. |
| Campos de formulario (`Input`, `Textarea`, `SelectDropdown`, `ParentCombobox`, `.focus-input`) | `outline-solid outline-1 -outline-offset-1` (cambia de `outline-input-outline` a `outline-accessibility`) | Todos los campos de entrada y selectores de formulario. | Ya dibujan su borde en reposo como `1px` interior; al enfocar solo sustituyen el color del borde, evitando doble borde, saltos de layout o recortes dentro de modales. |
| `.focus-ring` (`2px` exterior) | `outline: 2px solid var(--color-accessibility); outline-offset: 2px;` | `Button`, enlaces independientes, tarjetas de acceso rápido del Home, nodos de `PedigreeTree`, tarjetas de parientes y Logo. | Elementos con espacio libre alrededor; `2px` cumple jerarquía visual y WCAG 2.2 con clara separación respecto al borde o relleno. |
| `.focus-ring-tight` (`2px` al ras) | `outline: 2px solid var(--color-accessibility); outline-offset: 0;` | Iconos en barras compactas (`Header` / `Toolbar` con `gap-1` de 4px, `Navbar`, botón cerrar de `Modal`/`Toast`, `ActionMenu`, links dentro de celdas de tabla). | Mantiene grosor legible de `2px` sin sumar `offset` externo que colisionaría con iconos vecinos separados por 4px ni provocar contraste blanco/negro. |
| `.focus-ring-inset` (`2px` interior) | `outline: 2px solid var(--color-accessibility); outline-offset: -2px;` | Items `w-full` en `Sidebar` (`.focus-sidebar-content`) y listas con scroll (`GenealogyExplorerView`). | Evita que el outline de `2px` quede recortado en los bordes izquierdo/derecho por `overflow-x-hidden` o `overflow-y-auto`. |

### C. Trampas de Tailwind v4 en Foco y Accesibilidad

1. **`outline-none` vs `outline-solid`**: En Tailwind v4, `outline-none` establece `--tw-outline-style: none`. Si se combina en la misma cadena con `outline-1 -outline-offset-1`, el borde desaparece o `focus-visible:outline-1` no restaura el estilo sólido, provocando parpadeos o pérdida del indicador.
   - **Regla**: No combinar `outline-none` con `outline-1` en el mismo elemento base. En campos de formulario con borde por `outline`, declarar siempre `outline-solid` explícitamente junto a `outline-1 -outline-offset-1`.
2. **`transition-colors` incluye `outline-color`**: En Tailwind v4, la utilidad `.transition-colors` incluye `outline-color` en `transition-property`. Si un control cambia `outline-color` al enfocar (ej. de `currentColor` blanco/negro o `--color-input-outline` hacia `--color-accessibility`), el navegador animará el color del anillo de foco durante 150–200ms.
   - **Regla**: Las utilidades `.focus-*` fijan `outline-color: var(--color-accessibility)` desde el estado base; y en controles que cambian `outline-color` (campos de formulario) o barras con foco, usar `transition-[color,background-color,border-color]` en lugar de `transition-colors`.
3. **Prioridad de capas `@layer utilities` vs `@layer components`**: `outline-none` vive en `@layer utilities` y siempre vence a cualquier `:focus-visible` definido en `@layer components`, sin importar la especificidad.
   - **Regla**: Todas las clases `.focus-*` deben vivir en `@layer utilities`, y nunca añadir `outline-none` redundante en elementos que ya usan `.focus-ring`, `.focus-ring-tight`, `.focus-ring-inset`, `.focus-field-inset`, `.focus-link*` o `.focus-sidebar-content`.

## 5. Viewport y Tipografía

- **Altura de viewport dinámica**: Usar `h-dvh` / `min-h-dvh` en lugar de `h-screen` para evitar cortes por las barras dinámicas en navegadores móviles.
- **Datos numéricos alineados**: Usar `tabular-nums` en valores numéricos, códigos, identificadores, pesos y contadores.
- **Legibilidad de bloques de texto**: Usar `text-balance` en encabezados y `text-pretty` en párrafos de apoyo.
