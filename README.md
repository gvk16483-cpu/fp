# Professor of Practice Portal

Complete full-stack project for admin-managed faculty attendance approval and month-end payslip generation.

## Core Business Logic

- Only admins can sign up.
- Faculty cannot sign up publicly.
- Admin creates faculty accounts manually.
- Faculty submits a visit request for a date.
- Visit status starts as `Pending`.
- Admin approves or rejects the visit.
- Each approved visit pays `₹10,000`.
- Monthly payout is capped at `₹30,000`, so a maximum of `3` approved visits are counted.
- Admin generates the payslip at the end of the month.
- Payslip is generated as a downloadable `.docx` Word file.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT
- Password hashing: bcrypt
- Word document generation: `docx`

## Folder Structure

```text
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  seed/
  server.js
frontend/
  src/
    api/
    components/
    context/
    pages/
    styles/
```

## Database Schema

### Admin

- `id`
- `name`
- `email`
- `password`

### Faculty

- `id`
- `name`
- `email`
- `password`
- `created_by_admin`

### Visit

- `id`
- `faculty_id`
- `date`
- `status` (`Pending`, `Approved`, `Rejected`)

### Payslip

- `id`
- `faculty_id`
- `month`
- `approved_visits`
- `total_amount`
- `file_path`

## API Endpoints

### Auth

- `POST /admin/signup`
- `POST /login`

### Faculty Management

- `POST /admin/add-faculty`
- `GET /admin/faculty-list`

### Visits

- `POST /faculty/mark-visit`
- `GET /faculty/visits`
- `PUT /admin/approve-visit`
- `PUT /admin/reject-visit`

### Payslip

- `POST /admin/generate-payslip`
- `GET /admin/download-payslip/:id`

## Extra Internal Endpoints Used By UI

- `GET /admin/pending-visits`
- `GET /admin/payslips`
- `GET /faculty/earnings-summary`

## Word Payslip Contents

Each generated `.docx` includes:

- Faculty Name
- Month
- Dates of approved visits counted
- Total visits counted
- Amount per visit (`₹10,000`)
- Total earnings (`max ₹30,000`)
- Admin signature placeholder

## Environment Setup

### Backend env

Create `/Users/blondedgathik/Desktop/field_project/backend/.env`

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/professor-practice-portal
JWT_SECRET=replace-with-a-strong-secret
```

### Frontend env

Create `/Users/blondedgathik/Desktop/field_project/frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:5001
```

## Run Instructions

### 1. Install backend dependencies

```bash
cd /Users/blondedgathik/Desktop/field_project/backend
npm install
```

### 2. Install frontend dependencies

```bash
cd /Users/blondedgathik/Desktop/field_project/frontend
npm install
```

### 3. Start MongoDB

Make sure MongoDB is running locally on:

```text
mongodb://127.0.0.1:27017
```

### 4. Seed sample test data

```bash
cd /Users/blondedgathik/Desktop/field_project/backend
npm run seed
```

Sample credentials:

- Admin: `admin@vnrvjiet.in` / `Password@123`
- Faculty: `faculty@vnrvjiet.in` / `Password@123`

### 5. Run backend

```bash
cd /Users/blondedgathik/Desktop/field_project/backend
npm run dev
```

Backend runs on:

```text
http://localhost:5001
```

### 6. Run frontend

```bash
cd /Users/blondedgathik/Desktop/field_project/frontend
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## UI Features

### Admin Dashboard

- Admin signup and login
- Add faculty form
- Faculty list
- Pending approvals section
- Generate monthly payslip form
- Download generated `.docx` payslip

### Faculty Dashboard

- Login only
- Mark visit button
- Visit history
- Status display
- Earnings summary

## Payment Logic

- `1 approved visit = ₹10,000`
- Maximum `3` approved visits can be counted in a month
- Maximum earnings per month = `₹30,000`
- If more than `3` visits are approved, extra visits are ignored for payment and shown as unpaid in the summary

## Notes

- Faculty signup is removed completely from the product flow.
- Admin download is protected by JWT and handled through authenticated API calls in the frontend.
- Generated payslip files are stored inside `backend/generated/payslips/`.
