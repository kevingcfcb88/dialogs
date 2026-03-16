# Dialog Practice App

A React + TypeScript web app for practicing dialogue speaking skills. Perfect for language learners, actors, or anyone who needs to practice speaking parts in a dialogue with audio support.

## Features

- **Dialog Upload**: Paste raw dialog text in a simple format
- **Character Selection**: Choose which character you'll be practicing
- **Audio Playback**: Browser Text-to-Speech for hearing other characters' lines
- **Live Subtitles**: Optional display of spoken text
- **Timing Tracking**: See how long each of your lines took
- **Results Dashboard**: Review your performance with detailed breakdowns
- **Responsive Design**: Works on desktop and mobile devices
- **Vercel Ready**: Deploy directly to Vercel

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

The optimized build will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## How to Use

### 1. Upload Dialog

Enter your dialog text using this format:

```
Character Name: Their first line
Character Name: Their second line
Other Character: Another line
```

Example:

```
John: Hello everyone!
Sarah: Hi John, how are you?
Mike: I'm doing great!
John: That's wonderful to hear!
```

### 2. Select Your Character

Choose which character you want to practice. The app shows how many lines each character has.

### 3. Practice

- **Listen**: Hear other characters' lines automatically
- **Read**: Toggle text display to read along (disabled by default)
- **Speak**: Click "Done Speaking" when you've finished your line
- **Track**: See elapsed time for each of your lines

### 4. Review Results

After completing the dialog:

- Total practice time
- Average time per line
- Completion statistics
- Detailed breakdown of each line's timing

## Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: CSS3 with responsive design
- **Speech**: Web Speech API (built-in)
- **Deployment**: Vercel-ready

## Browser Support

- Chrome/Edge (recommended for best TTS quality)
- Firefox
- Safari (iOS 14.5+)

## Deployment to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Or connect your GitHub repository to Vercel for automatic deployments.

## Dialog Format

The app parses dialog in a simple text format:

```
Character Name: Dialog line
Another Character: Their line
```

Key rules:

- One line per dialog entry
- Character name and dialog separated by `:`
- Each character can have multiple lines
- Works with any number of characters
- Minimum 2 characters required

## Development

### Project Structure

```
src/
├── components/          # React components
│   ├── DialogUpload.tsx
│   ├── CharacterSelector.tsx
│   ├── DialogPractice.tsx
│   └── ResultsScreen.tsx
├── types.ts            # TypeScript interfaces
├── utils.ts            # Utility functions
├── App.tsx             # Main app component
├── App.css
├── index.css
└── main.tsx
```

### Component Architecture

- **DialogUpload**: Handles dialog input and parsing
- **CharacterSelector**: Lets user choose their character
- **DialogPractice**: Main practice interface with audio/timer
- **ResultsScreen**: Shows practice results and statistics

## Features in Detail

### Text-to-Speech

Uses the Web Speech API for natural-sounding audio. Quality varies by browser:

- Chrome: Excellent
- Firefox: Good
- Safari: Good (iOS optimized)

### Timing Tracking

Each line you speak is timed from when you click "Ready" to when you click "Done Speaking":

- Precise millisecond tracking
- Individual line timing
- Average calculation
- Total session duration

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!
'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
globalIgnores(['dist']),
{
files: ['**/*.{ts,tsx}'],
extends: [
// Other configs...
// Enable lint rules for React
reactX.configs['recommended-typescript'],
// Enable lint rules for React DOM
reactDom.configs.recommended,
],
languageOptions: {
parserOptions: {
project: ['./tsconfig.node.json', './tsconfig.app.json'],
tsconfigRootDir: import.meta.dirname,
},
// other options...
},
},
])

```

```
