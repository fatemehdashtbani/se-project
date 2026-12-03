# Software Requirements Specification (SRS) - Routine Yar

## 1. Introduction
- **Project Name:** روتین یار (Routine Yar)
- **Objective:** An online platform for managing daily, sports, and habit routines. Users can connect with expert mentors, receive plans, and track their progress.
- **Tech Stack:** 
  - Frontend: Vue 3 (Composition API) + TypeScript + Pinia + Tailwind CSS (Dark Theme, RTL).
  - Backend: FastAPI (Python 3.12+) + Pydantic + SQLAlchemy.
  - Database: SQLite (Development & Testing).
  - Auth: JWT (HttpOnly Cookies for Web, Bearer for Mobile).

## 2. Roles and Features

### A) User (Client)
- **Account:** Register (Email/Phone), Login, Logout, Password Reset, Edit Profile (Name, Phone).
- **Routine Management (Core):** Create routines (daily, weekly, monthly), set times, and categorize (sports, study, etc.).
- **Check-in:** Mark routines as done/skipped, view daily streaks.
- **Mentor Interaction:** Search mentors, request plans, view mentor comments/messages, optionally share routines with a mentor.
- **Subscription:** View Free/Paid plans, upgrade account.

### B) Mentor
- **Profile:** Apply to become a mentor, set specialties, bio, and consultation fees.
- **Client Management:** View list of users who granted consent. View their routines and progress.
- **Plan Management:** Create custom routine plans for clients and send them.
- **Communication:** Direct messaging, commenting on user routines, reviewing check-ins.

### C) Admin
- **Admin Panel:** Overall stats dashboard (users, mentors, routines).
- **User Management:** View, edit, suspend, or delete users/mentors.
- **Mentor Verification:** Review mentor applications and approve/reject.
- **Subscription Management:** Define Free/Paid plans and limits (e.g., Free users max 5 routines).
- **Logs:** View security and system audit logs.

## 3. Project Phases
- Phase 1 (Done): Foundation, Auth, Login/Register UI, Dashboard/Profile.
- Phase 2 (In Progress): Routine CRUD + Check-in system.
- Phase 3: Mentor Panel (Applications, Client management, Comments).
- Phase 4: Admin Panel (Verification, User/Plan management).
- Phase 5: Subscriptions & Payments.
- Phase 6: Android App (Future).
