### Step 1 — Create AI Folder Structure

Create a new `/ai` folder.

Do NOT modify backend.

Do NOT modify authentication.

Do NOT modify database schema outside AI requirements.

Tech Stack:

* Python 3.11
* FastAPI
* SQLite
* NumPy
* Pandas
* Scikit-Learn
* Haversine
* RTree
* Uvicorn

Folder Structure:

ai/
├── app/
│   ├── api/
│   ├── services/
│   ├── ml/
│   ├── database/
│   ├── models/
│   ├── websocket/
│   ├── utils/
│   └── main.py
├── model_storage/
├── requirements.txt
└── .env.example

Create health endpoint:

GET /health

Create SQLite initialization.

Create documentation.

Only create foundation.

### Step 2 — Real-Time Location Engine

Inside AI service create a real-time location engine.

Requirements:

Store:

partner_id
latitude
longitude
last_updated

Store:

customer_id
latitude
longitude
last_updated

Create APIs:

POST /location/update-partner

POST /location/update-customer

GET /location/partner/{id}

GET /location/customer/{id}

Validate coordinates.

Store timestamps.

Prepare system for real-time tracking.

Use SQLite.

### Step 3 — Nearest Partner Matching Engine

Create nearest partner matching engine.

Requirements:

Use Haversine formula.

Input:

customer latitude
customer longitude

Find nearest partners.

Return:

partner_id
distance_km

Search Radius Logic:

3 km

If none found:

5 km

If none found:

10 km

If none found:

20 km

Sort nearest first.

Create endpoint:

POST /match/find-nearest

Optimize using spatial indexing.

Do not use ML yet.

### Step 4 — Uber/Ola Dispatch Logic

Implement smart dispatch system.

Customer creates job.

Do NOT send job to all partners.

Workflow:

1. Find nearest partners.
2. Select top 10.
3. Rank them.
4. Send job only to top 3.

When first partner accepts:

* Assign job.
* Lock assignment.
* Remove job from other partners.

Create endpoints:

POST /dispatch/create-job

POST /dispatch/accept-job

POST /dispatch/reject-job

GET /dispatch/assigned-jobs

Partner must only see jobs assigned to them.

### Step 5 — AI Ranking Engine

Create AI ranking engine.

Partner Score Formula:

Distance = 40%

Rating = 20%

Acceptance Rate = 20%

Completion Rate = 10%

Response Time = 10%

Generate score:

0-100

Create endpoint:

POST /rank/partners

Return ranked partner list.

Nearest and highest quality partners should rank highest.

Create reusable ranking service.

### Step 6 — WebSocket Live Tracking

Create WebSocket server inside AI service.

Events:

partner_location_update

customer_location_update

job_assigned

job_accepted

job_completed

Requirements:

Real-time updates.

Low latency.

Auto reconnect support.

Multiple clients supported.

Provide integration examples.

### Step 7 — Replace Frontend Dummy Map

Update ONLY map-related frontend code.

Do not modify authentication.

Do not modify backend.

Do not modify business logic.

Replace current dummy map with Uber/Ola style map.

Requirements:

Customer map:

* Show current location.
* Auto center map.
* Show nearby partners.
* Show assigned partner.
* Show ETA.
* Show route.

Partner map:

* Show own live location.
* Show assigned jobs.
* Show customer location.
* Show route.

Map must be interactive and mobile responsive.

### Step 8 — Smooth Live Marker Animation

Improve frontend map.

Requirements:

Partner markers move smoothly.

Do not jump between coordinates.

Animate movement.

Show:

Available Partner

Busy Partner

Assigned Partner

Customer

Update every few seconds.

Experience should feel similar to Uber/Ola tracking.

### Step 9 — Route & ETA System

Create route calculation module.

Requirements:

Customer sees:

Distance

ETA

Live progress

Remaining distance

Partner sees:

Route to customer

Estimated arrival

Continuously update route information.

Integrate with frontend map.

### Step 10 — Final Integration

Integrate AI service with existing application.

Requirements:

Frontend -> AI Service

WebSocket -> AI Service

Node Backend -> AI Service

Ensure:

Customer only sees assigned partner.

Partner only sees assigned jobs.

No job broadcasting.

No duplicate assignments.

Generate complete setup documentation and deployment guide.

