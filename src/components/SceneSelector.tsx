import { useState } from 'react';
import type { SavedDialog, SceneData } from '../types';
import './SceneSelector.css';

interface SceneSelectorProps {
  dialog: SavedDialog;
  onScenesSelected: (scenes: SceneData[]) => void;
  onBack: () => void;
}

export default function SceneSelector({ dialog, onScenesSelected, onBack }: SceneSelectorProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleToggle = (sceneId: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(sceneId)) {
      newSelected.delete(sceneId);
    } else {
      newSelected.add(sceneId);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    setSelectedIds(new Set(dialog.scenes.map(s => s.id)));
  };

  const handleUnselectAll = () => {
    setSelectedIds(new Set());
  };

  const handleContinue = () => {
    if (selectedIds.size === 0) {
      alert('Please select at least one scene');
      return;
    }
    const selected = dialog.scenes.filter(s => selectedIds.has(s.id));
    onScenesSelected(selected);
  };

  return (
    <div className="scene-selector">
      <h2>Select Scenes to Practice</h2>
      
      <div className="scenes-list">
        {dialog.scenes.map(scene => (
          <label key={scene.id} className="scene-item">
            <input
              type="checkbox"
              checked={selectedIds.has(scene.id)}
              onChange={() => handleToggle(scene.id)}
            />
            <div className="scene-info">
              <strong>{scene.name}</strong>
              <p>{scene.characters.length} characters | {scene.dialogLines.length} lines</p>
            </div>
          </label>
        ))}
      </div>

      <div className="scene-controls">
        <button className="btn-tertiary" onClick={handleSelectAll}>Select All</button>
        <button className="btn-tertiary" onClick={handleUnselectAll}>Unselect All</button>
      </div>

      <div className="button-group">
        <button className="btn-secondary" onClick={onBack}>Back</button>
        <button className="btn-primary" onClick={handleContinue}>Continue</button>
      </div>
    </div>
  );
}
