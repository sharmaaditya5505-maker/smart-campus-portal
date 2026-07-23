# Smart Campus Portal

A full-stack **MERN** campus management system with role-based dashboards for **Admin**, **Faculty**, and **Students**.

## Features

- **Authentication** — JWT login/register with bcrypt password encryption
- **Student Management** — CRUD, search, and profile management
- **Attendance** — Subject-wise marking, bulk attendance, percentage reports
- **Academics** — Subjects, faculty assignment, timetable
- **Marks** — Internal, external, practical marks with auto grade calculation
- **Fees** — Tuition, hostel, transport fees with payment tracking
- **Notices** — Publish, edit, and display announcements
- **Dashboard** — Analytics charts (Chart.js) for admin/faculty and student overview

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, React Router, Tailwind CSS, Axios, Chart.js |
| Backend | Node.js, Express.js, JWT, bcrypt.js |
| Database | MongoDB, Mongoose |

## Project Structure

```
Mern Project/
├── backend/          # Express API server
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed.js       # Demo data seeder
│   └── server.js
└── frontend/         # React + Vite app
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        └── services/
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) running locally or MongoDB Atlas

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # Edit MONGODB_URI if needed
node seed.js            # Seed demo data (optional)
npm run dev             # Starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev             # Starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campus.edu | admin123 |
| Faculty | faculty@campus.edu | faculty123 |
| Student | john@student.edu | student123 |

## API Endpoints

| Module | Endpoint |
|--------|----------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Students | `GET/POST/PUT/DELETE /api/students` |
| Attendance | `GET/POST /api/attendance`, `POST /api/attendance/bulk` |
| Academics | `GET/POST /api/academic/subjects`, `GET/POST /api/academic/timetable` |
| Marks | `GET/POST/PUT/DELETE /api/marks` |
| Fees | `GET/POST/PUT /api/fees`, `POST /api/fees/:id/pay` |
| Notices | `GET/POST/PUT/DELETE /api/notices` |
| Dashboard | `GET /api/dashboard/stats`, `GET /api/dashboard/student/:id` |

## Role Access

| Feature | Admin | Faculty | Student |
|---------|-------|---------|---------|
| Dashboard Analytics | ✅ | ✅ | Own stats |
| Student CRUD | ✅ | View | — |
| Mark Attendance | ✅ | ✅ | — |
| View Own Attendance | — | — | ✅ |
| Manage Marks | ✅ | ✅ | View own |
| Manage Fees | ✅ | — | View own |
| Publish Notices | ✅ | ✅ | View |
| Academics/Timetable | ✅ | — | — |

## License

MIT — Built for educational purposes.
