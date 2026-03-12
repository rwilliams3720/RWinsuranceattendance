# RW Insurance — Employee Absence Tracker

A full-stack absence tracking web application built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Google Sheets** as the database. Deployable to Vercel in minutes.

---

## Features

- **Dashboard** — summary cards: absences this month, pending approvals, employees currently out, upcoming this week
- **Absence Request Form** — submit vacation/sick/personal/bereavement requests
- **Absence Table** — paginated, filterable list with status badges (yellow/green/red)
- **Manager Approval Panel** — one-click Approve / Deny on pending requests
- **Calendar View** — monthly calendar with approved absences color-coded by type
- **Google OAuth** sign-in via NextAuth

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Google Sheets API v4 |
| Auth | NextAuth v4 (Google OAuth) |
| Deployment | Vercel |

---

## Google Sheet Setup

1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet.
2. Create **three tabs** named exactly:

### Tab 1: `Employees`
| A: ID | B: Name | C: Department | D: Email | E: Manager |
|---|---|---|---|---|
| EMP-001 | Jane Smith | Engineering | jane@example.com | John Doe |

### Tab 2: `Absences`
| A: ID | B: EmployeeID | C: Type | D: StartDate | E: EndDate | F: Status | G: Notes | H: SubmittedAt |
|---|---|---|---|---|---|---|---|
| ABS-001 | EMP-001 | Vacation | 2025-07-01 | 2025-07-05 | Approved | Summer trip | 2025-06-15T10:00:00Z |

### Tab 3: `AbsenceTypes`
| A: ID | B: Label |
|---|---|
| 1 | Vacation |
| 2 | Sick |
| 3 | Personal |
| 4 | Bereavement |

3. Copy the **Spreadsheet ID** from the URL:
   `https://docs.google.com/spreadsheets/d/**<SPREADSHEET_ID>**/edit`

---

## Google Cloud Service Account Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com).
2. Create a new project (or select an existing one).
3. Enable the **Google Sheets API** and **Google Drive API**.
4. Go to **IAM & Admin → Service Accounts** → Create Service Account.
5. Give it a name, click **Done**.
6. Click the service account → **Keys** tab → **Add Key** → **JSON**.
7. Download the JSON file. You need:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_PRIVATE_KEY`
8. **Share your Google Sheet** with the service account email (give it **Editor** access).

---

## Google OAuth (for NextAuth sign-in)

1. In Google Cloud Console → **APIs & Services → Credentials**.
2. Click **Create Credentials → OAuth 2.0 Client IDs**.
3. Application type: **Web application**.
4. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://your-vercel-app.vercel.app/api/auth/callback/google` (production)
5. Copy **Client ID** → `GOOGLE_CLIENT_ID` and **Client Secret** → `GOOGLE_CLIENT_SECRET`.

---

## Local Development

```bash
# 1. Clone the repo
git clone https://github.com/your-org/rw-insurance-attendance
cd rw-insurance-attendance

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your real values

# 4. Generate NEXTAUTH_SECRET
openssl rand -base64 32

# 5. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

Create `.env.local` with the following:

```env
# Google Sheets (service account)
GOOGLE_SHEETS_SPREADSHEET_ID=your_spreadsheet_id
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-sa@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"

# NextAuth
NEXTAUTH_SECRET=your_random_secret
NEXTAUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_oauth_client_id
GOOGLE_CLIENT_SECRET=your_oauth_client_secret
```

> **Note on `GOOGLE_PRIVATE_KEY`**: The private key in the JSON file contains literal `\n` characters. In `.env.local` wrap the whole value in double quotes and keep the `\n` sequences — they are replaced with real newlines at runtime.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your GitHub repo.
3. In **Environment Variables**, add all variables from `.env.example` with real values.
   - Set `NEXTAUTH_URL` to your Vercel deployment URL, e.g. `https://your-app.vercel.app`.
4. Click **Deploy**.

Vercel will auto-deploy on every `git push` to your default branch.

---

## API Reference

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/employees` | List all employees |
| `GET` | `/api/absence-types` | List all absence types |
| `GET` | `/api/absences` | List absences (filter: `?status=Pending&employeeId=EMP-001`) |
| `POST` | `/api/absences` | Submit a new absence request |
| `PATCH` | `/api/absences/[id]` | Update status (`Approved` / `Denied` / `Pending`) |
| `GET` | `/api/dashboard` | Dashboard summary statistics |

All routes require an authenticated session (401 otherwise).

---

## Project Structure

```
├── app/
│   ├── layout.tsx              # Root layout + AuthGuard
│   ├── page.tsx                # Dashboard
│   ├── absences/
│   │   ├── page.tsx            # Absence list
│   │   └── new/page.tsx        # Request form
│   ├── manager/page.tsx        # Manager approval panel
│   ├── calendar/page.tsx       # Calendar view
│   ├── auth/signin/page.tsx    # Sign-in page
│   └── api/                    # All API routes
├── components/
│   ├── Navbar.tsx
│   ├── AuthGuard.tsx
│   ├── StatCard.tsx
│   ├── StatusBadge.tsx
│   ├── AbsenceTable.tsx
│   ├── AbsenceForm.tsx
│   ├── ManagerPanel.tsx
│   └── CalendarView.tsx
├── lib/
│   ├── sheets.ts               # Google Sheets helpers
│   └── auth.ts                 # NextAuth config
├── types/
│   └── index.ts                # TypeScript interfaces
├── .env.example
├── vercel.json
└── README.md
```
