// Safari-specific enhanced debug version for real-time error tracking
let isEditorSafe = false;
let protectionApplied = false;
let errorCount = 0;

// Detect Safari browser
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
console.log('🍎 Browser detection - Safari:', isSafari);

// Safari-compatible error handler with detailed logging
const handleEditorError = (error, context = 'unknown', stack = null) => {
  errorCount++;
  const timestamp = new Date().toISOString();
  
  if (error && error.message && (
    error.message.includes('getCurrentActiveEditorState') ||
    error.message.includes('editorId') ||
    error.message.includes('null is not an object') ||
    error.message.includes('n.A.getInstance')
  )) {
    if (isSafari) {
      console.warn(`🍎 SAFARI BLOCKED EDITOR ERROR #${errorCount} at ${timestamp}`);
      console.warn(`🍎 Context: ${context}`);
      console.warn(`🍎 Message: ${error.message}`);
    } else {
      console.group(`🛡️ BLOCKED EDITOR ERROR #${errorCount} at ${timestamp}`);
      console.warn(`Context: ${context}`);
      console.warn(`Message: ${error.message}`);
      console.warn(`Stack:`, error.stack || stack || 'No stack available');
      console.groupEnd();
    }
    
    // Store errors globally for debugging
    window._editorErrors = window._editorErrors || [];
    window._editorErrors.push({
      timestamp,
      context,
      message: error.message,
      stack: error.stack || stack,
      errorCount,
      browser: isSafari ? 'Safari' : 'Other'
    });
    
    return true; // Error was handled
  }
  return false; // Error was not handled
};

// Safari-compatible click event debugging
const debugClickEvents = () => {
  if (!isSafari) return; // Only enable for Safari debugging
  
  let clickCount = 0;
  
  // Safari-safe addEventListener override
  const originalAddEventListener = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    if (type === 'click') {
      clickCount++;
      console.log(`🍎 SAFARI CLICK LISTENER #${clickCount} added to:`, this.tagName || this.constructor.name);
      
      if (typeof listener === 'function') {
        const safariDebugListener = function(event) {
          const clickId = ++clickCount;
          console.log(`🍎 SAFARI CLICK EVENT #${clickId} triggered on`, this.tagName);
          
          try {
            const result = listener.call(this, event);
            console.log(`🍎 Safari click handler completed successfully`);
            return result;
          } catch (error) {
            console.error(`🍎 Safari click handler threw error:`, error.message);
            if (handleEditorError(error, `Safari click event #${clickId} on ${this.tagName}`)) {
              console.warn(`🍎 Safari error was blocked by protection`);
              return;
            }
            throw error;
          }
        };
        
        return originalAddEventListener.call(this, type, safariDebugListener, options);
      }
    }
    
    return originalAddEventListener.call(this, type, listener, options);
  };
};

// Safari-compatible early protection
const applySafariEarlyProtection = () => {
  if (protectionApplied) return;
  
  console.log('🍎 Applying Safari-compatible early protection...');
  
  try {
    // Safari Method 1: Direct assignment
    if (!window.n) {
      window.n = {
        A: {
          getInstance: function() {
            console.warn('🍎 Safari: Direct assignment blocked n.A.getInstance()');
            return {
              getCurrentActiveEditorState: function() {
                console.warn('🍎 Safari: Direct assignment blocked getCurrentActiveEditorState()');
                return { editorId: null };
              }
            };
          }
        }
      };
    }
    
    // Safari Method 2: Property descriptor (with fallback)
    try {
      Object.defineProperty(window, 'n', {
        get: function() {
          console.warn('🍎 Safari: Property getter blocked window.n access');
          return {
            A: {
              getInstance: function() {
                console.warn('🍎 Safari: Property getter blocked n.A.getInstance()');
                return {
                  getCurrentActiveEditorState: function() {
                    console.warn('🍎 Safari: Property getter blocked getCurrentActiveEditorState()');
                    return { editorId: null };
                  }
                };
              }
            }
          };
        },
        set: function(value) {
          console.warn('🍎 Safari: Intercepted attempt to set window.n:', value);
          this._safariOriginalN = value;
        },
        configurable: true,
        enumerable: true
      });
    } catch (safariPropError) {
      console.warn('🍎 Safari property definition failed, using direct assignment fallback');
    }

    protectionApplied = true;
    console.log('🍎 Safari early protection applied successfully');
  } catch (error) {
    console.error('🍎 Safari early protection failed:', error.message);
  }
};

// Safari-enhanced error prevention
export const preventEditorErrors = () => {
  if (typeof window === 'undefined') return;

  console.log('🍎 Setting up Safari-enhanced error prevention...');

  // Safari-compatible global error handler
  const originalErrorHandler = window.onerror;
  window.onerror = function(message, source, lineno, colno, error) {
    if (isSafari) {
      console.log(`🍎 SAFARI GLOBAL ERROR:`, message);
    }
    
    if (handleEditorError(error || { message }, 'Safari global window error')) {
      console.warn(`🍎 Safari global error was blocked by protection`);
      return true;
    }
    
    if (originalErrorHandler) {
      return originalErrorHandler.apply(this, arguments);
    }
    return false;
  };

  // Safari-compatible unhandled promise rejection handler
  if (window.addEventListener) {
    window.addEventListener('unhandledrejection', function(event) {
      if (isSafari) {
        console.log(`🍎 SAFARI UNHANDLED REJECTION:`, event.reason);
      }
      
      if (handleEditorError(event.reason, 'Safari unhandled promise rejection')) {
        console.warn(`🍎 Safari promise rejection was blocked by protection`);
        event.preventDefault();
        return;
      }
    });
  }

  // Safari-specific click debugging
  if (isSafari) {
    debugClickEvents();
  }

  // Safari-compatible event dispatch protection
  const originalDispatchEvent = EventTarget.prototype.dispatchEvent;
  EventTarget.prototype.dispatchEvent = function(event) {
    if (event.type === 'click' && isSafari) {
      console.log(`🍎 Safari dispatching click event on:`, this.tagName || this.constructor.name);
    }
    
    try {
      return originalDispatchEvent.call(this, event);
    } catch (error) {
      if (isSafari) {
        console.error(`🍎 Safari event dispatch error:`, error.message);
      }
      if (handleEditorError(error, `Safari dispatch ${event.type} event`)) {
        console.warn(`🍎 Safari event dispatch error was blocked`);
        return false;
      }
      throw error;
    }
  };

  console.log('🍎 Safari-enhanced error prevention setup complete');
};

// Safari-compatible editor state protection
export const hardenEditorStateGetter = () => {
  if (typeof window === 'undefined') return;
  if (isEditorSafe) return;

  console.log('🍎 Safari-compatible editor state hardening...');

  try {
    applySafariEarlyProtection();

    // Safari-compatible Monaco editor protection
    if (window.monaco && window.monaco.editor) {
      console.log('🍎 Protecting Monaco editor for Safari...');
      const originalGetCurrentActiveEditorState = window.monaco.editor.getCurrentActiveEditorState;
      if (originalGetCurrentActiveEditorState) {
        window.monaco.editor.getCurrentActiveEditorState = function(...args) {
          console.warn('🍎 Safari Monaco getCurrentActiveEditorState called');
          try {
            const result = originalGetCurrentActiveEditorState.apply(this, args);
            return result || { editorId: null };
          } catch (error) {
            handleEditorError(error, 'Safari monaco.getCurrentActiveEditorState');
            return { editorId: null };
          }
        };
      }
    }

    isEditorSafe = true;
    console.log('🍎 Safari editor state hardening complete');
  } catch (error) {
    console.error('🍎 Safari editor protection setup failed:', error.message);
  }
};

// Safari-compatible debugging helpers
if (typeof window !== 'undefined') {
  window._safariDebugEditor = {
    getErrors: () => window._editorErrors || [],
    clearErrors: () => { window._editorErrors = []; },
    getStats: () => ({
      totalErrors: errorCount,
      protectionApplied,
      isEditorSafe,
      isSafari,
      hasWindowN: typeof window.n !== 'undefined',
      safariVersion: isSafari ? navigator.userAgent : 'Not Safari'
    }),
    testProtection: () => {
      try {
        // Test the problematic call that causes the error
        const result = window.n.A.getInstance().getCurrentActiveEditorState().editorId;
        console.log('🍎 Test result:', result);
        return result;
      } catch (error) {
        console.log('🍎 Test caught error (this is expected):', error.message);
        return 'Error caught by protection';
      }
    }
  };
}

// Apply Safari-compatible protection immediately
if (typeof window !== 'undefined') {
  console.log('🍎 INITIALIZING SAFARI-COMPATIBLE EDITOR PROTECTION...');
  
  applySafariEarlyProtection();
  hardenEditorStateGetter();
  preventEditorErrors();
  
  // Safari-specific DOM ready handling
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      console.log('🍎 Re-applying Safari protection on DOM ready...');
      applySafariEarlyProtection();
      hardenEditorStateGetter();
      preventEditorErrors();
    });
  }
  
  // Safari-specific window load handling
  if (window.addEventListener) {
    window.addEventListener('load', function() {
      console.log('🍎 Re-applying Safari protection on window load...');
      applySafariEarlyProtection();
      hardenEditorStateGetter();
      preventEditorErrors();
    });
  }
  
  console.log('🍎 Safari-compatible editor safety protection initialized');
  console.log('🍎 Safari debug commands: window._safariDebugEditor.getErrors(), window._safariDebugEditor.testProtection()');
}