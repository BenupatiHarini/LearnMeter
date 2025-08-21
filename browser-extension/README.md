# Learn Meter - Meeting Tracker Browser Extension

A Chrome browser extension that tracks student engagement across video conferencing platforms (Zoom, Microsoft Teams, Google Meet, and Webex).

## Features

- **Real-time Engagement Tracking**: Monitor mouse activity, keyboard activity, tab visibility, and more
- **Platform Support**: Works with Zoom, Microsoft Teams, Google Meet, and Webex
- **Audio/Video Detection**: Tracks microphone and camera status
- **Chat Monitoring**: Counts chat messages and participation
- **Engagement Scoring**: Calculates weighted engagement scores based on multiple factors
- **Data Export**: Export engagement data to CSV format
- **Real-time Dashboard**: Popup interface shows live engagement metrics

## Installation

### Method 1: Developer Mode (Chrome)

1. **Enable Developer Mode**:
   - Open Chrome and go to `chrome://extensions/`
   - Toggle "Developer mode" in the top right corner

2. **Load Extension**:
   - Click "Load unpacked" button
   - Navigate to the `/app/browser-extension/` folder
   - Select the folder and click "Open"

3. **Verify Installation**:
   - You should see "Learn Meter - Meeting Tracker" in your extensions list
   - The extension icon (📊) should appear in your Chrome toolbar

### Method 2: Build and Package (Production)

1. **Zip the Extension**:
   ```bash
   cd /app/browser-extension
   zip -r learn-meter-extension.zip . -x "*.DS_Store" "README.md"
   ```

2. **Install from ZIP**:
   - In Chrome, go to `chrome://extensions/`
   - Drag and drop the ZIP file onto the extensions page

## Usage

### Getting Started

1. **Navigate to a Meeting Platform**:
   - Open Zoom, Teams, Google Meet, or Webex in Chrome
   - Join or start a meeting

2. **Automatic Tracking**:
   - The extension automatically detects when you're in a meeting
   - Tracking starts automatically once a meeting URL is detected

3. **Monitor Engagement**:
   - Click the extension icon (📊) in the toolbar
   - View real-time engagement metrics in the popup

### Popup Interface

The extension popup shows:

- **Status**: Whether tracking is active or inactive
- **Platform**: Which meeting platform is being tracked
- **Engagement Score**: Weighted score based on activity (0-100)
- **Session Time**: How long the current session has been running
- **Mouse Activity**: Number of mouse movements per minute
- **Chat Messages**: Total chat messages sent

### Controls

- **Start/Stop Tracking**: Manual control over tracking
- **Export Data**: Download engagement data as CSV file

## Engagement Scoring

The engagement score is calculated using weighted factors:

- **Tab Activity (40%)**: Whether the meeting tab is active/visible
- **Mouse/Keyboard Activity (30%)**: User interaction with the page
- **Audio/Video Participation (20%)**: Microphone and camera usage
- **Chat Participation (10%)**: Number of chat messages sent

## Data Collection

The extension tracks:

- **Activity Metrics**: Mouse movements, keyboard inputs, scroll activity
- **Meeting Participation**: Microphone/camera status, chat messages
- **Platform Events**: Join/leave meeting, platform-specific actions
- **Engagement Data**: Calculated scores and session duration

### Data Storage

- Local data is stored temporarily in Chrome's extension storage
- Data is sent to the backend server for persistent storage and analysis
- Server endpoint: `https://learnmeter.preview.emergentagent.com/api/`

## Platform-Specific Features

### Zoom
- Tracks mute/unmute button status
- Monitors camera on/off status
- Counts chat messages
- Detects participant reactions
- Tracks participants panel interactions

### Microsoft Teams
- Monitors microphone and camera buttons
- Tracks hand raising feature
- Detects screen sharing status
- Counts chat messages in meeting

### Google Meet
- Tracks microphone and camera controls
- Monitors captions usage
- Counts chat messages
- Detects meeting controls usage

### Webex
- Monitors audio/video controls
- Tracks chat participation
- Detects meeting interactions

## Privacy and Security

- **Data Encryption**: All data transmitted to server is encrypted
- **Minimal Data Collection**: Only engagement metrics are collected
- **No Personal Information**: No personal data or meeting content is stored
- **User Control**: Users can start/stop tracking at any time

## Troubleshooting

### Extension Not Working

1. **Refresh Meeting Page**: Reload the meeting tab after installing extension
2. **Check Permissions**: Ensure extension has access to meeting sites
3. **Developer Console**: Check for errors in Chrome DevTools

### Data Not Syncing

1. **Check Network**: Ensure internet connection is stable
2. **Server Status**: Verify backend server is running
3. **CORS Issues**: Check if meeting platform allows extension requests

### Platform-Specific Issues

- **Dynamic Content**: Some platforms load content dynamically; give the extension time to detect elements
- **UI Changes**: Platform updates may affect element detection; extension may need updates
- **Browser Updates**: Ensure Chrome is up to date for best compatibility

## Development

### File Structure

```
browser-extension/
├── manifest.json          # Extension manifest
├── background.js          # Service worker
├── content.js            # Content script for tracking
├── popup.html            # Popup interface
├── popup.js              # Popup functionality
├── icons/                # Extension icons
└── README.md             # Documentation
```

### Testing

1. **Local Testing**: Use developer mode for testing changes
2. **Platform Testing**: Test on each supported meeting platform
3. **Data Flow**: Verify data reaches backend server correctly

### Debugging

- Use Chrome DevTools to inspect extension pages
- Check background script console for service worker logs
- Monitor network requests to verify server communication

## API Endpoints

The extension communicates with these backend endpoints:

- `POST /api/browser-data` - Send engagement data
- `POST /api/chat-message` - Send chat message data  
- `POST /api/participant-action` - Send participant actions
- `GET /api/engagement-summary` - Get engagement analytics

## Browser Compatibility

- **Chrome**: Fully supported (Manifest V3)
- **Edge**: Should work with Chrome extension compatibility
- **Firefox**: Requires adaptation for Firefox extension format
- **Safari**: Not supported (different extension system)

## Updates and Maintenance

- Platform changes may require selector updates in content.js
- Monitor extension performance and error logs
- Update manifest version for new releases
- Test compatibility with platform updates

## Support

For issues or feature requests:
1. Check the troubleshooting section
2. Verify platform compatibility
3. Check browser console for errors
4. Ensure backend server is accessible