import { lookupWord } from './WordLookupService';
import { AuthService } from './AuthService';
import { saveWordToDrive } from './DriveService';

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === 'LOOKUP_WORD') {
    lookupWord(request.payload.word)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    
    return true;
  }

  if (request.type === 'SAVE_WORD') {
    const handleSave = async () => {
      try {
        let token = await AuthService.getAuthToken(true);
        try {
           await saveWordToDrive(token, request.payload);
        } catch (e: any) {
           if (e.message === 'Unauthorized') {
               await AuthService.removeCachedAuthToken(token);
               token = await AuthService.getAuthToken(true);
               await saveWordToDrive(token, request.payload);
           } else {
               throw e;
           }
        }
        sendResponse({ success: true });
      } catch (error: any) {
        sendResponse({ success: false, error: error.message });
      }
    };

    handleSave();
    return true;
  }
});