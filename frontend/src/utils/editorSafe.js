// Editor safety utilities to prevent VS Code editor state errors
let isEditorSafe = false;

// Harden the editor state getter to prevent errors
export const hardenEditorStateGetter = () => {
  if (typeof window !== 'undefined' && window.monaco) {
    try {
      const originalGetCurrentActiveEditorState = window.monaco.editor?.getCurrentActiveEditorState;
      if (originalGetCurrentActiveEditorState) {
        window.monaco.editor.getCurrentActiveEditorState = function(...args) {
          try {
            return originalGetCurrentActiveEditorState.apply(this, args);
          } catch (error) {
            console.warn('Prevented editor state error:', error.message);
            return null;
          }
        };
      }
    } catch (error) {
      console.warn('Could not harden editor state getter:', error.message);
    }
  }
  isEditorSafe = true;
};

// Safe wrapper for getting active editor ID
export const getActiveEditorIdSafe = () => {
  if (!isEditorSafe) {
    hardenEditorStateGetter();
  }
  
  try {
    // Return a safe default if no editor is active
    return window.monaco?.editor?.getActiveCodeEditor?.()?.getId?.() || null;
  } catch (error) {
    console.warn('Safe editor ID getter prevented error:', error.message);
    return null;
  }
};

// Prevent common editor-related errors
export const preventEditorErrors = () => {
  if (typeof window !== 'undefined') {
    // Override potential error-prone methods
    const originalAddEventListener = document.addEventListener;
    document.addEventListener = function(type, listener, options) {
      if (type === 'keydown' || type === 'keyup') {
        const safeListener = function(event) {
          try {
            return listener(event);
          } catch (error) {
            if (error.message && error.message.includes('getCurrentActiveEditorState')) {
              console.warn('Prevented editor-related keyboard event error');
              return;
            }
            throw error;
          }
        };
        return originalAddEventListener.call(this, type, safeListener, options);
      }
      return originalAddEventListener.call(this, type, listener, options);
    };
  }
};

// Initialize safety measures
if (typeof window !== 'undefined') {
  preventEditorErrors();
}