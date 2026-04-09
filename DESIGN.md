# Design Brief: AI-Assisted Smart Product Finder

## Purpose
Smart ecommerce platform where users discover products via traditional search or AI-powered chatbot suggestions. Context: Shopping exploration, product discovery, trust-building.

## Tone & Differentiation
Contemporary, refined minimalism with strategic teal accents. AI-first UX — chatbot is a first-class citizen. Product-focused, trustworthy, accessible.

## Palette (OKLCH)
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Primary (Teal) | 54 18 267 | 68 14 262 | CTAs, highlights, chatbot icon |
| Secondary (Neutral) | 95 0 0 | 20 0 0 | Container backgrounds |
| Accent (Purple) | 60 16 261 | 72 16 264 | Hover states, badges |
| Destructive | 55 22 25 | 65 19 22 | Alerts, delete actions |
| Foreground | 18 0 0 | 96 0 0 | Text, borders |

## Typography
- **Display**: Space Grotesk (geometric, modern, product-focused headlines)
- **Body**: DM Sans (clean, readable, professional)
- **Mono**: System monospace (prices, specs)

## Elevation & Depth
- Card: subtle 1px shadow for definition
- Elevated: medium 10px shadow for hero/modals
- Hover: deep 20px shadow for interactive elements
- Light background (98%) for main, cards at 100%, secondary sections at 92%

## Structural Zones
| Zone | Treatment | Purpose |
|------|-----------|---------|
| Header | bg-card, border-b, sticky | Brand, nav, search |
| Hero | bg-secondary, subtle overlay | Featured products, call-to-action |
| Content | bg-background | Main product grid |
| Footer | bg-muted/40, border-t | Links, info |
| Chatbot | Fixed bottom-right, shadow-elevated | AI assistant entry point |

## Spacing & Rhythm
- Padding: 1rem (cards), 1.5rem (sections), 2rem (pages)
- Gap: 1rem (grid), 0.5rem (compact lists)
- Border-radius: 12px (default), 8px (inputs), 16px (hero overlays)
- Rhythm: alternating muted/background sections for visual breaks

## Component Patterns
- **Product cards**: Image + name + price + rating + category badge, shadow-card on hover → shadow-hover
- **Buttons**: Primary (teal bg, white text) for CTAs, secondary for alternate actions
- **Badges**: Small, muted background, accent foreground text
- **Search**: Full-width input in header, rounded-lg, border-input
- **Chatbot**: Floating rounded-full icon, 64px, shadow-elevated, animation-float

## Motion & Interaction
- Fade-in on load (0.5s ease-out)
- Smooth transitions (0.3s cubic-bezier) for color, shadow, transform
- Float animation on chatbot (3s infinite, subtle Y-axis)
- Hover scale on product cards (scale-105)

## Constraints
- Max container width: 1400px
- Responsive: mobile-first, sm: 640px, md: 768px, lg: 1024px
- Light + dark mode supported, intentionally designed for both
- No gradients (except subtle overlays in hero)
- Accessibility: WCAG AA+ contrast, focus states on all interactive elements

## Signature Detail
Teal accent on interactive elements + floating chatbot creates distinctive AI-first identity. Product cards elevate on hover with extended shadow — tactile, responsive feedback.
