# SoraLink Router Design Guidelines

## Design Approach: Cyberpunk/Anime Fusion

Drawing inspiration from cyberpunk aesthetics (Blade Runner, Ghost in the Shell, Cyberpunk 2077) and anime visual language. This creates a high-energy, futuristic interface with neon accents, glowing elements, and dynamic compositions that communicate cutting-edge technology.

**Core Principles:**
- High contrast neon on dark backgrounds
- Glowing borders and holographic effects
- Grid-based backgrounds with animated elements
- Bold, geometric typography
- Layered depth with transparency and blur effects

## Typography

**Primary Font:** Orbitron or Exo 2 (futuristic, geometric)
**Secondary Font:** Rajdhani or Chakra Petch (clean, technical)

**Hierarchy:**
- Hero headline: 4xl-6xl, font-bold, uppercase tracking-wider
- Section titles: 3xl-4xl, font-bold, with neon glow text-shadow
- Feature cards: xl-2xl, font-semibold
- Body text: base-lg, font-normal, line-height relaxed
- Technical labels: sm-base, uppercase, tracking-wide, font-medium

## Layout System

**Spacing Units:** Tailwind 4, 8, 12, 16, 24, 32 for consistent rhythm

**Container Strategy:**
- Full-width dark background sections with grid patterns
- Content containers: max-w-7xl for primary content
- Feature grids: 3-column on desktop (lg:grid-cols-3), 1-column mobile
- Asymmetric layouts for visual interest

**Section Structure:**
- Hero: Full viewport (100vh) with animated background
- Features: Multi-column grid with 6 feature cards (2 rows × 3 columns desktop)
- About/Technical: 2-column split (visual + content)
- Statistics: 4-column grid for metrics
- CTA: Centered with surrounding visual elements

## Component Library

**Navigation:**
- Fixed header with transparent-to-solid transition on scroll
- Neon accent underline for active items
- Glowing logo with pulse animation
- Mobile: Full-screen overlay menu with slide-in animation

**Buttons:**
- Primary: Solid neon background with holographic border gradient, scale-on-hover
- Secondary: Transparent with neon border, fill-on-hover
- All buttons: Sharp geometric corners or slight bevels, uppercase text
- Glow effect intensifies on hover

**Feature Cards:**
- Dark background (bg-black/80 or bg-gray-900/90)
- Neon border (1-2px) in electric blue/magenta/cyan
- Hover: Lift effect (translate-y), border glow intensifies, subtle tilt
- Icon at top with neon glow effect
- Title with gradient text effect
- Description in muted cyan/gray text

**Grid Background:**
- Repeating dot or line grid pattern
- Animated scanlines moving vertically
- Glowing accent lines that pulse
- Layered with transparency over dark base

**Glowing Elements:**
- Text shadows for neon glow: 0 0 10px, 0 0 20px, 0 0 30px in accent color
- Border glow: box-shadow with multiple layers in matching color
- Pulsing animation (2-3s duration, subtle opacity change)

## Animations

**Scroll Animations:**
- Fade-in + slide-up for text sections (stagger children by 100ms)
- Scale-in for cards (from 0.95 to 1)
- Parallax effect on background elements (slower scroll rate)
- Number counters animating up for statistics

**Page Transitions:**
- Exit: Fade out + slide left (300ms)
- Enter: Fade in + slide right (300ms)
- Alternative: Glitch effect with color channel separation

**Hover States:**
- Buttons: Scale 1.05, glow intensifies, background gradient shift
- Cards: Translate-y -8px, border glow spreads, slight rotation (1-2deg)
- Links: Neon underline expands from center

**Background Animations:**
- Floating particles/orbs moving slowly
- Grid lines pulsing sequentially
- Gradient background subtle shift (hue rotation)

## Images

**Hero Section:**
Large background image depicting abstract digital networks, blockchain connections, or cyberpunk cityscape with neon lights. Image should be dark with cyan/magenta accents to maintain contrast with neon UI elements. Apply subtle motion blur or parallax movement. Overlay with dark gradient (top-to-bottom) for text readability.

**Feature Section Icons:**
Custom geometric icons for each feature with neon glow effects - circuit board patterns, network nodes, shield shapes, code brackets - all in matching neon color scheme.

**About Section Visual:**
Animated visualization of cross-chain routing - abstract representation of multiple blockchain networks connecting through SoraLink Router node, rendered as glowing pathways and nodes.

**Accent Graphics:**
Scattered throughout: hexagonal patterns, circuit traces, holographic geometric shapes (wireframe pyramids, floating cubes) as decorative elements that reinforce the cyberpunk aesthetic.