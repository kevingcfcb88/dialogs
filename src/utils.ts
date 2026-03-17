import type { SavedDialog, SceneData, DialogLine, Character } from './types';

// Default dialog that cannot be deleted - always appears first
const DEFAULT_DIALOG_CONTENT = `[Scene 1 - Friends Arrive for Lunch]
Student 1: Welcome to my house, friends! I live in india, and I am very happy that you came to visit me today. My family prepared a special lunch because we love sharing food with our guests. Please come and sit at the table and get ready to try some delicious food.
Student 2: Thank you for inviting us! I am from England, and I was very curious to see how people eat in india. Everything smells amazing, and the table looks full of interesting dishes. I think this will be a very special lunch.
Student 3: Yes, it looks wonderful! I am from China and I really enjoy learning about food from other cultures. In my house we eat many different dishes, but this food looks very new and exciting to me.
Student 4: Hello everyone! I am from Mexico, and in my country we also love to share meals with friends and family. We eat many tasty foods like tacos, rice, beans, and soup. Sometimes we use tortillas to hold the food, so we don't always need forks.
Student 5: And I am from Italy! In my country we eat pasta, pizza, bread, and many delicious sauces. Food is very important for our families because we love sitting together, talking, laughing, and enjoying long meals together.
[Scene 2 - Looking for Utensils]
Student 2: Wait a minute...Iam looking around the table, but I don't see any forks or knives. Are they in the kitchen or maybe in a drawer somewhere?
Student 3: I was thinking the same thing. I don't see chopsticks either. In my house we always use chopsticks when we eat rice or noodles, so this feels a little strange to me.
Student 4: In Mexico we usually use spoons or forks, especially when we eat rice or soup. I am looking everywhere on the table, but I really cannot find anything.
Student 5: In Italy we almost always use a fork, especially when we eat pasta. I think my fork is missing today, and I don't know how I will eat spaghetti without it!
Student 1: (smiling) That is because in India we usually eat with our hands. We use our fingers like a spoon and gently pick up the food. It is a very common tradition in many homes.
Student 2: Really? With our hands? That sounds very interesting... but also a little scary for me. I hope I don't drop everything on the table.
Student 3: 1 have always used chopsticks to eat my food. Using my hands feels very new and unusual to me, but I am willing to try it.
Student 4: 1 am a little nervous. What if the rice falls everywhere? My mom always tells me to be careful at the table.
Student 5: And what if I drop food on my shirt? If my mom sees that, she will definitely ask many questions!
Student 1: Don't worry, everyone. I will show you how to do it step by step. After a little practice, you will see that it is not so difficult.
[Scene 3 - Learning the New Way]
Student 1: First, take a small amount of rice and food with your fingers like this. Then gently move your hand toward your mouth. Try not to take too much food at the same time.
Student 2: Okay, I will try carefully. Hmm... this is harder than I thought. The rice keeps falling back onto my plate instead of going into my mouth!
Student 3: Let me try too. Oh no! My rice didn't go to my mouth... it went back to the table. I think the rice wants to stay on the plate!
Student 4: Wait, I think I can do it.. oh... never mind. Now the rice is on the floor. I think the rice likes the floor more than my mouth.
Student 5: Look at us! We are trying so hard to eat lunch, but we are making a big mess everywhere.
Student 1: (laughing) It's okay! Everyone makes mistakes the first time. When I was little, I dropped food many times too.
Student 2: Let me try again slowly. I will take only a little rice this time and concentrate very carefully.
Student 3: Hey! I did it! I finally ate the rice with my hand without dropping it. I feel very proud right now.
Student 4: Wow, you are learning fast. Let me try again too. This time I will be very careful.
Student 5: Oh! I did it as well! This is actually fun. I think I am starting to understand how it works.
[Scene 4 - Funny Moments at the Table]
Student 2: Oh no... I think I took too much food this time. My mouth is very full and I cannot talk very well.
Student 3: (laughing) Your cheeks look like a hamster storing food for the winter!
Student 4: Careful! If you laugh too much, the rice might fly across the table and land on someone else's plate.
Student 5: Imagine if the rice starts flying like tiny rockets all over the room!
Student 1: (laughing) That would be a very strange lunch, and we would have to clean the whole room afterward.
Student 2: 1 am trying to eat slowly now, but the food is so delicious that I want to try everything on the table
Student 3: Yes, it really tastes great. I like the spices and the different flavors in each dish.
Student 4: This bread reminds me a little of tortillas in Mexico. It feels familiar, but also a little different.
Student 5: And the spices are very interesting. In Italy we also love strong flavors in our food.
[Scene 5 - Sharing Cultures]
Student 1: I am very happy that you like the food. Every country has its own traditions and special ways of eating meals.
Student 2: In England we usually use forks and knives for most meals, especially when we eat meat or vegetables.
Student 3: In China we use chopsticks to pick up food from our bowls. It takes practice, but it becomes easy with time.
Student 4: In Mexico we use forks and spoons, but sometimes we also use tortillas to hold food like tacos or burritos.
Student 5: In Italy we use forks for pasta and sometimes share big dishes in the middle of the table so everyone can take some food.
Student 1: Even though our traditions are different, food helps people come together and become friends.
Student 2: Yes, sharing meals helps us learn about other cultures.
Student 3: And we can discover new foods and new ways of eating.
Student 4: And we can also laugh together when funny things happen at the table.
Student 5: Yes, especially when the rice tries to escape from our plates!
[Scene 6 - The Lesson]
Student 1: Today we learned something very important about food and culture.
Student 2: People in different countries eat in many different ways.
Student 3: Some people use chopsticks to eat their meals.
Student 4: Some people use forks, knives, or spoons.
Student 5: And some people use their hands, like in India.
Student 1: But the most important thing is sharing food and enjoying time with friends.
Student 2: Thank you for inviting us to your house and teaching us something new.
Student 3: Today was fun and very interesting.
Student 4: 1 leamed something about another culture.
Student 5: And I also laughed a lot during lunch.
All: Let's enjoy food together and leam from each other!`;

export const getDefaultDialog = (): SavedDialog => {
  const { scenes } = parseDialogFromText(DEFAULT_DIALOG_CONTENT);
  return {
    id: 'default-eating-food',
    name: "Let's Act It Out! - Eating Food",
    content: DEFAULT_DIALOG_CONTENT,
    scenes,
    lastModified: new Date().toISOString(),
    voicePreferences: [],
    isDeletable: false,
  };
};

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
  const dialogs = JSON.parse(localStorage.getItem(key) || '[]') as SavedDialog[];
  
  // Always include the default dialog first if not already in the list
  const defaultDialog = getDefaultDialog();
  const hasDefault = dialogs.some((d: SavedDialog) => d.id === defaultDialog.id);
  
  if (!hasDefault) {
    dialogs.unshift(defaultDialog);
  } else {
    // Ensure default dialog is first
    const filtered = dialogs.filter((d: SavedDialog) => d.id !== defaultDialog.id);
    dialogs.length = 0;
    dialogs.push(defaultDialog, ...filtered);
  }
  
  return dialogs;
};

export const deleteDialog = (dialogId: string): void => {
  // Prevent deletion of non-deletable dialogs (like the default dialog)
  if (dialogId === 'default-eating-food') {
    console.warn('Cannot delete the default dialog');
    return;
  }
  
  const key = getDialogsKey();
  const dialogs = JSON.parse(localStorage.getItem(key) || '[]') as SavedDialog[];
  const filtered = dialogs.filter((d: SavedDialog) => d.id !== dialogId);
  localStorage.setItem(key, JSON.stringify(filtered));
};
