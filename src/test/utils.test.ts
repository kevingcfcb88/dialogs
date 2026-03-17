import { describe, it, expect } from 'vitest';
import { parseDialogFromText } from '../utils';

describe('parseDialogFromText', () => {
  it('should parse a simple dialog with one scene', () => {
    const text = `[Scene 1]
Student 1: Hello
Student 2: Hi there`;

    const { scenes, allCharacters } = parseDialogFromText(text);

    expect(scenes).toHaveLength(1);
    expect(scenes[0].name).toBe('Scene 1');
    expect(scenes[0].dialogLines).toHaveLength(2);
    expect(allCharacters.size).toBe(2);
  });

  it('should parse multiple scenes', () => {
    const text = `[Scene 1]
Student 1: Hello
[Scene 2]
Student 2: Goodbye`;

    const { scenes } = parseDialogFromText(text);

    expect(scenes).toHaveLength(2);
    expect(scenes[0].name).toBe('Scene 1');
    expect(scenes[1].name).toBe('Scene 2');
  });

  it('should handle multi-line dialog', () => {
    const text = `[Scene 1]
Student 1: Hello
this is the second line
Student 2: Reply`;

    const { scenes } = parseDialogFromText(text);

    expect(scenes[0].dialogLines).toHaveLength(2);
    expect(scenes[0].dialogLines[0].text).toContain('Hello');
    expect(scenes[0].dialogLines[0].text).toContain('this is the second line');
  });

  it('should assign character IDs consistently across scenes', () => {
    const text = `[Scene 1]
Student 1: Hello
[Scene 2]
Student 1: Goodbye`;

    const { allCharacters } = parseDialogFromText(text);

    expect(allCharacters.size).toBe(1);
    const char = Array.from(allCharacters.values())[0];
    expect(char.name).toBe('Student 1');
    expect(char.lineCount).toBe(2);
  });

  it('should count character IDs starting from 0', () => {
    const text = `[Scene 1]
Alice: First speaker
Bob: Second speaker`;

    const { allCharacters } = parseDialogFromText(text);

    const charArray = Array.from(allCharacters.entries()).sort((a, b) => a[0] - b[0]);
    expect(charArray[0][0]).toBe(0); // First character ID should be 0
    expect(charArray[1][0]).toBe(1); // Second character ID should be 1
  });

  it('should ignore empty lines', () => {
    const text = `[Scene 1]

Student 1: Hello

Student 2: Hi`;

    const { scenes } = parseDialogFromText(text);

    expect(scenes[0].dialogLines).toHaveLength(2);
  });

  it('should handle scene names with spaces and special characters', () => {
    const text = `[Scene 1 - Hello & Goodbye]
Student 1: Hello`;

    const { scenes } = parseDialogFromText(text);

    expect(scenes[0].name).toBe('Scene 1 - Hello & Goodbye');
  });

  it('should handle "All" as a character name', () => {
    const text = `[Scene 1]
All: Let's enjoy food together`;

    const { allCharacters } = parseDialogFromText(text);

    expect(allCharacters.size).toBe(1);
    const char = Array.from(allCharacters.values())[0];
    expect(char.name).toBe('All');
  });
});
