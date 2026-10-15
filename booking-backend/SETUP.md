# Booking backend: one-time setup (about 3 minutes)

This script runs inside your own Google account, so bookings go straight into your Gmail and Google Calendar. Nothing here is deployed to Vercel.

1. Open https://script.google.com while signed in as **aditya.totade@gmail.com** → **New project**. Name it `Portfolio booking`.
2. Delete the sample code, paste in everything from `Code.gs` (this folder), and click **Save**.
3. *(Optional, adds a Google Meet link to every booking)* Left sidebar → **Services** (+) → **Google Calendar API** → **Add**.
4. In the function drop-down choose **testSetup** → **Run** → **Review permissions** → pick your account → **Advanced** → **Go to Portfolio booking** → **Allow**. You should get an email titled "Booking script connected".
5. **Deploy** → **New deployment** → gear icon → **Web app**. Set *Execute as*: **Me**, *Who has access*: **Anyone** → **Deploy**. Copy the **Web app URL** (ends in `/exec`).
6. Send that URL to Claude, or paste it yourself into `index.html` at `var BOOKING_ENDPOINT = '';`, then redeploy the site.

## Changing settings
Edit `CONFIG` at the top of the script (call length, hours, working days, notice period), then **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same.

- Hours are IST, 11:00–19:00, Monday–Saturday, 30-minute calls, at least 12 hours' notice, up to 30 days ahead.
- `INVITE_VISITOR: true` sends the visitor a Google Calendar invite. Set it to `false` if you'd rather invite people yourself.
- Slots already busy in your calendar are hidden automatically, so you'll never be double-booked.

## If something goes wrong
- "Authorization required" errors: run **testSetup** again and allow access.
- Changed the code but nothing changed on the site: you must deploy a **New version** (step above).
