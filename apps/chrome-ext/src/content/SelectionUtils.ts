export function getSelectionText(selection: Selection | null): string {
  if (!selection) return '';
  return selection.toString().trim();
}

export function getSelectionContext(selection: Selection | null): string {
  if (!selection || selection.rangeCount === 0) return '';
  
  const node = selection.anchorNode;
  if (!node) return '';

  // Get the parent element's text content as a simple context
  // A more advanced implementation would look for sentence boundaries (. ! ?)
  const parentElement = node.nodeType === Node.TEXT_NODE ? node.parentElement : node as HTMLElement;
  
  if (parentElement) {
    // Basic sentence extraction logic
    const text = parentElement.textContent || '';
    // Find the sentence containing the word.
    // For simplicity in this early stage, return the block of text.
    // We can refine sentence boundary detection later if needed.
    return text.trim();
  }
  
  return node.textContent?.trim() || '';
}