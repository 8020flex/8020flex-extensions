/**
 * Hero Landing Page Extension - Type Definitions
 */

export interface QuickLink {
  title: string
  description?: string
  icon?: string
  href: string
}

export interface HeroLandingConfig {
  hero_title: string
  hero_subtitle: string
  background_variant: 'aurora' | 'mesh' | 'solid' | 'liquid'
  show_search: boolean
  show_announcements: boolean
  announcement_content: string
  quick_links: QuickLink[]
  liquid_glass_enabled: boolean
  accent_color: string
}

export interface HeroLandingPageProps {
  config: HeroLandingConfig
  userName?: string
  onSearch?: (query: string) => void
  onNavigate?: (href: string) => void
}
