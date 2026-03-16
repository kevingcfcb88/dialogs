# Dialog Practice App - Development Guide

## Project Overview

A React + TypeScript web application that helps users practice dialogue speaking skills. The app features:

- Dialog upload and parsing from plain text
- Multi-character support with automatic character selection
- Browser Text-to-Speech (TTS) for audio playback
- Optional subtitle display
- Timing tracking for each user line
- Results dashboard with performance analytics
- Fully responsive design with mobile support

## Tech Stack

- **Frontend Framework**: React 19 with TypeScript
- **Build Tool**: Vite (fast development & optimized builds)
- **Styling**: CSS3 with modern responsive design
- **Speech**: Web Speech API (built-in browser API)
- **Deployment**: Vercel-ready

## Project Structure

```
src/
├── components/                 # React components
│   ├── DialogUpload.tsx       # Dialog input & parsing
│   ├── DialogUpload.css
│   ├── CharacterSelector.tsx  # Character selection UI
│   ├── CharacterSelector.css
│   ├── DialogPractice.tsx     # Main practice interface
│   ├── DialogPractice.css
│   ├── ResultsScreen.tsx      # Results & analytics
│   └── ResultsScreen.css
├── types.ts                    # TypeScript interfaces
├── utils.ts                    # Utility functions (TTS, parsing)
├── App.tsx                     # Main app orchestration
├── App.css
├── main.tsx                    # Entry point
└── index.css                   # Global styles
```

## Key Components

### DialogUpload

- Accepts raw text dialog in format: `Character Name: Their line`
- Validates minimum 2 characters requirement
- Parses and creates scene structure
- Transitions to CharacterSelector

### CharacterSelector

- Displays all characters with line counts
- User selects their character
- Shows visual breakdown of dialog distribution

### DialogPractice

- Main practice interface with auto-play
- Plays other characters' lines via TTS
- Shows speaker info and optional subtitles
- Timer tracks duration of each user line
- "Done Speaking" button advances to next line
- Toggle text display (disabled by default)

### ResultsScreen

- Displays practice statistics
- Shows timing for each line
- Calculates totals and averages
- "Practice Again" button resets to upload screen

## Development Workflow

### Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Key Files to Modify

- **Dialog Format**: Edit in `utils.ts` - `parseDialogFromText()` function
- **Component Styling**: Each component has its own CSS file
- **Types**: Add new interfaces in `types.ts`
- **Utilities**: Helper functions in `utils.ts`

## Important Patterns

### Type Safety

- Use TypeScript interfaces for all data structures
- Import types with `type` keyword (required by strict mode)
- Example: `import type { Scene } from '../types'`

### Component State Management

- App.tsx manages global state using discriminated unions
- Each screen is a state in the AppState type
- Navigation changes state type, triggering component swaps

### TTS Implementation

- Uses Web Speech API via `window.speechSynthesis`
- Promise-based wrapper in `utils.ts`
- Handles speech completion and errors

### Timing Tracking

- Start time captured when user line begins
- Duration calculated when user clicks "Done Speaking"
- Stored in RoundResult array for final display

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from directory
vercel
```

Or connect GitHub repo to Vercel for automatic deployments.

### Manual Deployment

```bash
npm run build
# Deploy the 'dist' folder to your hosting
```

## Browser Compatibility

- **Recommended**: Chrome/Edge (best TTS quality)
- **Good**: Firefox, Safari
- **Note**: iOS 14.5+ required for Safari

## Common Issues & Solutions

### Build Fails with CSS Error

- Check that CSS files have valid syntax
- Ensure no orphaned property declarations
- All selectors must be properly formed

### TTS Not Working

- Check browser permissions
- Verify `window.speechSynthesis` is available
- Different browsers have different TTS voices

### Timer Appears Frozen

- Ensure component re-renders (check React DevTools)
- Verify interval is being set in useEffect
- Check that interval is cleared on unmount

## Future Enhancements

- Multiple scenes in one session
- Audio file upload (instead of TTS)
- Recording & playback of user's own voice
- Export results to CSV
- Dark mode support
- Multi-language support
- Practice presets/templates

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes, commit
git add .
git commit -m "Description of changes"

# Push to remote
git push origin feature/your-feature

# Create Pull Request on GitHub
```

## Code Style Guidelines

- Use PascalCase for React components
- Use camelCase for functions and variables
- Keep components focused and single-responsibility
- Add comments for complex logic
- TypeScript prevents many errors - use strict typing

## Performance Considerations

- Components are lightweight
- CSS animations use GPU-accelerated properties
- No unnecessary re-renders (React DevTools Profiler)
- Build output optimized by Vite (tree-shaking enabled)

## Maintenance

- Keep dependencies updated: `npm update`
- Run TypeScript check: `npm run build`
- Check for linting issues: `npm run lint`
- Monitor browser compatibility

## Support & Contact

For questions about the app architecture, features, or deployment, refer to the README.md or review specific component documentation.
