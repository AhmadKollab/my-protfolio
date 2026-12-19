# Ahmad Kollab · Portfolio

My portfolio, built with Angular 21 (standalone components, signals, zoneless), Tailwind CSS, GSAP, Three.js and OGL.
Live at https://ahmad-kollab-portfolio.vercel.app

## Run it

```bash
npm install
npx ng serve        # http://localhost:4200
npx ng build
npx ng test --watch=false
```

To run the functions in `api/` too, copy `.env.example` to `.env.local`, add the keys, and start `npm run api` in a
second terminal. `ng serve` passes `/api` requests to it.

## Where things are

| Path | What |
|---|---|
| `src/app/data/` | All content: projects, timeline, links |
| `src/app/dashboard/` | The four pages |
| `src/app/layout/` | Header, dock, footer |
| `src/app/effects/` | WebGL and canvas engines with thin component wrappers |
| `api/` | Vercel functions: GitHub numbers and the contact form |

## Environment variables (Vercel)

| Name | Used for |
|---|---|
| `GITHUB_TOKEN` | Read-only token for the numbers on the badge. Without it the badge shows a dash. |
| `RESEND_EMAIL_API` | Resend API key for the contact form. |
