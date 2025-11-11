// Content script for Website Verifier
// This script runs in the context of web pages

(function() {
  'use strict';

  // Monitor for suspicious activity
  let suspiciousActivityDetected = false;

  // Check for password input fields on non-HTTPS pages
  function checkPasswordSecurity() {
    if (window.location.protocol !== 'https:') {
      const passwordInputs = document.querySelectorAll('input[type="password"]');
      if (passwordInputs.length > 0) {
        console.warn('Website Verifier: Password field detected on non-HTTPS page!');
        suspiciousActivityDetected = true;

        // Could notify user via badge or notification
        chrome.runtime.sendMessage({
          action: 'securityWarning',
          type: 'password-on-http',
          url: window.location.href
        });
      }
    }
  }

  // Check for suspicious forms (common in phishing)
  function checkForms() {
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
      const action = form.getAttribute('action');

      // Check if form submits to different domain
      if (action) {
        try {
          const actionUrl = new URL(action, window.location.href);
          if (actionUrl.hostname !== window.location.hostname) {
            console.warn('Website Verifier: Form submits to different domain:', actionUrl.hostname);
          }
        } catch (e) {
          // Invalid URL
        }
      }

      // Check for suspicious input fields
      const inputs = form.querySelectorAll('input');
      const inputTypes = Array.from(inputs).map(input => input.type);

      // Phishing often asks for password, email, and credit card
      const hasPassword = inputTypes.includes('password');
      const hasEmail = inputTypes.includes('email') ||
                       Array.from(inputs).some(i => i.name && i.name.toLowerCase().includes('email'));
      const hasCreditCard = Array.from(inputs).some(i =>
        i.name && (i.name.toLowerCase().includes('card') || i.name.toLowerCase().includes('credit'))
      );

      if (hasPassword && (hasEmail || hasCreditCard)) {
        console.warn('Website Verifier: Sensitive form detected');
      }
    });
  }

  // Check for suspicious iframes
  function checkIframes() {
    const iframes = document.querySelectorAll('iframe');

    iframes.forEach(iframe => {
      const src = iframe.src;
      if (src) {
        try {
          const iframeUrl = new URL(src);
          if (iframeUrl.hostname !== window.location.hostname) {
            console.warn('Website Verifier: External iframe detected:', iframeUrl.hostname);
          }
        } catch (e) {
          // Invalid URL
        }
      }
    });
  }

  // Check for mixed content
  function checkMixedContent() {
    if (window.location.protocol === 'https:') {
      const resources = [
        ...document.querySelectorAll('img[src]'),
        ...document.querySelectorAll('script[src]'),
        ...document.querySelectorAll('link[href]')
      ];

      let mixedContentFound = false;

      resources.forEach(resource => {
        const url = resource.src || resource.href;
        if (url && url.startsWith('http:')) {
          mixedContentFound = true;
          console.warn('Website Verifier: Mixed content detected:', url);
        }
      });

      if (mixedContentFound) {
        chrome.runtime.sendMessage({
          action: 'securityWarning',
          type: 'mixed-content',
          url: window.location.href
        });
      }
    }
  }

  // Monitor for suspicious JavaScript behavior
  function monitorJavaScript() {
    // Detect if page tries to open popups
    let popupAttempts = 0;
    const originalOpen = window.open;

    window.open = function(...args) {
      popupAttempts++;
      if (popupAttempts > 2) {
        console.warn('Website Verifier: Multiple popup attempts detected');
      }
      return originalOpen.apply(this, args);
    };

    // Detect if page tries to redirect
    let redirectAttempts = 0;
    const originalReplace = window.location.replace;

    window.location.replace = function(...args) {
      redirectAttempts++;
      if (redirectAttempts > 1) {
        console.warn('Website Verifier: Multiple redirect attempts detected');
      }
      return originalReplace.apply(this, args);
    };
  }

  // Run checks when page loads
  function runSecurityChecks() {
    try {
      checkPasswordSecurity();
      checkForms();
      checkIframes();
      checkMixedContent();
      monitorJavaScript();
    } catch (error) {
      console.error('Website Verifier: Error running security checks:', error);
    }
  }

  // Run checks on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runSecurityChecks);
  } else {
    runSecurityChecks();
  }

  // Also run checks when DOM changes (for single-page apps)
  const observer = new MutationObserver((mutations) => {
    // Debounce to avoid excessive checking
    if (observer.timeout) {
      clearTimeout(observer.timeout);
    }

    observer.timeout = setTimeout(() => {
      checkPasswordSecurity();
      checkForms();
    }, 1000);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getPageAnalysis') {
      const analysis = {
        forms: document.querySelectorAll('form').length,
        passwordInputs: document.querySelectorAll('input[type="password"]').length,
        iframes: document.querySelectorAll('iframe').length,
        externalScripts: 0,
        suspiciousActivityDetected
      };

      document.querySelectorAll('script[src]').forEach(script => {
        try {
          const scriptUrl = new URL(script.src);
          if (scriptUrl.hostname !== window.location.hostname) {
            analysis.externalScripts++;
          }
        } catch (e) {
          // Invalid URL
        }
      });

      sendResponse({ analysis });
    }
  });

})();
