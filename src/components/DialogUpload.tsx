import { useState } from 'react';
import { parseDialogFromText, saveDialog } from '../utils';
import type { SavedDialog } from '../types';
import './DialogUpload.css';

interface DialogUploadProps {
  onDialogCreated: () => void;
  editDialog?: SavedDialog;
}

export default function DialogUpload({ onDialogCreated, editDialog }: DialogUploadProps) {
  const [dialogTitle, setDialogTitle] = useState(editDialog?.name || '');
  
  // Initialize scenes - extract content from fullContent for edit mode
  const initializeScenes = (): Array<{ name: string; content: string }> => {
    if (!editDialog) {
      return [{ name: 'Scene 1', content: '' }];
    }
    
    // For edit mode, extract scene content from the full content string
    const sceneLines = editDialog.content.split('\n');
    const scenesArray: Array<{ name: string; content: string }> = [];
    let currentSceneName = '';
    let currentSceneContent: string[] = [];
    
    sceneLines.forEach((line) => {
      // Check if this is a scene header (must be in brackets)
      const isHeader = line.trim().startsWith('[') && line.trim().endsWith(']');
      
      if (isHeader) {
        // Save previous scene if any
        if (currentSceneName && currentSceneContent.length > 0) {
          scenesArray.push({
            name: currentSceneName,
            content: currentSceneContent.join('\n').trim(),
          });
        }
        currentSceneName = line.replace(/^\[|\]$/g, '').trim();
        currentSceneContent = [];
      } else if (currentSceneName && line.trim()) {
        currentSceneContent.push(line);
      }
    });
    
    // Save the last scene
    if (currentSceneName && currentSceneContent.length > 0) {
      scenesArray.push({
        name: currentSceneName,
        content: currentSceneContent.join('\n').trim(),
      });
    }
    
    return scenesArray.length > 0 ? scenesArray : [{ name: 'Scene 1', content: '' }];
  };
  
  const [scenes, setScenes] = useState<Array<{ name: string; content: string }>>(
    initializeScenes()
  );
  const [error, setError] = useState('');

  const handleSceneNameChange = (index: number, name: string) => {
    const updated = [...scenes];
    updated[index].name = name;
    setScenes(updated);
  };

  const handleSceneContentChange = (index: number, content: string) => {
    const updated = [...scenes];
    updated[index].content = content;
    setScenes(updated);
  };

  const handleAddScene = () => {
    setScenes([...scenes, { name: `Scene ${scenes.length + 1}`, content: '' }]);
  };

  const handleRemoveScene = (index: number) => {
    if (scenes.length > 1) {
      setScenes(scenes.filter((_, i) => i !== index));
    }
  };

  const handleCreate = () => {
    if (!dialogTitle.trim()) {
      setError('Please enter a dialog title');
      return;
    }

    if (scenes.some(s => !s.name.trim())) {
      setError('All scenes must have a name');
      return;
    }

    if (scenes.some(s => !s.content.trim())) {
      setError('All scenes must have dialog content');
      return;
    }

    try {
      // Combine all scenes into one content string for parsing
      // Scene headers must be in brackets for proper parsing
      const fullContent = scenes
        .map((scene) => {
          return `[${scene.name}]\n${scene.content}`;
        })
        .join('\n\n');

      const { scenes: parsedScenes, allCharacters } = parseDialogFromText(fullContent);
      
      if (parsedScenes.length === 0) {
        setError('No dialog lines found. Check your format.');
        return;
      }

      // Check min 2 characters
      if (allCharacters.size < 2) {
        setError('Dialog must have at least 2 characters');
        return;
      }

      const dialog: SavedDialog = {
        id: editDialog?.id || `dialog_${Date.now()}`,
        name: dialogTitle.trim(),
        content: fullContent,
        scenes: parsedScenes,
        lastModified: new Date().toISOString(),
        voicePreferences: editDialog?.voicePreferences || [],
      };

      saveDialog(dialog);
      onDialogCreated();
    } catch (err) {
      setError('Error parsing dialog. Check format and try again.');
    }
  };

  return (
    <div className="dialog-upload">
      <div className="upload-form">
        <h2>{editDialog ? 'Edit Dialog' : 'Create New Dialog'}</h2>
        
        <div className="form-group">
          <label htmlFor="title">Dialog Title:</label>
          <input
            id="title"
            type="text"
            value={dialogTitle}
            onChange={(e) => setDialogTitle(e.target.value)}
            placeholder="e.g., Let's Act It Out! - Eating Food"
          />
        </div>

        <div className="scenes-editor">
          <h3>Scenes</h3>
          {scenes.map((scene, idx) => (
            <div key={idx} className="scene-editor">
              <div className="scene-header">
                <label htmlFor={`scene-name-${idx}`}>Scene Name:</label>
                <input
                  id={`scene-name-${idx}`}
                  type="text"
                  value={scene.name}
                  onChange={(e) => handleSceneNameChange(idx, e.target.value)}
                  placeholder="e.g., Scene 1 - Friends Arrive"
                />
                {scenes.length > 1 && (
                  <button
                    className="btn-remove-scene"
                    onClick={() => handleRemoveScene(idx)}
                  >
                    Remove
                  </button>
                )}
              </div>

              <label htmlFor={`scene-content-${idx}`}>Dialog Content:</label>
              <textarea
                id={`scene-content-${idx}`}
                value={scene.content}
                onChange={(e) => handleSceneContentChange(idx, e.target.value)}
                placeholder="Character Name: Their line"
                rows={8}
              />
            </div>
          ))}

          <button className="btn-add-scene" onClick={handleAddScene}>
            + Add Scene
          </button>
        </div>

        <div className="format-hint">
          <strong>Format:</strong>
          <pre>[Scene Name]
Student 1: Welcome to my house, friends!
Student 2: Thank you for inviting us!
Student 3: Yes, it looks wonderful!</pre>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="button-group">
          <button className="btn-primary" onClick={handleCreate}>
            {editDialog ? 'Update Dialog' : 'Create Dialog'}
          </button>
        </div>
      </div>
    </div>
  );
}
