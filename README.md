# GHAF Grades — Simple Static Edition

This version deliberately uses plain HTML, CSS, and JavaScript with Firebase's browser SDK. **No Node.js, npm, Vite, build command, `.env` file, or bundler is required.**

## Files
- `index.html` — page structure
- `styles.css` — responsive visual design
- `js/firebase-config.js` — Firebase web app configuration
- `js/firebase.js` — initializes Firebase
- `js/app.js` — leaderboard, match history, admin tools

## 1. Configure Firebase
Open `js/firebase-config.js` and replace `PASTE_YOUR_FIREBASE_WEB_API_KEY` with the Web API key from Firebase Console → Project settings → General → Your apps → Web app.

The existing project values are already filled in for Firebase project `journ-d35cd`.

## 2. Firebase Authentication
In Firebase Console → Authentication → Sign-in method, enable **Email/Password**. Create the administrator account there if it does not already exist.

## 3. Realtime Database
The app reads and writes only under `/grades`. Expected structure:
- `/grades/players/{playerId}`: `{ "name": "Player Name", "grade": 9 }`
- `/grades/matches/{matchId}`: `{ "playerA": "playerId", "playerB": "playerId", "result": "a|b|draw", "date": "YYYY-MM-DD" }`
- `/grades/admins/{authUid}`: `{ "role": "admin" }`

The admin UID previously supplied for this project is `3bP7yZBrkdd0wlnRUK03vCLm3x73`. It must exist in `/grades/admins` with role `admin`.

Use the security rules already prepared for the `grades` branch. Do not replace or remove the existing federation rules. Public visitors can read players and matches; only authenticated users whose UID is listed as an admin can write them. Admin records should be provisioned in the Firebase Console, not from this site.

## 4. Run locally
For a quick local preview, open `index.html` in a browser. Some browsers restrict local-file scripts; if that happens, use a simple static server such as the VS Code Live Server extension. There is no npm install step.

## 5. Publish
Upload the contents of this folder to a GitHub repository. In Vercel, import that repository and set:
- Framework preset: Other
- Build command: leave blank
- Output directory: `.`
- Install command: leave blank

Connect `grades.ghachess.com` in Vercel and follow its DNS instructions. Add the deployed domain to Firebase Authentication → Settings → Authorized domains.

## Competition scoring
This starter edition uses 3 points for a win, 1 for a draw, and 0 for a loss. Standings break ties by wins, then player name.

## Important
This is a client-side app. Firebase Realtime Database Security Rules are the access control boundary. Keep the rules published and test that unauthenticated visitors cannot write data. Do not put passwords or service-account credentials in this folder.
