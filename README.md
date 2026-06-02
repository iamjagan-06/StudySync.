# StudySync
Web App Built for Secure Study Session Overlap Scheduler &amp; Room Reservation.
# 📚 StudySync — Group Study Session Scheduler

<div align="center">

![StudySync Banner](https://img.shields.io/badge/StudySync-Plan%20Together%2C%20Learn%20Together-1A237E?style=for-the-badge&logo=bookstack&logoColor=white)

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?style=flat-square&logo=firebase)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=flat-square&logo=vercel)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**A smart web app that helps university students plan group study sessions by syncing timetables, detecting free-time overlaps, and recommending optimal campus meeting spots.**

[🚀 Live Demo](#) · [📖 Documentation](#) · [🐛 Report Bug](issues) · [✨ Request Feature](issues)

</div>

---

## 📋 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the App](#running-the-app)
- [Project Structure](#-project-structure)
- [Scheduling Algorithm](#-scheduling-algorithm)
- [Authentication Flow](#-authentication-flow)
- [Database Schema](#-database-schema)
- [Screenshots](#-screenshots)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 🎯 About the Project

**StudySync** solves a common university problem — coordinating group study sessions is frustrating when everyone has different timetables. Students spend more time finding a common slot than actually studying.

StudySync automates the entire process:
- Students input their weekly class schedules
- The app computes overlapping free time across the group
- It ranks and suggests the best time slots and campus locations
- Everyone gets notified, confirms attendance, and shows up

> *"Plan together. Learn together."*

---

## ✨ Features

### 🔐 Authentication
- Sign Up / Login with Email & Password
- Google OAuth (One-click sign in)
- Email verification flow
- Forgot password / reset via email
- Protected routes (dashboard inaccessible without login)
- JWT + Refresh Token session management
- Auto logout on inactivity (7 days)

### 📅 Timetable Management
- Drag-and-drop weekly timetable grid (Mon–Sun, 7AM–10PM)
- Manual form entry for class schedules
- Mark recurring vs one-off commitments
- Block personal unavailable times (work, gym, travel, etc.)
- CSV/JSON import support

### 👥 Group Study Management
- Create or join a study group with a shareable code
- Support for 2–10 members per group
- Real-time member availability status
- Subject tagging per group

### 🧠 Smart Scheduling Engine
- Detects overlapping free slots across all members
- Filters slots shorter than 90 minutes
- Scores and ranks time slots by:
  - % of members available
  - Optimal study duration (90 min – 3 hours)
  - Proximity to related lectures
  - Time-of-day preference
- Displays top 5 suggestions with reasoning

### 📍 Campus Location Recommender
- Suggests spots based on group size and session type
- Shows amenities: Wi-Fi, whiteboards, power outlets, projector
- Real-time availability: Available / Booked / Check Required
- Booking links or instructions included

### 🗓️ Session Dashboard
- Weekly/monthly calendar view of all sessions
- RSVP and attendance confirmation
- One-click reschedule or cancel
- Countdown timer to next session
- Shared session notes and agenda

### 🔔 Notifications
- In-app notification bell with unread badge
- Reminders: 24 hours and 1 hour before session
- Alerts for new suggestions, confirmations, and dropouts

### 📊 Analytics Panel *(Bonus)*
- Weekly study hours tracked per student
- Subject-wise study time breakdown (donut chart)
- Group attendance rate
- Consistency streak counter

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React.js 18, Tailwind CSS, shadcn/ui |
| **Routing** | React Router v6 |
| **State Management** | React Context API + Zustand |
| **Backend** | Node.js + Express.js |
| **Database** | Firebase Firestore (real-time) |
| **Authentication** | Firebase Auth (Email + Google OAuth) |
| **Calendar UI** | FullCalendar.js / react-big-calendar |
| **Charts** | Recharts |
| **Hosting (Frontend)** | Vercel |
| **Hosting (Backend)** | Firebase Functions |
| **Email Service** | Firebase Email / Nodemailer |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

```bash
node >= 18.0.0
npm >= 9.0.0
git
```

A Firebase project with the following enabled:
- Firestore Database
- Authentication (Email/Password + Google provider)
- Hosting *(optional)*

---

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-username/studysync.git
cd studysync
```

2. **Install frontend dependencies**

```bash
cd client
npm install
```

3. **Install backend dependencies**

```bash
cd ../server
npm install
```

---

### Environment Variables

#### Frontend — `client/.env`

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=http://localhost:5000/api
```

#### Backend — `server/.env`

```env
PORT=5000
NODE_ENV=development

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY="your_private_key"

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=10
```

> ⚠️ Never commit `.env` files. They are already listed in `.gitignore`.

---

### Running the App

**Start the backend server:**

```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

**Start the frontend:**

```bash
cd client
npm run dev
# App runs on http://localhost:5173
```

**Build for production:**

```bash
cd client
npm run build
```

---

## 📁 Project Structure

```
studysync/
├── client/                         # React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                 # Images, icons, fonts
│   │   ├── components/
│   │   │   ├── auth/               # Login, Signup, ForgotPassword
│   │   │   ├── dashboard/          # Dashboard, Calendar, Stats
│   │   │   ├── groups/             # GroupCard, GroupForm, MemberList
│   │   │   ├── scheduler/          # TimetableGrid, SlotSuggestions
│   │   │   ├── locations/          # LocationCard, CampusMap
│   │   │   └── shared/             # Navbar, Sidebar, Toast, Modal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # Firebase auth state
│   │   │   └── GroupContext.jsx    # Group & session state
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── Onboarding.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Groups.jsx
│   │   │   ├── Schedule.jsx
│   │   │   ├── Locations.jsx
│   │   │   └── Profile.jsx
│   │   ├── routes/
│   │   │   └── ProtectedRoute.jsx  # Auth guard
│   │   ├── services/
│   │   │   ├── firebase.js         # Firebase config
│   │   │   ├── authService.js      # Auth API calls
│   │   │   └── scheduleService.js  # Scheduling API calls
│   │   ├── utils/
│   │   │   └── schedulingAlgo.js   # Slot overlap logic
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                         # Node.js + Express backend
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── groupController.js
│   │   ├── scheduleController.js
│   │   └── locationController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification
│   │   ├── rateLimiter.js
│   │   └── errorHandler.js
│   ├── models/
│   │   └── userModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── groupRoutes.js
│   │   └── scheduleRoutes.js
│   ├── services/
│   │   ├── emailService.js
│   │   └── notificationService.js
│   ├── utils/
│   │   └── schedulingEngine.js
│   ├── .env
│   ├── app.js
│   └── package.json
│
├── .gitignore
├── LICENSE
└── README.md
```

---

## 🧠 Scheduling Algorithm

The core engine lives in `utils/schedulingEngine.js` and works in 6 steps:

```
1. Fetch all member timetables from Firestore

2. Build a 30-minute-slot availability matrix for each member
   (7AM–10PM across 7 days = 30 slots/day × 7 = 210 slots/week)

3. Perform intersection — find slots where ALL (or most) members are free

4. Filter out slots shorter than 90 minutes (not useful for study)

5. Score each remaining slot:
   score = (members_available / total_members)  × 0.50
         + (slot_duration_score)                × 0.30
         + (time_of_day_preference_score)        × 0.20

6. Return top 5 ranked slots with score breakdown shown to user
```

**Scoring Details:**

| Factor | Weight | Logic |
|--------|--------|-------|
| Member attendance | 50% | Higher % of group available = higher score |
| Duration | 30% | 90–120 min = 0.6, 120–180 min = 0.9, 180+ min = 1.0 |
| Time preference | 20% | Morning/afternoon slots preferred over late night |

---

## 🔐 Authentication Flow

```
New User:
  Landing → Sign Up → Email Verification → Onboarding → Dashboard

Returning User:
  Landing → Login → Dashboard

Google OAuth:
  Landing → Google Login → [New?] Onboarding → Dashboard
                        → [Existing?] Dashboard

Forgot Password:
  Login → Forgot Password → Email Link → Reset Password → Login
```

**Security measures implemented:**
- Passwords hashed with bcrypt (12 salt rounds)
- JWT access token (15 min) + refresh token (7 days, httpOnly cookie)
- Rate limiting: max 10 requests/minute on `/login` and `/signup`
- CAPTCHA triggered after 3 failed login attempts
- Account locked for 5 minutes after 5 failed attempts
- Input sanitized to prevent XSS and injection attacks
- CORS configured for app domain only

---

## 🗄️ Database Schema

### Users Collection
```json
{
  "id": "uuid",
  "fullName": "string",
  "email": "string",
  "passwordHash": "string",
  "profilePhoto": "url",
  "university": "string",
  "course": "string",
  "yearOfStudy": "number",
  "isEmailVerified": "boolean",
  "provider": "email | google | github",
  "lastLogin": "timestamp",
  "createdAt": "timestamp",
  "preferences": {
    "notifications": "boolean",
    "theme": "light | dark | system",
    "reminderHours": "number"
  }
}
```

### Groups Collection
```json
{
  "id": "uuid",
  "name": "string",
  "subject": "string",
  "members": ["userId"],
  "sessions": ["sessionId"],
  "createdBy": "userId",
  "groupCode": "string",
  "createdAt": "timestamp"
}
```

### Sessions Collection
```json
{
  "id": "uuid",
  "groupId": "string",
  "scheduledTime": "timestamp",
  "duration": "number (minutes)",
  "location": "locationId",
  "attendees": [{"userId": "string", "status": "confirmed | pending | declined"}],
  "status": "upcoming | completed | cancelled",
  "notes": "string",
  "createdAt": "timestamp"
}
```

### Locations Collection
```json
{
  "id": "uuid",
  "name": "string",
  "building": "string",
  "capacity": "number",
  "amenities": ["wifi", "whiteboard", "power", "projector"],
  "availability": "available | booked | check-required",
  "bookingLink": "url"
}
```

---

## 📸 Screenshots

> *(Add screenshots of your app here once deployed)*

| Page | Preview |
|------|---------|
| Landing Page | <img width="692" height="847" alt="01" src="https://github.com/user-attachments/assets/141e6d01-ffb7-489d-a861-d0014bb43910" />


>
 |
| Login Page | <img width="736" height="805" alt="02" src="https://github.com/user-attachments/assets/548877a0-f317-4172-9953-14f8d5028d80" />

 |
| Dashboard | <img width="1919" height="812" alt="03" src="https://github.com/user-attachments/assets/709a4d0b-e762-4b3d-89b8-22a236b5cdac" />
 |
| Timetable Grid | <img width="1919" height="855" alt="06" src="https://github.com/user-attachments/assets/6137fd04-8867-45c9-a7bf-22429c4e3253" />

 |
| Study Suggestions | <img width="1919" height="850" alt="07" src="https://github.com/user-attachments/assets/a2f1f6b1-6d02-4469-9af3-d9ad64d9ac73" />

| Campus Locations | <img width="1919" height="841" alt="08" src="https://github.com/user-attachments/assets/0ee75790-822f-4e05-a3ba-e3626ac509ca" />

 |

---

## 🗺️ Roadmap

- [x] User authentication (Email + Google OAuth)
- [x] Timetable input and management
- [x] Group creation and management
- [x] Scheduling algorithm (overlap detection + scoring)
- [x] Campus location recommender
- [x] Session dashboard with calendar view
- [x] In-app notifications and reminders
- [ ] Mobile app (React Native)
- [ ] Google Calendar integration
- [ ] University LMS timetable auto-import
- [ ] AI-powered study tips per subject
- [ ] Video call integration for remote sessions
- [ ] Dark mode

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. Fork the project
2. Create your feature branch
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. Commit your changes
   ```bash
   git commit -m "Add AmazingFeature"
   ```
4. Push to the branch
   ```bash
   git push origin feature/AmazingFeature
   ```
5. Open a Pull Request

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for our code of conduct and contribution guidelines.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

---

## 📬 Contact

**Your Name** — [Jagan E V](https://www.linkedin.com/in/jaganev662299/) — Email: jaganev.workspace@gmail.com

**Project Link:** [https://study-sync-aix2.vercel.app/]

