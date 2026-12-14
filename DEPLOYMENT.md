# Deployment — GitHub + Vercel

## Production configuration

- Git repository: `18-monarch/shuttle-slicers-website`
- Production branch: `main`
- Framework preset: Other
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`
- Node.js: 22.x

`vercel.json` stores the build and output settings. No environment variables are required.

## Workflow

1. Push changes to `main` for production deployment.
2. Open a pull request to receive a Vercel preview deployment.
3. Merge only after reviewing event details, media and responsive layouts.

## Local verification

```bash
npm install
npm run build
npm run preview
```

The static output is generated in `dist/`.
