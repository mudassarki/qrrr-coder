# QR Pro - Professional QR Code Scanner & Generator

A modern, professional web application for scanning and generating QR codes with a beautiful user interface, smooth animations, and comprehensive features.

## 🚀 Features

### QR Code Scanner
- **Live Camera Scanning**: Real-time QR code detection using your device's camera
- **Image Upload**: Scan QR codes from uploaded image files
- **Auto-scan**: Automatic scanning when camera is active
- **Multiple Camera Support**: Choose from available camera devices

### QR Code Generator
- **Multiple Types**: Generate QR codes for text, URLs, emails, phone numbers, and WiFi
- **Customizable Size**: Choose from small (200x200), medium (300x300), or large (500x500)
- **Download**: Save generated QR codes as PNG images
- **Share**: Share QR codes using native sharing API

### History Management
- **Recent Scans**: Quick access to your last 10 scanned QR codes
- **Full History**: Complete history of all scanned QR codes
- **Search & Filter**: Find specific scans by content or type
- **Export**: Export your scan history as JSON
- **Local Storage**: All data stored locally on your device

### Professional UI/UX
- **Modern Design**: Beautiful gradient backgrounds and card-based layout
- **Smooth Animations**: Professional transitions and hover effects
- **Responsive**: Works perfectly on desktop, tablet, and mobile devices
- **Dark/Light Theme**: Automatic theme detection with manual override
- **Loading Animations**: Professional loading screens and progress indicators

### Settings & Customization
- **Camera Settings**: Select preferred camera device
- **Notifications**: Sound and vibration feedback
- **Data Management**: Configure history limits and auto-save
- **Theme Control**: Light, dark, or automatic theme switching
- **Animation Control**: Enable/disable animations

## 🛠️ Setup Instructions

### Option 1: Simple File Opening
1. Open the `qr` folder
2. Double-click on `index.html`
3. The app will open in your default web browser

### Option 2: Local Server (Recommended)
For full camera functionality, serve the files over HTTPS:

#### Using Python:
```bash
cd "C:\Users\SS COMPUTER\Desktop\qr"
python -m http.server 8000
```
Then open: `http://localhost:8000`

#### Using Node.js (http-server):
```bash
npm install -g http-server
cd "C:\Users\SS COMPUTER\Desktop\qr"
http-server -p 8000
```

#### Using Live Server (VS Code Extension):
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## 📱 Usage Guide

### Scanning QR Codes
1. **Navigate to Scanner**: Click the "Scanner" tab in the navigation
2. **Start Camera**: Click "Start Camera" button to activate your camera
3. **Position QR Code**: Hold the QR code within the scanning frame
4. **Auto Detection**: The app will automatically detect and decode the QR code
5. **View Results**: Scan results appear below with options to copy or open URLs

### Generating QR Codes
1. **Navigate to Generator**: Click the "Generator" tab
2. **Select Type**: Choose the type of QR code (Text, URL, Email, Phone, WiFi)
3. **Enter Content**: Type or paste the content you want to encode
4. **Choose Size**: Select your preferred QR code size
5. **Generate**: Click "Generate QR Code" button
6. **Download/Share**: Use the action buttons to download or share your QR code

### Managing History
- **Recent Scans**: View your latest scans in the "Recent" tab
- **Full History**: Access complete history in the "History" tab
- **Search**: Use the search bar to find specific scans
- **Filter**: Filter by content type (URL, Text, Email, Phone)
- **Actions**: Copy or delete individual items
- **Export**: Download your complete history as a JSON file

### Customizing Settings
1. **Go to Settings**: Click the "Settings" tab
2. **Camera**: Select your preferred camera device
3. **Appearance**: Choose light, dark, or auto theme
4. **Notifications**: Enable/disable sound and vibration alerts
5. **Data**: Configure history limits and auto-save preferences

## 🔧 Technical Details

### Technologies Used
- **HTML5**: Semantic markup and modern web standards
- **CSS3**: Advanced styling with custom properties and animations
- **JavaScript ES6+**: Modern JavaScript with classes and async/await
- **Web APIs**: MediaDevices, Canvas, Clipboard, Vibration APIs
- **External Libraries**:
  - jsQR: QR code scanning library
  - qrcode-generator: QR code generation library
  - Font Awesome: Professional icons
  - Google Fonts: Poppins font family

### Browser Compatibility
- **Chrome/Chromium**: Full support
- **Firefox**: Full support
- **Safari**: Full support (iOS 11+)
- **Edge**: Full support

### Permissions Required
- **Camera Access**: For live QR code scanning
- **Notifications** (optional): For scan completion alerts

### File Structure
```
qr/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Complete styling and animations
├── js/
│   └── app.js          # Main application JavaScript
├── images/             # Directory for any additional images
├── sw.js              # Service worker for PWA functionality
└── README.md          # This documentation
```

## 🎨 Customization

The app uses CSS custom properties (variables) for easy theming. Key variables include:

```css
:root {
    --primary-color: #667eea;      /* Main brand color */
    --secondary-color: #764ba2;    /* Secondary brand color */
    --success-color: #48bb78;      /* Success indicators */
    --danger-color: #f56565;       /* Error indicators */
    --border-radius: 12px;         /* Rounded corners */
}
```

## 🔒 Privacy & Security

- **Local Storage**: All data is stored locally on your device
- **No Server Communication**: The app works entirely offline after initial load
- **Camera Privacy**: Camera access is only used for scanning, no data is transmitted
- **Open Source**: All code is visible and can be audited

## 🚨 Troubleshooting

### Camera Issues
- **Permission Denied**: Check browser settings and allow camera access
- **Camera Not Working**: Try refreshing the page or restarting the browser
- **Multiple Cameras**: Use Settings to select the correct camera device

### QR Code Not Scanning
- **Poor Lighting**: Ensure good lighting conditions
- **Distance**: Hold the QR code at appropriate distance from camera
- **Focus**: Make sure the camera is focused on the QR code
- **Quality**: Ensure the QR code is clear and not damaged

### General Issues
- **App Not Loading**: Check internet connection for initial load
- **Features Missing**: Use a modern browser with JavaScript enabled
- **Performance**: Close other browser tabs if the app runs slowly

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests to improve the application.

---

**QR Pro** - Professional QR Code Scanner & Generator
Made with ❤️ for modern web browsers
