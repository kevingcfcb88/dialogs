import type { RoundResult, SavedDialog } from '../types';
import './ResultsScreen.css';

interface ResultsScreenProps {
  results: RoundResult[];
  dialog: SavedDialog;
  onPracticeAgain: () => void;
}

export default function ResultsScreen({ results, dialog, onPracticeAgain }: ResultsScreenProps) {
  // Get character name by ID
  const getCharacterName = (characterId: number): string => {
    for (const scene of dialog.scenes) {
      const character = scene.characters.find(c => c.id === characterId);
      if (character) {
        return character.name;
      }
    }
    return `Character ${characterId + 1}`;
  };

  const formatTime = (ms: number) => {
    const seconds = Math.round(ms / 1000);
    return `${seconds}s`;
  };

  const getStats = () => {
    if (results.length === 0) return { total: 0, average: 0 };
    
    const total = results.reduce((sum, r) => sum + r.duration, 0);
    const average = Math.round(total / results.length);
    
    return { total, average };
  };

  const stats = getStats();

  const groupByCharacter = () => {
    const grouped = new Map<number, RoundResult[]>();
    results.forEach(r => {
      if (!grouped.has(r.characterId)) {
        grouped.set(r.characterId, []);
      }
      grouped.get(r.characterId)!.push(r);
    });
    return grouped;
  };

  const characterStats = groupByCharacter();

  return (
    <div className="results-screen">
      <h2>Practice Complete!</h2>

      <div className="results-summary">
        <div className="stat-box">
          <div className="stat-value">{results.length}</div>
          <div className="stat-label">Lines Spoken</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{formatTime(stats.total)}</div>
          <div className="stat-label">Total Time</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{formatTime(stats.average)}</div>
          <div className="stat-label">Avg per Line</div>
        </div>
      </div>

      {characterStats.size > 0 && (
        <div className="results-breakdown">
          <h3>Per-Character Stats</h3>
          {Array.from(characterStats.entries()).map(([charId, charResults]) => {
            const charTotal = charResults.reduce((sum, r) => sum + r.duration, 0);
            const charAvg = Math.round(charTotal / charResults.length);
            return (
              <div key={charId} className="character-results">
                <strong>{getCharacterName(charId)}</strong>
                <ul>
                  <li>{charResults.length} lines</li>
                  <li>Total: {formatTime(charTotal)}</li>
                  <li>Average: {formatTime(charAvg)}</li>
                </ul>
              </div>
            );
          })}
        </div>
      )}

      <div className="results-table">
        <table>
          <thead>
            <tr>
              <th>Line #</th>
              <th>Character</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result, index) => (
              <tr key={index}>
                <td>#{result.lineIndex + 1}</td>
                <td>{getCharacterName(result.characterId)}</td>
                <td>{formatTime(result.duration)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="results-actions">
        <button className="btn-primary" onClick={onPracticeAgain}>
          Practice Again
        </button>
      </div>
    </div>
  );
}
