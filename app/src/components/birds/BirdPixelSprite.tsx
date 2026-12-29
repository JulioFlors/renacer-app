import type { BirdSex, PlumageType } from '@package/database/enums'

export interface PlumagePalette {
  body: string
  bodyShade: string
  neck: string
  wing: string
  spot: string | null
  tail: string
  tailAccent: string
  comb: string
  beak: string
  leg: string
  bgLight: string
  bgDark: string
}

export type BirdSpritePose = 'idle' | 'walkA' | 'walkB' | 'peck' | 'hop'

export const PLUMAGE_PALETTES: Record<PlumageType, PlumagePalette> = {
  COLORADO: {
    body: '#a83c1c',
    bodyShade: '#7d2911',
    neck: '#e09128',
    wing: '#c25124',
    spot: null,
    tail: '#1f2924',
    tailAccent: '#365446',
    comb: '#d92f2f',
    beak: '#e8b339',
    leg: '#c9a646',
    bgLight: '#f8efe8',
    bgDark: '#2f241f',
  },
  GIRO: {
    body: '#e6e3d8',
    bodyShade: '#c3bfb2',
    neck: '#f7f5ee',
    wing: '#b8b3a6',
    spot: '#4f555e',
    tail: '#272c33',
    tailAccent: '#48505c',
    comb: '#d92f2f',
    beak: '#e5b23a',
    leg: '#c8b056',
    bgLight: '#eef2f5',
    bgDark: '#252a33',
  },
  NEGRO_CENIZO: {
    body: '#2a303a',
    bodyShade: '#191d24',
    neck: '#566170',
    wing: '#434d5b',
    spot: null,
    tail: '#13171d',
    tailAccent: '#394659',
    comb: '#cc2936',
    beak: '#d8a63c',
    leg: '#5e646e',
    bgLight: '#eceef1',
    bgDark: '#1c2026',
  },
  PINTO_GALLINO: {
    body: '#5d402c',
    bodyShade: '#3d281a',
    neck: '#8a6244',
    wing: '#4e3523',
    spot: '#f2ece1',
    tail: '#281c14',
    tailAccent: '#e6ded0',
    comb: '#d92f2f',
    beak: '#e2ad38',
    leg: '#d1b567',
    bgLight: '#f3efe9',
    bgDark: '#2b241f',
  },
  JABAO: {
    body: '#c08b36',
    bodyShade: '#8a5d1c',
    neck: '#e3b85b',
    wing: '#a16e24',
    spot: '#2b2116',
    tail: '#2a2117',
    tailAccent: '#c9973e',
    comb: '#d92f2f',
    beak: '#e6b843',
    leg: '#c9a646',
    bgLight: '#f7f1e3',
    bgDark: '#2e271c',
  },
}

interface BirdPixelSpriteProps {
  sex: BirdSex
  plumage: PlumageType
  pose?: BirdSpritePose
  className?: string
}

/**
 * Sprite SVG 24×24 pixel art con coordenadas enteras (crispEdges)
 * para 2 siluetas (Gallo/Gallina) × 5 plumajes × 5 poses ligeras.
 */
export function BirdPixelSprite({ sex, plumage, pose = 'idle', className }: BirdPixelSpriteProps) {
  const palette = PLUMAGE_PALETTES[plumage]
  const bodyTransform = pose === 'walkA' || pose === 'hop' ? 'translate(0, -1)' : undefined
  const maleHeadTransform = pose === 'peck' ? 'translate(2, 4)' : undefined
  const femaleHeadTransform = pose === 'peck' ? 'translate(2, 3)' : undefined

  const backLegTransform =
    pose === 'walkA'
      ? 'translate(-1, -1)'
      : pose === 'walkB'
        ? 'translate(0, 0)'
        : pose === 'hop'
          ? 'translate(0, -1)'
          : undefined

  const frontLegTransform =
    pose === 'walkA'
      ? 'translate(1, 0)'
      : pose === 'walkB'
        ? 'translate(-1, -1)'
        : pose === 'hop'
          ? 'translate(0, -1)'
          : undefined

  return (
    <svg
      aria-hidden="true"
      className={className}
      shapeRendering="crispEdges"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {sex === 'MALE' ? (
        <g>
          {/* Patas con espolón (detrás/delante animables) */}
          <g transform={backLegTransform}>
            <rect fill={palette.leg} height="3" width="1" x="11" y="19" />
            <rect fill={palette.leg} height="1" width="1" x="10" y="20" />
            <rect fill={palette.leg} height="1" width="3" x="11" y="21" />
          </g>

          <g transform={frontLegTransform}>
            <rect fill={palette.leg} height="3" width="1" x="14" y="19" />
            <rect fill={palette.leg} height="1" width="1" x="13" y="20" />
            <rect fill={palette.leg} height="1" width="3" x="14" y="21" />
          </g>

          <g transform={bodyTransform}>
            {/* Cola larga arqueada */}
            <rect fill={palette.tail} height="2" width="2" x="4" y="7" />
            <rect fill={palette.tailAccent} height="1" width="2" x="3" y="8" />
            <rect fill={palette.tail} height="2" width="2" x="5" y="8" />
            <rect fill={palette.tail} height="3" width="3" x="5" y="10" />
            <rect fill={palette.tailAccent} height="1" width="2" x="4" y="11" />
            <rect fill={palette.tail} height="3" width="3" x="6" y="12" />
            <rect fill={palette.tail} height="2" width="2" x="3" y="9" />

            {/* Torso y pecho firme */}
            <rect fill={palette.body} height="4" width="8" x="9" y="12" />
            <rect fill={palette.bodyShade} height="2" width="7" x="9" y="16" />
            <rect fill={palette.body} height="2" width="1" x="17" y="13" />

            {/* Ala */}
            <rect fill={palette.wing} height="3" width="5" x="10" y="13" />
            <rect fill={palette.bodyShade} height="1" width="4" x="10" y="15" />

            {/* Patrón de plumaje (cuerpo y cola) */}
            {plumage === 'PINTO_GALLINO' && palette.spot && (
              <>
                <rect fill={palette.spot} height="1" width="1" x="11" y="13" />
                <rect fill={palette.spot} height="1" width="1" x="13" y="14" />
                <rect fill={palette.spot} height="1" width="1" x="15" y="12" />
                <rect fill={palette.spot} height="1" width="1" x="12" y="16" />
                <rect fill={palette.spot} height="1" width="1" x="16" y="15" />
                <rect fill={palette.spot} height="1" width="1" x="6" y="11" />
              </>
            )}

            {plumage === 'JABAO' && palette.spot && (
              <>
                <rect fill={palette.spot} height="1" width="2" x="10" y="13" />
                <rect fill={palette.spot} height="1" width="2" x="13" y="14" />
                <rect fill={palette.spot} height="1" width="2" x="11" y="15" />
                <rect fill={palette.spot} height="1" width="2" x="14" y="16" />
              </>
            )}

            {plumage === 'GIRO' && palette.spot && (
              <>
                <rect fill={palette.spot} height="1" width="2" x="11" y="13" />
                <rect fill={palette.spot} height="1" width="1" x="13" y="15" />
                <rect fill={palette.spot} height="1" width="1" x="10" y="16" />
              </>
            )}

            {/* Muslos */}
            <rect fill={palette.bodyShade} height="2" width="2" x="10" y="17" />
            <rect fill={palette.bodyShade} height="2" width="2" x="14" y="17" />

            {/* Cabeza, cresta, pico, barbilla y cuello/golilla */}
            <g transform={maleHeadTransform}>
              {/* Cresta erguida dentada (Gallo) */}
              <rect fill={palette.comb} height="1" width="1" x="12" y="2" />
              <rect fill={palette.comb} height="2" width="1" x="13" y="1" />
              <rect fill={palette.comb} height="2" width="1" x="14" y="2" />
              <rect fill={palette.comb} height="2" width="1" x="15" y="1" />
              <rect fill={palette.comb} height="2" width="3" x="13" y="3" />

              {/* Cabeza y pico */}
              <rect fill={palette.neck} height="3" width="4" x="12" y="5" />
              <rect fill="#141414" height="1" width="1" x="15" y="6" />
              <rect fill={palette.beak} height="1" width="2" x="16" y="6" />
              <rect fill={palette.beak} height="1" width="1" x="16" y="7" />
              {/* Barbilla */}
              <rect fill={palette.comb} height="2" width="1" x="15" y="8" />

              {/* Cuello / golilla larga */}
              <rect fill={palette.neck} height="3" width="5" x="11" y="8" />
              <rect fill={palette.neck} height="2" width="6" x="10" y="10" />
              <rect fill={palette.body} height="1" width="1" x="11" y="11" />
              <rect fill={palette.body} height="1" width="1" x="13" y="11" />

              {plumage === 'PINTO_GALLINO' && palette.spot && (
                <rect fill={palette.spot} height="1" width="1" x="12" y="9" />
              )}

              {plumage === 'JABAO' && palette.spot && (
                <>
                  <rect fill={palette.spot} height="1" width="1" x="12" y="9" />
                  <rect fill={palette.spot} height="1" width="1" x="14" y="10" />
                </>
              )}
            </g>
          </g>
        </g>
      ) : (
        <g>
          {/* Patas cortas */}
          <g transform={backLegTransform}>
            <rect fill={palette.leg} height="3" width="1" x="10" y="18" />
            <rect fill={palette.leg} height="1" width="3" x="10" y="20" />
          </g>

          <g transform={frontLegTransform}>
            <rect fill={palette.leg} height="3" width="1" x="14" y="18" />
            <rect fill={palette.leg} height="1" width="3" x="14" y="20" />
          </g>

          <g transform={bodyTransform}>
            {/* Cola corta elevada */}
            <rect fill={palette.tail} height="2" width="2" x="5" y="11" />
            <rect fill={palette.tailAccent} height="1" width="1" x="5" y="10" />
            <rect fill={palette.tail} height="3" width="2" x="6" y="12" />

            {/* Cuerpo compacto y redondeado */}
            <rect fill={palette.body} height="5" width="9" x="7" y="12" />
            <rect fill={palette.body} height="3" width="2" x="16" y="13" />
            <rect fill={palette.bodyShade} height="2" width="9" x="8" y="16" />

            {/* Ala */}
            <rect fill={palette.wing} height="3" width="5" x="9" y="13" />
            <rect fill={palette.bodyShade} height="1" width="4" x="9" y="15" />

            {/* Patrón de plumaje (cuerpo) */}
            {plumage === 'PINTO_GALLINO' && palette.spot && (
              <>
                <rect fill={palette.spot} height="1" width="1" x="10" y="13" />
                <rect fill={palette.spot} height="1" width="1" x="12" y="14" />
                <rect fill={palette.spot} height="1" width="1" x="15" y="13" />
                <rect fill={palette.spot} height="1" width="1" x="11" y="16" />
                <rect fill={palette.spot} height="1" width="1" x="14" y="16" />
              </>
            )}

            {plumage === 'JABAO' && palette.spot && (
              <>
                <rect fill={palette.spot} height="1" width="2" x="9" y="13" />
                <rect fill={palette.spot} height="1" width="2" x="12" y="14" />
                <rect fill={palette.spot} height="1" width="2" x="10" y="15" />
                <rect fill={palette.spot} height="1" width="2" x="13" y="16" />
              </>
            )}

            {plumage === 'GIRO' && palette.spot && (
              <>
                <rect fill={palette.spot} height="1" width="2" x="10" y="13" />
                <rect fill={palette.spot} height="1" width="1" x="13" y="15" />
              </>
            )}

            {/* Cabeza, cresta pequeña, pico y cuello corto */}
            <g transform={femaleHeadTransform}>
              <rect fill={palette.comb} height="1" width="2" x="13" y="6" />
              <rect fill={palette.comb} height="1" width="1" x="15" y="7" />

              <rect fill={palette.neck} height="3" width="4" x="12" y="7" />
              <rect fill="#141414" height="1" width="1" x="15" y="8" />
              <rect fill={palette.beak} height="1" width="2" x="16" y="8" />
              <rect fill={palette.comb} height="1" width="1" x="15" y="10" />

              <rect fill={palette.neck} height="2" width="5" x="11" y="10" />

              {plumage === 'PINTO_GALLINO' && palette.spot && (
                <rect fill={palette.spot} height="1" width="1" x="12" y="10" />
              )}
            </g>
          </g>
        </g>
      )}
    </svg>
  )
}
