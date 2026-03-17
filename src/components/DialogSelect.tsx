import { useState, useEffect } from 'react';
import { loadDialogs, deleteDialog } from '../utils';
import type { SavedDialog } from '../types';
import DialogUpload from './DialogUpload';
import './DialogSelect.css';

interface DialogSelectProps {
  onDialogSelected: (dialog: SavedDialog) => void;
  onCreateNew: () => void;
}

export default function DialogSelect({ onDialogSelected, onCreateNew }: DialogSelectProps) {
  const [dialogs, setDialogs] = useState<SavedDialog[]>([]);
  const [editingDialog, setEditingDialog] = useState<SavedDialog | null>(null);

  useEffect(() => {
    const saved = loadDialogs();
    setDialogs(saved);
  }, []);

  const handleDelete = (id: string, isDeletable: boolean = true) => {
    if (!isDeletable) {
      alert('This is a default dialog and cannot be deleted.');
      return;
    }
    if (confirm('Delete this dialog?')) {
      deleteDialog(id);
      setDialogs(dialogs.filter(d => d.id !== id));
    }
  };

  const handleEditComplete = () => {
    setEditingDialog(null);
    const saved = loadDialogs();
    setDialogs(saved);
  };

  if (editingDialog) {
    return (
      <DialogUpload
        editDialog={editingDialog}
        onDialogCreated={handleEditComplete}
      />
    );
  }

  return (
    <div className="dialog-select">
      <h2>My Dialogs</h2>

      {dialogs.length === 0 ? (
        <p className="no-dialogs">No dialogs saved yet. Create one to get started!</p>
      ) : (
        <div className="dialogs-list">
          {dialogs.map(dialog => {
            const uniqueCharacterIds = new Set<number>();
            dialog.scenes.forEach(scene => {
              scene.characters.forEach(char => {
                uniqueCharacterIds.add(char.id);
              });
            });
            return (
            <div key={dialog.id} className="dialog-card">
              <h3>{dialog.name}</h3>
              <p className="dialog-stats">
                {dialog.scenes.length} scene(s) | {' '}
                {uniqueCharacterIds.size} character(s)
              </p>
              <div className="dialog-actions">
                <button 
                  className="btn-primary"
                  onClick={() => onDialogSelected(dialog)}
                >
                  Practice
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => setEditingDialog(dialog)}
                >
                  Edit
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => handleDelete(dialog.id, dialog.isDeletable !== false)}
                  disabled={dialog.isDeletable === false}
                  title={dialog.isDeletable === false ? "This is a default dialog and cannot be deleted" : "Delete this dialog"}
                >
                  Delete
                </button>
              </div>
            </div>
            );
          })}
        </div>
      )}

      <button className="btn-primary" onClick={onCreateNew}>
        Create New Dialog
      </button>
    </div>
  );
}
