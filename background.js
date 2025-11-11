// Background service worker for Website Verifier extension

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'analyzeWebsite') {
    analyzeWebsite(request.url, request.tabId)
      .then(analysis => {
        sendResponse({ analysis });
      })
      .catch(error => {
        console.error('Analysis error:', error);
        sendResponse({
          analysis: {
            error: error.message
          }
        });
      });
    return true; // Keep message channel open for async response
  }
});

// Main analysis function
async function analyzeWebsite(urlString, tabId) {
  try {
    const url = new URL(urlString);
    const analysis = {
      url: urlString,
      protocol: url.protocol,
      domain: url.hostname,
      isHttps: url.protocol === 'https:',
      warnings: [],
      info: []
    };

    // Check HTTPS
    if (!analysis.isHttps) {
      analysis.warnings.push('Website does not use HTTPS encryption');
      analysis.warnings.push('Data transmitted may be visible to others');
    } else {
      analysis.info.push('Secure HTTPS connection');
    }

    // Check for common phishing indicators
    const phishingChecks = checkPhishingIndicators(url.hostname);
    if (phishingChecks.length > 0) {
      analysis.warnings.push(...phishingChecks);
    }

    // Check URL length (phishing URLs often very long)
    if (urlString.length > 100) {
      analysis.warnings.push('URL is unusually long');
    }

    // Check for IP address instead of domain
    if (isIPAddress(url.hostname)) {
      analysis.warnings.push('Website uses IP address instead of domain name');
    }

    // Check for suspicious TLD
    const suspiciousTLDs = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top'];
    const tld = url.hostname.substring(url.hostname.lastIndexOf('.'));
    if (suspiciousTLDs.includes(tld)) {
      analysis.warnings.push(`Suspicious top-level domain: ${tld}`);
    }

    // Check for @ symbol in URL (can hide real domain)
    if (urlString.includes('@')) {
      analysis.warnings.push('URL contains @ symbol - may hide actual destination');
    }

    // Check for excessive subdomains
    const subdomainCount = url.hostname.split('.').length - 2;
    if (subdomainCount > 3) {
      analysis.warnings.push('URL has many subdomains');
    }

    // Check for URL shorteners
    const urlShorteners = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd'];
    if (urlShorteners.some(shortener => url.hostname.includes(shortener))) {
      analysis.info.push('URL shortener detected - actual destination may differ');
    }

    // Add port information if non-standard
    if (url.port && url.port !== '80' && url.port !== '443') {
      analysis.info.push(`Non-standard port: ${url.port}`);
    }

    return analysis;

  } catch (error) {
    throw new Error('Failed to analyze URL: ' + error.message);
  }
}

// Check for phishing indicators in domain
function checkPhishingIndicators(hostname) {
  const warnings = [];

  // Check for excessive hyphens
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount > 3) {
    warnings.push('Domain contains many hyphens');
  }

  // Check for numbers in domain (suspicious for brand impersonation)
  if (/\d/.test(hostname.split('.')[0])) {
    warnings.push('Domain contains numbers (possible impersonation)');
  }

  // Check for common brand impersonation patterns
  const suspiciousPatterns = [
    'paypal', 'amazon', 'google', 'microsoft', 'apple', 'facebook',
    'netflix', 'banking', 'secure', 'account', 'login', 'verify',
    'update', 'confirm'
  ];

  const domainLower = hostname.toLowerCase();
  suspiciousPatterns.forEach(pattern => {
    // Check if pattern appears but domain is not the official one
    if (domainLower.includes(pattern) && !isOfficialDomain(domainLower, pattern)) {
      warnings.push(`Domain contains "${pattern}" - verify authenticity`);
    }
  });

  // Check for misleading characters (homograph attack)
  if (/[а-яА-Я]/.test(hostname)) {
    warnings.push('Domain contains Cyrillic characters');
  }

  return warnings;
}

// Check if domain is official (basic check)
function isOfficialDomain(domain, brand) {
  const officialDomains = {
    'paypal': ['paypal.com', 'paypal.co.uk'],
    'amazon': ['amazon.com', 'amazon.co.uk', 'amazon.de'],
    'google': ['google.com', 'google.co.uk', 'googleapis.com'],
    'microsoft': ['microsoft.com', 'live.com', 'outlook.com'],
    'apple': ['apple.com', 'icloud.com'],
    'facebook': ['facebook.com', 'fb.com'],
    'netflix': ['netflix.com']
  };

  if (officialDomains[brand]) {
    return officialDomains[brand].some(official => domain.endsWith(official));
  }

  return false;
}

// Check if hostname is an IP address
function isIPAddress(hostname) {
  // IPv4 pattern
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  // IPv6 pattern (simplified)
  const ipv6Pattern = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;

  return ipv4Pattern.test(hostname) || ipv6Pattern.test(hostname);
}

// Update icon based on security status
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    try {
      const url = new URL(tab.url);
      const isHttps = url.protocol === 'https:';

      // Update icon color based on HTTPS status
      const iconPath = isHttps ? 'images/icon-48.png' : 'images/icon-48.png';

      chrome.action.setIcon({
        tabId: tabId,
        path: iconPath
      });

      // Set badge
      if (!isHttps && (url.protocol === 'http:' || url.protocol === 'ftp:')) {
        chrome.action.setBadgeText({
          tabId: tabId,
          text: '!'
        });
        chrome.action.setBadgeBackgroundColor({
          tabId: tabId,
          color: '#d9534f'
        });
      } else {
        chrome.action.setBadgeText({
          tabId: tabId,
          text: ''
        });
      }
    } catch (error) {
      // Ignore errors for non-http URLs (chrome://, about:, etc.)
    }
  }
});

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Website Verifier installed successfully');
    // Could open a welcome page here
  }
});
