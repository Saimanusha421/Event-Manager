# Event Manager

A React + CSS event manager with Create, Read, Update and Delete operations. Event records are stored as a JSON file in Vercel Blob object storage. No database is used.

## Important storage note

The app writes `event-manager/events.json` as a JSON blob. Vercel's deployed function filesystem is not persistent, so the project uses Vercel Blob to keep the JSON file between deployments and serverless invocations. This is file/object storage, not a database.

## Run locally

1. Install Node.js (LTS).
2. Open this project folder in VS Code.
3. Run `npm install`.
4. For local API testing, link the project to Vercel and create a Blob store:
   - Install the Vercel CLI: `npm i -g vercel`
   - Run `vercel link`
   - In the Vercel dashboard, create a Blob store and connect it to this project.
   - Pull environment variables with `vercel env pull .env.local`
   - Run `vercel dev`
5. Open the local URL printed by Vercel.

The API requires `BLOB_READ_WRITE_TOKEN`. A plain `npm run dev` starts Vite only; it does not run the Vercel API function.

## Deploy to Vercel

1. Upload this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Create a Blob store from the Vercel project Storage tab and connect it to the project.
4. Confirm `BLOB_READ_WRITE_TOKEN` exists in Project Settings > Environment Variables.
5. Deploy. Vercel detects Vite and the `/api/events` serverless function.

## Features

- Add an event
- View all events
- Edit an event
- Delete an event
- Search by event name, location or description
- JSON file persistence through Vercel Blob

## JSON structure

The stored file contains an array, for example:

```json
[
  {
    "id": 1735000000000,
    "name": "Tech Conference",
    "date": "2026-12-25",
    "time": "10:00",
    "location": "Coimbatore",
    "description": "Technology conference"
  }
]
```

## Notes

- Event information is publicly readable because this demo uses a public Vercel Blob. Do not store private or sensitive information in it.
- This starter is intended for a small learning/demo project. Simultaneous updates from multiple users can overwrite each other because it uses a simple read-modify-write flow.
