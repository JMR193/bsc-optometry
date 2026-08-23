# 🎓 B.Sc. Optometry Farewell 2026 | The 20 Visionaries

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore_%26_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

> A modern, high-fidelity 3D digital memorial and interactive batch tribute built to celebrate the journey, memories, faculty, and clinical milestones of the **20 Visionaries** of **B.Sc. Optometry (Batch 2022–2026)**.

---

## ✨ Features & Highlights

### 🌌 Immersive 3D Experience
- **Interactive Nebula & Particle Field**: Real-time Three.js / React Three Fiber particle simulation reacting dynamically to cursor movements and scroll velocity.
- **Dynamic 3D Orbs & Shaders**: Floating geometric optical prisms and chromatic orbs reflecting optometric themes.
- **3D Tilt & Spatial Cards**: Responsive 3D hover transformations across student profiles, memory cards, and gallery assets.
- **Smooth Cursor Follower**: Fluid spring-animated cursor tracking for an ultra-polished desktop feel.

### 🏛️ Interactive Memorial Sections
- **Timeline of Milestones**: Interactive chronological journey tracking the batch's progression from freshman foundations to clinical internships.
- **Skills & Clinical Instruments**: Dynamic skill showcase covering Retinoscopy, Slit Lamp Biomicroscopy, Ophthalmoscopy, Tonometry, and Vision Therapy.
- **The 20 Visionaries**: Complete student directory with individual profile modals, clinical specialties, and customized tribute messages.
- **Faculty & Mentor Tributes**: Dedicated honor wall for professors and mentors with expandable bios and community tribute submission.
- **Live Memory Gallery & Video Showcase**: Grid with high-res photo zoom, embedded YouTube batch videos, and custom lightbox views.
- **Interactive Guestbook & Batch Polls**: Real-time guest messaging with Google Auth verification and dynamic batch voting with animated statistical charts.
- **Background Symphony Player**: Floating audio bar with customizable playlist, track switching, and ambient playback.

### ⚡ Comprehensive Admin Dashboard
- **Real-Time Content Management**: Modify batch titles, announcements, dates, and themes with instant Firestore synchronization.
- **Live Section Reordering**: Drag-and-drop hierarchy builder powered by `@dnd-kit` to toggle and rearrange page sections on the fly.
- **Media Library & Asset Manager**: Add, edit, reorder, and preview image links, video embeds, and audio streams.
- **Student & Mentor CRUD**: Complete management interface to add new students, update clinical specialties, or edit faculty honors.
- **GitHub Repository Sync**: Direct GitHub API synchronization for batch assets and raw project assets.
- **One-Click Data Seeding**: Built-in seeding utilities for initializing timeline milestones, skills, and student rosters in brand new Firebase databases.

---

## 🛠️ Technology Stack

| Domain | Technologies |
|---|---|
| **Frontend Framework** | React 19, TypeScript 5.8 |
| **3D Graphics & Canvas** | Three.js, `@react-three/fiber`, `@react-three/drei` |
| **Animation & Transitions** | Motion (`motion/react`), `canvas-confetti` |
| **Styling & Design System** | Tailwind CSS v4, Lucide Icons |
| **Drag & Drop** | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| **Backend & Real-Time Sync** | Firebase Firestore (v12), Firebase Authentication (Google Provider) |
| **Build & Tooling** | Vite 6, PostCSS, ESLint |

---

## 📂 Project Architecture

```
bsc-optometry-farewell-2026/
├── .env.example              # Sample environment configuration
├── .gitignore                # Git ignore patterns
├── firestore.rules           # Security rules for Firestore collections
├── index.html                # Main entry HTML with typography & SEO meta
├── metadata.json             # Application capability metadata
├── package.json              # Project manifests and script definitions
├── tsconfig.json             # TypeScript compiler settings
├── vite.config.ts            # Vite configuration with Tailwind CSS plugin
├── src/
│   ├── App.tsx               # Main application container & layout coordinator
│   ├── firebase.ts           # Firebase SDK initialization & auth helpers
│   ├── index.css             # Tailwind CSS entry imports & custom styling
│   ├── main.tsx              # React DOM root mounting
│   └── components/
│       ├── AdminDashboard.tsx    # Comprehensive real-time administration panel
│       ├── AnywhereDoor.tsx      # Interactive easter-egg memorial portal
│       ├── ErrorBoundary.tsx     # Graceful error catching wrapper
│       ├── Feedback.tsx          # User feedback submission module
│       ├── FriendsList.tsx       # Student directory & specialty cards
│       ├── Gallery.tsx           # Photo gallery with 3D tilt effects
│       ├── Guestbook.tsx         # Live authenticated guestbook board
│       ├── MusicPlayer.tsx       # Floating batch symphony player
│       ├── Navbar.tsx            # Navigation bar with scroll progress indicator
│       ├── Poll.tsx              # Interactive batch polling & charts
│       ├── SkillsMastered.tsx    # Clinical instrument mastery display
│       ├── TeacherTributes.tsx   # Mentor memorial and tribute tributes
│       ├── ThreeScene.tsx        # Three.js 3D nebula and optical particle scene
│       ├── Timeline.tsx          # Academic & clinical journey timeline
│       ├── VideoGallery.tsx      # Video showcase grid
│       └── VideoHolder.tsx       # Video player modal component
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **pnpm** or **bun**

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/bsc-optometry-farewell-2026.git
cd bsc-optometry-farewell-2026
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Populate your Firebase configuration keys inside `.env`:
```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_APP_ID="your-app-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production
```bash
npm run build
```
The compiled, production-ready static assets will be output to the `dist/` directory.

---

## 🔒 Firebase Setup & Firestore Rules

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Firestore Database** in test mode or production mode.
3. Enable **Google Sign-In** under **Authentication > Sign-in method**.
4. Deploy the security rules defined in `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read access for batch showcase data
    match /{document=**} {
      allow read: if true;
    }
    // Authenticated writes for guestbook and tributes
    match /guestbook/{entry} {
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    match /tributes/{tribute} {
      allow create: if request.auth != null;
    }
    // Admin management write access
    match /appConfig/{doc} {
      allow write: if request.auth != null && request.auth.token.email == "jmrsai987@gmail.com";
    }
    match /students/{doc} {
      allow write: if request.auth != null && request.auth.token.email == "jmrsai987@gmail.com";
    }
    match /mentors/{doc} {
      allow write: if request.auth != null && request.auth.token.email == "jmrsai987@gmail.com";
    }
    match /timeline/{doc} {
      allow write: if request.auth != null && request.auth.token.email == "jmrsai987@gmail.com";
    }
    match /skills/{doc} {
      allow write: if request.auth != null && request.auth.token.email == "jmrsai987@gmail.com";
    }
  }
}
```

---

## 🌐 Deployment Options

### Vercel / Netlify
1. Connect your GitHub repository to Vercel or Netlify.
2. Set build command to `npm run build` and output directory to `dist`.
3. Add the `VITE_FIREBASE_*` environment variables in the project settings.

### Docker
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 👨‍⚕️ The 20 Visionaries (Batch 2022-2026)

Dedicated to every sleepless study night, clinical case presentation, slit-lamp alignment, and lifelong friendship formed along the path of optometric excellence.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
