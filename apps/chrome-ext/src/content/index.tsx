import { createRoot, Root } from 'react-dom/client';
import { getSelectionText, getSelectionContext } from './SelectionUtils';
import { PopupUI } from './PopupUI';
// @ts-expect-error: Vite inline import for raw CSS
import tailwindStyles from './styles.css?inline';

console.log('SenWords Content Script Loaded');

let popupContainer: HTMLElement | null = null;
let root: Root | null = null;

function removePopup() {
  if (root) {
    root.unmount();
    root = null;
  }
  if (popupContainer && popupContainer.parentNode) {
    popupContainer.parentNode.removeChild(popupContainer);
    popupContainer = null;
  }
}

document.addEventListener('mouseup', () => {
  // Give a tiny delay to ensure selection is finalized
  setTimeout(() => {
    const selection = window.getSelection();
    const selectedText = getSelectionText(selection);

    if (selectedText.length > 0) {
      removePopup(); // Remove any existing popup

      const context = getSelectionContext(selection);
      
      popupContainer = document.createElement('div');
      popupContainer.id = 'senwords-extension-root';
      document.body.appendChild(popupContainer);

      const shadowRoot = popupContainer.attachShadow({ mode: 'open' });
      
      // Inject Tailwind CSS
      const styleElement = document.createElement('style');
      styleElement.textContent = tailwindStyles;
      shadowRoot.appendChild(styleElement);

      const reactRootElement = document.createElement('div');
      shadowRoot.appendChild(reactRootElement);

      root = createRoot(reactRootElement);
      root.render(
        <PopupUI 
          word={selectedText} 
          context={context} 
          onClose={removePopup} 
        />
      );
    }
  }, 10);
});

// Dismiss popup on outside click
document.addEventListener('mousedown', (e) => {
  if (popupContainer && !popupContainer.contains(e.target as Node)) {
    removePopup();
  }
});

// Dismiss popup on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    removePopup();
  }
});