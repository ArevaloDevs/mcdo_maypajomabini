# McDonald's Maypajo Mabini — Booking Website

A GitHub Pages-ready frontend booking portal with:

- Landing pages for Birthday Party, Business Meeting, and Large Food Order
- Multi-step booking form
- Date and time-slot availability
- Capacity checking
- Booking reference generation
- Confirmation modal
- Local admin dashboard
- Booking status management
- Time-slot management
- Responsive mobile/desktop design

## Deploy to GitHub Pages

1. Extract this folder.
2. Create a GitHub repository.
3. Upload **all files and folders** while keeping the structure:
   - `index.html`
   - `admin.html`
   - `css/style.css`
   - `js/app.js`
   - `js/admin.js`
   - `js/config.js`
   - `assets/favicon.svg`
4. In GitHub, open **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**.
6. Select your main branch and `/ (root)`.
7. Save and wait for GitHub Pages to publish.

## Admin

Open:

`/admin.html`

Demo password:

`MaypajoAdmin2026!`

**Change this password in `js/config.js` before publishing.**

## Important limitation

This version is intentionally GitHub Pages compatible and uses browser `localStorage`.

That means:

- Bookings are stored in the browser where the booking was submitted.
- The admin dashboard on another device/browser will NOT automatically see those bookings.
- GitHub Pages itself cannot securely run a shared database or server-side booking API.

For a real multi-device production system, connect the same UI to Firebase, Supabase, or another backend. The UI and data model are already structured to make that upgrade straightforward.

## Store information

Update the store contact/address details in `index.html` and configuration values in `js/config.js`.

## Default time slots

The initial reusable slots are:

09:00–11:00
11:00–13:00
13:00–15:00
15:00–17:00
17:00–19:00
19:00–21:00

These can be changed from the admin dashboard after login.
