# AI Ticket Assistant

An AI-assisted support ticketing system with a React frontend and an Express/Bun backend. Users can sign up, create support tickets, and track their status. When a ticket is created, an Inngest workflow analyzes it with Gemini, estimates priority, generates helpful notes, suggests related skills, assigns a moderator/admin, and sends an email notification.

## Features

- **User authentication** (signup/login/logout) with JWT-based auth
- **Ticket management**: create tickets, list tickets, and view ticket details
- **Role-based access**:
  - `user`: can view/create their own tickets
  - `moderator` / `admin`: can view all tickets
  - `admin`: can view users and update user role/skills
- **AI ticket triage** using Google Gemini via `@inngest/agent-kit`
- **Background workflows** with Inngest:
  - welcome email on user signup
  - ticket analysis, status/priority update, moderator assignment, and notification on ticket creation
- **Email notifications** via SMTP (Mailtrap-compatible config)

## Tech Stack

### Frontend (`client/`)
- React 19 + Vite
- React Router
- Tailwind CSS + DaisyUI

### Backend (`server/`)
- Bun + Express (ES modules)
- MongoDB + Mongoose
- JWT (`jsonwebtoken`) + `bcrypt`
- Inngest (`inngest`, `@inngest/agent-kit`)
- Nodemailer
- Gemini model (`gemini-2.0-flash`) for ticket analysis

## Project Structure

```text
.
├── client/                 # React frontend (Vite)
│   ├── src/
│   └── .env.example        # Demo frontend environment variables
├── server/                 # Express API + Inngest functions
│   ├── app.js              # Server entry point
│   ├── routers/            # API routes
│   ├── controllers/        # Request handlers
│   ├── models/             # Mongoose models
│   ├── inngest/            # Inngest client and functions
│   ├── utils/              # AI + mailer helpers
│   └── .env.example        # Demo backend environment variables
└── README.md
```

## Prerequisites

- [Bun](https://bun.sh/) (recommended for the server, based on `server/package.json`)
- [Node.js](https://nodejs.org/) + npm (for the client and Inngest CLI)
- A MongoDB instance (local or MongoDB Atlas)
- A Gemini API key
- SMTP credentials (e.g. Mailtrap) for email delivery
- Inngest CLI (used via `npx`, no global install required)

## Local Setup

### 1. Clone and install dependencies

```bash
# from the project root
cd server
bun install

cd ../client
npm install
```

### 2. Configure environment variables

Create env files from the provided demo files:

```bash
# from the project root
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Then update the values in both `.env` files.

#### Server environment (`server/.env`)

```env
MONGO_URI=
PORT=
JWT_SECRET=
GEMINI_API_KEY=
MAILTRAP_SMTP_HOST=
MAILTRAP_SMTP_PORT=
MAILTRAP_SMTP_SECURE=
MAILTRAP_SMTP_USER=
MAILTRAP_SMTP_PASS=
INNGEST_EVENT_KEY=
INNGEST_ENVIRONMENT=
```

#### Client environment (`client/.env`)

```env
VITE_API_URL=
VITE_SERVER_URL=
```

> **Note:** The frontend code currently references both `VITE_API_URL` and `VITE_SERVER_URL` in different places. Set both to the same backend API base URL (for example, `http://localhost:3000/api`) to avoid configuration issues.

## Running the Project Locally

Start the backend, Inngest dev server, and frontend in separate terminals.

### Terminal 1: Start the backend API

```bash
cd server
bun run dev
```

The API starts on `http://localhost:3000` by default (or the `PORT` you set).

### Terminal 2: Start Inngest Dev Server

```bash
cd server
bun run inngest-dev
```

This runs the Inngest local dev server (via `npx inngest-cli@latest dev`) so background functions can be triggered and inspected during development.

### Terminal 3: Start the frontend

```bash
cd client
npm run dev
```

Vite will print the local frontend URL (commonly `http://localhost:5173`).

## API Overview

Base URL (local): `http://localhost:3000/api`

### Auth routes
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login and receive a JWT
- `POST /api/auth/logout` - Logout (requires token)
- `GET /api/auth/users` - Get users (admin only)
- `PUT /api/auth/update-user` - Update a user's role/skills (admin only)

### Ticket routes
- `POST /api/tickets/create` - Create a ticket (authenticated)
- `GET /api/tickets` - List tickets (role-based visibility)
- `GET /api/tickets/:id` - Get ticket details

### Inngest endpoint
- `POST /api/inngest` - Inngest handler (used by Inngest to invoke functions)

## How Ticket AI Processing Works

1. A user creates a ticket from the frontend.
2. The backend stores the ticket and emits an Inngest event (`ticket/created`).
3. The Inngest function:
   - fetches the ticket
   - sets status to `TODO`
   - sends ticket content to Gemini for triage
   - updates priority, helpful notes, related skills, and status
   - assigns a matching moderator (or falls back to an admin)
   - sends an email notification to the assigned moderator

A similar Inngest flow sends a welcome email on `user/signup`.

## Demo Accounts / Roles

Roles supported by the app:
- `user`
- `moderator`
- `admin`

You can create a user via the signup page/API, then promote roles directly in MongoDB or through the admin update endpoint (if you already have an admin account).

## Troubleshooting

- **CORS / API connection issues**: make sure `VITE_API_URL` and `VITE_SERVER_URL` both point to your backend API base URL (including `/api`).
- **MongoDB connection failed**: verify `MONGO_URI` and that MongoDB is reachable.
- **AI triage not working**: verify `GEMINI_API_KEY` and check server logs for AI parsing/response errors.
- **Emails not sending**: verify Mailtrap SMTP credentials and port/security settings.
- **Inngest functions not running**: ensure the backend is running and the Inngest dev server is started in a separate terminal.

## Notes

- This repository currently contains generated `server/README.md` and `client/README.md` files from scaffolding; this root README is the primary project guide.
- The server `package.json` scripts are the source of truth for backend commands (`bun run dev`, `bun run inngest-dev`).
