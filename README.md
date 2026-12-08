# MediSlot - Clinic Appointment Booking System

## Run instructions

### Backend
cd backend
npm install
copy .env.example to .env and fill in MONGO_URI, JWT_SECRET, PORT
node seed.js
npm start

### Frontend
cd frontend
npm install
create frontend/.env with VITE_API_URL=http://localhost:5000/api/v1
npm run dev

### MongoDB setup
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user (Database Access) and allow 0.0.0.0/0 (Network Access).
3. Copy the connection string, add /medislot after the host, and put it in backend/.env as MONGO_URI.
4. Run node seed.js to insert 3 doctors (one unavailable) and a doctor login (doctor@medislot.com / Doctor@123).

## Richardson Maturity Model: Level 2
The API uses separate resource URLs (/doctors, /appointments) with proper HTTP verbs and status codes (201, 400, 401, 403, 404, 409).
It does not reach Level 3 because responses contain no hypermedia (HATEOAS) links.

## Bundle size (npm run build)
| Version | Main JS bundle |
|---|---|
| Without lazy loading | ___ kB |
| With lazy loading (React.lazy + Suspense) | ___ kB |

## Cache timing: GET /api/v1/doctors
| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| Average MISS | | ___ |
| 4 | HIT | ___ |
| 5 | HIT | ___ |
| 6 | HIT | ___ |
| Average HIT | | ___ |

HIT responses are faster because the doctor list is served from memory instead of querying MongoDB.

## Scaling analysis
With 3 instances behind a load balancer, node-cache is per-process, so invalidating the cache on one instance leaves stale doctor data on the others; I would use a shared cache such as Redis. The in-process EventEmitter only reaches listeners on the same instance and loses reminders if that instance crashes; I would use a message queue such as RabbitMQ or BullMQ so any worker can process them. The slot-clash check (findOne then save) is a race condition, because two instances can both see the slot as free and both insert; I would add a unique partial index on doctorId + date + timeSlot (for non-cancelled bookings) so MongoDB itself rejects the second booking with 409. This follows stateless service design: instances keep no important state in memory, and shared state lives in external services (database, Redis, queue).