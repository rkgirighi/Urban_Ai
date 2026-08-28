# UrbanPulse AI — Location-Aware Civic Intelligence & Automated Response System

UrbanPulse AI is an autonomous, agentic civic intelligence platform engineered to transform municipal complaint intake into verified, prioritized, and routed work orders. Built with a multi-signal computer vision and geospatial intelligence pipeline, UrbanPulse AI bridges the gap between citizen reporting and departmental execution.

---

## 🏛️ Problem Statement

Municipal grievance systems often suffer from:
1. **Unverified & Ambiguous Submissions**: Low-quality images, mismatched descriptions, or vague text delay triage.
2. **Lack of Geographic Context**: A pothole on a quiet alleyway is treated identically to one in front of a school or busy hospital.
3. **Duplicate Spam**: Multiple citizens reporting the same physical defect flood municipal queues with redundant work orders.
4. **Opaque & Unfair Prioritization**: Black-box scoring leaves citizens and field engineers confused.
5. **Slow Department Dispatch**: Manual categorization leads to delays across multiple government departments.

---

## 💡 Solution Architecture

UrbanPulse AI orchestrates a deterministic multi-agent pipeline:

```
[ Citizen Report: Photo + Description + GPS ]
                       │
                       ▼
         ┌───────────────────────────┐
         │   Pipeline Orchestrator   │
         └─────────────┬─────────────┘
                       │
       ┌───────────────┼───────────────┬────────────────┐
       ▼               ▼               ▼                ▼
┌──────────────┐┌──────────────┐┌──────────────┐┌──────────────┐
│ Vision Agent ││  Geo Agent   ││Duplicate Agt ││ Trust Agent  │
│  (CV Model)  ││ (500m Buffer)││ (Proximity + ││(Multi-Signal │
│              ││              ││  Semantic)   ││ Verification)│
└──────┬───────┘└──────┬───────┘└──────┬───────┘└──────┬───────┘
       │               │               │                │
       └───────────────┼───────────────┴────────────────┘
                       │
                       ▼
         ┌───────────────────────────┐
         │     Risk & Impact Agent   │
         │   (Severity vs Exposure)  │
         └─────────────┬─────────────┘
                       │
                       ▼
         ┌───────────────────────────┐
         │     Routing & Ticket Agt  │
         │    (UP-000XXX Generation) │
         └───────────────────────────┘
```

---

## 🔬 Multi-Agent Pipeline Breakdown

### 1. Vision Defect Detection Agent
- Identifies civic issues (`POTHOLE`, `GARBAGE`, `BROKEN_STREETLIGHT`, `WATER_LEAKAGE`, `DAMAGED_TRAFFIC_SIGN`, `ROAD_DAMAGE`).
- Provides bounding box coordinates (`x`, `y`, `width`, `height`) and confidence scores.
- Uses Gemini Vision API with a fallback YOLO computer vision adapter.

### 2. 500-Meter Context Intelligence Agent
- Evaluates a configurable 500-meter buffer around the exact coordinates.
- Counts sensitive landmarks: Schools, Hospitals, Bus Transit Stops, Arterial Roads.
- Derives public crowd exposure and pedestrian safety impact.

### 3. Multi-Signal Trust Score Engine
- Evaluates statistical credibility (0–100) based on:
  - Visual defect signature match
  - Text-image semantic consistency
  - GPS plausibility and road network verification
  - Image reuse / stock photo anti-fraud heuristics
- Status tiers:
  - `HIGH_CONFIDENCE` (80–100): Direct dispatch
  - `REVIEW` (50–79): Desk triage
  - `LOW_CONFIDENCE` (0–49): Field check required

### 4. Duplicate & Proximity Detection Agent
- Compares spatial distance (< 150m for direct physical duplicate; 500m for neighborhood cluster).
- Follows the principle: **One Underlying Issue + Multiple Supporting Reports**.
- Boosts issue priority based on crowd corroboration without spamming field teams.

### 5. Explainable Risk & Impact Matrix
- Separates **Physical Defect Severity** (0–100) from **Public Exposure Impact** (0–100).
- Standardized Risk Scale:
  - 🟢 **LOW (0–25)**: Routine scheduled maintenance
  - 🟡 **MODERATE (26–50)**: Scheduled queue
  - 🟠 **HIGH (51–75)**: Priority dispatch (< 24h SLA)
  - 🔴 **CRITICAL (76–100)**: Immediate emergency dispatch (< 6h SLA)

### 6. Automated Department Routing & Civic Ticket Agent
- Auto-classifies jurisdictional department (Road Maintenance, Sanitation, TANGEDCO Electrical, CMWSSB Water Supply).
- Assigns a unique tracking identifier (e.g. `UP-849102`).
- Maintains an auditable lifecycle history (`SUBMITTED` ➔ `UNDER_REVIEW` ➔ `ASSIGNED` ➔ `IN_PROGRESS` ➔ `RESOLVED`).

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, Canvas Confetti.
- **GIS / Mapping**: Leaflet, OpenStreetMap Tile Layer, Custom Pulsing Risk Markers.
- **Backend API**: Node.js / Express with TypeScript execution (`tsx`).
- **AI & Python Models**: Modular Python Agent Architecture (`/backend/app/agents/agents.py`, `/backend/app/models/models.py`).
- **Data Layer**: In-Memory Store pre-seeded with realistic Tamil Nadu civic reports (Chennai, Coimbatore, Madurai, Trichy, Salem, Tirunelveli, Vellore).

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```

The application runs on `http://localhost:3000`.

### 3. Build for Production
```bash
npm run build
npm start
```

---

## 📡 API Reference

- `GET /api/reports` — Fetch all civic incident reports.
- `POST /api/reports` — Submit a new report (runs the full agent pipeline).
- `GET /api/reports/:id` — Fetch a single report by ID or Ticket ID.
- `GET /api/risk-map` — Fetch geospatial risk map features and coordinates.
- `GET /api/dashboard/metrics` — Fetch real-time KPI statistics.
- `PATCH /api/tickets/:id/status` — Transition ticket status and append an audit note.
- `POST /api/reset-demo` — Reset data store to initial Tamil Nadu seed set.

---

## ⚖️ Ethical AI & Bias Guardrails

- **Zero Accusatory Language**: The Trust Engine produces confidence and review indicators rather than accusing citizens of fraud.
- **Transparent Formula**: Contributing risk factors are fully visible to administrators and citizens alike.
- **Demo Mode Transparency**: Test data is explicitly labeled in the UI for hackathon evaluations.
