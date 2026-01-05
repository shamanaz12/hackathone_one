// Utility functions for text selection
class TextSelectionUtil {
  // Get the currently selected text
  static getSelectedText() {
    return window.getSelection ? window.getSelection().toString().trim() : '';
  }

  // Get the element containing the selection
  static getSelectionContainer() {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      return selection.getRangeAt(0).commonAncestorContainer;
    }
    return null;
  }

  // Check if the selection is valid for our purposes
  static isValidSelection() {
    const selectedText = this.getSelectedText();
    return selectedText.length > 0 && selectedText.length < 10000; // Limit to 10k characters
  }

  // Copy selected text to clipboard
  static async copyToClipboard() {
    const selectedText = this.getSelectedText();
    if (selectedText) {
      try {
        await navigator.clipboard.writeText(selectedText);
        return true;
      } catch (err) {
        console.error('Failed to copy text: ', err);
        return false;
      }
    }
    return false;
  }

  // Create a context menu for selected text (simplified implementation)
  static showContextMenu(callback) {
    const selectedText = this.getSelectedText();
    if (selectedText && this.isValidSelection()) {
      // In a real implementation, you would show a context menu
      // For now, we'll just call the callback with the selected text
      callback(selectedText);
    }
  }

  // Highlight selected text (for visual feedback)
  static highlightSelection() {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const newNode = document.createElement('span');
      newNode.style.backgroundColor = 'yellow';
      newNode.style.padding = '1px';
      
      range.surroundContents(newNode);
    }
  }

  // Remove highlights
  static removeHighlights() {
    const highlighted = document.querySelectorAll('span[style*="background-color: yellow"]');
    highlighted.forEach(span => {
      const parent = span.parentNode;
      while (span.firstChild) {
        parent.insertBefore(span.firstChild, span);
      }
      parent.removeChild(span);
    });
  }
}

// Event listener for text selection
class TextSelectionListener {
  constructor(onSelectionCallback) {
    this.onSelectionCallback = onSelectionCallback;
    this.timeoutId = null;
    this.init();
  }

  init() {
    document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    document.addEventListener('keyup', (e) => {
      if (e.key === 'c' && (e.ctrlKey || e.metaKey)) {
        // Handle Ctrl+C or Cmd+C
        this.handleCopyEvent();
      }
    });
  }

  handleMouseUp() {
    // Use setTimeout to ensure the selection is complete
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    
    this.timeoutId = setTimeout(() => {
      const selectedText = TextSelectionUtil.getSelectedText();
      if (selectedText && TextSelectionUtil.isValidSelection()) {
        // Call the callback with the selected text
        this.onSelectionCallback(selectedText);
      }
    }, 100); // Small delay to ensure selection is complete
  }

  handleCopyEvent() {
    // This could be used to handle copy events specifically
    // For now, we'll just log it
    console.log('Copy event detected');
  }

  destroy() {
    document.removeEventListener('mouseup', this.handleMouseUp.bind(this));
  }
}

export { TextSelectionUtil, TextSelectionListener };