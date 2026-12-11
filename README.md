# What's on my plate — Calendar + WikiLy

Vanilla HTML, CSS and JavaScript PWA. Includes the existing My Plate task planner, a weekly recurring calendar with a 5 AM–5 AM day, and a dark Samsung Notes-inspired WikiLy notebook.

## Deploy to Vercel
1. Put all files in the root of your GitHub repository (not inside another folder).
2. Commit and push.
3. In Vercel, wait for the latest deployment to say Ready.
4. Open the HTTPS site in Chrome and use Install app / Add to Home screen.

## Data and privacy
- Plans, calendar events and note text are stored in local browser storage.
- Notebook attachments are stored in IndexedDB on this device/browser.
- There is no account, cloud sync, encryption or real password protection. Anyone with access to the same browser profile/device may be able to access local data. Do not store highly sensitive information.
- JSON backup includes plans, events, note text and legacy journal text. Attachment binaries are not included; keep separate copies of important attached files.
- Local browser data does not automatically move to another phone. Export a JSON backup and restore it on the other phone; re-add attachment files separately.

## Calendar starter routine
Use “Load my starter routine” once. It creates editable weekly rules based on the routine supplied: Fajr, morning revision/preparation, weekday classes, Dhuhr/lunch, study/rest, Asr/preparation, tutoring Monday/Wednesday/Thursday, return and evening prayers, evening flexible time, and overnight sleep. Adjust weekdays and times to your real timetable. It is a template, not an enforced schedule.

## Notes
WikiLy is a free-form notebook. Create a note, write, attach images/videos/files (up to 25 MB each), and save. Notes are stored locally; attachments are kept in IndexedDB.
