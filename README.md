# EduPath Pro

EduPath Pro is a polished Next.js + Firebase application that helps students explore careers, find colleges and scholarships, take aptitude quizzes, and receive AI-powered recommendations.

**Status:** Active development — local development recommended before deploy.

**Quick links:**
- **Run locally:** `npm install` then `npm run dev`
- **Build:** `npm run build`
- **Deploy (Firebase):** `firebase deploy --only hosting`

**Key features**
- Authentication (Firebase Auth, email/password, Google)
- Interactive aptitude quiz and personalized recommendations
- Course-to-career mapping and timelines
- College directory with detail pages
- Scholarship listings and resources
- Admin panel for CRUD management of colleges/courses/scholarships

**Tech stack**
- Frontend: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- UI: shadcn/ui components, Framer Motion
- Backend: Firebase (Auth, Firestore, Hosting)
- Charts: Recharts
- Utilities: Node.js, npm

---

**Table of Contents**
1. **Prerequisites**
2. **Install**
3. **Environment & Firebase setup**
4. **Run (dev & prod)**
5. **Build & Deploy**
6. **Project structure**
7. **Admin access**
8. **Testing & linting**
9. **Troubleshooting**
10. **Contributing**

---

**1. Prerequisites**
- Node.js 18+ (recommended). Verify with `node -v`.
- npm 9+ or pnpm/yarn if preferred.
- Firebase CLI (optional for deploy): `npm install -g firebase-tools` and sign in with `firebase login`.

**2. Install**
Clone the repository and install dependencies:

```bash
git clone <repo-url>
cd edupath-version-4
npm install
```

**3. Environment & Firebase setup**

This application relies on Firebase for auth, Firestore and hosting. Create a Firebase project and enable Auth (email + Google) and Firestore.

- Create a `.env.local` in the repository root and add the Firebase config values. Example keys used by the app:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

- If the project uses service accounts or server-side functions, store them securely and do not commit them to git.

- If you plan to use Firebase Hosting and have existing `firebase.json` and `firestore.rules` (present in repo), verify the `hosting` target and `public` directory.

**Firestore indexes & rules**
- The repo includes `firestore.indexes.json` and `firestore.rules`. Review and adjust before deploying.

**4. Run (development & production)**

Development server (Hot reload):

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

Production build & preview:

```bash
npm run build
npm run start
# or for Next preview
npm run build
npm run start
```

**5. Build & Deploy**

Using Firebase Hosting (example):

```bash
# build app
npm run build

# deploy to firebase hosting
firebase deploy --only hosting
```

If you use GitHub Actions or another CI, adapt the deploy step to your pipeline.

**6. Project structure (short)**

- `src/app/` — Next.js App Router pages and route groups
- `src/components/` — Reusable UI components
- `src/lib/` — Firebase init, utilities and recommendation engines
- `src/contexts/` — React contexts (AuthContext)
- `src/hooks/` — Custom hooks
- `public/` — Static assets
- `scripts/` — Utilities for initializing or fixing data

See the repository for full detail structure.

**7. Admin access**

The repository previously included a demo admin credential. For production, create an admin user via Firebase or the provided `create-admin.js` script in `scripts/`.

- Demo (change immediately if used in a real environment):

```
Username: megharaj
Password: megharaj@123
```

**Security note:** Never commit real credentials to the repository. Use environment variables and secrets management in CI.

**8. Testing & linting**

- Run unit or integration tests (if present):

```bash
# example: jest or vitest
npm run test
```

- Lint and format:

```bash
npm run lint
npm run format
```

**9. Troubleshooting**

- If you see auth errors: verify `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` and authorized domains in Firebase console.
- Firestore permission errors: check `firestore.rules` and ensure authenticated rules match your environment.
- Build errors: run `npm run build` locally to see stack traces and fix TypeScript errors.

Common commands for debugging:

```bash
# view logs
npm run dev

# check node version
node -v
# clear node_modules + reinstall
rm -rf node_modules package-lock.json && npm install
```

**10. Contributing**

- Fork the repo, create a feature branch, run tests locally and open a PR.
- Keep PRs small and focused. Add clear descriptions and screenshots for UI changes.

---

If you'd like, I can:
- Add step-by-step Firebase setup screenshots.
- Create an example `.env.local.example` file.
- Add a deployment GitHub Actions workflow template.

---

Thank you for using EduPath Pro — happy building!

