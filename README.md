# PhysioFirst — Frontend

Appointment booking UI for PhysioFirst physiotherapy clinic.

React + Vite, deployed on Vercel via GitHub Actions.

## Setup

```bash
npm install
npm run dev        # localhost:5173
npm run build      # production build → dist/
```

## Environment

```bash
# .env (optional — without it, app runs in demo mode with mock data)
VITE_API_URL=https://physiofirst-api.your-account.workers.dev
```

## Deploy

Push to `main` → GitHub Action builds → deploys to Vercel.

**GitHub Secrets needed:**

| Secret | Where to get it |
|--------|----------------|
| `VERCEL_TOKEN` | vercel.com/account/tokens |
| `VERCEL_ORG_ID` | Run `npx vercel link` → `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | Same as above |

## Flow

1. Patient fills form (name, email, phone, problem)
2. Pick available slot (next 7 days, 9AM–6PM, 1hr slots)
3. Confirm → email sent to doctor + patient
