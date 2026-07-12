# Niche

Niche is a full-stack event discovery platform for smaller, interest-driven community gatherings. Users can find local events, create and manage their own events, save activities for later, join groups, connect with people who share their interests, and review engagement analytics.

![Niche event discovery page with search, location filters, and recommendations](docs/screenshots/event-discovery.png)

## Why I built it

Large event directories are useful for concerts and conferences, but they often bury the workshops, meetups, and small-group activities that help people form closer communities. Niche focuses the discovery experience on specialized interests, location, and group size.

## Engineering highlights

- Built a React and Material UI client with event discovery, authentication, profiles, event creation, and analytics pages
- Designed an Express API covering authentication, events, users, categories, recommendations, and analytics
- Modeled users and events with Mongoose schemas, validation rules, indexes, and reusable model methods
- Added text, category, date, and geospatial filters for event search
- Implemented recommendation scoring with shared interests, location, event similarity, and a custom niche score
- Added join, leave, save, and unsave workflows with authenticated ownership checks
- Secured the API with JWT authentication, bcrypt hashing, Helmet, rate limits, CORS configuration, and centralized error handling
- Built community features for user search, similar profiles, connections, and activity statistics

## Product experience

| Area | Capabilities |
| --- | --- |
| Discovery | Search by text, category, date, location, and proximity |
| Recommendations | Rank events using interests, location, similarity, and niche score |
| Event management | Create events, review details, join or leave, and save for later |
| Profiles | Update a profile and review created, attended, and saved events |
| Community | Find similar users, send connections, and browse a connection list |
| Analytics | Review global, engagement, community, and event-level metrics |

## Recommendation approach

Niche uses explainable application-level scoring rather than a trained machine learning model. Event routes combine:

- Interest overlap between the user and event categories
- Geographic proximity through MongoDB geospatial queries
- Event similarity and popularity signals
- A niche score based on group size and category specificity

This keeps the recommendation behavior deterministic and easy to inspect while still giving each user a more relevant discovery feed.

## Architecture

```text
React client
  |
  +--> Authentication and profile state
  +--> Event search, creation, and analytics views
  |
  v
Node.js and Express API
  |
  +--> JWT authorization
  +--> Recommendation and search logic
  +--> Validation and security middleware
  |
  v
MongoDB
```

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Material UI, React Router, Framer Motion, Recharts |
| Backend | Node.js, Express |
| Data | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Security | Helmet, Express Rate Limit, CORS, Express Validator |
| Testing | Jest, Supertest, React Testing Library |

## Run locally

### Prerequisites

- Node.js 18 or newer
- MongoDB 6 or newer

### Configure the backend

Create `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/niche
JWT_SECRET=replace_with_a_long_random_value
PORT=5000
CLIENT_URL=http://localhost:3000
```

### Start the API

```bash
cd backend
npm install
npm run dev
```

### Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Useful commands

```bash
# Backend
npm run test
npm run lint
npm run seed

# Frontend
npm test
npm run build
```

Run each command from its corresponding `backend` or `frontend` directory.

## API areas

```text
/api/auth         Register, login, refresh, logout, and current user
/api/events       Search, recommendations, event CRUD, join, and save
/api/users        Profiles, connections, similar users, and statistics
/api/categories   Category discovery, trends, and recommendations
/api/analytics    Platform, community, engagement, and event analytics
```

## Repository layout

```text
backend/
  models/         User and event data models
  routes/         API routes and recommendation logic
  middleware/     Authentication, validation, and error handling
  scripts/        Seed and backup utilities

frontend/
  src/components/ Shared interface components
  src/contexts/   Authentication state
  src/pages/      Discovery, event, profile, and analytics pages
  src/services/   API clients
```
