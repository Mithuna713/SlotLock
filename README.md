# SlotLock

A MERN booking system for campus halls and labs. A slot can be held for 2 minutes, and only the person who holds it can confirm it, so **two people can never book the same slot**.

## The problem

When two people click the same slot at the same moment, a normal booking system can give it to both. SlotLock checks and updates the slot in one atomic database operation, so only one request can win.

## Features

- Register and log in (passwords hashed with bcrypt, sessions with JWT)
- Nine resources (seminar halls, labs, auditorium), each with a live list of slots
- Hold a free slot for 2 minutes with a live countdown
- Confirm the hold before it expires, or release it
- Cancel your own booking
- Expired holds become available again automatically
- My bookings page
- Admin-only slot creation
- Cookie consent banner (accept or decline, remembered in the browser)
- Pages: Home, Book a slot, My bookings, About, FAQ, Login, and a 404 page

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React (Vite), React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcryptjs |

## Architecture

```
slotlock/
├── client/                 React app
│   └── src/                pages (Home, Book, MyBookings, About, FAQ, Login), auth.js, config.js
└── server/
    ├── models/             Slot.js, User.js
    ├── controllers/        slotController.js, authController.js
    ├── routes/             slotRoutes.js, authRoutes.js
    ├── middleware/         auth.js (JWT + admin check), errorHandler.js
    ├── seed.js             creates sample slots
    ├── race-test.js        50 parallel requests at one slot
    └── server.js
```

### How double booking is prevented

`holdSlot` uses **one** `findOneAndUpdate` whose filter only matches a slot that is available, or held with an expired hold. The database applies the check and the update as a single step, so of any number of simultaneous requests exactly one matches. The others get a `409`.

`confirmHold` uses the same idea. Its filter requires `status: 'held'`, `heldBy` equal to the logged-in user and `holdExpiresAt` in the future. `cancelSlot` also uses a single atomic update.

The holder's name comes from the JWT, never from the request body.

### API

| Method | Route | Access |
| --- | --- | --- |
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| GET | `/auth/me` | logged in |
| GET | `/slots` | public (expired holds are shown as available) |
| POST | `/slots` | admin only |
| POST | `/slots/:id/hold` | logged in |
| POST | `/slots/:id/confirm` | logged in, holder only, before expiry |
| POST | `/slots/:id/cancel` | logged in, holder or booker only |

Errors go through one central error handler: `400` for validation and invalid ids, `401` not logged in, `403` not an admin, `404` not found, `409` conflict.

## Setup

You need Node.js and a MongoDB database (local or Atlas).

### 1. Server

```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example` (on Windows: `copy .env.example .env`) and set:

```
MONGO_URI=mongodb://127.0.0.1:27017/slotlock
PORT=3000
JWT_SECRET=any_long_random_string
ADMIN_EMAILS=your-email@example.com
```

Start it:

```bash
node server.js
```

Optional: create sample slots for all nine resources:

```bash
node seed.js
```

### 2. Client

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. The API address defaults to `http://localhost:3000`. To change it, set `VITE_API_URL` (see `client/.env.example`).

### 3. Admin

Register with the email you put in `ADMIN_EMAILS`. That account can add slots on the Book a slot page.

## Testing

I tested the main workflows by hand: register, log in, hold, confirm, release, cancel, expiry, and every rejection case (wrong user, expired hold, booked slot, not logged in, not an admin).

### Race condition test

`server/race-test.js` registers 50 users and makes all of them hold the same slot at the same moment:

```bash
cd server
node race-test.js
```

Result:

```
Succeeded (200): 1
Blocked (409): 49
```

![Race test](screenshots/race-test.png)

## Screenshots

![Home](screenshots/home.png)
![Booking page](screenshots/book.png)
![Login](screenshots/login.png)
![My bookings](screenshots/my-bookings.png)

## My experience with Code0 (CodeZero)

I used Code0 inside VS Code with the free OpenRouter model. It was useful for planning and for writing first drafts, but its plans and code needed review, and I caught real mistakes. A few times its approval step stalled, so I finished those parts by hand. Here are the tasks.

### Task 1: Backend plan (Express + Mongoose slot API)

- **How it helped:** it produced a structured plan for the models, controllers, routes and error handler.
- **What I verified:** I read the plan before approving. The hold condition was backwards, the confirm query matched only the id so anyone could book any slot, it used `req.user.id` with no login, and it relied on a package I had not installed.
- **Outcome:** I asked for a revised plan with the correct filters before any code was written.

### Task 2: Generated backend code

- **How it helped:** it created the model, controller, routes and `server.js`.
- **What I verified:** I tested hold and confirm and read the controller. It read the slot with `findById` and then updated it with `findByIdAndUpdate`. That is **not atomic**, so two simultaneous requests could both succeed.
- **Outcome:** CodeZero got stuck while fixing it, so I rewrote both operations as a single `findOneAndUpdate` by hand. I proved the fix with the 50-request test.

### Task 3: Login and register planning

- **How it helped:** it planned the user model, JWT login and the protected routes, and it said the hold and confirm filters must stay unchanged.
- **What I verified:** I checked that holder names come from the token, passwords are hashed and the password hash is never returned. I found a weakness: holders are stored by name, so two users with the same name could confirm each other's holds.
- **Outcome:** CodeZero's approval stalled, so I wrote the code by hand and added a unique-name rule at registration.

### Task 4: Cancel booking and release hold

- **How it helped:** CodeZero added `cancelSlot` to the controller, using one atomic `findOneAndUpdate`, and the `/slots/:id/cancel` route behind the login check.
- **What I verified:** I read the changes. `holdSlot` and `confirmHold` were left untouched, the filter only matches the person who holds or booked the slot, and a rejected request returns 404 or 409. I also noticed an older approved login plan was still in the task list. Running it would have overwritten my admin-only slot route, so I did not run it.
- **Outcome:** I wrote the Cancel and Release buttons in React myself, then tested hold, release, confirm and cancel in the browser.

![CodeZero cancel task](screenshots/codezero-cancel.png)

## Known limitations

- No automated test suite. Testing was manual, plus the race-test script.
- Users are identified by a unique display name, which is stored on slots.
- The page refreshes every 3 seconds. It does not use WebSockets or Socket.io.
- Not deployed. It runs locally only.
- Admins are set with the `ADMIN_EMAILS` environment variable, not an admin screen.
- No password reset and no email verification.
- No rate limiting on login, and CORS is open for local development.
- Times are shown in the viewer's local timezone.