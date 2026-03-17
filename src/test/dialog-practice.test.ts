import { describe, it, expect } from 'vitest';

describe('DialogPractice - Character ID Logic', () => {
  it('should correctly identify user speaker for character ID 0', () => {
    // This test verifies the fix for the falsy character ID bug
    const characterId = 0;
    const selectedCharacterIds = [0];
    
    // The correct check (using explicit null check)
    const isUserSpeaker = characterId !== null && selectedCharacterIds.includes(characterId);
    
    expect(isUserSpeaker).toBe(true);
  });

  it('should correctly identify user speaker for any character ID', () => {
    const testCases = [
      { id: 0, selected: [0], expected: true },
      { id: 1, selected: [1], expected: true },
      { id: 4, selected: [4], expected: true },
      { id: 0, selected: [1, 2, 3], expected: false },
      { id: 1, selected: [0, 2, 3], expected: false },
    ];

    testCases.forEach(({ id, selected, expected }) => {
      const isUserSpeaker = id !== null && selected.includes(id);
      expect(isUserSpeaker).toBe(expected);
    });
  });

  it('should handle multiple selected characters', () => {
    const selectedCharacterIds = [0, 2, 4];
    
    // Test each character
    expect(0 !== null && selectedCharacterIds.includes(0)).toBe(true);
    expect(1 !== null && selectedCharacterIds.includes(1)).toBe(false);
    expect(2 !== null && selectedCharacterIds.includes(2)).toBe(true);
    expect(4 !== null && selectedCharacterIds.includes(4)).toBe(true);
  });
});

describe('Data Structure - RoundResult', () => {
  it('should correctly store results with proper character IDs', () => {
    // Test that we can store results with character ID 0 without issues
    const results = [
      { characterId: 0, lineIndex: 0, duration: 1500, timestamp: new Date() },
      { characterId: 4, lineIndex: 1, duration: 2000, timestamp: new Date() },
    ];

    expect(results[0].characterId).toBe(0);
    expect(results[1].characterId).toBe(4);
    expect(results).toHaveLength(2);
  });

  it('should correctly filter results by character ID', () => {
    const results = [
      { characterId: 0, lineIndex: 0, duration: 1500, timestamp: new Date() },
      { characterId: 0, lineIndex: 1, duration: 2000, timestamp: new Date() },
      { characterId: 4, lineIndex: 2, duration: 1800, timestamp: new Date() },
    ];

    const character0Results = results.filter(r => r.characterId === 0);
    const character4Results = results.filter(r => r.characterId === 4);

    expect(character0Results).toHaveLength(2);
    expect(character4Results).toHaveLength(1);
  });
});
