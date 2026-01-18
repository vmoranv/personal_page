# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Interactive 3D holographic particle system with hand gesture control. Built with React 19, TypeScript, Vite, and Three.js. Features a "Golden Core" aesthetic inspired by Mind Stone/Ultron visuals, with gesture-based UI navigation and internationalization.

## Commands

```bash
pnpm dev      # Start development server with HMR
pnpm build    # TypeScript check + production build
pnpm lint     # Run ESLint
pnpm preview  # Preview production build
```

## Technology Stack

- **React 19** with TypeScript and SWC
- **Vite 7** as build tool
- **Three.js** via @react-three/fiber, @react-three/drei, @react-three/postprocessing
- **Hand tracking**: TensorFlow.js + MediaPipe Hands + fingerpose
- **i18next** + react-i18next for i18n (en/zh locales)
- **Tailwind CSS v4** with CSS-based theme configuration
- **pnpm** as package manager

## Architecture

```
src/
├── components/
│   ├── 3d/           # Three.js components
│   │   ├── HolographicCore.tsx  # Particle system with GLSL shaders
│   │   ├── Scene.tsx            # Canvas + post-processing
│   │   └── shaders.ts           # Vertex/fragment shaders
│   └── ui/           # UI overlay components
│       ├── WebcamPreview.tsx    # Camera feed with hand skeleton
│       ├── GestureIndicator.tsx # Gesture state display
│       ├── NavigationBar.tsx    # Page navigation
│       └── LanguageSwitcher.tsx
├── contexts/
│   ├── GestureContext.tsx       # MediaPipe + fingerpose gesture provider
│   └── NavigationContext.tsx    # Gesture-driven page navigation
├── hooks/
│   └── useSettings.ts           # Loads config from settings.json
├── i18n/                        # i18next setup
├── pages/                       # Page components (Home, About, Projects, Contact)
├── types/                       # TypeScript types + fingerpose.d.ts
└── utils/
    └── gestures.ts              # Custom gesture definitions for fingerpose
```

## Configuration

All runtime config is externalized to `public/settings.json`:
- Particle system settings (count, colors, shells, bloom)
- Gesture thresholds (pinch, spread, chaos)
- Physics parameters (scale, transition speed)
- Camera settings
- Page-to-gesture mappings

Theme colors are defined in `src/index.css` using Tailwind v4's `@theme` directive and CSS custom properties, allowing Three.js shaders to read colors from CSS.

## Gesture System

Uses MediaPipe Hands for hand landmark detection, fingerpose for gesture recognition:
- **Pinch** (thumb-index close): Condense particle sphere
- **Spread** (thumb-index far): Expand sphere
- **Chaos mode** (max spread): Brownian motion destabilization
- **Peace/Thumbs up/OK/Point**: Navigate between pages (hold ~1s to trigger)

## Key Patterns

- All particle animation runs in GLSL shaders for performance
- Gesture state is smoothed using exponential moving average
- React contexts provide gesture and navigation state to all components
- Settings hook provides fallback defaults if settings.json fails to load
