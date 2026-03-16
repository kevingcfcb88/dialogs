import type { SavedDialog, SceneData, DialogLine, Character } from './types';

// Text-to-Speech utilities using Web Speech API
export const speak = (text: string, rate: number = 1, voiceName?: string): Promise<void> => {
  return new Promise((resolve) => {
    // Set a timeout fallback - ensure promise doesn't resolve instantly
    // This helps with browsers like Brave where speech might not work
    // but promise resolves anyway
    const timeoutDuration = Math.max(1000, (text.length / 5) * 1000); // at least 1 second, or based on text length
    const fallbackTimeout = setTimeout(() => {
      console.warn('Speech timeout reached, continuing to next line');
      resolve();
    }, timeoutDuration);
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    
    if (voiceName) {
      // Get voices multiple times as some browsers (Brave) have timing issues
      let voices = window.speechSynthesis.getVoices();
      // Try again if voices are empty (for Brave/other browsers with delayed loading)
      if (voices.length === 0) {
        // Small synchronous call to trigger voice loading
        window.speechSynthesis.getVoices();
        voices = window.speechSynthesis.getVoices();
      }
      
      const selectedVoice = voices.find(v => v.name === voiceName);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }
    
    utterance.onend = () => {
      clearTimeout(fallbackTimeout);
      resolve();
    };
    utterance.onerror = (error) => {
      // Log error for debugging but still resolve to continue practice
      console.warn('Speech synthesis error:', error);
      clearTimeout(fallbackTimeout);
      resolve();
    };
    window.speechSynthesis.speak(utterance);
  });
};

export const stopSpeech = (): void => {
  window.speechSynthesis.cancel();
};

// Get available voices for TTS
export const getAvailableVoices = (): SpeechSynthesisVoice[] => {
  // For browsers that don't have voices immediately available (like Brave)
  // we need to ensure voices are loaded
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    // Request voice list again if empty - some browsers need this
    // This should trigger the voiceschanged event if voices aren't loaded yet
    window.speechSynthesis.getVoices();
  }
  return voices;
};

// Parse dialog from raw text format with multi-scene support
// Expected format:
// [Scene Name] (lines in brackets are scene headers)
// Character Name: Line of dialog
// Character Name: Another line (can span multiple physical lines)
// Continuation lines without "Character:" prefix are appended to previous character's dialog
export const parseDialogFromText = (text: string): {
  scenes: SceneData[];
  allCharacters: Map<number, Character>;
} => {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line);
  const globalCharacterMap = new Map<string, number>();
  const globalCharacterDetails = new Map<number, Character>();
  const scenes: SceneData[] = [];

  let currentSceneName = '';
  let currentSceneId = '';
  let sceneCounter = 0;
  let characterCounter = 0;
  let lineOrder = 0;
  let currentCharacterId: number | null = null;
  let currentDialogText: string[] = [];
  let currentSceneCharacterMap = new Map<string, number>();
  let currentSceneCharacterDetails = new Map<number, { name: string; lines: string[] }>();
  let currentSceneDialogLines: DialogLine[] = [];

  const isSceneHeader = (line: string): boolean => {
    // Scene headers must be in brackets: [Scene Name]
    return line.startsWith('[') && line.endsWith(']');
  };

  const finishScene = () => {
    if (currentCharacterId !== null && currentDialogText.length > 0) {
      const text = currentDialogText.join(' ').trim();
      currentSceneDialogLines.push({
        id: `${currentSceneId}-line-${lineOrder}`,
        characterId: currentCharacterId,
        text,
        order: lineOrder,
        sceneId: currentSceneId,
      });
      const charDetail = currentSceneCharacterDetails.get(currentCharacterId);
      if (charDetail) {
        charDetail.lines.push(text);
      }
      lineOrder++;
    }
    currentDialogText = [];
    currentCharacterId = null;

    if (currentSceneDialogLines.length > 0) {
      const sceneCharacters: Character[] = Array.from(currentSceneCharacterMap.entries()).map(([_, charId]) => {
        const charDetail = globalCharacterDetails.get(charId);
        return {
          id: charId,
          name: charDetail?.name || '',
          lineCount: charDetail?.lineCount || 0,
        };
      });

      scenes.push({
        id: currentSceneId,
        name: currentSceneName,
        characters: sceneCharacters,
        dialogLines: currentSceneDialogLines,
      });

      currentSceneCharacterMap = new Map();
      currentSceneCharacterDetails = new Map();
      currentSceneDialogLines = [];
    }
  };

  lines.forEach((line) => {
    if (isSceneHeader(line)) {
      finishScene();
      currentSceneName = line.replace(/^\[|\]$/g, '').trim();
      sceneCounter++;
      currentSceneId = `scene-${sceneCounter}`;
      lineOrder = 0;
      currentCharacterId = null;
      currentDialogText = [];
    } else {
      const match = line.match(/^(.+?):\s*(.+)$/);

      if (match) {
        if (currentCharacterId !== null && currentDialogText.length > 0) {
          const text = currentDialogText.join(' ').trim();
          currentSceneDialogLines.push({
            id: `${currentSceneId}-line-${lineOrder}`,
            characterId: currentCharacterId,
            text,
            order: lineOrder,
            sceneId: currentSceneId,
          });
          const charDetail = currentSceneCharacterDetails.get(currentCharacterId);
          if (charDetail) {
            charDetail.lines.push(text);
          }
          lineOrder++;
        }

        const characterName = match[1].trim();
        const dialogText = match[2].trim();

        if (!globalCharacterMap.has(characterName)) {
          globalCharacterMap.set(characterName, characterCounter);
          globalCharacterDetails.set(characterCounter, { id: characterCounter, name: characterName, lineCount: 0 });
          characterCounter++;
        }

        currentCharacterId = globalCharacterMap.get(characterName)!;
        
        if (!currentSceneCharacterMap.has(characterName)) {
          currentSceneCharacterMap.set(characterName, currentCharacterId);
          currentSceneCharacterDetails.set(currentCharacterId, { name: characterName, lines: [] });
        }

        currentDialogText = [dialogText];
      } else if (line && currentCharacterId !== null) {
        currentDialogText.push(line);
      }
    }
  });

  finishScene();

  // Count total lines per character globally
  scenes.forEach(scene => {
    scene.dialogLines.forEach(line => {
      const charDetails = globalCharacterDetails.get(line.characterId);
      if (charDetails) {
        charDetails.lineCount++;
      }
    });
  });

  return { scenes, allCharacters: globalCharacterDetails };
};

// Get all unique characters across all scenes
export const getAllCharactersFromDialog = (dialog: SavedDialog): Character[] => {
  const charMap = new Map<number, Character>();
  dialog.scenes.forEach(scene => {
    scene.characters.forEach(char => {
      if (!charMap.has(char.id)) {
        charMap.set(char.id, char);
      }
    });
  });
  return Array.from(charMap.values());
};

// Get flat list of all dialog lines across all scenes
export const getFlatDialogLines = (scenes: SceneData[]): DialogLine[] => {
  const allLines: DialogLine[] = [];
  scenes.forEach(scene => {
    allLines.push(...scene.dialogLines);
  });
  return allLines;
};

// Local storage utilities with session isolation
const getSessionId = (): string => {
  let sessionId = localStorage.getItem('dialog_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('dialog_session_id', sessionId);
  }
  return sessionId;
};

const getDialogsKey = (): string => {
  return `dialogs_${getSessionId()}`;
};

export const saveDialog = (dialog: SavedDialog): void => {
  const key = getDialogsKey();
  const dialogs = JSON.parse(localStorage.getItem(key) || '[]') as SavedDialog[];
  const index = dialogs.findIndex((d: SavedDialog) => d.id === dialog.id);
  if (index >= 0) {
    dialogs[index] = dialog;
  } else {
    dialogs.push(dialog);
  }
  localStorage.setItem(key, JSON.stringify(dialogs));
};

export const loadDialogs = (): SavedDialog[] => {
  const key = getDialogsKey();
  return JSON.parse(localStorage.getItem(key) || '[]') as SavedDialog[];
};

export const deleteDialog = (dialogId: string): void => {
  const key = getDialogsKey();
  const dialogs = JSON.parse(localStorage.getItem(key) || '[]') as SavedDialog[];
  const filtered = dialogs.filter((d: SavedDialog) => d.id !== dialogId);
  localStorage.setItem(key, JSON.stringify(filtered));
};
