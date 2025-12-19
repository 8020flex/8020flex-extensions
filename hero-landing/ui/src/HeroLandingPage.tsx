/**
 * Hero Landing Page - Main Component
 *
 * The complete landing page component that assembles all parts:
 * - Hero section with animated title
 * - Google-style search bar
 * - Quick navigation cards
 * - Announcements banner
 *
 * Epic 101: Hero Landing Page Extension
 */

'use client'

import React, { useState, useCallback, useMemo } from 'react'
import { HeroBackground } from './backgrounds'
import { LiquidGlassCard } from './LiquidGlassCard'
import type { HeroLandingConfig, QuickLink } from './types'

// Icon mapping - uses lucide-react icon names
const iconMap: Record<string, React.FC<{ className?: string }>> = {
  'book-open': ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  'git-branch': ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="18" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 21V9a9 9 0 0 0 9 9" />
    </svg>
  ),
  'settings': ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  'search': ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
    </svg>
  ),
  'x': ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  'default': ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    </svg>
  ),
}

function getIcon(name?: string): React.FC<{ className?: string }> {
  if (!name) return iconMap['default']
  return iconMap[name] || iconMap['default']
}

/**
 * Template string processor for hero title
 * Supports: {{user.name}}
 */
function processTemplate(template: string, userName?: string): string {
  return template.replace(/\{\{user\.name\}\}/g, userName || 'there')
}

interface HeroLandingPageProps {
  config: HeroLandingConfig
  userName?: string
  onSearch?: (query: string) => void
  onNavigate?: (href: string) => void
}

export function HeroLandingPage({
  config,
  userName,
  onSearch,
  onNavigate,
}: HeroLandingPageProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  // Process hero title template
  const heroTitle = useMemo(
    () => processTemplate(config.hero_title, userName),
    [config.hero_title, userName]
  )

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      if (searchQuery.trim() && onSearch) {
        onSearch(searchQuery.trim())
      }
    },
    [searchQuery, onSearch]
  )

  const handleQuickLinkClick = useCallback(
    (link: QuickLink) => {
      if (onNavigate) {
        onNavigate(link.href)
      }
    },
    [onNavigate]
  )

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Background */}
      <HeroBackground
        variant={config.background_variant}
        accentColor={config.accent_color}
      />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-16">
        {/* Hero Section */}
        <div className="w-full max-w-3xl mx-auto text-center mb-12">
          <LiquidGlassCard
            enabled={config.liquid_glass_enabled}
            accentColor={config.accent_color}
            className="p-8 md:p-12"
          >
            {/* Title with animation */}
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 bg-clip-text text-transparent animate-fade-in"
              style={{
                backgroundImage: `linear-gradient(135deg, hsl(var(--foreground)) 0%, ${config.accent_color} 100%)`,
              }}
            >
              {heroTitle}
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-muted-foreground animate-fade-in animation-delay-200">
              {config.hero_subtitle}
            </p>
          </LiquidGlassCard>
        </div>

        {/* Search Bar */}
        {config.show_search && (
          <div className="w-full max-w-2xl mx-auto mb-12 animate-fade-in animation-delay-400">
            <form onSubmit={handleSearchSubmit}>
              <div
                className={`
                  relative flex items-center
                  bg-card/80 backdrop-blur-md
                  rounded-full border-2 transition-all duration-300
                  ${isSearchFocused
                    ? 'border-primary shadow-lg shadow-primary/20'
                    : 'border-border/50 shadow-md'
                  }
                `}
              >
                {/* Search icon */}
                <div className="pl-5 pr-2 text-muted-foreground">
                  {React.createElement(getIcon('search'), { className: 'w-5 h-5' })}
                </div>

                {/* Input */}
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  placeholder="Search the catalog..."
                  className="
                    flex-1 py-4 px-2 bg-transparent
                    text-foreground placeholder:text-muted-foreground
                    focus:outline-none text-lg
                  "
                />

                {/* Clear button */}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="pr-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {React.createElement(getIcon('x'), { className: 'w-5 h-5' })}
                  </button>
                )}

                {/* Search button */}
                <button
                  type="submit"
                  disabled={!searchQuery.trim()}
                  className="
                    mr-2 px-6 py-2.5 rounded-full
                    bg-primary text-primary-foreground
                    font-medium transition-all duration-200
                    hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed
                  "
                >
                  Search
                </button>
              </div>
            </form>

            {/* Search hint */}
            <p className="text-center text-sm text-muted-foreground mt-3">
              Press <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">Enter</kbd> to search
              or click a quick link below
            </p>
          </div>
        )}

        {/* Quick Links */}
        {config.quick_links.length > 0 && (
          <div className="w-full max-w-4xl mx-auto animate-fade-in animation-delay-600">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {config.quick_links.map((link, index) => {
                const IconComponent = getIcon(link.icon)
                return (
                  <button
                    key={`${link.title}-${index}`}
                    onClick={() => handleQuickLinkClick(link)}
                    className="
                      group flex items-center gap-4 p-4
                      bg-card/60 backdrop-blur-sm
                      rounded-xl border border-border/50
                      hover:bg-card/80 hover:border-border
                      hover:shadow-lg transition-all duration-300
                      text-left
                    "
                  >
                    {/* Icon */}
                    <div
                      className="
                        p-3 rounded-lg
                        bg-primary/10 text-primary
                        group-hover:bg-primary/20
                        transition-colors duration-300
                      "
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>

                    {/* Text */}
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {link.title}
                      </h3>
                      {link.description && (
                        <p className="text-sm text-muted-foreground">
                          {link.description}
                        </p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Announcements Banner */}
        {config.show_announcements && config.announcement_content && (
          <div className="w-full max-w-2xl mx-auto mt-12 animate-fade-in animation-delay-800">
            <div className="relative p-4 bg-card/60 backdrop-blur-sm rounded-xl border border-border/50">
              {/* Announcement icon */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                    />
                  </svg>
                </div>

                {/* Content - renders markdown-style bold and links */}
                <div className="text-sm text-muted-foreground prose prose-sm dark:prose-invert max-w-none">
                  {config.announcement_content
                    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)
                    .map((part, i) => {
                      // Bold text
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return (
                          <strong key={i} className="text-foreground font-semibold">
                            {part.slice(2, -2)}
                          </strong>
                        )
                      }
                      // Links
                      const linkMatch = part.match(/\[([^\]]+)\]\(([^)]+)\)/)
                      if (linkMatch) {
                        return (
                          <a
                            key={i}
                            href={linkMatch[2]}
                            className="text-primary hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {linkMatch[1]}
                          </a>
                        )
                      }
                      return part
                    })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom CSS for animations */}
      <style jsx global>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        @keyframes liquid-1 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          50% {
            transform: translate(100px, 50px) rotate(180deg);
          }
        }

        @keyframes liquid-2 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          50% {
            transform: translate(-80px, -60px) rotate(-180deg);
          }
        }

        @keyframes liquid-3 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          50% {
            transform: translate(60px, -40px) rotate(90deg);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animate-liquid-1 {
          animation: liquid-1 15s ease-in-out infinite;
        }

        .animate-liquid-2 {
          animation: liquid-2 18s ease-in-out infinite;
        }

        .animate-liquid-3 {
          animation: liquid-3 20s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 200ms;
        }

        .animation-delay-400 {
          animation-delay: 400ms;
        }

        .animation-delay-600 {
          animation-delay: 600ms;
        }

        .animation-delay-800 {
          animation-delay: 800ms;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}
