# Litera Kingdom

The teacher dashboard and phone API for Litera Kingdom, a Greek mythology amusement park where Grade 7 students learn literature.

- **Dashboard** (this website): teachers add stories, passages and questions, score essays, manage sections and students, and download reports.
- **API** (`/api/v1`): the Android and iOS app signs students in, downloads stories for offline play and syncs progress. See [docs/MOBILE-APP-GUIDE.md](docs/MOBILE-APP-GUIDE.md).

Built with Next.js on Vercel, Postgres on Supabase, and Cloudinary for pictures.

## Set up

You can do all of this in a browser.

1. **Supabase.** Create a project. Open **SQL Editor**, paste all of [0001_litera_kingdom.sql](supabase/migrations/0001_litera_kingdom.sql) and run it once, then do the same with [0002_student_progress.sql](supabase/migrations/0002_student_progress.sql) and [0003_whole_story.sql](supabase/migrations/0003_whole_story.sql).
   Then open **Connect**, choose **Transaction pooler** and copy the connection string (port 6543). Put your database password in it. If the password has symbols such as `@` or `#`, write them URL-encoded (`%40`, `%23`).
2. **Cloudinary.** Create an account and copy the cloud name, API key and API secret from **Settings > API Keys**.
3. **Vercel.** Import this GitHub repository and add these environment variables before the first deploy:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | The Supabase connection string |
   | `SETUP_CODE` | Any long random text, 8 characters or more |
   | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From Cloudinary |

   [vercel.json](vercel.json) runs the site in Seoul (`icn1`), next to the Supabase project (`ap-northeast-2`). Change it if you move the database.
4. **First teacher.** Open the website. It asks for the setup code and creates your account. After that the setup page closes for good, and you can delete `SETUP_CODE`.
5. **Sections.** In **Grades & sections**, add your sections. Students cannot register until at least one exists.
6. **Stories.** In **Stories**, click **Add the sample stories** for three finished levels with a matching pretest and posttest, or add your own and publish it. `npm run seed` does the same from a terminal (Node 22.18 or newer) and never overwrites anything.

Never put the connection string or the Cloudinary secret in the mobile app or in GitHub.

## How the game works

- A **story** has six passages, one per attraction. The first story is Level 1 of every attraction, the second is Level 2, and so on. Each has a **level picture** the app shows for it.
- **Story Castle** and **Treasure Island** are for essays, which a teacher scores. The other four use multiple choice, true or false, enumeration, matching and sequencing, scored automatically.
- **80% or more** passes: the next level opens, and the student gets one star and 10 coins, once per level. **60 to 79%** retries. **Below 60%** repeats with guided feedback.
- The **whole story** (often 50 to 100 paragraphs) is kept with each story for reading in the app. The questions use the six short passages.
- Adding and editing happen in pop-up windows (SweetAlert2, [components/modal.tsx](components/modal.tsx)). Wrap any form in `<Modal>` to get one.
- A level is **complete** when all six of its attractions are passed. A student's **current level** is the first one not complete.
- Passing every level of an attraction earns its **badge**. All six badges earn **Literature Champion**.
- A student's **rank** comes from their stars. There are 12 titles, from Mortal Reader to Homeric Legend. The last one never ends: it shows a book with a number that rises by one for every 3 stars.
- The **pretest and posttest** can each be taken once and give no coins. The app never receives their answers.

Scores, coins, rank titles, star counts, attraction pictures and instructions can all be changed in **Game settings**.

## Work on it locally

Needs Node.js 20.9 or newer. No Supabase account is required.

```bash
npm install
npm run db:local     # a local Postgres on port 5433, kept in .localdb/
```

Create `.env.local`:

```
DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5433/postgres
SETUP_CODE=open-sesame
```

Then, in a second terminal:

```bash
npm run dev          # http://localhost:3000
npm test             # scoring rules
npm run test:api     # plays the part of the phone app; local database only
```

`node scripts/draw-art.mjs` redraws every illustration in `public/`. The colours there and in `app/globals.css` come from `icon.jpg`.

## Security

- Passwords are hashed with scrypt. Only a hash of each sign-in token is stored, and repeated wrong passwords are slowed down.
- Every table has row level security on with no policies, so Supabase's public keys can read nothing. Only this server can.
- Deleting a student removes their profile and every score.
