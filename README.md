# Website Verifier - Chrome Extension

A Chrome extension that helps you verify the safety and security of websites you visit.

## Features

- **HTTPS/SSL Verification**: Checks if the website uses secure HTTPS connection
- **Phishing Detection**: Identifies common phishing indicators like suspicious domains, URL patterns, and brand impersonation attempts
- **Mixed Content Detection**: Alerts when HTTPS pages load insecure HTTP resources
- **URL Analysis**: Checks for suspicious URL characteristics:
  - IP addresses instead of domain names
  - Excessive subdomains
  - Suspicious top-level domains
  - URL shorteners
  - Unusual URL length
  - Misleading characters
- **Form Security**: Monitors for password fields on non-HTTPS pages
- **Real-time Badge**: Shows a warning badge on insecure sites
- **Detailed Security Report**: Provides comprehensive security analysis

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right corner)
4. Click "Load unpacked"
5. Select the `Website-Verifier-` directory
6. The extension icon should appear in your Chrome toolbar

### Updating Icons (Optional)

The extension includes simple placeholder icons. For better-looking icons:

1. Open `images/generate-icons.html` in your browser
2. Click the download button for each icon size (16x16, 48x48, 128x128)
3. Save the downloaded PNG files to the `images/` folder with the correct names:
   - `icon-16.png`
   - `icon-48.png`
   - `icon-128.png`
4. Reload the extension in `chrome://extensions/`

## Usage

### Basic Usage

1. Click the extension icon in your Chrome toolbar while visiting any website
2. The popup will display a security analysis of the current site
3. Review the security checks and overall status
4. Check the details section for specific warnings and information

### Understanding the Security Checks

**HTTPS/SSL**
- ✅ Secure: Site uses HTTPS encryption
- ❌ Not Secure: Site does not use HTTPS (data may be intercepted)

**Certificate Valid**
- ✅ Valid: SSL certificate is present and valid
- ➖ N/A: Not applicable (HTTP site)

**Mixed Content**
- ✅ None: All resources loaded securely
- ⚠️ Detected: Some resources loaded over insecure HTTP

**Cookies**
- Shows the number of cookies set by the website

### Overall Status Badges

- **Website Appears Safe** (Green): HTTPS enabled, no major warnings
- **Proceed with Caution** (Yellow): Some warnings detected
- **Potentially Unsafe** (Red): No HTTPS or multiple security issues

### Warnings You Might See

- Website does not use HTTPS encryption
- Data transmitted may be visible to others
- URL is unusually long
- Website uses IP address instead of domain name
- Suspicious top-level domain
- URL contains @ symbol
- URL has many subdomains
- Domain contains many hyphens
- Domain contains numbers (possible impersonation)
- Domain contains brand names (verify authenticity)
- Domain contains Cyrillic characters

## Security Features

### Phishing Protection

The extension checks for common phishing indicators:
- Brand impersonation (PayPal, Amazon, Google, etc.)
- Homograph attacks (Cyrillic characters that look like Latin)
- Suspicious domain patterns
- URL manipulation techniques

### Privacy

This extension:
- ✅ Runs entirely in your browser
- ✅ Does not send data to external servers
- ✅ Does not collect or store personal information
- ✅ Only analyzes the current page URL and structure

## Development

### Project Structure

```
Website-Verifier-/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup UI
├── popup.css             # Popup styling
├── popup.js              # Popup logic
├── background.js         # Background service worker
├── content.js            # Content script for page analysis
├── images/               # Extension icons
│   ├── icon-16.png
│   ├── icon-48.png
│   ├── icon-128.png
│   ├── icon.svg
│   ├── generate-icons.html
│   └── create_simple_icons.py
└── README.md
```

### Permissions

The extension requires these permissions:
- `activeTab`: Access current tab information
- `scripting`: Inject content scripts for page analysis
- `storage`: Store user preferences (future feature)
- `host_permissions` (`<all_urls>`): Analyze any website

### Modifying the Extension

1. Make your changes to the source files
2. Go to `chrome://extensions/`
3. Click the reload icon on the Website Verifier extension card
4. Test your changes

### Adding New Security Checks

To add new verification features:

1. **For URL-based checks**: Edit `background.js` in the `analyzeWebsite()` function
2. **For page content checks**: Edit `content.js` to analyze DOM elements
3. **For UI updates**: Modify `popup.html`, `popup.css`, and `popup.js`

## Technical Details

### Manifest Version

This extension uses Manifest V3, the latest Chrome extension platform.

### Architecture

- **Service Worker** (`background.js`): Performs URL analysis and manages extension state
- **Content Script** (`content.js`): Runs in the context of web pages to analyze page content
- **Popup** (`popup.html/js/css`): User interface for displaying results

### Browser Compatibility

- Chrome 88+
- Edge 88+
- Other Chromium-based browsers with Manifest V3 support

## Known Limitations

- Cannot verify server-side security configurations
- Cannot detect all types of phishing attempts
- Relies on client-side analysis only
- Some checks may produce false positives

## Future Enhancements

Potential features for future versions:
- Integration with safe browsing APIs
- Domain age and reputation checking
- Blocklist/whitelist functionality
- User reporting system
- SSL certificate details
- Privacy score calculation
- Website performance metrics

## Troubleshooting

### Extension doesn't appear

- Make sure Developer mode is enabled in `chrome://extensions/`
- Check that you selected the correct directory when loading unpacked
- Look for error messages in the extension's card

### Analysis not working

- Open the browser console (F12) and check for errors
- Make sure the extension has the required permissions
- Try reloading the extension
- Check if the website URL is valid

### Icons not showing

- The placeholder icons are simple colored squares
- Use `images/generate-icons.html` to create better icons
- Make sure icon files are in the `images/` folder with correct names

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Disclaimer

This extension provides basic website security analysis but should not be your only security measure. Always:
- Keep your browser and OS updated
- Use antivirus software
- Be cautious with personal information
- Verify website authenticity through multiple means
- Use strong, unique passwords
- Enable two-factor authentication

The developers are not responsible for any security issues or damages resulting from the use of this extension.

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing issues for solutions
- Read the troubleshooting section

## Changelog

### Version 1.0.0 (Initial Release)
- HTTPS/SSL verification
- URL analysis and phishing detection
- Mixed content detection
- Form security monitoring
- Real-time security badges
- Detailed security reports
