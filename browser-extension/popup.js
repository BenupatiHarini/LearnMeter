class PopupController {
  constructor() {
    this.isTracking = false;
    this.startTime = Date.now();
    this.currentData = {};
    
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.updateStatus();
    
    // Update UI every second
    setInterval(() => {
      this.updateUI();
    }, 1000);
    
    // Check tracking status
    this.checkTrackingStatus();
  }

  setupEventListeners() {
    document.getElementById('toggleTracking').addEventListener('click', () => {
      this.toggleTracking();
    });
    
    document.getElementById('exportData').addEventListener('click', () => {
      this.exportData();
    });
  }

  async checkTrackingStatus() {
    try {
      const tabs = await chrome.tabs.query({active: true, currentWindow: true});
      const activeTab = tabs[0];
      
      if (this.isMeetingUrl(activeTab.url)) {
        this.isTracking = true;
        this.updateStatus('active', 'Tracking active meeting', this.detectPlatform(activeTab.url));
      } else {
        this.isTracking = false;
        this.updateStatus('inactive', 'No active meeting detected');
      }
    } catch (error) {
      console.error('Failed to check tracking status:', error);
    }
  }

  isMeetingUrl(url) {
    if (!url) return false;
    const meetingDomains = ['zoom.us', 'teams.microsoft.com', 'meet.google.com', 'webex.com'];
    return meetingDomains.some(domain => url.includes(domain));
  }

  detectPlatform(url) {
    if (url.includes('zoom.us')) return 'Zoom';
    if (url.includes('teams.microsoft.com')) return 'Microsoft Teams';
    if (url.includes('meet.google.com')) return 'Google Meet';
    if (url.includes('webex.com')) return 'Webex';
    return 'Unknown';
  }

  updateStatus(status, text, platform = '') {
    const statusElement = document.getElementById('status');
    const statusText = document.getElementById('statusText');
    const platformInfo = document.getElementById('platformInfo');
    
    statusElement.className = `status ${status}`;
    statusText.textContent = text;
    platformInfo.textContent = platform;
  }

  updateUI() {
    // Update session time
    const sessionTime = Math.floor((Date.now() - this.startTime) / 1000);
    const minutes = Math.floor(sessionTime / 60);
    const seconds = sessionTime % 60;
    document.getElementById('sessionTime').textContent = 
      `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update metrics if we have data
    if (this.currentData.engagementScore !== undefined) {
      document.getElementById('engagementScore').textContent = this.currentData.engagementScore;
    }
    
    if (this.currentData.mouseActivity !== undefined) {
      document.getElementById('mouseActivity').textContent = this.currentData.mouseActivity;
    }
    
    if (this.currentData.chatMessages !== undefined) {
      document.getElementById('chatMessages').textContent = this.currentData.chatMessages;
    }
  }

  toggleTracking() {
    const button = document.getElementById('toggleTracking');
    
    if (this.isTracking) {
      this.stopTracking();
      button.textContent = 'Start Tracking';
    } else {
      this.startTracking();
      button.textContent = 'Stop Tracking';
    }
  }

  async startTracking() {
    try {
      const tabs = await chrome.tabs.query({active: true, currentWindow: true});
      const activeTab = tabs[0];
      
      if (this.isMeetingUrl(activeTab.url)) {
        await chrome.tabs.sendMessage(activeTab.id, {type: 'START_TRACKING'});
        this.isTracking = true;
        this.updateStatus('active', 'Tracking started', this.detectPlatform(activeTab.url));
      } else {
        alert('Please navigate to a meeting platform (Zoom, Teams, Meet, or Webex) first.');
      }
    } catch (error) {
      console.error('Failed to start tracking:', error);
      alert('Failed to start tracking. Please refresh the meeting page and try again.');
    }
  }

  async stopTracking() {
    try {
      const tabs = await chrome.tabs.query({active: true, currentWindow: true});
      const activeTab = tabs[0];
      
      await chrome.tabs.sendMessage(activeTab.id, {type: 'STOP_TRACKING'});
      this.isTracking = false;
      this.updateStatus('inactive', 'Tracking stopped');
    } catch (error) {
      console.error('Failed to stop tracking:', error);
    }
  }

  async exportData() {
    try {
      // Get data from chrome storage
      const result = await chrome.storage.local.get(['meetingData']);
      const meetingData = result.meetingData || [];
      
      if (meetingData.length === 0) {
        alert('No tracking data available to export.');
        return;
      }

      // Convert data to CSV format
      const csvContent = this.convertToCSV(meetingData);
      
      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      
      // Create temporary download link
      const a = document.createElement('a');
      a.href = url;
      a.download = `meeting-engagement-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
      
      alert('Engagement data exported successfully!');
    } catch (error) {
      console.error('Failed to export data:', error);
      alert('Failed to export data. Please try again.');
    }
  }

  convertToCSV(data) {
    if (!data || data.length === 0) return '';
    
    // Get all unique keys from the data
    const keys = [...new Set(data.flatMap(Object.keys))];
    
    // Create CSV header
    const header = keys.join(',');
    
    // Create CSV rows
    const rows = data.map(item => {
      return keys.map(key => {
        const value = item[key];
        // Handle values that might contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value || '';
      }).join(',');
    });
    
    return [header, ...rows].join('\n');
  }

  // Listen for messages from background script
  listenForUpdates() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'ENGAGEMENT_UPDATE') {
        this.currentData = message.data;
        this.updateUI();
      }
    });
  }
}

// Initialize popup controller when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});