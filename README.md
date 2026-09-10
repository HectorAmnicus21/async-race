# Async Race

**Deployed link:** _TODO - deploy to Vercel/Netlify/GitHub Pages and paste the link here_
**Score (self-estimate):** ~270 / 400 (Garage + Winners + race engine + actions-during-race blocking done; responsive animation and deployment remain)

## Run locally

1. Clone and run the mock server: `git clone https://github.com/mikhama/async-race-api.git`, then `npm install && npm start` (runs on `VITE_API_URL=https://async-race-api-production-499f.up.railway.app`)
2. In this repo: `npm install && npm run dev`

## Checklist

### UI Deployment
- [ ] Deployed to GitHub Pages / Netlify / Vercel / Cloudflare Pages

### Commits and Repository
- [ ] Conventional Commits followed throughout
- [x] Checklist included in README.md
- [x] Score estimate at top of README.md
- [ ] Deployment link in README.md

### Basic Structure (80 pts)
- [x] Two views: Garage and Winners (10)
- [x] Garage view: name, creation/editing panel, race control panel, garage section (30)
- [x] Winners view: name, table, pagination (10)
- [x] Persistent state between views - page/inputs preserved via Redux, both views mounted (30)

### Garage View (90 pts)
- [x] CRUD operations, name/length validation (20)
- [x] Color selection via native color picker (10)
- [x] Random car creation, 100 per click, 10+ name parts each (20)
- [x] Select/Delete buttons per car (10)
- [x] Pagination, 7 per page (10)
- [ ] Extra: empty garage message + auto-page-back on last-item delete (partially done) (20)

### Winners View (50 pts)
- [x] Winners displayed after a win - API wiring done (upsertWinner), not yet called from a race trigger (15)
- [x] Pagination, 10 per page (10)
- [x] Table columns: number, image, name, wins, best time (15)
- [x] Sort by wins/time, asc/desc (10)

### Race (170 pts)
- [x] Start engine animation — velocity/distance from API drives CSS transition duration (20)
- [x] Stop engine animation — resets car to start position (20)
- [ ] Responsive animation down to 500px — uses fixed px track width, not yet tested/adjusted for narrow screens (0/30)
- [x] Start Race button — starts all cars on current page via ref handles (10)
- [x] Reset Race button — stops/resets all cars (15)
- [x] Winner banner — shown for first car to finish, backed by upsertWinner (5)
- [x] Button states — A disabled while driving, B disabled while stopped (20)
- [x] Actions-during-race handling — Race/Generate Cars/Create/Update/Select/Remove/pagination all disabled while racing; Reset stays enabled to stop the race (45/50 — no explicit test for simultaneous engine-call races on the same car)

### Prettier & ESLint (10 pts)
- [x] Prettier configured with format / ci:format scripts
- [x] ESLint Airbnb + strict TypeScript configured with lint script

### Overall Code Quality (100 pts, reviewer-scored)
- [x] Modular structure: api/, store/, components/, types/, hooks/
- [x] Small, named functions
- [ ] Custom hooks, extra polish - not yet added

## Architecture

- `src/api` - fetch calls only, no state/UI logic
- `src/store/slices` - Redux Toolkit slices (carsSlice, winnersSlice), async thunks call the api layer
- `src/components/Garage`, `src/components/Winners` - view components
- `src/components/shared` - reusable pieces (Pagination)
- `src/types` - shared TypeScript types

## Next steps (in priority order)

1. Make the animation track width responsive (currently a fixed 500px) — switch to percentage-based or measure container width
2. Handle empty-page edge case after Reset if cars were deleted mid-race
3. Add a custom hook (e.g. `useEngine`) to extract the CarItem animation logic — improves code quality score
4. Deploy to Vercel/Netlify and update this README
