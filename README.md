# Niche - AI-Powered Event Discovery Platform

[![React](https://img.shields.io/badge/React-19.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0+-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![Flask](https://img.shields.io/badge/Flask-2.0+-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)

> **A full-stack web application that connects people with niche community events through AI-powered recommendations and intelligent matching algorithms.**

## 🎯 Project Vision

Niche solves the problem of discovering small, specialized community events that match individual interests. The platform focuses on intimate gatherings (15-50 people) that foster meaningful connections around shared passions, using machine learning to recommend events based on user preferences and behavior.

## 🏗️ Technical Architecture

### Frontend Stack
- **React 19.2** with modern hooks and functional components
- **Material-UI** for component library and responsive design
- **Context API** for state management
- **React Router** for client-side routing
- **Responsive Design** with mobile-first approach

### Backend Stack
- **Flask (Python)** RESTful API server
- **Node.js/Express** secondary API layer
- **MongoDB** with Mongoose ODM
- **JWT Authentication** with secure token management
- **BCrypt** password hashing

### Key Features Implemented
- **User Authentication System** - Registration, login, profile management
- **Event Management** - Create, edit, delete, and browse events
- **AI Recommendation Engine** - Personalized event suggestions
- **Geospatial Search** - Location-based event discovery
- **Analytics Dashboard** - User engagement metrics and insights
- **Responsive UI** - Optimized for desktop and mobile devices

## 🧠 AI & Algorithm Development

### Niche Score Algorithm
Developed a proprietary scoring system that evaluates events based on:
```python
def calculate_niche_score(event_data):
    score = 50  # Base score
    
    # Group size factor (40% weight)
    if event_data['max_attendees'] <= 8:
        score += 30
    elif event_data['max_attendees'] <= 15:
        score += 20
    elif event_data['max_attendees'] <= 25:
        score += 10
    
    # Category rarity factor (30% weight)
    rarity_scores = {
        'miniature-painting': 35,
        'fermentation': 32,
        'urban-sketching': 28,
        'mushroom-foraging': 30
    }
    score += rarity_scores.get(event_data['category'], 15)
    
    return min(score, 100)
```

### Recommendation System
Implemented collaborative filtering and content-based filtering to suggest relevant events:
- **User Interest Matching** - Analyzes user preferences and behavior
- **Location Proximity** - Considers geographical convenience
- **Social Network Analysis** - Recommends based on community connections

## 📊 Database Design

### MongoDB Schema Architecture
```javascript
// User Schema
{
  name: String,
  email: String,
  location: {
    city: String,
    coordinates: { lat: Number, lng: Number }
  },
  interests: [String],
  analytics: {
    eventsAttended: Number,
    eventsCreated: Number,
    communityImpactScore: Number
  }
}

// Event Schema
{
  title: String,
  description: String,
  category: String,
  location: { venue: String, coordinates: GeoJSON },
  dateTime: { start: Date, end: Date },
  maxAttendees: Number,
  nicheScore: Number,
  attendees: [ObjectId]
}
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.13+
- MongoDB 6.0+

### Installation
```bash
# Clone the repository
git clone https://github.com/arjunbojja/niche-project.git
cd niche-project

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
pip install -r requirements.txt

# Start development servers
npm run dev          # Frontend (React)
python run.py        # Backend (Flask)
node server.js       # Node.js API layer
```

### Environment Setup
```env
# Frontend (.env)
REACT_APP_API_URL=http://localhost:5000

# Backend (.env)
MONGODB_URI=mongodb://localhost:27017/niche
JWT_SECRET=your_jwt_secret
FLASK_ENV=development
```

## 🎨 UI/UX Highlights

- **Modern Design System** - Custom Material-UI theming with glassmorphism effects
- **Interactive Components** - Smooth animations and micro-interactions
- **Data Visualization** - Charts and analytics with Recharts integration
- **Accessibility** - WCAG 2.1 compliant with keyboard navigation support
- **Progressive Web App** - Offline capabilities and mobile optimization

## 📈 Technical Achievements

### Performance Optimizations
- **Code Splitting** - Route-based lazy loading for faster initial load
- **Database Indexing** - Optimized MongoDB queries with compound indexes
- **Caching Strategy** - Implemented client-side and server-side caching
- **Bundle Optimization** - Webpack analysis and dependency optimization

### Security Implementation
- **Authentication** - JWT tokens with secure expiration handling
- **Data Validation** - Input sanitization and schema validation
- **CORS Configuration** - Secure cross-origin resource sharing
- **Environment Security** - Sensitive data protection with environment variables

## 🧪 Testing & Quality Assurance

```bash
# Frontend Testing
npm test                 # Jest and React Testing Library
npm run test:coverage    # Generate coverage reports

# Backend Testing
python -m pytest        # Python unit tests
npm run test:api        # API endpoint testing
```

## 📊 Analytics & Metrics

Built comprehensive analytics system tracking:
- **User Engagement** - Session duration, page views, interaction rates
- **Event Performance** - Attendance rates, popularity metrics
- **Algorithm Effectiveness** - Recommendation accuracy and user satisfaction
- **Community Growth** - User acquisition and retention analytics

## 🏆 Project Highlights

- **Full-Stack Development** - Complete end-to-end application development
- **AI/ML Integration** - Custom algorithms for personalized recommendations
- **Scalable Architecture** - Modular design supporting future enhancements
- **Modern Tech Stack** - Latest versions of React, Python, and MongoDB
- **Performance Focus** - Optimized for speed and user experience
- **Security-First** - Implemented industry-standard security practices

## 🚀 Future Enhancements

- **Machine Learning** - TensorFlow integration for advanced recommendations
- **Real-time Features** - WebSocket implementation for live updates
- **Mobile Application** - React Native cross-platform development
- **Payment Integration** - Stripe API for event monetization
- **Advanced Analytics** - Predictive modeling and trend analysis

## 👨‍💻 Developer

**Arjun Bojja**  
Information Science Student | University of Maryland, College Park  
Specializing in Full-Stack Development, AI/ML, and Data Analytics

[Portfolio](http://arjun-bojja-portfolio.web.app) | [LinkedIn](https://www.linkedin.com/in/arjun-bojja/) | [GitHub](https://github.com/arjunbojja1)

---

*Built with modern web technologies and AI-driven algorithms to create meaningful community connections.*