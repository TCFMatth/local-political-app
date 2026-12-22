# Local Political App

Simple, sourced information for local elections. Supports ZIP/city search via Google Civic Information API with sample data fallback.

## Setup

```bash
cd local-political-app
npm install
npm run dev
```

## Google Civic API (optional, for live data)

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/library/civicinfo.googleapis.com)
2. Enable the **Civic Information API**
3. Create an API key
4. For local development, copy `.env.example` to `.env` and paste your key
5. For Render: add an environment variable named `VITE_GOOGLE_CIVIC_API_KEY` with your key, then redeploy

Without a key the app shows the sample Austin race.