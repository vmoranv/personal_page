# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio/page built with React 19, TypeScript, and Vite. Features planned include 3D interactive elements (Three.js), hand gesture recognition (TensorFlow.js + MediaPipe), and internationalization (i18next).

## Commands

```bash
pnpm dev      # Start development server with HMR
pnpm build    # TypeScript check + production build
pnpm lint     # Run ESLint
pnpm preview  # Preview production build
```

## Technology Stack

- **React 19** with TypeScript and SWC for fast compilation
- **Vite 7** as build tool
- **Three.js** via @react-three/fiber and @react-three/drei for 3D graphics
- **TensorFlow.js** with hand-pose-detection and fingerpose for gesture recognition
- **i18next** + react-i18next for internationalization
- **Tailwind CSS** (available, not yet configured)
- **pnpm** as package manager

## Architecture

Entry points:
- `index.html` → `src/main.tsx` → `src/App.tsx`

The project uses ESLint flat config format (ESLint 9+) with TypeScript and React plugins.
