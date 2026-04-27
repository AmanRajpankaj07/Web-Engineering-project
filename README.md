# 🚨 ResQNet — Disaster Management Platform

Full-stack: Next.js + Express + MongoDB + Google Gemini AI

## 👥 Roles
- **Citizen** — Submit disaster reports with photos, view status, receive alerts
- **Agency** — Manage assigned reports, update resources, use AI tools  
- **DM Official** — Full control: verify reports, assign agencies, broadcast alerts, AI analysis

## 🤖 Gemini AI Features
1. **Fake Report Detection** — Analyzes text + images, gives confidence score
2. **Urgency Scoring** — 0-100 urgency for each report
3. **Resource Suggestions** — Immediate / short-term / long-term resource plan
4. **AI Chat Assistant** — Context-aware advisor for DM & Agency
5. **Resource Deployment Planner** — Auto-plan based on disaster type + severity

## ⚡ Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in: MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
npm run dev   # runs on :5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# Set: NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev   # runs on :3000
```

## 🧪 Test Flow
1. Register DM Official → Register Agency → Register Citizen
2. Citizen submits report with photos
3. DM analyzes with AI → assigns to Agency
4. Agency updates status → posts updates
5. DM broadcasts emergency alerts
6. Citizen sees updates + alerts

## API Summary
- `POST /api/auth/register|login`
- `GET|POST /api/reports`
- `PUT /api/reports/:id/status|assign`
- `POST /api/ai/analyze/:id` — Gemini fake detection
- `POST /api/ai/suggest-resources` — AI resource plan
- `POST /api/ai/chat` — AI assistant
- `GET|POST /api/alerts`
- `GET|POST|PUT /api/resources`
- `GET|PUT /api/users`

## Notes
- Gemini API key needed: https://makersuite.google.com/app/apikey
- MongoDB local or Atlas
- Images stored in backend/uploads/ (use S3 for production)
