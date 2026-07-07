# AI Internship Portal — Frontend

A responsive Vite + React frontend for managing student internship applications.

## 🚀 Getting Started

```bash
cd fullstack/frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## 🔐 Demo Login

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Student | student@college.edu      | student123  |
| Faculty | faculty@college.edu      | faculty123  |

## 📁 Project Structure

```
fullstack/
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── context/
        │   └── AppContext.jsx        # Global state (internships, applications, user)
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── Topbar.jsx
        │   └── ApplyModal.jsx        # 3-step apply flow
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── student/
        │   │   ├── StudentDashboard.jsx
        │   │   ├── MyApplications.jsx
        │   │   └── StudentProfile.jsx
        │   └── faculty/
        │       ├── FacultyDashboard.jsx
        │       ├── UploadInternship.jsx
        │       └── FacultyProfile.jsx
        └── styles/
            ├── index.css             # CSS variables, reset, animations
            └── components.css        # All component styles
```

## ✨ Features

### Student Module
- **Login** → redirects to dashboard
- **Dashboard** — browse internships with search & year filter
- **Apply Flow** — opens external link in new tab, then collect proof screenshot
- **My Applications** — table with Pending / Approved / Rejected status
- **Profile** — edit name, phone, skills, year

### Faculty Module
- **Login** → redirects to dashboard
- **Dashboard** — view all student applications, approve/reject, filter by year
- **Post Internship** — form with URL, auto-appears on student dashboard
- **Profile** — edit details, view posted internships & application totals
