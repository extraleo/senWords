import { describe, it, expect, vi, beforeEach } from 'vitest';
import { saveWordToDrive } from '../src/background/DriveService';

describe('DriveService', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  it('should create a new file if senwords.json does not exist', async () => {
    const fetchMock = vi.fn()
      // First call: search for file (returns empty)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ files: [] })
      })
      // Second call: create file
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'new-file-id' })
      });

    vi.stubGlobal('fetch', fetchMock);

    const result = await saveWordToDrive('test-token', {
      word: 'hello',
      definition: 'A greeting',
      translation: '你好',
      context: 'Hello world',
      url: 'https://example.com',
      timestamp: '2023-01-01T00:00:00Z'
    });

    expect(result).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    
    // Verify search query parameters
    const searchCallUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(searchCallUrl.searchParams.get('q')).toContain("name='senwords.json'");
    expect(searchCallUrl.searchParams.get('spaces')).toBe('appDataFolder');
  });
});