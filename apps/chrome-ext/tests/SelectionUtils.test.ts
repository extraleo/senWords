import { describe, it, expect } from 'vitest';
import { getSelectionText, getSelectionContext } from '../src/content/SelectionUtils';

describe('SelectionUtils', () => {
  it('getSelectionText should return trimmed text', () => {
    // Mock window.getSelection
    const mockSelection = {
      toString: () => '  hello  ',
      rangeCount: 1,
      getRangeAt: () => ({})
    } as unknown as Selection;
    
    expect(getSelectionText(mockSelection)).toBe('hello');
  });

  it('getSelectionContext should return surrounding sentence', () => {
    const textNode = document.createTextNode('This is a test sentence for the word hello world.');
    const range = document.createRange();
    range.setStart(textNode, 37); // Start of 'hello'
    range.setEnd(textNode, 42);   // End of 'hello'
    
    const mockSelection = {
      toString: () => 'hello',
      rangeCount: 1,
      getRangeAt: () => range,
      anchorNode: textNode
    } as unknown as Selection;

    // A simple sentence extractor might just return the text content of the parent node
    // Let's test a basic implementation first
    const context = getSelectionContext(mockSelection);
    expect(context).toContain('hello');
    expect(context).toBe('This is a test sentence for the word hello world.');
  });
});