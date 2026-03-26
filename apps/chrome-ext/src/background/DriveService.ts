export interface SavedWord {
  word: string;
  definition: string;
  translation: string;
  context: string;
  url: string;
  timestamp: string;
}

const FILE_NAME = 'senwords.json';

export async function saveWordToDrive(token: string, newWord: SavedWord): Promise<boolean> {
  try {
    // 1. Check if the file exists in the appDataFolder
    const searchUrl = new URL('https://www.googleapis.com/drive/v3/files');
    searchUrl.searchParams.append('q', `name='${FILE_NAME}'`);
    searchUrl.searchParams.append('spaces', 'appDataFolder');
    searchUrl.searchParams.append('fields', 'files(id)');

    const searchRes = await fetch(searchUrl.toString(), {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!searchRes.ok) {
      if (searchRes.status === 401) {
          throw new Error('Unauthorized');
      }
      throw new Error(`Drive search failed: ${searchRes.status}`);
    }

    const searchData = await searchRes.json();
    const files = searchData.files;

    let fileId: string;
    let existingWords: SavedWord[] = [];

    if (files && files.length > 0) {
      // 2. File exists, download its contents
      fileId = files[0].id;
      const downloadRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (downloadRes.ok) {
          try {
              existingWords = await downloadRes.json();
          } catch(e) {
              console.warn("Failed to parse existing words, starting fresh.");
              existingWords = [];
          }
      }
      
      // Update words
      existingWords.push(newWord);

      // 3. Update the file
      const updateRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(existingWords, null, 2)
      });
      
      return updateRes.ok;

    } else {
      // 2b. File does not exist, create a new one
      existingWords = [newWord];
      
      const metadata = {
        name: FILE_NAME,
        parents: ['appDataFolder']
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', new Blob([JSON.stringify(existingWords, null, 2)], { type: 'application/json' }));

      const createRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: form
      });

      return createRes.ok;
    }
  } catch (error) {
    console.error('Error saving to Drive:', error);
    if (error instanceof Error && error.message === 'Unauthorized') {
        throw error;
    }
    return false;
  }
}