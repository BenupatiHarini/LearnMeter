// Background script to handle extension lifecycle and communication
class LearnMeterBackground {
  constructor() {
    this.serverUrl = 'https://learnmeter.preview.emergentagent.com';
    this.participantId = this.generateParticipantId();
    this.isTrackingActive = false;
    this.currentPlatform = null;
    
    this.init();
  }

  init() {
    // Listen for tab updates
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && this.isMeetingUrl(tab.url)) {
        this.handleMeetingDetected(tab);
      }
    });

    // Listen for messages from content scripts
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
    });

    // Check for active meetings periodically
    setInterval(() => {
      this.checkActiveMeetings();
    }, 5000);
  }

  generateParticipantId() {
    return `participant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  isMeetingUrl(url) {
    if (!url) return false;
    
    const meetingDomains = [
      'zoom.us',
      'teams.microsoft.com',
      'meet.google.com',
      'webex.com'
    ];
    
    return meetingDomains.some(domain => url.includes(domain));
  }

  detectPlatform(url) {
    if (url.includes('zoom.us')) return 'Zoom';
    if (url.includes('teams.microsoft.com')) return 'Microsoft Teams';
    if (url.includes('meet.google.com')) return 'Google Meet';
    if (url.includes('webex.com')) return 'Webex';
    return 'Unknown';
  }

  async handleMeetingDetected(tab) {
    this.currentPlatform = this.detectPlatform(tab.url);
    this.isTrackingActive = true;
    
    console.log(`Meeting detected on ${this.currentPlatform}`);
    
    // Inject tracking code
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
    } catch (error) {
      console.error('Failed to inject content script:', error);
    }

    // Send join event to server
    this.sendToServer('/api/browser-data', {
      participantId: this.participantId,
      platform: this.currentPlatform,
      event: 'joined',
      timestamp: Date.now()
    });
  }

  async handleMessage(message, sender, sendResponse) {
    switch (message.type) {
      case 'MEETING_DATA':
        await this.sendMeetingData(message.data);
        break;
      case 'CHAT_MESSAGE':
        await this.sendChatMessage(message.data);
        break;
      case 'PARTICIPANT_ACTION':
        await this.sendParticipantAction(message.data);
        break;
    }
    
    sendResponse({ success: true });
  }

  async sendMeetingData(data) {
    const payload = {
      participantId: this.participantId,
      platform: this.currentPlatform,
      ...data,
      timestamp: Date.now()
    };

    await this.sendToServer('/api/browser-data', payload);
  }

  async sendChatMessage(data) {
    const payload = {
      participantId: this.participantId,
      platform: this.currentPlatform,
      ...data,
      timestamp: Date.now()
    };

    await this.sendToServer('/api/chat-message', payload);
  }

  async sendParticipantAction(data) {
    const payload = {
      participantId: this.participantId,
      platform: this.currentPlatform,
      ...data,
      timestamp: Date.now()
    };

    await this.sendToServer('/api/participant-action', payload);
  }

  async sendToServer(endpoint, data) {
    try {
      const response = await fetch(`${this.serverUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Failed to send data to server:', error);
    }
  }

  async checkActiveMeetings() {
    if (!this.isTrackingActive) return;

    try {
      const tabs = await chrome.tabs.query({});
      const activeMeetingTabs = tabs.filter(tab => this.isMeetingUrl(tab.url));
      
      if (activeMeetingTabs.length === 0) {
        // No active meetings, stop tracking
        this.isTrackingActive = false;
        await this.sendToServer('/api/browser-data', {
          participantId: this.participantId,
          platform: this.currentPlatform,
          event: 'left',
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error('Error checking active meetings:', error);
    }
  }
}

// Initialize background script
new LearnMeterBackground();