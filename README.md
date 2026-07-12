# Niche

Niche is a full-stack event discovery project for small, interest-driven community gatherings. It combines a React interface with an Express and MongoDB API for discovery, profiles, recommendations, RSVPs, bookmarks, connections, and analytics.

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D16-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_7-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

## Screenshot

![Niche event discovery page with search, location filters, and recommendations](docs/screenshots/event-discovery.png)

## What This Demonstrates

- React and Material UI discovery, auth, event, profile, creation, and analytics views
- Express auth, event, user, category, and analytics routers
- Mongoose validation, references, virtuals, methods, aggregates, and specialized indexes
- Inspectable scoring based on interests, location, category, size, price, and activity
- JWT and bcrypt auth with lock tracking, HTTP middleware, and centralized errors
- RSVPs, bookmarks, connections, similar users, and aggregate analytics

> Recommendations are deterministic application scoring, not a trained machine learning model. "AI" labels refer to fixed formulas, filters, and weighted aggregates. There is no training or inference pipeline.

---

## Architecture

```text
Browser
  |
  | React Router + Material UI + AuthContext
  | Axios + JWT from localStorage
  v
Express API (server.js, port 5000)
  |
  +--> HTTP and security middleware
  +--> auth, events, users, categories, analytics routes
  v
Mongoose
  |
  +--> User
  +--> Event
  v
MongoDB
```

The npm backend starts `backend/server.js`. The Flask prototype under `backend/app/` is separate.

### Frontend responsibilities

- Route pages, theme Material UI components, render navigation, and catch render failures
- Store authentication state and JWTs, configure Axios, and redirect after HTTP 401
- Present discovery cards, event details, a creation stepper, profiles, and Recharts analytics
- Calculate in-memory demo recommendations and creation previews

Most non-auth pages use hard-coded data and are not yet connected to `services/api.js`.

### Backend responsibilities

- Connect MongoDB, apply middleware, mount routers, report health, and handle shutdown
- Register and authenticate users, issue JWTs, and track failed logins
- Search, create, score, RSVP to, and bookmark events
- Update profiles, find similar users, and create mutual connections
- Aggregate category, community, growth, and organizer analytics
- Enforce model constraints and provide scoring, attendance, nearby, recommendation, and search helpers

---

## User Workflows

### Explore the prototype

Open `/` or `/explore` for three sample Austin events. Search, location, and category controls are presentational. **Get AI Recommendations** applies the fixed profile and rules in `Home.js`. `/event/:id` shows sample details; join and bookmark change only component state.

### Register and sign in

Registration accepts identity, age, location, and 1 to 8 interests. Passwords use bcrypt with 12 salt rounds. The JWT is stored in `localStorage` and sent through the `Authorization` header. Login records `lastLoginAt` and clears failed attempts.

### Create and participate through the API

The creation page previews locally, but **Publish Event** is not wired. `POST /api/events` assigns the organizer, scores/saves the Event, and increments created count. Events default to `draft`; discovery requires `published`.

Join updates an RSVP and enforces capacity; leave removes it. Save updates `User.savedEvents` and bookmarks. Mutations are not transactional: join does not add `User.attendedEvents`, leave does not decrement stats, and create does not add `User.createdEvents`.

### Discover people

Clients can find local users with overlapping interests and connect both documents. Compatibility is overlap percentage plus 20 for the same city and `max(0, 20 - event-creation difference)`; it is not capped.

---

## Recommendation and Niche Scoring

### Persisted event niche score

`Event.calculateNicheScore()` starts at 50 and adds:

| Signal | Points |
| --- | ---: |
| Category | A fixed value from 15 to 40 for ten categories; 20 for every other valid category |
| Maximum size | 15 up to 8, 10 up to 12, or 5 up to 20 attendees |
| Price | 10 if free, 8 if paid at most $10, or 5 if paid at most $20 |
| Skill | 10 for advanced or 5 for intermediate |
| Requirements | 5 for any prerequisite and 3 for bringing supplies |

The result is clamped to 0 through 100 and calculated by the create-event API.

### User niche score

```text
30
+ min(interest count * 8, 40)
+ min(events created * 3 + events attended * 2, 30)
```

The result is capped at 100 and recalculated after registration, interest changes, and activity updates.

### Recommendation queries

The main query matches interests, city/state, future published events, and a different organizer, then sorts by niche score and start date.

Other deterministic signals include:

- Local trending: views descending, then niche score
- Category discovery: `event count * 2 + average niche score * 0.3 + attendees * 0.1`
- Similar-user categories: shared-user count times 10
- Local categories: event count times 5
- Home page demo: 40 for interest, 20 for city, 15 for preferred size at most 10, and 25 for high-niche alignment or 20 for medium alignment

The social branch reads `attendedEvents`, but `findSimilarUsers()` does not select it, so that branch cannot complete. The creation preview uses a separate formula; the Event model score is authoritative when stored.

---

## Data Models and Indexes

### User

Stores identity, password hash, age, location, interests, profile/preferences, statistics, event references, connections, blocked users, account/reset state, and login locks. JSON omits password and token fields.

Indexes: unique email; `2dsphere` coordinates; interests; creation time; compound city and state.

### Event

Stores details, category/tags, organizer, location/schedule, RSVPs, capacity, pricing, requirements, media, scores, engagement, status, feedback, recurrence, waitlist, collaborators, and audit references.

Indexes: `2dsphere` coordinates; category plus descending niche score; start date; organizer; tags; status plus visibility; city plus state; weighted text on title (10), tags (5), and description (1).

Virtuals expose attendance rate, full state, remaining spots, upcoming state, and duration. A pre-save hook derives `currentAttendees` from `going` RSVPs.

---

## Authentication and Security Middleware

- JWTs contain `userId`, expire after 7 days by default, and reject invalid, inactive, or locked users.
- Passwords are query-hidden and hashed. Five failed logins set a two-hour lock.
- Helmet sets headers/CSP; compression and Morgan are enabled outside test logging.
- IP limits are 100 requests per 15 minutes in production or 1,000 otherwise.
- CORS allowlists production domains or localhost. Bodies are limited to 10 MB.
- Central handling maps validation, duplicate-key, JWT, and database errors.

Set `JWT_SECRET`; the fallback is unsuitable for deployment. Logout does not revoke, refresh accepts expired signed tokens, and forgot/reset/verify are placeholders. The auth limiter checks response status before handlers, so it does not reliably distinguish failures. Sanitization/ownership helpers are not globally mounted. Admin middleware expects an undefined `role` and lacks preceding auth.

---

## API Reference

All paths below use the Express default `http://localhost:5000`.

| Area | Routes |
| --- | --- |
| Service | `GET /health`, `GET /api/docs` |
| Auth | `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`, `/verify`; `GET /api/auth/me`; `PUT /api/auth/change-password` |
| Events | `GET /api/events`, `/recommendations`, `/:id`; `POST /api/events`, `/search`, `/:id/join`, `/:id/leave`, `/:id/save`; `DELETE /api/events/:id/save` |
| Users | `GET /api/users/:id`, `/:id/events`, `/:id/attended`, `/:id/stats`, `/discover/similar`, `/saved-events`, `/connections`, `/search`; `PUT /profile`; `POST /connect/:userId` |
| Analytics | `GET /api/analytics/global`, `/engagement`, `/community`, `/events/:eventId` |
| Categories | `GET /api/categories`, `/:categoryId/stats`, `/recommendations/personalized`, `/trending/global`; `POST /manage` |

Mutations, personalized results, and community analytics require authentication. Optional-auth reads enrich valid sessions.

Current route caveats:

- User `/saved-events`, `/connections`, and `/search` are shadowed by the earlier `GET /:id`.
- Admin handlers are inaccessible, and event analytics references mismatched fields.
- Client update/delete, upload, follow, notification, export, and admin calls lack server routes.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19.2, React Router 7, Material UI 7, Emotion, Framer Motion, Recharts, Axios, date-fns |
| Backend | Node.js, Express 4, Mongoose 7 |
| Data and auth | MongoDB, JSON Web Tokens, bcryptjs |
| Middleware | Helmet, CORS, compression, Morgan, Express Rate Limit, Express Validator |
| Tooling | Create React App, Jest, React Testing Library, Supertest, ESLint |

## Prerequisites and Configuration

- Node.js 16 or newer
- npm 8 or newer
- A running MongoDB instance compatible with Mongoose 7

Create `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/niche-events
JWT_SECRET=replace_with_a_long_random_value
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
```

Create `frontend/.env` because the client default is port 5001 while Express defaults to 5000:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Setup

```bash
git clone https://github.com/arjunbojja1/Niche.git
cd Niche/backend
npm install
npm run dev
```

In another terminal:

```bash
cd Niche/frontend
npm install
npm start
```

Open `http://localhost:3000`; check the API at `http://localhost:5000/health`.

## Scripts

| Package | Commands |
| --- | --- |
| Backend | `npm start`, `npm run dev`, `npm test`, `npm run test:watch`, `npm run lint`, `npm run lint:fix` |
| Frontend | `npm start`, `npm run build`, `npm test` |

The backend manifest also defines `seed` and `backup`, but their referenced scripts are not present. Its `deploy` script is only a lint, test, and start chain, not deployment infrastructure.

## Testing

```bash
cd backend
npm test -- --runInBand

cd ../frontend
CI=true npm test -- --watchAll=false
npm run build
```

Current scope is limited. No backend tests are tracked. The only frontend test is a stale assertion for "learn react", which the app does not render. In the verified checkout, tests also lacked installed backend Jest and frontend `react-router-dom`. The production build succeeded with ESLint warnings. No coverage threshold or result is documented.

---

## Operational Boundaries

- Main pages render sample data, not live analytics. Search/filter, publish, detail actions, profile persistence, export, and refresh remain partially wired.
- Axios defaults to 5001; configure it for Express on 5000. Some client paths lack routes, and User handlers are shadowed.
- Coordinates use `{lat, lng}` while `2dsphere` queries use GeoJSON. Align the schema and add geocoding; registration stores zeros.
- Category routes use broad IDs like `art_design`, while Events require IDs like `urban-sketching`.
- Token revocation, email, payments, uploads, notifications, and persistent activity logs are absent.
- Flask, Express, and React are not one integrated runtime.
- No CI, deployment, production-readiness, accessibility, or PWA guarantee is claimed.

---

## Project Structure

```text
Niche/
|-- README.md
|-- docs/screenshots/event-discovery.png
|-- backend/
|   |-- server.js
|   |-- package.json
|   |-- models/
|   |   |-- User.js
|   |   `-- Event.js
|   |-- middleware/auth.js
|   |-- routes/
|   |   |-- auth.js
|   |   |-- events.js
|   |   |-- users.js
|   |   |-- categories.js
|   |   `-- analytics.js
|   |-- run.py
|   |-- requirements.txt
|   `-- app/                      # Flask prototype
`-- frontend/
    |-- package.json
    |-- public/
    `-- src/
        |-- App.js
        |-- App.test.js
        |-- components/Navbar.js
        |-- contexts/AuthContext.js
        |-- pages/
        |   |-- Home.js
        |   |-- EventDetails.js
        |   |-- CreateEvent.js
        |   |-- Profile.js
        |   |-- Analytics.js
        |   |-- Login.js
        |   `-- Register.js
        |-- services/api.js
        `-- utils/editorSafe.js
```
