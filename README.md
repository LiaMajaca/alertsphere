# 🛡️ AlertSphere - Advanced Safety Navigation

Real-time safety app with AI-powered risk assessment, danger zone detection, and comprehensive safety features. Built for Johannesburg with real crime data and verified safe locations.

## ✨ Core Features

### 🗺️ Interactive Safety Map
- **Live Danger Zones**: 20+ real danger zones based on Johannesburg crime statistics
- **Risk Intensity Visualization**: Color-coded zones (red=high, yellow=medium, green=low)
- **Real-time GPS Tracking**: Continuous location monitoring with movement path visualization
- **Multi-layer Maps**: Switch between street, satellite, and dark mode views
- **Safe Zone Network**: Police stations, hospitals, churches with verified locations
- **Custom Markers**: Add personal points of interest and incident markers

### 🚨 Emergency & Incident System
- **One-tap Emergency**: Instant emergency alert with nearest safe zone routing
- **Incident Reporting**: Report crimes, accidents, or safety concerns with location data
- **Photo Evidence**: Upload and attach photos to incident reports
- **Anonymous Reporting**: Option to report incidents without revealing identity
- **Real-time Alerts**: Instant notifications when incidents are reported nearby
- **Automatic Case Creation**: Every incident automatically creates a trackable case

### 📋 Advanced Case Management
- **Case Creation**: Automatic case generation from incident reports with unique IDs
- **Evidence Management**: Upload photos, documents, witness statements to cases
- **Case Status Tracking**: Monitor case progress and modifications over time
- **Privacy Controls**: Toggle cases between private and public visibility
- **Evidence Storage**: Secure local storage of all case evidence and files
- **Case Export**: Download complete case files in JSON format
- **Search & Filter**: Find specific cases by ID, type, or date

### 🌐 Community Safety Network
- **Public Cases**: View anonymized public safety cases from other users
- **Community Awareness**: Private cases share minimal info (type, date, area) for community awareness
- **Real-time Synchronization**: WebSocket-powered live updates across all users
- **Evidence Sharing**: View photos and evidence from public cases
- **Case Details**: Access full information for public cases while protecting privacy
- **Community Alerts**: Get notified when cases are reported in your area

### 🤖 AI-Powered Risk Assessment
- **Behavioral Analysis**: Learn from user movement patterns and habits
- **Risk Scoring**: Dynamic 0-100% risk assessment based on multiple factors
- **Time-based Analysis**: Higher risk during late night hours (22:00-05:00)
- **Location Intelligence**: Proximity to danger zones increases risk score
- **Movement Speed Analysis**: Detect unusual movement patterns
- **Predictive Alerts**: Proactive warnings based on risk factors
- **Smart Recommendations**: Personalized safety suggestions
- **Pattern Learning**: AI adapts to individual user behavior over time

### 👥 Social Safety Features
- **Buddy System**: Share live location with trusted emergency contacts
- **Location Broadcasting**: Real-time position sharing with selected contacts
- **Emergency Contact Integration**: Quick access to emergency numbers (10111, 10177)
- **Group Safety**: Monitor multiple contacts simultaneously
- **Safe Check-ins**: Automated safety confirmations

### 🛡️ Advanced Protection
- **Geofencing**: Create custom safe zones with entry/exit notifications
- **Safe Route Planning**: Navigate while avoiding known danger zones
- **Automatic Routing**: Emergency button routes to nearest safe location
- **Zone Avoidance**: Mark dangerous areas to avoid in future navigation
- **Distance Monitoring**: Real-time distance to nearest safe zone
- **Path Visualization**: See your movement history on the map

## 🚀 Quick Start

### One-Command Installation
```bash
./setup.sh
```

### Manual Setup
```bash
# Install dependencies
pip3 install flask flask-socketio flask-cors

# Run AlertSphere
python3 app.py
```

### Access
Open http://localhost:5000 in your browser

## 🎮 Controls & Navigation

### 🖱️ Mouse Controls
- **Single Click**: Show location info and quick actions
- **Double Click**: Switch map layer
- **Marker Click**: View detailed information
- **Zone Click**: See risk level and avoidance options

### 📱 Touch Controls (Mobile)
- **Tap**: Location info
- **Double Tap**: Switch map view
- **Long Press**: Quick incident report
- **Pinch**: Zoom in/out
- **Swipe**: Pan map

## 🔧 Technical Architecture

### Frontend Stack
- **HTML5/CSS3**: Modern responsive design with glassmorphism effects
- **JavaScript ES6+**: Modular code with real-time features
- **Leaflet.js**: Interactive mapping with multiple tile providers
- **WebSocket Client**: Real-time communication
- **LocalStorage**: Client-side data persistence
- **FileReader API**: Photo and document upload handling

### Backend Stack
- **Python Flask**: Lightweight web framework
- **Flask-SocketIO**: WebSocket support for real-time features
- **Flask-CORS**: Cross-origin resource sharing
- **In-memory Storage**: Fast data access for development
- **RESTful APIs**: Clean endpoint design

### Real-time Features
- **WebSocket Connections**: Instant updates across all users
- **Live Case Synchronization**: Real-time case status updates
- **Emergency Broadcasts**: Instant emergency alerts
- **Incident Notifications**: Live incident reporting
- **Location Sharing**: Real-time buddy system updates

### Data Management
- **Local Storage**: User cases and preferences stored locally
- **Server Synchronization**: Public cases shared across users
- **Evidence Storage**: Photos and files stored as base64 data
- **Privacy Protection**: Minimal data sharing for private cases

## 🌍 Johannesburg Integration

### Real Crime Data Zones
- **CBD & Inner City**: Hillbrow, Berea, Yeoville (High Risk)
- **Transport Hubs**: Park Station, Braamfontein (Medium-High Risk)
- **Highway Hotspots**: M1, N1, R21 corridors (Hijacking Risk)
- **Residential Areas**: Alexandra, Soweto, Orange Farm (Variable Risk)
- **Shopping Areas**: Roodepoort, Sandton periphery (Theft Risk)

### Verified Safe Locations
- **Police Stations**: Johannesburg Central, Hillbrow, Honeydew
- **Hospitals**: Charlotte Maxeke, Leratong, Milpark
- **Religious Centers**: St. Mary's Cathedral, Rhema Bible Church
- **Emergency Services**: Direct integration with SA emergency numbers

## 📊 AI Risk Factors

### Time-based Risk
- **High Risk**: 22:00 - 05:00 (+30 points)
- **Medium Risk**: 18:00 - 22:00, 05:00 - 07:00 (+15 points)
- **Weekend Factor**: Saturday/Sunday (+10 points)

### Location-based Risk
- **Danger Zone Proximity**: <1km (+25 points), <2km (+10 points)
- **Safe Zone Distance**: Further = higher risk
- **Movement Patterns**: Unusual speed or stationary behavior

### Behavioral Analysis
- **Speed Detection**: >50km/h (+15 points, possible vehicle)
- **Stationary Risk**: <1km/h in risky areas (+5 points)
- **Pattern Learning**: Adapts to individual user habits
- **Historical Data**: Uses past 100 location points for analysis

## 🔒 Privacy & Security

### Data Protection
- **Local Storage**: Sensitive data stays on device
- **Minimal Sharing**: Private cases only share type, date, general area
- **Anonymous Options**: Report incidents without identity
- **No Personal Data**: No names, contacts, or personal info stored on server

### Privacy Controls
- **Case Visibility**: Toggle between private and public
- **Evidence Control**: Choose what evidence to include in public cases
- **Location Precision**: Only general area shared for private cases
- **Buddy System**: Opt-in location sharing with trusted contacts

## 🚀 Performance Features

### Optimization
- **Efficient Mapping**: Leaflet.js for smooth map interactions
- **Smart Loading**: Zones loaded on-demand
- **Path Optimization**: Limited to 50 recent location points
- **Memory Management**: Automatic cleanup of old data

### Responsive Design
- **Mobile-first**: Optimized for smartphones and tablets
- **Touch Controls**: Gesture-based navigation
- **Adaptive UI**: Scales to any screen size
- **Offline Capability**: Core features work without internet

## 🛠️ Development

### File Structure
```
alertsphere/
├── app.py                 # Flask backend server
├── setup.sh              # One-command setup script
├── templates/
│   └── index.html        # Main application interface
└── static/
    ├── app.js            # Core application logic
    ├── buddy.js          # Buddy system & geofencing
    ├── cases.js          # Case management system
    └── style.css         # Cyberpunk UI styling
```

### API Endpoints
- `GET /` - Main application
- `GET /api/danger-zones` - Fetch danger zone data
- `GET /api/safe-zones` - Fetch safe location data
- `POST /api/check-location` - Check if location is in danger zone
- `POST /api/emergency` - Report emergency and get nearest safe zone
- `POST /api/report-incident` - Submit incident report
- `GET /api/incidents` - Fetch all reported incidents
- `GET /api/public-cases` - Fetch community cases
- `POST /api/public-cases` - Share case with community
- `POST /api/update-case-status` - Update case privacy status

### WebSocket Events
- `danger_alert` - User entered danger zone
- `emergency_alert` - Emergency reported nearby
- `incident_reported` - New incident in area
- `case_status_updated` - Case privacy status changed

## 🌟 Future Enhancements

- **Machine Learning**: Advanced pattern recognition
- **Offline Maps**: Full offline functionality
- **Multi-city Support**: Expand beyond Johannesburg
- **Advanced Analytics**: Detailed safety statistics
- **Integration APIs**: Connect with security services
- **Mobile Apps**: Native iOS/Android applications

---

**AlertSphere** - Your intelligent safety companion for navigating urban environments safely. Built with ❤️ for community safety.