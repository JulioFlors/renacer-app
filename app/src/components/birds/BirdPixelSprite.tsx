import type { BirdSex, PlumageType } from '@package/database/enums'

export type PlumagePattern = 'solid' | 'barred' | 'patched' | 'spangled-breast'

export interface PlumageToneSet {
  head: string
  neck: string
  neckAccent: string
  back: string
  breast: string
  breastShade: string
  wing: string
  wingBar: string
  tail: string
  tailAccent: string
  comb: string
  beak: string
  leg: string
  pattern: PlumagePattern
  patternColor: string | null
  patternSecondary: string | null
}

export interface PlumagePalette {
  male: PlumageToneSet
  female: PlumageToneSet
  bgLight: string
  bgDark: string
}

export type BirdSpritePose = 'idle' | 'walkA' | 'walkB' | 'peck' | 'hop'

export const PLUMAGE_PALETTES: Record<PlumageType, PlumagePalette> = {
  ZAMBO_COLORADO: {
    male: {
      head: '#d93b1f',
      neck: '#d93b1f',
      neckAccent: '#f06429',
      back: '#a82414',
      breast: '#1c1e24',
      breastShade: '#111318',
      wing: '#8f1f12',
      wingBar: '#1c1e24',
      tail: '#141a18',
      tailAccent: '#2a634c',
      comb: '#e02828',
      beak: '#8f7b58',
      leg: '#4f5d3a',
      pattern: 'solid',
      patternColor: null,
      patternSecondary: null,
    },
    female: {
      head: '#8f3420',
      neck: '#a83e22',
      neckAccent: '#3b1a14',
      back: '#7a2e1e',
      breast: '#522219',
      breastShade: '#3a1711',
      wing: '#662417',
      wingBar: '#3a1711',
      tail: '#1e1715',
      tailAccent: '#3b241d',
      comb: '#d92f2f',
      beak: '#8f7b58',
      leg: '#4f5d3a',
      pattern: 'solid',
      patternColor: null,
      patternSecondary: null,
    },
    bgLight: '#f9ece8',
    bgDark: '#2e1f1d',
  },
  ZAMBO_NEGRO: {
    male: {
      head: '#1d222b',
      neck: '#1d222b',
      neckAccent: '#3b4b61',
      back: '#181c24',
      breast: '#14171f',
      breastShade: '#0c0e13',
      wing: '#242b36',
      wingBar: '#275753',
      tail: '#0f1319',
      tailAccent: '#2d6e62',
      comb: '#e02430',
      beak: '#49505c',
      leg: '#343a45',
      pattern: 'solid',
      patternColor: null,
      patternSecondary: null,
    },
    female: {
      head: '#232833',
      neck: '#232833',
      neckAccent: '#3b4657',
      back: '#1b2029',
      breast: '#151921',
      breastShade: '#0e1117',
      wing: '#29303d',
      wingBar: '#3a4659',
      tail: '#10141b',
      tailAccent: '#2a3b4c',
      comb: '#d92632',
      beak: '#49505c',
      leg: '#343a45',
      pattern: 'solid',
      patternColor: null,
      patternSecondary: null,
    },
    bgLight: '#eaedf2',
    bgDark: '#1a1f28',
  },
  JIRO: {
    male: {
      head: '#f4f3ec',
      neck: '#f4f3ec',
      neckAccent: '#d4d7de',
      back: '#e8e7df',
      breast: '#1e222a',
      breastShade: '#12151b',
      wing: '#2f3540',
      wingBar: '#f4f3ec',
      tail: '#171b22',
      tailAccent: '#cbd0d9',
      comb: '#db2c2c',
      beak: '#e6c25a',
      leg: '#d9be5b',
      pattern: 'solid',
      patternColor: null,
      patternSecondary: null,
    },
    female: {
      head: '#eae9e1',
      neck: '#eae9e1',
      neckAccent: '#9ea4af',
      back: '#8f95a0',
      breast: '#c9b5a3',
      breastShade: '#9b8a7b',
      wing: '#757b87',
      wingBar: '#cfd3db',
      tail: '#373c47',
      tailAccent: '#8f95a0',
      comb: '#d92f2f',
      beak: '#e0be5a',
      leg: '#d4bc64',
      pattern: 'solid',
      patternColor: null,
      patternSecondary: null,
    },
    bgLight: '#eef2f6',
    bgDark: '#232933',
  },
  JABAO_CENIZO: {
    male: {
      head: '#dde1e8',
      neck: '#dde1e8',
      neckAccent: '#4a5260',
      back: '#bfc5cf',
      breast: '#aeb5c2',
      breastShade: '#7e8694',
      wing: '#c8cdd6',
      wingBar: '#424957',
      tail: '#2c323d',
      tailAccent: '#bfc5cf',
      comb: '#d92f2f',
      beak: '#dfc77b',
      leg: '#c9c19b',
      pattern: 'barred',
      patternColor: '#333945',
      patternSecondary: '#eceff4',
    },
    female: {
      head: '#cfd4dc',
      neck: '#cfd4dc',
      neckAccent: '#454d5c',
      back: '#a5acb8',
      breast: '#9ba2af',
      breastShade: '#727987',
      wing: '#b4bac5',
      wingBar: '#3c4350',
      tail: '#262b35',
      tailAccent: '#aeb5c2',
      comb: '#d92f2f',
      beak: '#d8c074',
      leg: '#c2ba94',
      pattern: 'barred',
      patternColor: '#2e3440',
      patternSecondary: '#e2e6ed',
    },
    bgLight: '#eceff4',
    bgDark: '#222730',
  },
  JABAO_DORADO: {
    male: {
      head: '#f3cf6b',
      neck: '#f3cf6b',
      neckAccent: '#9a631d',
      back: '#dea843',
      breast: '#cfa047',
      breastShade: '#9a6b20',
      wing: '#e8ba5a',
      wingBar: '#694214',
      tail: '#2e2216',
      tailAccent: '#e2b34e',
      comb: '#d92f2f',
      beak: '#ebb838',
      leg: '#d6a83a',
      pattern: 'barred',
      patternColor: '#5c3b14',
      patternSecondary: '#f8e2a0',
    },
    female: {
      head: '#ebc86e',
      neck: '#ebc86e',
      neckAccent: '#8c5819',
      back: '#d4a148',
      breast: '#c4923c',
      breastShade: '#8c5e1a',
      wing: '#c9953b',
      wingBar: '#633d12',
      tail: '#3b2916',
      tailAccent: '#d8a84c',
      comb: '#d92f2f',
      beak: '#e3b237',
      leg: '#cfa237',
      pattern: 'barred',
      patternColor: '#5a3912',
      patternSecondary: '#f4dc96',
    },
    bgLight: '#f9f2df',
    bgDark: '#2e2618',
  },
  MARANON: {
    male: {
      head: '#e68c2e',
      neck: '#e68c2e',
      neckAccent: '#f5b749',
      back: '#8f3d1e',
      breast: '#c4a488',
      breastShade: '#8f735b',
      wing: '#a84b24',
      wingBar: '#522312',
      tail: '#291c16',
      tailAccent: '#cc6b2c',
      comb: '#db2e2e',
      beak: '#f0be3a',
      leg: '#e6b83c',
      pattern: 'spangled-breast',
      patternColor: '#8f3d1e',
      patternSecondary: '#e8c9ac',
    },
    female: {
      head: '#d9954a',
      neck: '#d9954a',
      neckAccent: '#a65c26',
      back: '#9c5530',
      breast: '#d4b494',
      breastShade: '#a88768',
      wing: '#874524',
      wingBar: '#b86d3e',
      tail: '#382319',
      tailAccent: '#b86d3e',
      comb: '#d92f2f',
      beak: '#e8b63a',
      leg: '#e0b43e',
      pattern: 'spangled-breast',
      patternColor: '#874524',
      patternSecondary: '#e8cfa9',
    },
    bgLight: '#f7efe6',
    bgDark: '#2e231b',
  },
  PINTO: {
    male: {
      head: '#f5f2ea',
      neck: '#f5f2ea',
      neckAccent: '#22252c',
      back: '#f5f2ea',
      breast: '#ede9df',
      breastShade: '#cfc8ba',
      wing: '#f5f2ea',
      wingBar: '#22252c',
      tail: '#1e2128',
      tailAccent: '#f5f2ea',
      comb: '#d92f2f',
      beak: '#e6c68a',
      leg: '#e0cca0',
      pattern: 'patched',
      patternColor: '#22252c',
      patternSecondary: '#9e3e22',
    },
    female: {
      head: '#f5f2ea',
      neck: '#f5f2ea',
      neckAccent: '#22252c',
      back: '#f5f2ea',
      breast: '#ede9df',
      breastShade: '#cfc8ba',
      wing: '#f5f2ea',
      wingBar: '#22252c',
      tail: '#1e2128',
      tailAccent: '#f5f2ea',
      comb: '#d92f2f',
      beak: '#e6c68a',
      leg: '#e0cca0',
      pattern: 'patched',
      patternColor: '#22252c',
      patternSecondary: '#9e3e22',
    },
    bgLight: '#f4f1ea',
    bgDark: '#292622',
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
 * para 2 siluetas (Gallo/Gallina) × 7 arquetipos de plumaje × 5 poses ligeras.
 */
export function BirdPixelSprite({ sex, plumage, pose = 'idle', className }: BirdPixelSpriteProps) {
  const palette = PLUMAGE_PALETTES[plumage]
  const tones = sex === 'MALE' ? palette.male : palette.female
  // El ojo dorado evita que se pierda sobre la cabeza negro azabache del Zambo Negro
  const eyeColor = plumage === 'ZAMBO_NEGRO' ? '#e8c65a' : '#141414'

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
            <rect fill={tones.leg} height="3" width="1" x="11" y="19" />
            <rect fill={tones.leg} height="1" width="1" x="10" y="20" />
            <rect fill={tones.leg} height="1" width="3" x="11" y="21" />
          </g>

          <g transform={frontLegTransform}>
            <rect fill={tones.leg} height="3" width="1" x="14" y="19" />
            <rect fill={tones.leg} height="1" width="1" x="13" y="20" />
            <rect fill={tones.leg} height="1" width="3" x="14" y="21" />
          </g>

          <g transform={bodyTransform}>
            {/* Cola larga arqueada con brillo/cairel diferenciador */}
            <rect fill={tones.tail} height="2" width="2" x="4" y="7" />
            <rect fill={tones.tail} height="2" width="2" x="5" y="8" />
            <rect fill={tones.tail} height="2" width="2" x="3" y="9" />
            <rect fill={tones.tail} height="3" width="3" x="5" y="10" />
            <rect fill={tones.tail} height="3" width="3" x="6" y="12" />
            <rect fill={tones.tailAccent} height="1" width="2" x="3" y="8" />
            <rect fill={tones.tailAccent} height="1" width="2" x="4" y="11" />
            <rect fill={tones.tailAccent} height="2" width="1" x="6" y="10" />

            {/* Dorso / lomo superior */}
            <rect fill={tones.back} height="2" width="6" x="9" y="12" />
            <rect fill={tones.neckAccent} height="2" width="1" x="8" y="12" />
            <rect fill={tones.back} height="1" width="1" x="8" y="14" />

            {/* Pecho frontal y vientre diferenciados */}
            <rect fill={tones.breast} height="4" width="3" x="14" y="12" />
            <rect fill={tones.breast} height="2" width="1" x="17" y="13" />
            <rect fill={tones.breast} height="2" width="6" x="9" y="14" />
            <rect fill={tones.breastShade} height="1" width="7" x="9" y="16" />
            <rect fill={tones.breastShade} height="1" width="2" x="15" y="15" />

            {/* Ala con barra / espejo alar */}
            <rect fill={tones.wing} height="3" width="5" x="10" y="13" />
            <rect fill={tones.wingBar} height="1" width="4" x="10" y="14" />
            <rect fill={tones.breastShade} height="1" width="4" x="10" y="15" />

            {/* Muslos */}
            <rect fill={tones.breastShade} height="2" width="2" x="10" y="17" />
            <rect fill={tones.breastShade} height="2" width="2" x="14" y="17" />

            {/* Patrón de plumaje sobre cuerpo, ala y cola */}
            {tones.pattern === 'barred' && tones.patternColor && (
              <>
                <rect fill={tones.patternColor} height="1" width="2" x="9" y="12" />
                <rect fill={tones.patternColor} height="1" width="2" x="13" y="12" />
                <rect fill={tones.patternColor} height="1" width="2" x="10" y="13" />
                <rect fill={tones.patternColor} height="1" width="2" x="14" y="13" />
                <rect fill={tones.patternColor} height="1" width="2" x="12" y="14" />
                <rect fill={tones.patternColor} height="1" width="2" x="15" y="14" />
                <rect fill={tones.patternColor} height="1" width="2" x="9" y="15" />
                <rect fill={tones.patternColor} height="1" width="2" x="13" y="15" />
                <rect fill={tones.patternColor} height="1" width="2" x="11" y="16" />
                <rect fill={tones.patternColor} height="1" width="1" x="10" y="17" />
                <rect fill={tones.patternColor} height="1" width="1" x="14" y="17" />
                <rect fill={tones.patternColor} height="1" width="2" x="5" y="9" />
                <rect fill={tones.patternColor} height="1" width="2" x="6" y="12" />
                {tones.patternSecondary && (
                  <>
                    <rect fill={tones.patternSecondary} height="1" width="2" x="11" y="12" />
                    <rect fill={tones.patternSecondary} height="1" width="2" x="12" y="13" />
                    <rect fill={tones.patternSecondary} height="1" width="1" x="10" y="14" />
                    <rect fill={tones.patternSecondary} height="1" width="2" x="14" y="15" />
                    <rect fill={tones.patternSecondary} height="1" width="2" x="5" y="10" />
                  </>
                )}
              </>
            )}

            {tones.pattern === 'patched' && tones.patternColor && (
              <>
                {/* Parches grandes asimétricos negros */}
                <rect fill={tones.patternColor} height="2" width="2" x="10" y="12" />
                <rect fill={tones.patternColor} height="2" width="2" x="14" y="14" />
                <rect fill={tones.patternColor} height="1" width="2" x="10" y="16" />
                <rect fill={tones.tailAccent} height="2" width="1" x="4" y="9" />
                <rect fill={tones.tailAccent} height="1" width="2" x="6" y="13" />
                {/* Parches castaños secundarios */}
                {tones.patternSecondary && (
                  <>
                    <rect fill={tones.patternSecondary} height="2" width="2" x="12" y="13" />
                    <rect fill={tones.patternSecondary} height="1" width="2" x="15" y="12" />
                    <rect fill={tones.patternSecondary} height="1" width="1" x="14" y="17" />
                  </>
                )}
              </>
            )}

            {tones.pattern === 'spangled-breast' && tones.patternColor && (
              <>
                {/* Moteado cálido en el pecho claro del Marañón */}
                <rect fill={tones.patternColor} height="1" width="1" x="15" y="13" />
                <rect fill={tones.patternColor} height="1" width="1" x="16" y="14" />
                <rect fill={tones.patternColor} height="1" width="1" x="14" y="15" />
                {tones.patternSecondary && (
                  <rect fill={tones.patternSecondary} height="1" width="1" x="16" y="13" />
                )}
              </>
            )}

            {/* Cabeza, cresta, pico, barbilla y golilla */}
            <g transform={maleHeadTransform}>
              {/* Cresta erguida dentada (Gallo) */}
              <rect fill={tones.comb} height="1" width="1" x="12" y="2" />
              <rect fill={tones.comb} height="2" width="1" x="13" y="1" />
              <rect fill={tones.comb} height="2" width="1" x="14" y="2" />
              <rect fill={tones.comb} height="2" width="1" x="15" y="1" />
              <rect fill={tones.comb} height="2" width="3" x="13" y="3" />

              {/* Cabeza, ojo y pico */}
              <rect fill={tones.head} height="3" width="4" x="12" y="5" />
              <rect fill={eyeColor} height="1" width="1" x="15" y="6" />
              <rect fill={tones.beak} height="1" width="2" x="16" y="6" />
              <rect fill={tones.beak} height="1" width="1" x="16" y="7" />
              {/* Barbilla */}
              <rect fill={tones.comb} height="2" width="1" x="15" y="8" />

              {/* Cuello / golilla larga con mechas */}
              <rect fill={tones.neck} height="3" width="5" x="11" y="8" />
              <rect fill={tones.neck} height="2" width="6" x="10" y="10" />
              <rect fill={tones.neckAccent} height="2" width="1" x="11" y="9" />
              <rect fill={tones.neckAccent} height="2" width="1" x="13" y="10" />
              <rect fill={tones.neckAccent} height="1" width="1" x="15" y="10" />

              {tones.pattern === 'barred' && tones.patternColor && (
                <>
                  <rect fill={tones.patternColor} height="1" width="2" x="12" y="8" />
                  <rect fill={tones.patternColor} height="1" width="2" x="11" y="10" />
                  <rect fill={tones.patternColor} height="1" width="2" x="14" y="10" />
                </>
              )}

              {tones.pattern === 'patched' && tones.patternColor && (
                <rect fill={tones.patternColor} height="2" width="2" x="11" y="9" />
              )}
            </g>
          </g>
        </g>
      ) : (
        <g>
          {/* Patas cortas */}
          <g transform={backLegTransform}>
            <rect fill={tones.leg} height="3" width="1" x="10" y="18" />
            <rect fill={tones.leg} height="1" width="3" x="10" y="20" />
          </g>

          <g transform={frontLegTransform}>
            <rect fill={tones.leg} height="3" width="1" x="14" y="18" />
            <rect fill={tones.leg} height="1" width="3" x="14" y="20" />
          </g>

          <g transform={bodyTransform}>
            {/* Cola corta elevada */}
            <rect fill={tones.tail} height="2" width="2" x="5" y="11" />
            <rect fill={tones.tail} height="3" width="2" x="6" y="12" />
            <rect fill={tones.tailAccent} height="1" width="1" x="5" y="10" />
            <rect fill={tones.tailAccent} height="1" width="1" x="5" y="12" />

            {/* Dorso compacto */}
            <rect fill={tones.back} height="2" width="7" x="7" y="12" />

            {/* Pecho frontal y vientre redondeado */}
            <rect fill={tones.breast} height="4" width="2" x="14" y="12" />
            <rect fill={tones.breast} height="3" width="2" x="16" y="13" />
            <rect fill={tones.breast} height="2" width="9" x="7" y="14" />
            <rect fill={tones.breastShade} height="2" width="9" x="8" y="16" />

            {/* Ala con barra / espejo alar */}
            <rect fill={tones.wing} height="3" width="5" x="9" y="13" />
            <rect fill={tones.wingBar} height="1" width="4" x="9" y="14" />
            <rect fill={tones.breastShade} height="1" width="4" x="9" y="15" />

            {/* Patrón de plumaje (cuerpo) */}
            {tones.pattern === 'barred' && tones.patternColor && (
              <>
                <rect fill={tones.patternColor} height="1" width="2" x="8" y="12" />
                <rect fill={tones.patternColor} height="1" width="2" x="12" y="12" />
                <rect fill={tones.patternColor} height="1" width="2" x="9" y="13" />
                <rect fill={tones.patternColor} height="1" width="2" x="13" y="13" />
                <rect fill={tones.patternColor} height="1" width="2" x="11" y="14" />
                <rect fill={tones.patternColor} height="1" width="2" x="15" y="14" />
                <rect fill={tones.patternColor} height="1" width="2" x="8" y="15" />
                <rect fill={tones.patternColor} height="1" width="2" x="12" y="15" />
                <rect fill={tones.patternColor} height="1" width="2" x="10" y="16" />
                <rect fill={tones.patternColor} height="1" width="2" x="14" y="16" />
                {tones.patternSecondary && (
                  <>
                    <rect fill={tones.patternSecondary} height="1" width="2" x="10" y="12" />
                    <rect fill={tones.patternSecondary} height="1" width="2" x="11" y="13" />
                    <rect fill={tones.patternSecondary} height="1" width="1" x="9" y="14" />
                    <rect fill={tones.patternSecondary} height="1" width="2" x="13" y="15" />
                  </>
                )}
              </>
            )}

            {tones.pattern === 'patched' && tones.patternColor && (
              <>
                <rect fill={tones.patternColor} height="2" width="2" x="9" y="12" />
                <rect fill={tones.patternColor} height="2" width="2" x="14" y="14" />
                <rect fill={tones.patternColor} height="1" width="2" x="9" y="16" />
                <rect fill={tones.tailAccent} height="1" width="2" x="6" y="13" />
                {tones.patternSecondary && (
                  <>
                    <rect fill={tones.patternSecondary} height="2" width="2" x="11" y="13" />
                    <rect fill={tones.patternSecondary} height="1" width="2" x="15" y="12" />
                  </>
                )}
              </>
            )}

            {tones.pattern === 'spangled-breast' && tones.patternColor && (
              <>
                <rect fill={tones.patternColor} height="1" width="1" x="15" y="14" />
                <rect fill={tones.patternColor} height="1" width="1" x="14" y="15" />
                <rect fill={tones.patternColor} height="1" width="1" x="16" y="15" />
                {tones.patternSecondary && (
                  <rect fill={tones.patternSecondary} height="1" width="1" x="16" y="13" />
                )}
              </>
            )}

            {/* Cabeza, cresta pequeña, ojo, pico y cuello corto */}
            <g transform={femaleHeadTransform}>
              <rect fill={tones.comb} height="1" width="2" x="13" y="6" />
              <rect fill={tones.comb} height="1" width="1" x="15" y="7" />

              <rect fill={tones.head} height="3" width="4" x="12" y="7" />
              <rect fill={eyeColor} height="1" width="1" x="15" y="8" />
              <rect fill={tones.beak} height="1" width="2" x="16" y="8" />
              <rect fill={tones.comb} height="1" width="1" x="15" y="10" />

              <rect fill={tones.neck} height="2" width="5" x="11" y="10" />
              <rect fill={tones.neckAccent} height="1" width="1" x="11" y="11" />
              <rect fill={tones.neckAccent} height="1" width="1" x="13" y="11" />

              {tones.pattern === 'barred' && tones.patternColor && (
                <rect fill={tones.patternColor} height="1" width="2" x="12" y="10" />
              )}

              {tones.pattern === 'patched' && tones.patternColor && (
                <rect fill={tones.patternColor} height="1" width="2" x="11" y="10" />
              )}
            </g>
          </g>
        </g>
      )}
    </svg>
  )
}
