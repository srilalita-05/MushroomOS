<div align="center">
  <img width="1200" height="475" alt="MushroomOS Banner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# 🍄 MushroomOS — Mushroom Compost Manufacturing ERP

A full-stack, enterprise-grade MES (Manufacturing Execution System) for managing the complete mushroom compost production lifecycle — from raw bagasse receiving to bunker composting, tunnel management, logistics, and AI-powered analytics.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19 + TypeScript + Tailwind CSS v4 |
| **Backend** | Express.js + TypeScript (via `tsx`) |
| **AI Module** | Google Gemini API (`@google/genai`) |
| **Database** | Local JSON (`mushroomos_db.json`) or Supabase (cloud) |
| **Dev Server** | Vite (SPA mode, served via Express middleware) |

---

## ⚡ Quick Start (Local)

### Prerequisites
- **Node.js v18+** → [Download here](https://nodejs.org)
- A **Gemini API Key** → [Get one free](https://aistudio.google.com/app/apikey)
- (Optional) A **Supabase** project → [supabase.com](https://supabase.com)

---

### 1. Install Dependencies
```bash
npm install
```

---

### 2. Configure Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```bash
cp .env.example .env
```

Then fill in your values:

```env
# Required: Your Gemini API Key for AI features
GEMINI_API_KEY="your_gemini_api_key_here"

# The URL where the app is hosted (use localhost for local dev)
APP_URL="http://localhost:3000"

# Optional: Supabase cloud database (leave blank to use local JSON DB)
SUPABASE_URL=""
SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""
```

> ✅ **Without Supabase keys**: The app automatically falls back to a local `mushroomos_db.json` file — no setup needed.  
> ✅ **Without Gemini key**: The app still runs fully; only the AI Co-pilot module uses static mock predictions.

---

### 3. Run the App
```bash
npm run dev
```

Open your browser at: **http://localhost:3000**

---

## 🔐 Default Login Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Supervisor | `super` | `super123` |
| Operator | `operator` | `op123` |
| Manager | `manager` | `mgr123` |

---

## 🗄️ Database Modes

### Mode 1: Local JSON Database (Default)
- No configuration needed
- Data is stored in `mushroomos_db.json` in the project root
- Auto-created on first run with seed data

### Mode 2: Supabase Cloud Database (Optional)
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Settings → API** and copy your Project URL and keys
3. Add them to your `.env` file
4. Run the app and visit `/api/supabase/status` — it returns the full SQL script to create required tables
5. Paste and run that SQL in your Supabase **SQL Editor**

Data automatically syncs to Supabase on every save operation.

---

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (Express + Vite HMR) |
| `npm run build` | Build frontend + bundle server for production |
| `npm run start` | Run the production build (`dist/server.cjs`) |
| `npm run lint` | Run TypeScript type checks |
| `npm run clean` | Remove the `dist/` build folder |

---

## 🧩 Modules

| Module | Description |
|--------|-------------|
| **Dashboard** | Real-time KPI metrics and activity feed |
| **Bagasse Receiving** | Gate entry, weighbridge, material receipts with photo uploads |
| **Phase 0A** | Multi-step old bagasse prep workflow (pH, lime, wetting, heap formation) |
| **Raw Pre-Treatment** | Raw material treatment tracking (paddy EC desalinization and rest) |
| **Stage 1B** | Formulation of conditioned bagasse + chicken manure mix with loader flippings verification (GAP 5) |
| **Bunker Composting** | Bunker batch management and monitoring (Stage 0B, 0C, 0D, Reload 1/2 gates) |
| **Tunnel Management** | Tunnel pasteurization, preparation check sheets, 146h conditioning timer |
| **Inventory** | Old bagasse, lime, gypsum, AS, paddy straw, and water source tracking |
| **Logistics** | Vehicle and delivery coordination |
| **Sensor Management** | IoT sensor data and alerts |
| **Workflow Engine** | Configurable production workflow rules |
| **Reports** | Audit logs and operational reports |
| **AI Module** | Gemini AI Co-pilot for yield, moisture, and inventory predictions |
| **Users** | Role-based user management |
| **Settings** | System configuration and Supabase integration panel |
| **Owner Dashboard** | Executive-level overview |
| **Notifications** | System-wide alert center |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login with username + password |
| `POST` | `/api/auth/logout` | Logout current session |
| `GET` | `/api/auth/me` | Get current logged-in user |
| `GET/POST` | `/api/users` | List / create users |
| `PUT` | `/api/users/:id` | Update user |
| `GET/POST` | `/api/vehicles` | List / register vehicles |
| `PUT` | `/api/vehicles/:id` | Update vehicle status |
| `GET/POST` | `/api/receipts` | List / create material receipts |
| `GET` | `/api/inventory` | Get current inventory levels |
| `GET` | `/api/inventory/extended` | Get extended inventory (gypsum, AS, paddy straw) |
| `PUT` | `/api/inventory/extended` | Adjust/intake extended inventory items |
| `POST` | `/api/lime-calculator` | Calculate lime dosage from pH delta |
| `GET/POST` | `/api/batches` | List / create Phase 0A batches |
| `GET` | `/api/batches/:id/heap-rest-gate` | Verify if 8-hour heap rest gate is open |
| `PUT` | `/api/batches/:id/step1` | Complete Step 1 (Old Bagasse Prep) |
| `PUT` | `/api/batches/:id/step2` | Complete Step 2 (New Bagasse Selection with wetting rest check) |
| `PUT` | `/api/batches/:id/step3` | Complete Step 3 (Mixing & Wetting) |
| `PUT` | `/api/batches/:id/step4` | Complete Step 4 (Heap Formation) |
| `GET/POST` | `/api/stage1b-batches` | List / create Stage 1B batches |
| `GET` | `/api/audit-logs` | Retrieve full audit log |
| `GET` | `/api/dashboard/metrics` | Dashboard KPI metrics |
| `GET` | `/api/supabase/status` | Supabase connection status + setup SQL |
| `POST` | `/api/supabase/force-sync` | Force full sync to Supabase cloud |
| `POST` | `/api/upload` | Upload photo (base64 stored inline) |

---

## 📁 Project Structure

```
mushroom/
├── server.ts            # Express backend + REST API
├── vite.config.ts       # Vite frontend config
├── tsconfig.json        # TypeScript config
├── package.json         # Scripts and dependencies
├── .env                 # Your environment variables (not committed)
├── .env.example         # Template for .env
├── mushroomos_db.json   # Local JSON database (auto-generated)
├── index.html           # HTML entry point
└── src/
    ├── main.tsx         # React entry point
    ├── App.tsx          # Root component + routing
    ├── types.ts         # Shared TypeScript types
    ├── index.css        # Global styles
    └── components/      # All page components (16 modules)
```

---

## 🔒 Security Notes

- Passwords in this build are hardcoded demo credentials — suitable for local/internal use only
- The `SUPABASE_SERVICE_ROLE_KEY` is **only used server-side** and never exposed to the browser
- Do **not** commit your `.env` file (it is already in `.gitignore`)

---

## 🌾 SOP Compliance & Process Gates

MushroomOS conforms strictly to the standard operating procedures (SOP) for button mushroom composting. The system implements **19 process gates**:

1.  **Heap Rest Gate (GAP 1)**: Enforces a mandatory 8-hour rest timer on heaps before bunker loading.
2.  **Wetting Rest Gate (GAP 2)**: 1.5-hour rest timer post-wetting before selection of new bagasse.
3.  **Pre-filling Flippings Gate (GAP 3)**: Requires ≥ 4 flippings before bunker conditioning.
4.  **Bunker Fill Heights (GAP 4, 9)**: Stage 0C new bunker fill height (2.2m-2.4m) and Reload 1/2 heights (2.5m-2.6m).
5.  **Stage 1B Formulation (GAP 5, 17)**: Integrates loader flippings and restricts final material temperature below 50°C.
6.  **Paddy Desalinization (GAP 6, 7)**: Double tilting cycle washing, fresh water refill, concrete flippings, and pH limits (6.9-7.1) followed by a 2-hour rest.
7.  **Tunnel Checklist (GAP 12)**: Mandatory 5-item check sheet before loading is unlocked.
8.  **Tunnel Pasteurization (GAP 13)**: Restricts progression unless 57-58°C is held for exactly 8 hours.
9.  **Conditioning stage timer (GAP 14)**: 146 hours total compliance countdown tracker.
10. **Spawning Temperature Gate (GAP 15)**: Cools compost below 25°C before unloading.
11. **Consumables Tracking (GAP 18)**: Active monitoring of Gypsum, AS, Paddy Straw reorder levels.

---

## 📱 Native Mobile App Portability (Capacitor)

MushroomOS is pre-configured with **Capacitor** to wrap the React web assets into native mobile view wrappers for Android (installable APK) and iOS (installable IPA).

### ⚙️ Prerequisites
1.  **Node.js v18+** installed.
2.  **Android Studio** installed (for Android APK generation).
3.  **Xcode** installed (for iOS builds - macOS required).

### 🚀 Step-by-Step Mobile Build Workflow

1.  **Compile Production Web Bundle**:
    Always rebuild the latest React assets first:
    ```bash
    npm run build
    ```

2.  **Sync Built Assets to Mobile Projects**:
    Deploy the compiled `dist/` frontend assets into the native wrapper folders:
    ```bash
    npx cap sync
    ```

3.  **Compile & Run Native App**:
    *   **Android (APK)**:
        1. Open the project in Android Studio:
           ```bash
           npx cap open android
           ```
        2. Wait for Gradle Sync to complete.
        3. Go to **Build** ➜ **Build Bundle(s) / APK(s)** ➜ **Build APK(s)**.
        4. Locate the output `.apk` package to distribute or side-load on tablets/devices.
    
    *   **iOS (Xcode)**:
        1. Open the project in Xcode:
           ```bash
           npx cap open ios
           ```
        2. Select your signing profile, connected iPhone/iPad, or emulator.
        3. Click **Play / Run** to build.

---

## 🤝 Contributing

Pull requests are welcome. For major changes, open an issue first to discuss the proposed change.

---

*Built with ❤️ using React, Express, and Google Gemini AI*
