import { useState } from 'react';
import type { SavedDialog, SceneData, RoundResult } from './types';
import DialogUpload from './components/DialogUpload.tsx';
import DialogSelect from './components/DialogSelect.tsx';
import SceneSelector from './components/SceneSelector.tsx';
import CharacterSelector from './components/CharacterSelector.tsx';
import DialogPractice from './components/DialogPractice.tsx';
import ResultsScreen from './components/ResultsScreen.tsx';
import './App.css';

type AppState = 
  | { screen: 'upload' }
  | { screen: 'dialogSelect' }
  | { screen: 'sceneSelect'; dialog: SavedDialog }
  | { screen: 'characterSelect'; dialog: SavedDialog; selectedScenes: SceneData[] }
  | { screen: 'practice'; dialog: SavedDialog; selectedScenes: SceneData[]; selectedCharacterIds: number[] }
  | { screen: 'results'; dialog: SavedDialog; results: any[] };

function App() {
  const [appState, setAppState] = useState<AppState>({ screen: 'dialogSelect' });

  return (
    <div className="app">
      <header className="app-header">
        <h1>Dialog Practice</h1>
      </header>

      <main className="app-main">
        {appState.screen === 'upload' && (
          <DialogUpload 
            onDialogCreated={() => setAppState({ screen: 'dialogSelect' })}
          />
        )}

        {appState.screen === 'dialogSelect' && (
          <DialogSelect 
            onDialogSelected={(dialog: SavedDialog) => setAppState({ screen: 'sceneSelect', dialog })}
            onCreateNew={() => setAppState({ screen: 'upload' })}
          />
        )}

        {appState.screen === 'sceneSelect' && (
          <SceneSelector 
            dialog={appState.dialog}
            onScenesSelected={(scenes: SceneData[]) => setAppState({ 
              screen: 'characterSelect', 
              dialog: appState.dialog,
              selectedScenes: scenes 
            })}
            onBack={() => setAppState({ screen: 'dialogSelect' })}
          />
        )}

        {appState.screen === 'characterSelect' && (
          <CharacterSelector 
            scene={appState.selectedScenes}
            dialog={appState.dialog}
            onCharactersSelected={(ids: number[], updatedDialog: SavedDialog) => setAppState({
              screen: 'practice',
              dialog: updatedDialog,
              selectedScenes: appState.selectedScenes,
              selectedCharacterIds: ids
            })}
            onBack={() => setAppState({ screen: 'sceneSelect', dialog: appState.dialog })}
          />
        )}

        {appState.screen === 'practice' && (
          <DialogPractice 
            dialog={appState.dialog}
            selectedScenes={appState.selectedScenes}
            selectedCharacterIds={appState.selectedCharacterIds}
            onPracticeComplete={(results: RoundResult[]) => setAppState({
              screen: 'results',
              dialog: appState.dialog,
              results
            })}
          />
        )}

        {appState.screen === 'results' && (
          <ResultsScreen 
            results={appState.results}
            dialog={appState.dialog}
            onPracticeAgain={() => setAppState({ screen: 'dialogSelect' })}
          />
        )}
      </main>
    </div>
  );
}

export default App;
