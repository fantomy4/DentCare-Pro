# 🦷 DentCare Pro

A professional full-stack dental clinic booking system built with React, TypeScript, Tailwind CSS, and Firebase.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)

## Features

- **Landing page** — hero section, services grid, doctor cards, why-us section
- **4-step booking wizard** — service → doctor → calendar + time slots → confirm
- **Firebase Authentication** — email/password register & login
- **Firestore** — real-time appointments with live updates
- **Patient profile** — upcoming and past visits, cancel or delete appointments
- **Admin panel** — full appointment management (create, update status, delete), filters by doctor/date/status, visible only to admin accounts
- **Double-booking prevention** — slot conflict checked before saving
- **Public slot availability** — unauthenticated users see booked slots without exposing personal data
- **Mobile-first** — fully responsive with bottom navigation on mobile

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Styling | Tailwind CSS v3 |
| Routing | React Router v6 |
| Build tool | Vite 5 |
| Backend | Firebase (Auth + Firestore) |
| Date utilities | date-fns |

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/dentcare-pro.git
cd dentcare-pro
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com) and create a new project
2. Enable **Authentication** → Sign-in method → **Email/Password**
3. Create a **Firestore Database** (start in production mode)
4. Go to Project Settings → Your apps → Add web app → copy the config

### 4. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. Set Firestore Security Rules

In Firebase Console → Firestore → **Rules** tab, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // appointments — authenticated users only
    match /appointments/{id} {
      allow read, write: if request.auth != null;
    }

    // bookedSlots — public read (no personal data), authenticated write
    match /bookedSlots/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

Click **Publish**.

### 6. Add your admin email

Open `src/lib/adminConfig.ts` and add your email to the list:

```ts
export const ADMIN_EMAILS = ['your@email.com']
```

The Admin panel link in the navbar will only appear for users with these emails.

### 7. Run the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Project Structure

```
src/
├── components/
│   ├── landing/          # Hero, ServicesSection, DoctorsSection, WhyUs
│   ├── layout/           # Navbar, Footer
│   └── ui/               # Button, StatusBadge, SectionTag
│
├── features/
│   ├── booking/
│   │   ├── BookingWizard.tsx   # Orchestrates all 4 steps
│   │   ├── Stepper.tsx
│   │   ├── StepService.tsx
│   │   ├── StepDoctor.tsx
│   │   ├── StepSchedule.tsx    # Calendar + time slots
│   │   └── StepConfirm.tsx     # Patient form + Firebase write
│   ├── profile/
│   │   └── ProfilePage.tsx     # Upcoming/past visits, cancel, delete
│   └── admin/
│       └── AdminPage.tsx       # Full management + booking modal
│
├── hooks/
│   └── useBooking.ts           # Booking state machine
│
├── lib/
│   ├── firebase.ts             # Firebase app init
│   ├── authContext.tsx         # Auth provider + useAuth hook
│   ├── appointmentsService.ts  # All Firestore operations
│   └── adminConfig.ts          # Admin email list
│
├── pages/
│   ├── LandingPage.tsx
│   └── AuthPage.tsx            # Login / Register
│
├── services/
│   └── bookingService.ts       # Slot generation, date utilities
│
├── data/
│   └── mockData.ts             # Doctors and services data
│
└── types/
    └── index.ts                # TypeScript interfaces
```

---

## Available Routes

| Route | Page | Access |
|---|---|---|
| `/` | Landing page | Public |
| `/auth` | Login / Register | Public |
| `/book` | Booking wizard | Public |
| `/profile` | Patient profile & appointments | Authenticated |
| `/admin` | Admin panel | Admin only |

---

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Add all `VITE_FIREBASE_*` environment variables in the Vercel dashboard
4. Click **Deploy**

Vercel auto-detects Vite and handles SPA routing automatically.

### Netlify

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) → New site from Git
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables under Site settings → Environment variables
6. Create `public/_redirects` for SPA routing:

```
/*  /index.html  200
```

### GitHub Pages

```bash
npm install -D gh-pages
```

Add to `vite.config.ts`:
```ts
base: '/your-repo-name/',
```

Add to `package.json` scripts:
```json
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"
```

```bash
npm run deploy
```

> **Note:** GitHub Pages does not support client-side routing natively. Vercel or Netlify are strongly recommended.

---

## Adding Doctors or Services

Edit `src/data/mockData.ts`:

```ts
// New doctor
{
  id: 'd5',
  name: 'Dr. Anna Fox',
  specialization: 'Periodontist',
  emoji: '👩‍⚕️',
  bio: 'Specialist in gum disease and implants.',
  workingHours: { start: '09:00', end: '17:00' },
  slotDurationMinutes: 45,
}

// New service
{
  id: 's7',
  title: 'Gum Treatment',
  description: 'Deep cleaning and periodontal therapy',
  price: 350,
  durationMinutes: 60,
  icon: '🩺',
}
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firestore project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |

> Never commit your `.env` file — it is already listed in `.gitignore`.

---

## License

MIT