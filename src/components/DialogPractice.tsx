import { useState, useEffect, useRef } from 'react';
import { speak, stopSpeech, getFlatDialogLines } from '../utils';
import type { SavedDialog, SceneData, RoundResult } from '../types';
import './DialogPractice.css';

interface DialogPracticeProps {
  dialog: SavedDialog;
  selectedScenes: SceneData[];
  selectedCharacterIds: number[];
  onPracticeComplete: (results: RoundResult[]) => void;
}

export default function DialogPractice({
  dialog,
  selectedScenes,
  selectedCharacterIds,
  onPracticeComplete,
}: DialogPracticeProps) {
  // Flatten all dialog lines from selected scenes
  const allLines = getFlatDialogLines(selectedScenes);

  // Create scene index map for showing scene names
  const sceneMap = new Map<string, string>();
  selectedScenes.forEach(scene => {
    scene.dialogLines.forEach(line => {
      sceneMap.set(line.id, scene.name);
    });
  });

  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentSpeakerId, setCurrentSpeakerId] = useState<number | null>(null);
  const [showSubtitles, setShowSubtitles] = useState(false);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStartedSpeaking, setHasStartedSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const [elapsedTime, setElapsedTime] = useState(0);

  const startTimeRef = useRef(0);
  const speakerNameRef = useRef('');
  const sceneNameRef = useRef('');
  const timerIntervalRef = useRef<number | null>(null);
  const currentlySpeakingLineRef = useRef<number | null>(null);

  // Get current line and line info
  const currentLine = allLines[currentLineIndex] ?? null;
  const currentChar = currentLine 
    ? dialog.scenes.flatMap(s => s.characters).find(c => c.id === currentLine.characterId)
    : null;
  const isUserSpeaker = currentLine?.characterId && selectedCharacterIds.includes(currentLine.characterId);

  // Get voice preference for current character
  const getVoiceForCharacter = (characterId: number): string | undefined => {
    const preference = dialog.voicePreferences.find(vp => vp.characterId === characterId);
    // Only return voice name if it's not empty/default
    return preference?.voiceName && preference.voiceName !== '' ? preference.voiceName : undefined;
  };

  // Main practice effect: play next line
  useEffect(() => {
    // Don't proceed if user is currently speaking
    if (hasStartedSpeaking) return;

    if (currentLineIndex >= allLines.length) {
      // Practice complete
      onPracticeComplete(results);
      return;
    }

    if (!currentLine || !currentChar) {
      return;
    }

    // Prevent multiple speak() calls for the same line
    if (currentlySpeakingLineRef.current === currentLineIndex) {
      return;
    }

    if (isUserSpeaker) {
      // User needs to speak - wait for them to click "Ready"
      // Ensure any previous speech is stopped
      stopSpeech();
      currentlySpeakingLineRef.current = null;
      setCurrentSpeakerId(currentLine.characterId);
      speakerNameRef.current = currentChar.name;
      // Get scene name for display
      const currentScene = selectedScenes.find(s => s.dialogLines.some(l => l.id === currentLine.id));
      sceneNameRef.current = currentScene?.name || '';
      setIsPlaying(false);
    } else {
      // Auto-play other character
      // Mark this line as currently being spoken to prevent duplicate calls
      currentlySpeakingLineRef.current = currentLineIndex;
      
      // Stop any previous speech before starting new speech
      stopSpeech();
      setCurrentSpeakerId(null);
      setIsPlaying(true);
      const voiceName = getVoiceForCharacter(currentLine.characterId);
      speak(currentLine.text, speechRate, voiceName)
        .then(() => {
          setIsPlaying(false);
          currentlySpeakingLineRef.current = null;
          // Auto-advance after other character finishes
          // Use a small delay to ensure proper rendering
          setTimeout(() => {
            setCurrentLineIndex(currentIdx => currentIdx + 1);
          }, 50);
        })
        .catch(() => {
          setIsPlaying(false);
          currentlySpeakingLineRef.current = null;
          setTimeout(() => {
            setCurrentLineIndex(currentIdx => currentIdx + 1);
          }, 50);
        });
    }
  }, [currentLineIndex, isUserSpeaker, currentLine, currentChar, allLines.length, onPracticeComplete, results, hasStartedSpeaking, speechRate, selectedScenes, selectedCharacterIds, dialog]);

  const handleReadyToSpeak = () => {
    // Stop any currently playing speech
    stopSpeech();
    startTimeRef.current = Date.now();
    setElapsedTime(0);
    setHasStartedSpeaking(true);
  };

  // Timer effect: update elapsed time while speaking
  useEffect(() => {
    if (hasStartedSpeaking) {
      timerIntervalRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        setElapsedTime(Math.floor(elapsed / 1000));
      }, 100);
    } else {
      if (timerIntervalRef.current !== null) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }

    return () => {
      if (timerIntervalRef.current !== null) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [hasStartedSpeaking]);

  const handleUserDone = () => {
    if (currentSpeakerId === null || !currentLine) return;

    // Stop any lingering speech from previous character
    stopSpeech();
    
    const duration = Date.now() - startTimeRef.current;
    const result: RoundResult = {
      characterId: currentSpeakerId,
      lineIndex: currentLineIndex,
      duration,
      timestamp: new Date(),
    };
    setResults([...results, result]);

    // Advance to next line
    setCurrentSpeakerId(null);
    setHasStartedSpeaking(false);
    setCurrentLineIndex(currentLineIndex + 1);
  };

  const handleStop = () => {
    stopSpeech();
    setIsPlaying(false);
  };

  if (allLines.length === 0) {
    return (
      <div className="dialog-practice">
        <div className="no-content">
          <p>No dialog lines to practice</p>
        </div>
      </div>
    );
  }

  const progress = ((currentLineIndex + 1) / allLines.length) * 100;

  return (
    <div className="dialog-practice">
      <div className="practice-header">
        <h2>{dialog.name}</h2>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="progress-text">
          Line {currentLineIndex + 1} of {allLines.length}
        </p>
      </div>

      <div className="practice-content">
        <div className="speaker-section">
          {sceneNameRef.current && (
            <div className="scene-name">{sceneNameRef.current}</div>
          )}
          {currentChar && (
            <>
              <div className="speaker-name">{currentChar.name}</div>
              {showSubtitles && currentLine && (
                <div className="subtitle">{currentLine.text}</div>
              )}
            </>
          )}
        </div>

        {isUserSpeaker && currentSpeakerId !== null ? (
          <div className="user-speaking">
            {!hasStartedSpeaking ? (
              <>
                <p className="instruction">Your turn! Speak as <strong>{speakerNameRef.current}</strong></p>
                {showSubtitles && currentLine && (
                  <div className="line-text">{currentLine.text}</div>
                )}
                <button className="btn-ready" onClick={handleReadyToSpeak}>
                  Ready to Speak
                </button>
              </>
            ) : (
              <>
                <p className="instruction">Speaking...</p>
                <p className="timer-display">{elapsedTime}s</p>
                <button className="btn-done" onClick={handleUserDone}>
                  Done Speaking
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="other-speaking">
            {isPlaying ? (
              <>
                <p className="speaking">Speaking...</p>
                <button className="btn-stop" onClick={handleStop}>
                  Stop
                </button>
              </>
            ) : (
              <p className="waiting">Waiting for next line...</p>
            )}
          </div>
        )}

        <div className="practice-controls">
          <label>
            <input
              type="checkbox"
              checked={showSubtitles}
              onChange={(e) => setShowSubtitles(e.target.checked)}
            />
            Show Subtitles
          </label>
          <div className="speed-control">
            <label htmlFor="speed">TTS Speed:</label>
            <input
              id="speed"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
            />
            <span className="speed-value">{speechRate.toFixed(1)}x</span>
          </div>
        </div>
      </div>
    </div>
  );
}
