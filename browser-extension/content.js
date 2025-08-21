class MeetingTracker {
  constructor() {
    this.platform = this.detectPlatform();
    this.isActive = false;
    this.mouseActivity = 0;
    this.keyboardActivity = 0;
    this.lastMouseMove = Date.now();
    this.microphoneOn = false;
    this.cameraOn = false;
    this.chatMessages = 0;
    this.isTabActive = true;
    this.engagementScore = 0;
    
    this.init();
  }

  detectPlatform() {
    const url = window.location.href;
    if (url.includes('zoom.us')) return 'Zoom';
    if (url.includes('teams.microsoft.com')) return 'Microsoft Teams';
    if (url.includes('meet.google.com')) return 'Google Meet';
    if (url.includes('webex.com')) return 'Webex';
    return 'Unknown';
  }

  init() {
    console.log(`Learn Meter tracking initialized for ${this.platform}`);
    
    // Start tracking after a delay to ensure page is fully loaded
    setTimeout(() => {
      this.startTracking();
    }, 3000);
  }

  startTracking() {
    this.isActive = true;
    
    // Track mouse movement
    this.trackMouseActivity();
    
    // Track keyboard activity
    this.trackKeyboardActivity();
    
    // Track tab visibility
    this.trackTabVisibility();
    
    // Track scroll activity
    this.trackScrollActivity();
    
    // Platform-specific tracking
    switch (this.platform) {
      case 'Zoom':
        this.trackZoom();
        break;
      case 'Microsoft Teams':
        this.trackTeams();
        break;
      case 'Google Meet':
        this.trackGoogleMeet();
        break;
      case 'Webex':
        this.trackWebex();
        break;
    }

    // Send periodic updates
    this.startPeriodicUpdates();
  }

  trackMouseActivity() {
    let mouseActivityCount = 0;
    let clickCount = 0;
    
    document.addEventListener('mousemove', () => {
      mouseActivityCount++;
      this.lastMouseMove = Date.now();
    });

    document.addEventListener('click', () => {
      clickCount++;
    });

    // Reset mouse activity counter every minute
    setInterval(() => {
      this.mouseActivity = mouseActivityCount;
      mouseActivityCount = 0;
      clickCount = 0;
    }, 60000);
  }

  trackKeyboardActivity() {
    let keyboardActivityCount = 0;
    
    document.addEventListener('keydown', (e) => {
      keyboardActivityCount++;
      
      // Track specific engagement actions
      if (e.ctrlKey || e.metaKey) {
        this.sendMessage('PARTICIPANT_ACTION', {
          action: 'keyboard_shortcut',
          key: e.key
        });
      }
    });

    // Reset keyboard activity counter every minute
    setInterval(() => {
      this.keyboardActivity = keyboardActivityCount;
      keyboardActivityCount = 0;
    }, 60000);
  }

  trackTabVisibility() {
    document.addEventListener('visibilitychange', () => {
      this.isTabActive = !document.hidden;
      this.sendMessage('MEETING_DATA', {
        isTabActive: this.isTabActive,
        event: 'tab_visibility_changed'
      });
    });
  }

  trackScrollActivity() {
    let scrollCount = 0;
    
    document.addEventListener('scroll', () => {
      scrollCount++;
    });

    // Reset scroll counter every minute
    setInterval(() => {
      if (scrollCount > 0) {
        this.sendMessage('PARTICIPANT_ACTION', {
          action: 'scroll_activity',
          count: scrollCount
        });
      }
      scrollCount = 0;
    }, 60000);
  }

  // Platform-specific tracking methods
  trackZoom() {
    const observer = new MutationObserver((mutations) => {
      // Track mute/unmute button
      const muteButton = document.querySelector('[aria-label*="mute"], [aria-label*="Mute"]');
      if (muteButton) {
        const isMuted = muteButton.getAttribute('aria-label').toLowerCase().includes('unmute');
        if (this.microphoneOn !== !isMuted) {
          this.microphoneOn = !isMuted;
          this.sendMicrophoneUpdate();
        }
      }

      // Track camera button
      const cameraButton = document.querySelector('[aria-label*="camera"], [aria-label*="Camera"], [aria-label*="video"], [aria-label*="Video"]');
      if (cameraButton) {
        const isCameraOff = cameraButton.getAttribute('aria-label').toLowerCase().includes('start');
        if (this.cameraOn !== !isCameraOff) {
          this.cameraOn = !isCameraOff;
          this.sendCameraUpdate();
        }
      }

      // Track chat messages
      const chatMessages = document.querySelectorAll('[data-testid="chat-message"]');
      if (chatMessages.length > this.chatMessages) {
        this.chatMessages = chatMessages.length;
        this.sendMessage('CHAT_MESSAGE', {
          totalMessages: this.chatMessages,
          newMessage: true
        });
      }

      // Track participants panel
      const participantsCount = document.querySelectorAll('.participants-item').length;
      if (participantsCount > 0) {
        this.sendMessage('MEETING_DATA', {
          participantsCount,
          event: 'participants_update'
        });
      }

      // Track reactions
      const reactions = document.querySelectorAll('[data-testid="reactions-button"]');
      if (reactions.length > 0) {
        this.sendMessage('PARTICIPANT_ACTION', {
          action: 'reaction_used'
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  trackTeams() {
    const observer = new MutationObserver((mutations) => {
      // Track Teams mute button
      const muteButton = document.querySelector('[data-tid="microphone-button"]');
      if (muteButton) {
        const isMuted = muteButton.classList.contains('ts-calling-button-muted');
        if (this.microphoneOn !== !isMuted) {
          this.microphoneOn = !isMuted;
          this.sendMicrophoneUpdate();
        }
      }

      // Track Teams camera button
      const cameraButton = document.querySelector('[data-tid="camera-button"]');
      if (cameraButton) {
        const isCameraOff = cameraButton.classList.contains('ts-calling-button-camera-off');
        if (this.cameraOn !== !isCameraOff) {
          this.cameraOn = !isCameraOff;
          this.sendCameraUpdate();
        }
      }

      // Track Teams chat
      const chatMessages = document.querySelectorAll('[data-tid="chat-pane-message"]');
      if (chatMessages.length > this.chatMessages) {
        this.chatMessages = chatMessages.length;
        this.sendMessage('CHAT_MESSAGE', {
          totalMessages: this.chatMessages,
          newMessage: true
        });
      }

      // Track hand raising
      const handRaiseButton = document.querySelector('[data-tid="hand-raise-button"]');
      if (handRaiseButton && handRaiseButton.classList.contains('ts-calling-button-raised')) {
        this.sendMessage('PARTICIPANT_ACTION', {
          action: 'hand_raised'
        });
      }

      // Track screen sharing
      const screenShareButton = document.querySelector('[data-tid="screen-share-button"]');
      if (screenShareButton && screenShareButton.classList.contains('ts-calling-button-screen-sharing')) {
        this.sendMessage('PARTICIPANT_ACTION', {
          action: 'screen_share_active'
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  trackGoogleMeet() {
    const observer = new MutationObserver((mutations) => {
      // Track Google Meet mute button
      const muteButton = document.querySelector('[data-tooltip*="microphone"], [aria-label*="microphone"]');
      if (muteButton) {
        const isMuted = muteButton.getAttribute('data-is-muted') === 'true' || 
                       muteButton.classList.contains('muted');
        if (this.microphoneOn !== !isMuted) {
          this.microphoneOn = !isMuted;
          this.sendMicrophoneUpdate();
        }
      }

      // Track Google Meet camera button
      const cameraButton = document.querySelector('[data-tooltip*="camera"], [aria-label*="camera"]');
      if (cameraButton) {
        const isCameraOff = cameraButton.getAttribute('data-is-muted') === 'true' ||
                           cameraButton.classList.contains('muted');
        if (this.cameraOn !== !isCameraOff) {
          this.cameraOn = !isCameraOff;
          this.sendCameraUpdate();
        }
      }

      // Track Google Meet chat
      const chatMessages = document.querySelectorAll('[data-message-text]');
      if (chatMessages.length > this.chatMessages) {
        this.chatMessages = chatMessages.length;
        this.sendMessage('CHAT_MESSAGE', {
          totalMessages: this.chatMessages,
          newMessage: true
        });
      }

      // Track captions
      const captionsButton = document.querySelector('[aria-label*="captions"], [data-tooltip*="captions"]');
      if (captionsButton && captionsButton.getAttribute('aria-pressed') === 'true') {
        this.sendMessage('PARTICIPANT_ACTION', {
          action: 'captions_enabled'
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  trackWebex() {
    const observer = new MutationObserver((mutations) => {
      // Track Webex mute button
      const muteButton = document.querySelector('[aria-label*="Mute"], [aria-label*="mute"]');
      if (muteButton) {
        const isMuted = muteButton.getAttribute('aria-label').toLowerCase().includes('unmute');
        if (this.microphoneOn !== !isMuted) {
          this.microphoneOn = !isMuted;
          this.sendMicrophoneUpdate();
        }
      }

      // Track Webex camera button
      const cameraButton = document.querySelector('[aria-label*="Camera"], [aria-label*="camera"], [aria-label*="Video"], [aria-label*="video"]');
      if (cameraButton) {
        const isCameraOff = cameraButton.getAttribute('aria-label').toLowerCase().includes('start');
        if (this.cameraOn !== !isCameraOff) {
          this.cameraOn = !isCameraOff;
          this.sendCameraUpdate();
        }
      }

      // Track Webex chat
      const chatMessages = document.querySelectorAll('.chat-message, [data-testid="chat-message"]');
      if (chatMessages.length > this.chatMessages) {
        this.chatMessages = chatMessages.length;
        this.sendMessage('CHAT_MESSAGE', {
          totalMessages: this.chatMessages,
          newMessage: true
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  sendMicrophoneUpdate() {
    this.sendMessage('PARTICIPANT_ACTION', {
      action: this.microphoneOn ? 'microphone_on' : 'microphone_off',
      microphoneState: this.microphoneOn
    });
  }

  sendCameraUpdate() {
    this.sendMessage('PARTICIPANT_ACTION', {
      action: this.cameraOn ? 'camera_on' : 'camera_off',
      cameraState: this.cameraOn
    });
  }

  calculateEngagementScore() {
    let score = 0;
    
    // Tab activity (40% weight)
    score += this.isTabActive ? 40 : 0;
    
    // Mouse/keyboard activity (30% weight)
    const activityScore = Math.min((this.mouseActivity + this.keyboardActivity) / 10, 1) * 30;
    score += activityScore;
    
    // Audio/video participation (20% weight)
    if (this.microphoneOn) score += 10;
    if (this.cameraOn) score += 10;
    
    // Chat participation (10% weight)
    const chatScore = Math.min(this.chatMessages / 5, 1) * 10;
    score += chatScore;
    
    return Math.round(score);
  }

  startPeriodicUpdates() {
    // Send engagement data every 30 seconds
    setInterval(() => {
      if (!this.isActive) return;
      
      this.engagementScore = this.calculateEngagementScore();
      
      const activityData = {
        mouseActivity: this.mouseActivity,
        keyboardActivity: this.keyboardActivity,
        isTabActive: this.isTabActive,
        microphoneOn: this.microphoneOn,
        cameraOn: this.cameraOn,
        chatMessages: this.chatMessages,
        engagementScore: this.engagementScore,
        lastActivity: this.lastMouseMove,
        event: 'periodic_update'
      };

      this.sendMessage('MEETING_DATA', activityData);
    }, 30000);

    // Send heartbeat every 5 minutes
    setInterval(() => {
      if (!this.isActive) return;
      
      this.sendMessage('MEETING_DATA', {
        event: 'heartbeat',
        timestamp: Date.now()
      });
    }, 300000);
  }

  sendMessage(type, data) {
    if (chrome && chrome.runtime) {
      chrome.runtime.sendMessage({
        type: type,
        data: data
      }).catch(error => {
        console.error('Failed to send message:', error);
      });
    }
  }

  stop() {
    this.isActive = false;
    this.sendMessage('MEETING_DATA', {
      event: 'tracking_stopped',
      timestamp: Date.now()
    });
  }
}

// Initialize tracker when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new MeetingTracker();
  });
} else {
  new MeetingTracker();
}