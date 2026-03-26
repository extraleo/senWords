export class AuthService {
  static async getAuthToken(interactive: boolean = true): Promise<string> {
    return new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ interactive }, (token) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message || 'Authentication failed'));
          return;
        }
        if (!token) {
          reject(new Error('No token obtained'));
          return;
        }
        // Use type assertion to handle the string return type since it returns a token object now or token string depending on Chrome types version
        resolve(token as unknown as string);
      });
    });
  }

  static async removeCachedAuthToken(token: string): Promise<void> {
    return new Promise((resolve) => {
      chrome.identity.removeCachedAuthToken({ token }, () => {
        resolve();
      });
    });
  }
}