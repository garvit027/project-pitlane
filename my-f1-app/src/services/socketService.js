
import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.botAlerts = [];
    this.chatMessages = [];
    this.liveScores = null;
    this.listeners = {
      botAlert: [],
      transactionStatus: [],
      protectionUpdate: [],
      chatMessage: [],
      liveScore: []
    };
  }

  connect() {
    this.socket = io('http://localhost:5000'); // Your chat server port
    
    this.socket.on('connect', () => {
      console.log('🔗 Connected to real-time services');
      this.isConnected = true;
      this.notifyListeners('protectionUpdate', { status: 'connected', message: 'Real-time services active' });
      
      // Join chat when connected
      this.joinChat();
    });

    // Bot alerts from mempool scanner
    this.socket.on('bot-alert', (alertData) => {
      console.log('🚨 Bot Alert:', alertData);
      this.handleBotAlert(alertData);
    });

    // Chat messages
    this.socket.on('receiveMessage', (message) => {
      console.log('💬 New message:', message);
      this.handleChatMessage(message);
    });

    // Previous chat messages when joining
    this.socket.on('previousMessages', (messages) => {
      console.log('📨 Loaded previous messages:', messages.length);
      this.chatMessages = messages;
      this.notifyListeners('chatMessage', { type: 'history', messages });
    });

    // Live score updates
    this.socket.on('liveScore', (score) => {
      console.log('🏁 Live score update:', score);
      this.liveScores = score;
      this.notifyListeners('liveScore', score);
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Disconnected from real-time services');
      this.isConnected = false;
      this.notifyListeners('protectionUpdate', { status: 'disconnected', message: 'Real-time services offline' });
    });

    this.socket.on('error', (error) => {
      console.error('Socket Error:', error);
    });
  }

  // Chat methods
  joinChat() {
    if (this.socket && this.isConnected) {
      this.socket.emit('joinChat');
    }
  }

  sendMessage(messageData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('sendMessage', {
        ...messageData,
        timestamp: new Date().toISOString()
      });
    } else {
      console.warn('Cannot send message: Socket not connected');
    }
  }

  handleChatMessage(message) {
    this.chatMessages.push(message);
    
    // Keep only last 100 messages
    if (this.chatMessages.length > 100) {
      this.chatMessages = this.chatMessages.slice(-100);
    }
    
    this.notifyListeners('chatMessage', { type: 'new', message });
  }

  // Bot detection methods (existing)
  handleBotAlert(alert) {
    this.botAlerts.unshift(alert);
    if (this.botAlerts.length > 10) {
      this.botAlerts = this.botAlerts.slice(0, 10);
    }
    this.notifyListeners('botAlert', alert);
    this.showBotWarning(alert);
  }

  showBotWarning(alert) {
    const warning = document.createElement('div');
    warning.className = 'bot-warning-notification';
    warning.innerHTML = `
      <div class="warning-header">
        <span class="warning-icon">🚨</span>
        <strong>Bot Activity Detected</strong>
        <button class="close-warning" onclick="this.parentElement.parentElement.remove()">×</button>
      </div>
      <div class="warning-body">
        <p>High gas transaction detected in mempool</p>
        <div class="alert-details">
          <span>Gas: ${alert.gasPrice} Gwei</span>
          <span>From: ${alert.from?.slice(0, 8)}...</span>
        </div>
      </div>
    `;
    
    document.body.appendChild(warning);
    setTimeout(() => {
      if (warning.parentElement) warning.remove();
    }, 10000);
  }

  // Event subscription system
  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }

  notifyListeners(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  // Getters
  getRecentAlerts() {
    return this.botAlerts;
  }

  getChatMessages() {
    return this.chatMessages;
  }

  getLiveScores() {
    return this.liveScores;
  }

  getConnectionStatus() {
    return this.isConnected;
  }
}

export default new SocketService();