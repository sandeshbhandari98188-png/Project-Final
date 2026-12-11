# University Clubs Portal (`projectfinal`)

A web application for managing university clubs, club memberships, and club events, built with a PHP/PDO backend, MySQL (`university_club_db`), and frontend/dashboard pages served via Apache (XAMPP).

## Features

- **User Authentication & Sessions:** Registration, login, and logout backed by PHP sessions (`PHPSESSID` with `HttpOnly` and `SameSite=Lax`) and password hashing.
- **Role-Based Access Control:** Supports `student`, `club_admin`, and `main_admin` roles, enforcing club ownership and admin-only actions on the backend.
- **Club Management & Memberships:** Browse/search clubs, view club details and upcoming events, submit join requests, and approve/manage club members.
- **Event Management & RSVP:** Create upcoming club events and register/RSVP for events with duplicate-registration protection.
- **Security Controls:** Prepared SQL statements via PDO, CSRF token verification (`X-CSRF-Token`) on state-changing `POST` requests, and safe text output handling.

README.md in the repository: a "Login details for testing" section with the three accounts and the password Password123:
Student: student1@example.com
Club Admin: clubadmin@example.com
Main Admin: admin@example.com
## Project Structure

```text
projectfinal/
├── assets/
│   ├── css/
│   └── js/
│       └── api.js
├── backend/
│   ├── clubs.php
│   ├── dashboard_data.php
│   ├── db.php
│   ├── database.sql
│   ├── event_registration.php
│   ├── events.php
│   ├── helpers.php
│   ├── login.php
│   ├── logout.php
│   ├── members.php
│   ├── register.php
│   ├── session.php
│   └── users.php
├── dashboard/
├── frontend/
│   └── login.html
└── tests/
    ├── evidence/
    └── test-cases.md