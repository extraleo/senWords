export interface LookupResult {
  definition: string;
  translation: string;
}

export async function lookupWord(word: string): Promise<LookupResult> {
  const dictionaryUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  const translationUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|zh-CN`;

  const fetchDictionary = async () => {
    try {
      const res = await fetch(dictionaryUrl);
      if (!res.ok) return 'Definition not found.';
      const data = await res.json();
      return data[0]?.meanings[0]?.definitions[0]?.definition || 'Definition not found.';
    } catch (e) {
      return 'Definition not found.';
    }
  };

  const fetchTranslation = async () => {
    try {
      const res = await fetch(translationUrl);
      if (!res.ok) return 'Translation not found.';
      const data = await res.json();
      return data.responseData?.translatedText || 'Translation not found.';
    } catch (e) {
      return 'Translation not found.';
    }
  };

  const [definition, translation] = await Promise.all([
    fetchDictionary(),
    fetchTranslation()
  ]);

  return { definition, translation };
}