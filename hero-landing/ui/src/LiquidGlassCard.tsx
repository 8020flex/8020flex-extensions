/**
 * Liquid Glass Card Component
 *
 * A card with the 'Liquid Glass' effect - refractive distortion
 * that reacts to mouse movement for an elastic effect.
 *
 * Features:
 * - Mouse tracking with elastic response
 * - Gradient border glow
 * - Glassmorphism base
 * - Graceful degradation on low-power devices
 *
 * Issue #131: Implement 'Liquid Glass' Hero Card
 */

import React, { useRef, useState, useEffect, useCallback } from 'react'

interface LiquidGlassCardProps {
  children: React.ReactNode
  enabled?: boolean
  accentColor?: string
  className?: string
}

interface MousePosition {
  x: number
  y: number
}

export function LiquidGlassCard({
  children,
  enabled = true,
  accentColor = '#6366f1',
  className = '',
}: LiquidGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [mousePosition, setMousePosition] = useState<MousePosition>({ x: 0.5, y: 0.5 })
  const [isHovering, setIsHovering] = useState(false)
  const [supportsEffect, setSupportsEffect] = useState(true)

  // Check for reduced motion and low-power device
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Simple heuristic for low-power devices
    const isLowPower =
      navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency <= 4

    setSupportsEffect(!prefersReducedMotion && !isLowPower)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !supportsEffect || !enabled) return

    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height

    setMousePosition({ x, y })
  }, [supportsEffect, enabled])

  const handleMouseEnter = useCallback(() => {
    if (supportsEffect && enabled) {
      setIsHovering(true)
    }
  }, [supportsEffect, enabled])

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false)
    setMousePosition({ x: 0.5, y: 0.5 })
  }, [])

  // Calculate transform values based on mouse position
  const rotateX = isHovering ? (mousePosition.y - 0.5) * -10 : 0
  const rotateY = isHovering ? (mousePosition.x - 0.5) * 10 : 0
  const glareX = mousePosition.x * 100
  const glareY = mousePosition.y * 100

  // If effect is disabled or not supported, render simple glass card
  if (!enabled || !supportsEffect) {
    return (
      <div
        className={`
          relative overflow-hidden rounded-2xl
          bg-card/80 backdrop-blur-xl
          border border-border/50
          shadow-xl
          ${className}
        `}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`
        relative overflow-hidden rounded-2xl
        transition-transform duration-300 ease-out
        ${className}
      `}
      style={{
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Glass background */}
      <div className="absolute inset-0 bg-card/60 backdrop-blur-xl" />

      {/* Gradient border glow */}
      <div
        className="absolute inset-0 rounded-2xl opacity-50 transition-opacity duration-300"
        style={{
          background: `linear-gradient(
            ${135 + rotateY * 2}deg,
            ${accentColor}40 0%,
            transparent 40%,
            transparent 60%,
            ${accentColor}20 100%
          )`,
          padding: '1px',
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
        }}
      />

      {/* Specular highlight / glare */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(
            circle at ${glareX}% ${glareY}%,
            rgba(255, 255, 255, ${isHovering ? 0.15 : 0}) 0%,
            transparent 50%
          )`,
          opacity: isHovering ? 1 : 0,
        }}
      />

      {/* Inner border */}
      <div
        className="absolute inset-0 rounded-2xl border transition-colors duration-300"
        style={{
          borderColor: isHovering ? `${accentColor}30` : 'rgba(255, 255, 255, 0.1)',
        }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>

      {/* Bottom shadow for depth */}
      <div
        className="absolute -bottom-4 left-4 right-4 h-8 rounded-full blur-xl transition-opacity duration-300"
        style={{
          backgroundColor: accentColor,
          opacity: isHovering ? 0.2 : 0.1,
        }}
      />
    </div>
  )
}
