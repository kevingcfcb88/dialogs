export interface DialogLine {
  id: string;
  characterId: number;
  text: string;
  order: number;
  sceneId: string;
}

export interface Character {
  id: number;
  name: string;
  lineCount: number;
}

export interface SceneData {
  id: string;
  name: string;
  characters: Character[];
  dialogLines: DialogLine[];
}

export interface VoicePreference {
  characterId: number;
  voiceName: string;
}

export interface SavedDialog {
  id: string;
  name: string;
  content: string;
  scenes: SceneData[];
  lastModified: string;
  voicePreferences: VoicePreference[];
  isDeletable?: boolean; // false for default dialogs that cannot be deleted
}

export interface RoundResult {
  characterId: number;
  lineIndex: number;
  duration: number; // in milliseconds
  timestamp: Date;
}

export interface DialogSessionState {
  dialogs: SavedDialog[];
  currentDialog: SavedDialog | null;
}
