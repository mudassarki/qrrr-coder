// QR Pro - Professional QR Code Scanner & Generator
// Main Application JavaScript

class QRPro {
    constructor() {
        this.currentPage = 'scanner';
        this.stream = null;
        this.scanInterval = null;
        this.scanHistory = JSON.parse(localStorage.getItem('qr-scan-history') || '[]');
        this.settings = JSON.parse(localStorage.getItem('qr-settings') || JSON.stringify({
            autoScan: true,
            soundNotifications: true,
            vibrateNotifications: true,
            historyLimit: 100,
            theme: 'auto',
            animations: true,
            autoSave: true
        }));

        this.init();
    }

    init() {
        this.checkLibraries();
        this.hideLoadingScreen();
        this.setupEventListeners();
        this.loadSettings();
        this.updateHistoryDisplays();
        this.setupTheme();
    }

    checkLibraries() {
        // Check if required libraries are loaded
        const libraries = {
            jsQR: typeof jsQR !== 'undefined',
            qrcode: typeof qrcode !== 'undefined'
        };
        
        console.log('Library status:', libraries);
        
        if (!libraries.jsQR) {
            console.error('jsQR library not loaded');
            this.showToast('QR scanning library failed to load. Please refresh the page.', 'error');
        } else {
            console.log('✅ jsQR library loaded successfully');
        }
        
        if (!libraries.qrcode) {
            console.error('qrcode library not loaded');
            this.showToast('QR generation library failed to load. Please refresh the page.', 'error');
        } else {
            console.log('✅ qrcode library loaded successfully');
            this.createTestQR();
        }
    }

    createTestQR() {
        try {
            // Test QR generation
            const qr = qrcode(0, 'M');
            qr.addData('TEST');
            qr.make();
            console.log('✅ QR generation test successful');
        } catch (error) {
            console.error('❌ QR generation test failed:', error);
        }
    }

    hideLoadingScreen() {
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
            }
        }, 2000);
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });

        // Mobile menu toggle
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', this.toggleMobileMenu.bind(this));
        }

        // Scanner controls
        document.getElementById('start-camera')?.addEventListener('click', this.startCamera.bind(this));
        document.getElementById('stop-camera')?.addEventListener('click', this.stopCamera.bind(this));
        document.getElementById('upload-image')?.addEventListener('click', () => {
            document.getElementById('image-upload').click();
        });
        document.getElementById('image-upload')?.addEventListener('change', this.handleImageUpload.bind(this));

        // Scan result actions
        document.getElementById('copy-result')?.addEventListener('click', this.copyResult.bind(this));
        document.getElementById('open-result')?.addEventListener('click', this.openResult.bind(this));

        // Generator controls
        document.getElementById('generate-qr')?.addEventListener('click', this.generateQRCode.bind(this));
        document.getElementById('download-qr')?.addEventListener('click', this.downloadQRCode.bind(this));
        document.getElementById('share-qr')?.addEventListener('click', this.shareQRCode.bind(this));

        // QR type change
        document.getElementById('qr-type')?.addEventListener('change', this.updateQRInputPlaceholder.bind(this));

        // History controls
        document.getElementById('clear-history')?.addEventListener('click', this.clearHistory.bind(this));
        document.getElementById('export-history')?.addEventListener('click', this.exportHistory.bind(this));
        document.getElementById('search-history')?.addEventListener('input', this.filterHistory.bind(this));
        document.getElementById('filter-type')?.addEventListener('change', this.filterHistory.bind(this));

        // Settings
        document.querySelectorAll('#settings input, #settings select').forEach(input => {
            input.addEventListener('change', this.updateSettings.bind(this));
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));
    }

    navigateToPage(pageId) {
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-page="${pageId}"]`)?.classList.add('active');

        // Show/hide pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId)?.classList.add('active');

        this.currentPage = pageId;

        // Page-specific initialization
        if (pageId === 'settings') {
            this.loadCameraDevices();
        }
    }

    toggleMobileMenu() {
        const nav = document.querySelector('.nav');
        const toggle = document.querySelector('.mobile-menu-toggle');
        
        nav.classList.toggle('mobile-open');
        toggle.classList.toggle('active');
        
        // Close menu when clicking on a nav link
        if (nav.classList.contains('mobile-open')) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    nav.classList.remove('mobile-open');
                    toggle.classList.remove('active');
                });
            });
        }
    }

    // Permission Management
    showPermissionDialog(type, message, onAllow, onDeny) {
        const overlay = document.createElement('div');
        overlay.className = 'permission-overlay';
        
        const dialog = document.createElement('div');
        dialog.className = 'permission-dialog';
        
        dialog.innerHTML = `
            <h3><i class="fas fa-${type === 'camera' ? 'camera' : 'images'}"></i> Permission Required</h3>
            <p>${message}</p>
            <div class="permission-buttons">
                <button class="btn btn-primary" id="allow-permission">
                    <i class="fas fa-check"></i> Allow
                </button>
                <button class="btn btn-outline" id="deny-permission">
                    <i class="fas fa-times"></i> Deny
                </button>
            </div>
        `;
        
        document.body.appendChild(overlay);
        document.body.appendChild(dialog);
        
        document.getElementById('allow-permission').onclick = () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            onAllow();
        };
        
        document.getElementById('deny-permission').onclick = () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            if (onDeny) onDeny();
        };
        
        overlay.onclick = () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            if (onDeny) onDeny();
        };
    }

    // Camera and Scanning Functions
    async startCamera() {
        // Check if camera permission is already granted
        try {
            const permissionStatus = await navigator.permissions.query({ name: 'camera' });
            
            if (permissionStatus.state === 'denied') {
                this.showPermissionDialog('camera', 
                    'QR Pro needs access to your camera to scan QR codes. Please allow camera access in your browser settings.',
                    () => this.requestCameraAccess(),
                    () => this.showToast('Camera access is required for scanning', 'warning')
                );
                return;
            }
        } catch (error) {
            // Permission API not supported, proceed with request
        }
        
        this.requestCameraAccess();
    }

    async requestCameraAccess() {
        try {
            const constraints = {
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            const video = document.getElementById('camera-video');
            video.srcObject = this.stream;

            document.getElementById('start-camera').style.display = 'none';
            document.getElementById('stop-camera').style.display = 'inline-flex';

            if (this.settings.autoScan) {
                this.startScanning();
            }

            this.showToast('Camera started successfully!', 'success');
        } catch (error) {
            console.error('Camera error:', error);
            
            if (error.name === 'NotAllowedError') {
                this.showToast('Camera access was denied. Please enable camera permissions and try again.', 'error');
            } else if (error.name === 'NotFoundError') {
                this.showToast('No camera found on this device.', 'error');
            } else if (error.name === 'NotReadableError') {
                this.showToast('Camera is already in use by another application.', 'error');
            } else {
                this.showToast('Failed to access camera. Please check permissions and try again.', 'error');
            }
        }
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }

        if (this.scanInterval) {
            clearInterval(this.scanInterval);
            this.scanInterval = null;
        }

        const video = document.getElementById('camera-video');
        video.srcObject = null;

        document.getElementById('start-camera').style.display = 'inline-flex';
        document.getElementById('stop-camera').style.display = 'none';

        this.showToast('Camera stopped', 'info');
    }

    startScanning() {
        if (this.scanInterval) return;

        this.scanInterval = setInterval(() => {
            this.scanFrame();
        }, 300);
    }

    scanFrame() {
        const video = document.getElementById('camera-video');
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.height = video.videoHeight;
            canvas.width = video.videoWidth;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            if (code) {
                this.handleScanResult(code.data);
                clearInterval(this.scanInterval);
                this.scanInterval = null;
            }
        }
    }

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) {
            this.showToast('No file selected', 'warning');
            return;
        }

        // Check if it's an image file
        if (!file.type.startsWith('image/')) {
            this.showToast('Please select an image file', 'warning');
            return;
        }

        this.showToast('Processing image...', 'info');
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    
                    // Set canvas size to image size
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    // Draw image on canvas
                    context.drawImage(img, 0, 0, img.width, img.height);
                    
                    // Get image data
                    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                    
                    console.log('Image processed:', {
                        width: canvas.width,
                        height: canvas.height,
                        dataLength: imageData.data.length
                    });
                    
                    // Check if jsQR is loaded
                    if (typeof jsQR === 'undefined') {
                        this.showToast('QR scanner library not loaded. Please refresh the page.', 'error');
                        return;
                    }
                    
                    // Scan for QR code
                    const code = jsQR(imageData.data, imageData.width, imageData.height, {
                        inversionAttempts: "dontInvert",
                    });
                    
                    if (code) {
                        console.log('QR code found:', code.data);
                        this.handleScanResult(code.data);
                    } else {
                        // Try with different settings
                        const codeInverted = jsQR(imageData.data, imageData.width, imageData.height, {
                            inversionAttempts: "attemptBoth",
                        });
                        
                        if (codeInverted) {
                            console.log('QR code found (inverted):', codeInverted.data);
                            this.handleScanResult(codeInverted.data);
                        } else {
                            console.log('No QR code found in image');
                            this.showToast('No QR code found in the image. Make sure the image is clear and contains a valid QR code.', 'warning');
                        }
                    }
                } catch (error) {
                    console.error('Error processing image:', error);
                    this.showToast('Error processing image: ' + error.message, 'error');
                }
            };
            
            img.onerror = () => {
                this.showToast('Failed to load image. Please try a different image.', 'error');
            };
            
            img.src = e.target.result;
        };
        
        reader.onerror = () => {
            this.showToast('Failed to read file. Please try again.', 'error');
        };
        
        reader.readAsDataURL(file);
    }

    handleScanResult(data) {
        const resultElement = document.getElementById('scan-result');
        const resultText = document.getElementById('result-text');
        
        resultText.textContent = data;
        resultElement.style.display = 'block';

        // Add to history
        this.addToHistory(data);

        // Notifications
        if (this.settings.soundNotifications) {
            this.playNotificationSound();
        }
        
        if (this.settings.vibrateNotifications && 'vibrate' in navigator) {
            navigator.vibrate(200);
        }

        this.showToast('QR Code scanned successfully!', 'success');
    }

    copyResult() {
        const resultText = document.getElementById('result-text').textContent;
        navigator.clipboard.writeText(resultText).then(() => {
            this.showToast('Copied to clipboard!', 'success');
        });
    }

    openResult() {
        const resultText = document.getElementById('result-text').textContent;
        if (this.isValidURL(resultText)) {
            window.open(resultText, '_blank');
        } else {
            this.showToast('Not a valid URL', 'warning');
        }
    }

    // QR Code Generator Functions
    generateQRCode() {
        const type = document.getElementById('qr-type').value;
        const input = document.getElementById('qr-input').value.trim();
        const size = document.getElementById('qr-size').value;

        if (!input) {
            this.showToast('Please enter content to generate QR code', 'warning');
            return;
        }

        let qrData = input;

        // Format data based on type
        switch (type) {
            case 'url':
                if (!input.startsWith('http://') && !input.startsWith('https://')) {
                    qrData = 'https://' + input;
                }
                break;
            case 'email':
                qrData = `mailto:${input}`;
                break;
            case 'phone':
                qrData = `tel:${input}`;
                break;
            case 'wifi':
                // Assuming format: SSID,Password,Security
                const parts = input.split(',');
                if (parts.length >= 2) {
                    qrData = `WIFI:T:WPA;S:${parts[0]};P:${parts[1]};;`;
                }
                break;
        }

        try {
            const qr = qrcode(0, 'M');
            qr.addData(qrData);
            qr.make();

            const qrDisplay = document.getElementById('generated-qr');
            qrDisplay.innerHTML = qr.createImgTag(parseInt(size) / 25, 4);
            
            document.querySelector('.qr-actions').style.display = 'flex';
            this.currentQRData = qrData;
            this.currentQRSize = size;

            this.showToast('QR Code generated successfully!', 'success');
        } catch (error) {
            console.error('QR generation error:', error);
            this.showToast('Failed to generate QR code', 'error');
        }
    }

    downloadQRCode() {
        const qrImage = document.querySelector('#generated-qr img');
        if (!qrImage) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            const link = document.createElement('a');
            link.download = 'qrcode.png';
            link.href = canvas.toDataURL();
            link.click();

            this.showToast('QR Code downloaded!', 'success');
        };
        
        img.src = qrImage.src;
    }

    shareQRCode() {
        if (navigator.share) {
            navigator.share({
                title: 'QR Code',
                text: 'Check out this QR code!',
                url: this.currentQRData
            });
        } else {
            this.copyResult();
        }
    }

    updateQRInputPlaceholder() {
        const type = document.getElementById('qr-type').value;
        const input = document.getElementById('qr-input');
        
        const placeholders = {
            text: 'Enter any text here...',
            url: 'https://example.com',
            email: 'user@example.com',
            phone: '+1234567890',
            wifi: 'NetworkName,Password,WPA'
        };

        input.placeholder = placeholders[type] || 'Enter content here...';
    }

    // History Management
    addToHistory(data) {
        if (!this.settings.autoSave) return;

        const historyItem = {
            id: Date.now().toString(),
            data: data,
            type: this.detectDataType(data),
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString()
        };

        this.scanHistory.unshift(historyItem);

        // Apply history limit
        if (this.settings.historyLimit !== 'unlimited' && 
            this.scanHistory.length > parseInt(this.settings.historyLimit)) {
            this.scanHistory = this.scanHistory.slice(0, parseInt(this.settings.historyLimit));
        }

        this.saveHistory();
        this.updateHistoryDisplays();
    }

    detectDataType(data) {
        if (this.isValidURL(data)) return 'url';
        if (data.includes('@') && data.includes('.')) return 'email';
        if (data.match(/^\+?[\d\s\-\(\)]+$/)) return 'phone';
        if (data.startsWith('WIFI:')) return 'wifi';
        return 'text';
    }

    isValidURL(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    saveHistory() {
        localStorage.setItem('qr-scan-history', JSON.stringify(this.scanHistory));
    }

    updateHistoryDisplays() {
        this.updateRecentScans();
        this.updateHistoryList();
    }

    updateRecentScans() {
        const container = document.getElementById('recent-scans-list');
        if (!container) return;

        const recent = this.scanHistory.slice(0, 10);
        
        if (recent.length === 0) {
            container.innerHTML = '<p class="no-data">No recent scans</p>';
            return;
        }

        container.innerHTML = recent.map(item => this.createScanItemHTML(item)).join('');
    }

    updateHistoryList() {
        const container = document.getElementById('history-list');
        if (!container) return;

        if (this.scanHistory.length === 0) {
            container.innerHTML = '<p class="no-data">No scan history</p>';
            return;
        }

        container.innerHTML = this.scanHistory.map(item => this.createScanItemHTML(item)).join('');
    }

    createScanItemHTML(item) {
        const shortData = item.data.length > 50 ? item.data.substring(0, 50) + '...' : item.data;
        
        return `
            <div class="scan-item" data-id="${item.id}">
                <div class="scan-info">
                    <span class="scan-type">${item.type.toUpperCase()}</span>
                    <div class="scan-content">${shortData}</div>
                    <div class="scan-time">${item.date} at ${item.time}</div>
                </div>
                <div class="scan-actions">
                    <button class="btn btn-sm" onclick="qrPro.copyScanItem('${item.id}')">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="btn btn-sm" onclick="qrPro.deleteScanItem('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    copyScanItem(id) {
        const item = this.scanHistory.find(item => item.id === id);
        if (item) {
            navigator.clipboard.writeText(item.data).then(() => {
                this.showToast('Copied to clipboard!', 'success');
            });
        }
    }

    deleteScanItem(id) {
        this.scanHistory = this.scanHistory.filter(item => item.id !== id);
        this.saveHistory();
        this.updateHistoryDisplays();
        this.showToast('Item deleted', 'info');
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all history?')) {
            this.scanHistory = [];
            this.saveHistory();
            this.updateHistoryDisplays();
            this.showToast('History cleared', 'info');
        }
    }

    exportHistory() {
        if (this.scanHistory.length === 0) {
            this.showToast('No history to export', 'warning');
            return;
        }

        const data = JSON.stringify(this.scanHistory, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `qr-history-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showToast('History exported!', 'success');
    }

    filterHistory() {
        const searchTerm = document.getElementById('search-history').value.toLowerCase();
        const filterType = document.getElementById('filter-type').value;
        
        let filtered = this.scanHistory;
        
        if (filterType !== 'all') {
            filtered = filtered.filter(item => item.type === filterType);
        }
        
        if (searchTerm) {
            filtered = filtered.filter(item => 
                item.data.toLowerCase().includes(searchTerm)
            );
        }
        
        const container = document.getElementById('history-list');
        if (filtered.length === 0) {
            container.innerHTML = '<p class="no-data">No matching results</p>';
            return;
        }
        
        container.innerHTML = filtered.map(item => this.createScanItemHTML(item)).join('');
    }

    // Settings Management
    loadSettings() {
        Object.keys(this.settings).forEach(key => {
            const element = document.getElementById(key.replace(/([A-Z])/g, '-$1').toLowerCase());
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = this.settings[key];
                } else {
                    element.value = this.settings[key];
                }
            }
        });
    }

    updateSettings(event) {
        const element = event.target;
        const key = element.id.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        
        if (element.type === 'checkbox') {
            this.settings[key] = element.checked;
        } else {
            this.settings[key] = element.value;
        }
        
        localStorage.setItem('qr-settings', JSON.stringify(this.settings));
        
        // Apply setting changes immediately
        if (key === 'theme') {
            this.setupTheme();
        }
        
        this.showToast('Settings updated', 'success');
    }

    async loadCameraDevices() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            
            const select = document.getElementById('camera-select');
            select.innerHTML = '<option value="auto">Auto Select</option>';
            
            videoDevices.forEach((device, index) => {
                const option = document.createElement('option');
                option.value = device.deviceId;
                option.textContent = device.label || `Camera ${index + 1}`;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading camera devices:', error);
        }
    }

    setupTheme() {
        const theme = this.settings.theme;
        const body = document.body;
        
        body.classList.remove('theme-light', 'theme-dark');
        
        if (theme === 'dark') {
            body.classList.add('theme-dark');
        } else if (theme === 'light') {
            body.classList.add('theme-light');
        }
        // 'auto' uses CSS media query
    }

    // Utility Functions
    handleKeyboardShortcuts(event) {
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case '1':
                    event.preventDefault();
                    this.navigateToPage('scanner');
                    break;
                case '2':
                    event.preventDefault();
                    this.navigateToPage('generator');
                    break;
                case '3':
                    event.preventDefault();
                    this.navigateToPage('recent');
                    break;
                case '4':
                    event.preventDefault();
                    this.navigateToPage('history');
                    break;
                case '5':
                    event.preventDefault();
                    this.navigateToPage('settings');
                    break;
            }
        }
    }

    playNotificationSound() {
        // Create a simple notification sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
        
        // Add click to dismiss
        toast.addEventListener('click', () => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        });
    }

    getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.qrPro = new QRPro();
});

// Service Worker Registration for PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
