import { describe, it, expect, vi, beforeEach } from 'vitest';
import { lookupWord } from '../src/background/WordLookupService';

describe('WordLookupService', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  it('should fetch definition and translation', async () => {
    // Mock the global fetch
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ meanings: [{ definitions: [{ definition: 'A greeting' }] }] }]
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ responseData: { translatedText: '你好' } })
      });

    vi.stubGlobal('fetch', fetchMock);

    const result = await lookupWord('hello');

    expect(result.definition).toBe('A greeting');
    expect(result.translation).toBe('你好');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('should handle errors gracefully', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network error'));
    vi.stubGlobal('fetch', fetchMock);

    const result = await lookupWord('unknownword');

    expect(result.definition).toBe('Definition not found.');
    expect(result.translation).toBe('Translation not found.');
  });
});