# AI Twin - Lip Sync Module

Full-stack implementation of the "Lip Sync Setup" wizard step (Step 4) shown in the
provided design: React Native (Expo) frontend, Node.js/Express backend, PostgreSQL database.

## Folder Structure

```
lipsync-module/
├── backend/            Node.js + Express + PostgreSQL API
├── frontend/           React Native (Expo) app
└── database/           SQL schema + seed data
```

## 1. Database Setup (PostgreSQL)

1. Create a database:
   ```bash
   createdb ai_twin_db
   ```
2. Run the schema:
   ```bash
   psql -d ai_twin_db -f database/schema.sql
   ```
3. (Optional) Load sample data for quick testing:
   ```bash
   psql -d ai_twin_db -f database/seed.sql
   ```

This creates:
- `users` - basic user table
- `ai_twins` - one row per AI Twin being created in the wizard (Steps 1-3, 5)
- `lipsync_jobs` - one row per "Generate Lip Sync Preview" click (Step 4)

## 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your PostgreSQL credentials
npm run dev
```

The API will run on `http://localhost:4000`.

### Key Endpoints

| Method | Endpoint                              | Purpose                                   |
|--------|----------------------------------------|--------------------------------------------|
| GET    | `/api/health`                          | Health check                                |
| POST   | `/api/twins`                           | Create a new AI Twin (Step 1)               |
| GET    | `/api/twins/:twinId`                   | Fetch a twin's data                         |
| PATCH  | `/api/twins/:twinId`                   | Update appearance/voice/etc (Steps 2,3,5)   |
| POST   | `/api/twins/:twinId/lipsync/jobs`      | Start a lip sync generation job (Step 4)    |
| GET    | `/api/twins/:twinId/lipsync/jobs`      | List all lip sync jobs for a twin           |
| GET    | `/api/lipsync/jobs/:jobId`             | Poll job status/result                      |

### Lip Sync Provider

`backend/src/services/lipsyncProvider.service.js` wraps the external generation call.

- If `LIPSYNC_PROVIDER_API_URL` / `LIPSYNC_PROVIDER_API_KEY` are **not** set in `.env`,
  the service runs in **mock mode**: it waits 3 seconds and returns a fake video URL,
  so you can test the entire flow without any external account.
- To use a real provider (e.g. D-ID, HeyGen, or a self-hosted Wav2Lip/SadTalker
  microservice), fill in those env vars and adjust the request/response shape in
  `generate()` and `pollForResult()` to match that provider's API docs.

## 3. Frontend Setup (React Native / Expo)

```bash
cd frontend
npm install
npx expo start
```

Then open the app in Expo Go (scan QR code), an emulator, or a web browser.

### Important: API Base URL

Edit `frontend/src/api/client.js` and set `BASE_URL` to match how your device reaches
the backend:

- **Web / iOS simulator**: `http://localhost:4000/api`
- **Android emulator**: `http://10.0.2.2:4000/api`
- **Physical device**: `http://<your-computer-LAN-IP>:4000/api`

### Screens

- `src/screens/VoiceStep.js` - placeholder for Step 3, passes `twinId` forward
- `src/screens/LipSyncStep.js` - **the main Step 4 screen** matching the provided design
- `src/screens/TrainAIStep.js` - placeholder for Step 5
- `src/screens/PreviewStep.js` - placeholder for Step 6
- `src/components/WizardStepBar.js` - the 6-step progress bar at the top

The default test twin id (`22222222-2222-2222-2222-222222222222`) is wired in
`src/navigation/AppNavigator.js` and matches `database/seed.sql`, so the app works
out of the box once the backend + database are running.

## 4. How the Lip Sync Flow Works

1. User lands on the Lip Sync screen with `twinId` passed from the previous step.
2. The screen fetches the twin's `appearance_image_url` to show the preview image.
3. User edits the test script (pre-filled with a sample line).
4. Tapping **"Generate Lip Sync Preview"**:
   - Calls `POST /api/twins/:twinId/lipsync/jobs` → creates a `lipsync_jobs` row with
     status `pending`, responds immediately.
   - Backend asynchronously sets status to `processing`, calls the lip sync provider,
     then updates the row to `completed` (with `output_video_url`) or `failed`.
   - Frontend polls `GET /api/lipsync/jobs/:jobId` every 3 seconds until the status
     is `completed` or `failed`, then updates the "Lip Sync Status" panel and shows
     the resulting video URL.
5. User taps **Next** to continue to the "Train AI" step.

## 5. Next Steps / Customization Ideas

- Replace mock provider with a real lip-sync API (D-ID, HeyGen) or self-hosted model.
- Add authentication (JWT) and associate twins with logged-in users.
- Render the actual video using `expo-av` once `output_video_url` is available.
- Replace polling with WebSockets or push notifications for real-time job updates.
- Add file upload endpoints for Step 2 (appearance image) using S3/Cloud storage.
