# Centre Sportif VIP

A full-stack sports center management portal built with Laravel and React. The application provides a **French-language UI** with a public showcase site, member onboarding, and dedicated role-based portals for **Admin**, **Coach**, and **Client** users.

> **Note:** Payments during registration and checkout are **simulated** (UI mock inputs and manual recording). No real Stripe API charges are processed.

---

## Tech Stack

### Backend (`backend/`)
- **PHP** `^8.2`
- **Laravel Framework** `^12.0`
- **Laravel Sanctum** `^4.0` (API token authentication)
- **Barryvdh Laravel DomPDF** `^3.1` (PDF payment receipts)
- **Stripe PHP SDK** `^19.4` (installed in dependencies; not wired to live checkout)
- **MySQL / MariaDB** (relational database)
- **PHPUnit** `^11.5.3`

### Frontend (`frontend/`)
- **React** `^19.2.0` & **React DOM** `^19.2.0`
- **Vite** `^7.3.1`
- **Tailwind CSS** `^4.2.1`
- **React Router DOM** `^7.13.1`
- **Zustand** `^5.0.11` (auth state)
- **Axios** `^1.13.6`
- **React Hook Form** `^7.71.2` + **Zod** `^4.3.6`
- **Recharts** `^3.7.0` & **React Big Calendar** `^1.19.4`
- **Day.js** `^1.11.19` & **React Hot Toast** `^2.6.0`

---

## Main Features

- **Public Showcase & Onboarding:** Landing page with services, coaches, pricing plans (Mensuel, Trimestriel, Annuel VIP), interactive BMI (IMC) calculator, and a multi-step client registration flow.
- **Authentication & Security:** Sanctum bearer-token auth, account lockout after 5 failed login attempts, role middleware (`admin`, `coach`, `client`), and password reset flow.
- **Admin Portal:** Dashboard KPIs, client and coach CRUD, annual membership (`cotisations`) & installment (`échéances`) tracking, payment recording with downloadable PDF receipts, schedule overview, public resources management, and alert notifications.
- **Coach Portal:** Assigned clients list, physical and health assessments (`bilans physiques` & `bilans sanitaires`), session scheduling, and marking sessions completed.
- **Client Portal:** Personal dashboard, training calendar, physical/health assessment history, and payment/installment history.

---

## Local Setup

### Prerequisites
- PHP `>= 8.2` & Composer
- Node.js & npm
- MySQL or MariaDB

### 1. Backend Setup
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Create an empty MySQL database named `sportcenter` (matching `DB_DATABASE=sportcenter` in `backend/.env`), then run migrations and seeders:
```bash
php artisan migrate --seed
php artisan serve
```
The Laravel API will run on `http://localhost:8000` (matching the Vite proxy in `frontend/vite.config.js`).

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Demo Accounts (Demo-Only)

Running `php artisan migrate --seed` populates the following **demo-only** accounts (also shown on the `/login` page):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** (demo-only) | `admin@sportcenter.ma` | `Admin@1234` |
| **Coach** (demo-only) | `karim@sportcenter.ma` | `Coach@1234` |
| **Client** (demo-only) | `yassine.amrani@gmail.com` | `Client@1234` |

---

## Screenshots

| Landing (Top) | Landing (Scrolled) |
| :---: | :---: |
| ![Landing Top](docs/screenshots/landing-top.png) | ![Landing Scrolled](docs/screenshots/landing-scrolled.png) |

| Registration | Admin Dashboard |
| :---: | :---: |
| ![Register](docs/screenshots/register.png) | ![Admin Dashboard](docs/screenshots/admin-dashboard.png) |

| Coach Dashboard | Client Dashboard |
| :---: | :---: |
| ![Coach Dashboard](docs/screenshots/coach-dashboard.png) | ![Client Dashboard](docs/screenshots/client-dashboard.png) |
