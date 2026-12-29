# Portfolio Redesign - Blue/Green Design System

## Color Palette (refined from Shutterstock reference)

### Primary Blues
- Ice Blue: #D9EFF7 (lightest accent)
- Powder Blue: #B8DCEB (light accent)
- Sky Blue: #8FC8E0 (medium accent)
- Deep Teal: #244B50 (dark accent, text)

### Primary Greens
- Soft Mint: #D5F0E3 (lightest accent)
- Sage Green: #A9D6C2 (light accent)
- Seafoam: #83CBB5 (medium accent)
- Emerald: #4DB88C (CTA, highlights)

### Neutrals
- Background: #F5FAFA (soft off-white)
- Surface: #FFFFFF (pure white)
- Surface Elevated: #EDF5F5 (subtle elevation)
- Text Primary: #1A2E30 (deep teal near-black)
- Text Secondary: #4A6A6D (muted teal)
- Text Muted: #8BA9AC (light teal)
- Border: #D1E4E6 (subtle borders)

### Gradients
- Primary: linear-gradient(135deg, #D9EFF7 0%, #D5F0E3 100%)
- Accent: linear-gradient(135deg, #8FC8E0 0%, #83CBB5 100%)
- Deep: linear-gradient(135deg, #244B50 0%, #3A7D7B 100%)
- Hero: radial-gradient(ellipse at center, #D9EFF7 0%, #D5F0E3 50%, #F5FAFA 100%)

## Typography
- Display: Space Grotesk (already loaded)
- Sans: Inter (already loaded)
- Mono: JetBrains Mono (already loaded)

## Spacing Scale
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px
- 3xl: 64px
- 4xl: 96px

## Border Radius
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px
- 2xl: 32px
- full: 9999px

## Shadows
- subtle: 0 1px 3px rgba(36, 75, 80, 0.05)
- soft: 0 4px 20px rgba(36, 75, 80, 0.08)
- medium: 0 8px 40px rgba(36, 75, 80, 0.12)
- large: 0 20px 60px rgba(36, 75, 80, 0.15)
- glow: 0 0 60px rgba(131, 203, 181, 0.3)

## Animation Tokens
- ease-out: cubic-bezier(0.22, 1, 0.36, 1)
- ease-in-out: cubic-bezier(0.4, 0, 0.2, 1)
- spring: cubic-bezier(0.34, 1.56, 0.64, 1)
- duration-fast: 200ms
- duration-normal: 400ms
- duration-slow: 600ms
- duration-slower: 800ms

## Component Architecture

### 1. Hero Section
- Oversized typography with character-based reveal
- Ambient gradient orbs (blue/green)
- Floating decorative elements
- Premium CTA buttons with magnetic hover
- Three.js scene integration (preserved)

### 2. Projects Section (Signature Interaction)
- 4 cards stacked on left initially
- Pin section on scroll
- Cards spread horizontally with staggered timing
- Rotation correction, scale, opacity transitions
- Smooth release to next section

### 3. About Section
- Editorial layout with asymmetrical composition
- Animated focus areas and tech badges
- Soft gradient accents

### 4. Skills/Bento Section
- Creative canvas-inspired grid
- Interactive visual elements
- Hover depth effects

### 5. GitHub Activity Section
- Refined heatmap with blue/green palette
- Animated cell reveals

### 6. Contact Section
- Large expressive typography
- Premium form with animated states
- Soft gradient canvas

### 7. Navigation & Footer
- Glassmorphism nav with scroll state
- Magnetic hover links
- Watermark footer

## Implementation Order
1. globals.css - Design system tokens
2. Hero.tsx - Complete redesign
3. Projects.tsx - Refine horizontal spread animation
4. About.tsx - Editorial redesign
5. Bento.tsx - Canvas-inspired redesign
6. GitHubHeatmap.tsx - Color palette update
7. Contact.tsx - Premium redesign
8. Navbar.tsx - Glassmorphism + magnetic
9. Footer.tsx - Refined watermark
10. TechMarquee.tsx - Color update
11. SectionHeading.tsx - Typography refinement