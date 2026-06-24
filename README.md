# MedMate - Healthcare Management Platform

MedMate is a production-quality role-based medical management SaaS application built to completely modernize legacy hospital record systems. It features a React-based SPA client alongside a robust Node.js/Express API, managed by Prisma ORM.

---

## 🌟 Core Features
- **Secure JWT Authentication:** Session recovery, registration, and role-based login blocks.
- **Role-Based Access Control (RBAC):** Customized dashboards and security gates for:
  - **Admin:** Clinic analytics, full user control (doctors & staff onboarding), department settings, audit trails.
  - **Doctor:** Daily rosters, EMR patient histories, clinical note intakes, prescription writing, lab report file links.
  - **Receptionist:** Roster check-ins, registration intake forms, appointment scheduling calendars.
  - **Patient:** Visual dashboard, read-only medical histories, active medication charts, reports download.
- **Smart Clinic Search:** Dynamic search for patients by Name, ID, or Phone, and appointments.
- **Patient Activity Timeline:** Chronological visit events, prescriptions, and lab uploads merged into a single sorted timeline.
- **Administrative Audit Logs:** Tracing all write actions, logins, and IP addresses.
- **Static File Manager:** Local storage and static serving of laboratory report PDFs.
- **In-App Alerts:** Dynamic notifications drawer for appointment schedules, prescriptions, and report uploads.

---

## 🛠️ Technology Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router, Recharts, Lucide Icons.
- **Backend:** Node.js, Express, TypeScript, Prisma ORM, JWT, BcryptJS, Multer.
- **Database:** PostgreSQL (production/docker) and SQLite (development fallback).
- **Deployment:** Docker, Docker Compose, Nginx.

---

## 📂 Project Architecture
```
MedMate/
├── backend/
│   ├── prisma/             # Schema definitions and mock data seeds
│   ├── src/
│   │   ├── controllers/    # API endpoints controller logic
│   │   ├── middleware/     # JWT, Role check, and Multer file upload filters
│   │   ├── routes/         # Router paths linking endpoints to controllers
│   │   ├── utils/          # JWT, Database, and Audit logging utilities
│   │   └── index.ts        # Express entry point
│   ├── uploads/            # Laboratory PDF reports storage
│   ├── test-api.js         # Integration testing script
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/ui/  # Reusable Tailwind UI components (Cards, Tables, Modals, Toast)
│   │   ├── context/        # AuthProvider session state
│   │   ├── layouts/        # Dashboard with sidebar and notification panels
│   │   ├── pages/          # Dashboards and management screens for all roles
│   │   ├── services/       # Axios API client
│   │   ├── App.tsx         # Route registry and guards
│   │   └── main.tsx        # React client entry point
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── package.json            # Monorepo concurrent script manager
```

---

## 🚀 Quick Start (Local Development)

The project is pre-configured to run with **SQLite** out-of-the-box for instant verification.

### 1. Install Dependencies
Run from the project root:
```bash
npm run install:all
```

### 2. Setup the Database
Seed the database with rich mock data:
```bash
npm run db:setup
```

### 3. Launch Development Servers
Start both backend (Port `5000`) and frontend (Port `5173`) concurrently:
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser!

---

## 👥 Seed Accounts & Credentials

All seeded accounts share the password: `password123`

| Role | Username / Email | Description |
| :--- | :--- | :--- |
| **Admin** | `admin@medmate.com` | Administrator dashboard & full CRUD controls |
| **Doctor** | `doctor.john@medmate.com` | Cardiologist: manages EMR records & prescribes |
| **Doctor** | `doctor.sarah@medmate.com` | Pediatrician: manages child medical files |
| **Receptionist** | `receptionist@medmate.com` | Manages appointments booking and walk-in intakes |
| **Patient** | `patient.jane@medmate.com` | Views own health profile, prescriptions, and timeline |
| **Patient** | `patient.bob@medmate.com` | Back strain patient: reviews orthopedist reports |

---

## 🧪 Automated API Testing

A verification script is included to test auth endpoints, role enforcement security, and EMR records write actions.

Run from the root directory:
```bash
# In one terminal, ensure backend is running:
npm run dev:backend

# In another terminal, trigger tests:
node backend/test-api.js
```

---

## 🐳 Running with Docker (PostgreSQL)

Deploying with a PostgreSQL database container:

1. Configure backend PostgreSQL connection in `backend/prisma/schema.prisma` if desired (already configured for multi-container settings via environment variables in `docker-compose.yml`).
2. Run from the root directory:
```bash
docker-compose up --build
```
This spins up PostgreSQL on `5432`, the Express API on `5000`, and Nginx (serving Vite SPA assets) on port `80`.
