console.log('Content script loaded for ChatGPT');

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('Message received:', message);

  if (message.type === 'PASTE_PROMPT') {
    // Try multiple selectors for ChatGPT's textarea
    const selectors = [
      '#prompt-textarea',
      'textarea[data-id="root"]',
      'textarea[placeholder*="Send a message"]',
      'textarea[placeholder*="Message ChatGPT"]',
      'textarea',
      '[contenteditable="true"]',
    ];

    let element: Element | null = null;
    for (const selector of selectors) {
      element = document.querySelector(selector);
      if (element) {
        console.log('Found element with selector:', selector);
        break;
      }
    }

    if (element) {
      // Set the value
      if (element instanceof HTMLTextAreaElement) {
        element.value = message.prompt;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (element instanceof HTMLElement) {
        // For contenteditable elements
        element.textContent = message.prompt;
        element.dispatchEvent(new Event('input', { bubbles: true }));
      }

      // Focus the element
      if (element instanceof HTMLElement) {
        element.focus();
      }

      sendResponse({ success: true, message: 'Prompt pasted successfully' });
    } else {
      console.error('Could not find textarea element');
      sendResponse({
        success: false,
        message: 'Could not find textarea element',
      });
    }
  }

  return true; // Keep the message channel open for async response
});
