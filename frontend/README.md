# Frontend: public site (Next.js)

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion.
Artistic direction: "Luxury Editorial" (cream background, Cormorant Garamond + Jost, gold details), with each ceremony in its own identity: bordeaux, olive and pale pink; light; black and gold.

```bash
npm install
cp .env.example .env.local   # API_URL=http://localhost:8000
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

- **Data**: ceremonies and public settings come from the API and refresh every 60 s. If the API can't be reached, the site shows the default data (`src/lib/fallback.ts`), so **it can go live without the backend**.
- **Couple photos**: put the files in `public/images/` and fill in `src/lib/content.ts` → `PHOTOS` (for example `hero: "/images/couple.jpg"`). Until then, an illustration with the monogram stands in for them.
- **"Our story" texts**: `src/lib/content.ts` → `STORY`, then set `STORY_IS_DRAFT = false`.
- **Maps**: they appear once the administration has verified a venue (`python -m app.cli set-location …` in the backend).

| Page | Path |
|---|---|
| Home (countdown, ceremonies, programme) | `/` |
| Our story | `/notre-histoire` |
| Ceremonies (map, calendar) | `/ceremonies` |
| Programme (.ics, Google Calendar) | `/programme` |
| Dress code | `/dress-code` |
| Venues | `/localisation` |
| Gallery | `/galerie` |
| Guestbook | `/livre-d-or` |
| Gifts | `/cadeaux` |
| My invitation | `/invitation` |
