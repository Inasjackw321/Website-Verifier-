// Get current tab and analyze website
document.addEventListener('DOMContentLoaded', async () => {
  await analyzeCurrentWebsite();

  // Add refresh button listener
  document.getElementById('refreshBtn').addEventListener('click', async () => {
    await analyzeCurrentWebsite();
  });
});

async function analyzeCurrentWebsite() {
  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.url) {
      updateUI({
        url: 'No active tab',
        error: 'Unable to detect current website'
      });
      return;
    }

    // Display current URL
    document.getElementById('currentUrl').textContent = tab.url;

    // Parse URL
    const url = new URL(tab.url);

    // Send message to background script for analysis
    chrome.runtime.sendMessage(
      { action: 'analyzeWebsite', url: tab.url, tabId: tab.id },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error('Error:', chrome.runtime.lastError);
          updateUI({
            url: tab.url,
            error: 'Analysis failed: ' + chrome.runtime.lastError.message
          });
          return;
        }

        if (response && response.analysis) {
          updateUI(response.analysis);
        } else {
          updateUI({
            url: tab.url,
            error: 'No analysis data received'
          });
        }
      }
    );

    // Also inject content script to get page-specific data
    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: analyzePageContent
      });

      if (results && results[0] && results[0].result) {
        updatePageAnalysis(results[0].result);
      }
    } catch (error) {
      console.error('Content script injection error:', error);
    }

  } catch (error) {
    console.error('Analysis error:', error);
    updateUI({
      error: 'Error analyzing website: ' + error.message
    });
  }
}

// Function to be injected into the page
function analyzePageContent() {
  const analysis = {
    forms: document.querySelectorAll('form').length,
    inputs: document.querySelectorAll('input[type="password"]').length,
    externalScripts: 0,
    mixedContent: false,
    cookies: document.cookie ? document.cookie.split(';').length : 0
  };

  // Check for external scripts
  document.querySelectorAll('script[src]').forEach(script => {
    const src = script.src;
    if (src && !src.startsWith(window.location.origin)) {
      analysis.externalScripts++;
    }
  });

  // Check for mixed content
  if (window.location.protocol === 'https:') {
    document.querySelectorAll('img[src], script[src], link[href]').forEach(element => {
      const url = element.src || element.href;
      if (url && url.startsWith('http:')) {
        analysis.mixedContent = true;
      }
    });
  }

  return analysis;
}

function updatePageAnalysis(pageData) {
  // Update mixed content status
  const mixedIcon = document.getElementById('mixedContentIcon');
  const mixedStatus = document.getElementById('mixedContentStatus');

  if (pageData.mixedContent) {
    mixedIcon.textContent = '⚠️';
    mixedStatus.textContent = 'Detected';
    mixedStatus.style.color = '#d9534f';
  } else {
    mixedIcon.textContent = '✅';
    mixedStatus.textContent = 'None';
    mixedStatus.style.color = '#5cb85c';
  }

  // Update cookies status
  const cookiesIcon = document.getElementById('cookiesIcon');
  const cookiesStatus = document.getElementById('cookiesStatus');
  cookiesIcon.textContent = '🍪';
  cookiesStatus.textContent = `${pageData.cookies} cookies`;
}

function updateUI(analysis) {
  if (analysis.error) {
    document.getElementById('overallStatus').innerHTML =
      '<div class="status-badge danger">Analysis Error</div>';
    document.getElementById('detailsContent').textContent = analysis.error;
    return;
  }

  // Update HTTPS status
  const httpsIcon = document.getElementById('httpsIcon');
  const httpsStatus = document.getElementById('httpsStatus');

  if (analysis.isHttps) {
    httpsIcon.textContent = '✅';
    httpsStatus.textContent = 'Secure';
    httpsStatus.style.color = '#5cb85c';
  } else {
    httpsIcon.textContent = '❌';
    httpsStatus.textContent = 'Not Secure';
    httpsStatus.style.color = '#d9534f';
  }

  // Update certificate status
  const certIcon = document.getElementById('certificateIcon');
  const certStatus = document.getElementById('certificateStatus');

  if (analysis.isHttps) {
    certIcon.textContent = '✅';
    certStatus.textContent = 'Valid';
    certStatus.style.color = '#5cb85c';
  } else {
    certIcon.textContent = '➖';
    certStatus.textContent = 'N/A';
    certStatus.style.color = '#999';
  }

  // Update overall status
  const overallStatus = document.getElementById('overallStatus');
  let statusClass = 'safe';
  let statusText = 'Website Appears Safe';

  if (!analysis.isHttps) {
    statusClass = 'danger';
    statusText = 'Potentially Unsafe';
  } else if (analysis.warnings && analysis.warnings.length > 0) {
    statusClass = 'warning';
    statusText = 'Proceed with Caution';
  }

  overallStatus.innerHTML = `<div class="status-badge ${statusClass}">${statusText}</div>`;

  // Update details
  const detailsContent = document.getElementById('detailsContent');
  let detailsHTML = '<ul>';

  detailsHTML += `<li>Protocol: ${analysis.protocol || 'Unknown'}</li>`;
  detailsHTML += `<li>Domain: ${analysis.domain || 'Unknown'}</li>`;

  if (analysis.isHttps) {
    detailsHTML += '<li>Connection is encrypted with HTTPS</li>';
  } else {
    detailsHTML += '<li>⚠️ Connection is NOT encrypted</li>';
  }

  if (analysis.warnings && analysis.warnings.length > 0) {
    analysis.warnings.forEach(warning => {
      detailsHTML += `<li>⚠️ ${warning}</li>`;
    });
  }

  if (analysis.info && analysis.info.length > 0) {
    analysis.info.forEach(info => {
      detailsHTML += `<li>${info}</li>`;
    });
  }

  detailsHTML += '</ul>';
  detailsContent.innerHTML = detailsHTML;
}
