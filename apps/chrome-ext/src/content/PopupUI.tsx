import React, { useState, useEffect } from 'react';

interface PopupUIProps {
  word: string;
  context: string;
  onClose: () => void;
}

export const PopupUI: React.FC<PopupUIProps> = ({ word, context, onClose }) => {
  const [definition, setDefinition] = useState<string>('');
  const [translation, setTranslation] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string>('');

  useEffect(() => {
    const fetchWordData = async () => {
      setLoading(true);
      try {
        const response = await chrome.runtime.sendMessage({
          type: 'LOOKUP_WORD',
          payload: { word }
        });
        
        if (response && response.success) {
          setDefinition(response.data.definition);
          setTranslation(response.data.translation);
        } else {
          setDefinition('Error fetching definition.');
          setTranslation('Error fetching translation.');
        }
      } catch (error) {
        setDefinition('Network error.');
        setTranslation('Network error.');
      } finally {
        setLoading(false);
      }
    };

    fetchWordData();
  }, [word]);

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage('');
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SAVE_WORD',
        payload: {
          word,
          definition,
          translation,
          context,
          url: window.location.href,
          timestamp: new Date().toISOString()
        }
      });

      if (response && response.success) {
        setSaveMessage('Saved successfully!');
        setTimeout(() => onClose(), 1500);
      } else {
        setSaveMessage(`Error: ${response?.error || 'Failed to save'}`);
        setSaving(false);
      }
    } catch (error: any) {
      setSaveMessage(`Error: ${error.message}`);
      setSaving(false);
    }
  };

  return (
    <div className="fixed z-[9999] top-4 right-4 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4 font-sans text-gray-800">
      <div className="flex justify-between items-start mb-3">
        <h2 className="text-xl font-bold text-gray-900 m-0">{word}</h2>
        <button 
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
          disabled={saving}
        >
          ✕
        </button>
      </div>
      
      {loading ? (
        <div className="py-4 text-center text-gray-500">Loading...</div>
      ) : (
        <div className="space-y-3">
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Definition</span>
            <p className="text-sm mt-1 mb-0">{definition}</p>
          </div>
          
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Translation</span>
            <p className="text-sm mt-1 mb-0">{translation}</p>
          </div>
          
          <button 
            onClick={handleSave}
            disabled={saving}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors cursor-pointer border-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {saving ? 'Saving...' : 'Save to SenWords'}
          </button>
          
          {saveMessage && (
            <div className={`text-xs text-center mt-2 ${saveMessage.includes('Error') ? 'text-red-500' : 'text-green-500'}`}>
              {saveMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
};