import { useState, useMemo, useEffect } from 'react';
import { getAvailableVoices, saveDialog, speak } from '../utils';
import type { SavedDialog, SceneData } from '../types';
import './CharacterSelector.css';

interface CharacterSelectorProps {
  scene: SceneData[];
  dialog: SavedDialog;
  onCharactersSelected: (ids: number[], updatedDialog: SavedDialog) => void;
  onBack: () => void;
}

export default function CharacterSelector({ scene, dialog, onCharactersSelected, onBack }: CharacterSelectorProps) {
  // Get all unique characters across selected scenes
  const allCharacters = useMemo(() => {
    const charMap = new Map<number, { id: number; name: string; lineCount: number }>();
    scene.forEach(s => {
      s.characters.forEach(char => {
        if (!charMap.has(char.id)) {
          charMap.set(char.id, { ...char, lineCount: 0 });
        }
        const current = charMap.get(char.id)!;
        current.lineCount += s.dialogLines.filter(l => l.characterId === char.id).length;
      });
    });
    return Array.from(charMap.values());
  }, [scene]);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicePreferences, setVoicePreferences] = useState<Map<number, string>>(
    new Map(dialog.voicePreferences.map(vp => [vp.characterId, vp.voiceName]))
  );

  useEffect(() => {
    // Load voices - may need to wait for voiceschanged event
    const loadVoices = () => {
      const availableVoices = getAvailableVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
      }
    };
    
    // Try immediately
    loadVoices();
    
    // Also listen for voiceschanged event (fires when voices are loaded)
    window.speechSynthesis.onvoiceschanged = loadVoices;
    
    // Also try after a small delay in case voices are loading
    const delay = setTimeout(loadVoices, 500);
    
    return () => {
      clearTimeout(delay);
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const handleToggle = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleVoiceChange = (characterId: number, voiceName: string) => {
    const newPrefs = new Map(voicePreferences);
    newPrefs.set(characterId, voiceName);
    setVoicePreferences(newPrefs);
  };

  const handleContinue = () => {
    if (selectedIds.size === 0) {
      alert('Please select at least one character to speak as');
      return;
    }

    // Save voice preferences to dialog - save ALL character voice preferences
    const allCharacterIds = new Set<number>();
    dialog.scenes.forEach(scene => {
      scene.characters.forEach(char => {
        allCharacterIds.add(char.id);
      });
    });
    
    const voicePrefsToSave = Array.from(allCharacterIds).map(characterId => ({
      characterId,
      voiceName: voicePreferences.get(characterId) || '',
    }));
    
    const updatedDialog = {
      ...dialog,
      voicePreferences: voicePrefsToSave,
    };
    saveDialog(updatedDialog);

    onCharactersSelected(Array.from(selectedIds), updatedDialog);
  };

  return (
    <div className="character-selector">
      <h2>Choose Your Character(s)</h2>
      <p className="subtitle">Select which character(s) you'll speak as</p>

      <div className="characters-grid">
        {allCharacters.map(char => (
          <div key={char.id} className="character-item">
            <label className="character-card">
              <input
                type="checkbox"
                checked={selectedIds.has(char.id)}
                onChange={() => handleToggle(char.id)}
              />
              <div className="char-info">
                <strong>{char.name}</strong>
                <p className="line-count">{char.lineCount} line{char.lineCount !== 1 ? 's' : ''}</p>
              </div>
            </label>

            {!selectedIds.has(char.id) && (
              <div className="voice-selector">
                <label htmlFor={`voice-${char.id}`}>Voice:</label>
                <div className="voice-selector-row">
                  <select
                    id={`voice-${char.id}`}
                    value={voicePreferences.get(char.id) || ''}
                    onChange={(e) => handleVoiceChange(char.id, e.target.value)}
                  >
                    <option value="">Default voice</option>
                    {voices.map((voice, idx) => (
                      <option key={idx} value={voice.name}>
                        {voice.name} {voice.lang ? `(${voice.lang})` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn-test-voice"
                    onClick={() => speak('This is a test. 1,2,3', 1, voicePreferences.get(char.id) || undefined)}
                    title="Test this voice"
                  >
                    Test
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="button-group">
        <button className="btn-secondary" onClick={onBack}>Back</button>
        <button className="btn-primary" onClick={handleContinue}>Start Practice</button>
      </div>
    </div>
  );
}
