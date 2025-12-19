/**
 * Hero Landing Page - Background Variants
 *
 * Provides multiple animated background styles:
 * - Aurora: Animated gradient aurora effect
 * - Mesh: Mesh gradient with blur
 * - Solid: Simple solid color with accent
 * - Liquid: Liquid glass effect (advanced)
 */

import React from 'react'

interface BackgroundProps {
  accentColor?: string
  className?: string
}

/**
 * Aurora Background - Animated gradient blobs
 */
export function AuroraBackground({ accentColor = '#6366f1', className = '' }: BackgroundProps) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted" />

      {/* Animated blobs */}
      <div
        className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-30 blur-3xl animate-blob"
        style={{ backgroundColor: accentColor }}
      />
      <div
        className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-20 blur-3xl animate-blob animation-delay-2000"
        style={{ backgroundColor: accentColor }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10 blur-3xl animate-blob animation-delay-4000"
        style={{ backgroundColor: accentColor }}
      />

      {/* Grain overlay */}
      <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIvPjwvc3ZnPg==')]" />
    </div>
  )
}

/**
 * Mesh Background - Layered mesh gradients
 */
export function MeshBackground({ accentColor = '#6366f1', className = '' }: BackgroundProps) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Base */}
      <div className="absolute inset-0 bg-background" />

      {/* Mesh layers */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            radial-gradient(at 40% 20%, ${accentColor} 0px, transparent 50%),
            radial-gradient(at 80% 0%, hsla(189, 100%, 56%, 0.3) 0px, transparent 50%),
            radial-gradient(at 0% 50%, ${accentColor}40 0px, transparent 50%),
            radial-gradient(at 80% 50%, hsla(340, 100%, 76%, 0.2) 0px, transparent 50%),
            radial-gradient(at 0% 100%, ${accentColor}30 0px, transparent 50%),
            radial-gradient(at 80% 100%, hsla(240, 100%, 70%, 0.2) 0px, transparent 50%)
          `,
        }}
      />

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />
    </div>
  )
}

/**
 * Solid Background - Clean solid with subtle accent
 */
export function SolidBackground({ accentColor = '#6366f1', className = '' }: BackgroundProps) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      {/* Base */}
      <div className="absolute inset-0 bg-background" />

      {/* Subtle gradient from accent */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(135deg, ${accentColor} 0%, transparent 50%)`,
        }}
      />
    </div>
  )
}

/**
 * Liquid Background - Animated liquid glass effect
 *
 * Uses CSS filters and animations for a flowing liquid effect.
 * Falls back to mesh gradient on low-power devices.
 */
export function LiquidBackground({ accentColor = '#6366f1', className = '' }: BackgroundProps) {
  // Check for reduced motion preference
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false)

  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  if (prefersReducedMotion) {
    return <MeshBackground accentColor={accentColor} className={className} />
  }

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Base */}
      <div className="absolute inset-0 bg-background" />

      {/* Liquid blobs with SVG filter */}
      <svg className="absolute inset-0 w-full h-full" style={{ filter: 'url(#goo)' }}>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Animated liquid blobs */}
      <div className="absolute inset-0">
        <div
          className="absolute w-64 h-64 rounded-full opacity-30 blur-xl animate-liquid-1"
          style={{ backgroundColor: accentColor, top: '10%', left: '20%' }}
        />
        <div
          className="absolute w-48 h-48 rounded-full opacity-25 blur-xl animate-liquid-2"
          style={{ backgroundColor: accentColor, top: '60%', right: '15%' }}
        />
        <div
          className="absolute w-56 h-56 rounded-full opacity-20 blur-xl animate-liquid-3"
          style={{ backgroundColor: accentColor, bottom: '20%', left: '40%' }}
        />
      </div>

      {/* Glass overlay */}
      <div className="absolute inset-0 backdrop-blur-[100px] bg-background/30" />
    </div>
  )
}

/**
 * Background selector component
 */
export function HeroBackground({
  variant = 'aurora',
  accentColor = '#6366f1',
  className = ''
}: {
  variant: 'aurora' | 'mesh' | 'solid' | 'liquid'
  accentColor?: string
  className?: string
}) {
  switch (variant) {
    case 'aurora':
      return <AuroraBackground accentColor={accentColor} className={className} />
    case 'mesh':
      return <MeshBackground accentColor={accentColor} className={className} />
    case 'solid':
      return <SolidBackground accentColor={accentColor} className={className} />
    case 'liquid':
      return <LiquidBackground accentColor={accentColor} className={className} />
    default:
      return <AuroraBackground accentColor={accentColor} className={className} />
  }
}
