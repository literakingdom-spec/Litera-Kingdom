# Litera Kingdom: mobile app guide

For the developer building the Android and iOS app. It explains how the game is organized, which API to call on each screen, and how offline play and syncing work.

| | |
|---|---|
| **API base URL** | `https://litera-kingdom.vercel.app/api/v1` |
| **Teacher website** | https://litera-kingdom.vercel.app/login (teachers only, not used by the app) |
| **Quick check** | Open https://litera-kingdom.vercel.app/api/v1/config in a browser. It needs no sign-in |

> **Changed on 17 December 2026**, nothing removed:
> - Every error now has a `code` beside the sentence. See [Error codes](#error-codes).
> - A rejected attempt in `/sync` now has a `code` beside `reason`. See [8. Offline play and sync](#8-offline-play-and-sync).
> - An address that does not exist now answers `404` in JSON, with code `not_found`.
> - New: [Limits](#limits), including the 4 MB limit on one request, and how to [run your own test server](#11-testing).

**Contents:** [1. How the game is organized](#1-how-the-game-is-organized) · [2. What to call on each screen](#2-what-to-call-on-each-screen) · [3. Request basics](#3-request-basics) · [4. Accounts](#4-accounts) · [5. Content](#5-content) · [6. Question types](#6-question-types) · [7. Scoring on the phone](#7-scoring-on-the-phone) · [8. Offline play and sync](#8-offline-play-and-sync) · [9. Progress, unlocking and rewards](#9-progress-unlocking-and-rewards) · [10. Avatar photos](#10-avatar-photos) · [11. Testing](#11-testing) · [12. Checklist](#12-checklist)

## 1. How the game is organized

Litera Kingdom is an amusement park with **six attractions**. Every **story is one level**, and each story has **one short passage for each attraction**. The student reads the passage and answers its questions.

```text
Kingdom map
├── Story Castle                 (an attraction)
│   ├── Level 1: The Wings of Icarus             → passage → questions
│   ├── Level 2: Persephone and the Six Seeds    → passage → questions
│   └── Level 3: The Weaver Who Challenged…      → passage → questions
├── Plot Twist Roller Coaster
│   └── Level 1, 2, 3 …          (the same stories, different passages)
└── Mystery Manor, Poetry Carousel, Treasure Island, Drama Theater
```

| Word | Meaning | In the API |
|---|---|---|
| Attraction | One of the six areas, each with its own skill | `attractions[].key`, such as `story-castle` |
| Story, or level | One myth. Its place in the list is its level number | `story_id`, `level` |
| Passage | One story's activity in one attraction. **This is what a student plays** | `passage_id` |
| Attempt | One finished try at a passage or a test | You create its `id` (a UUID) |
| Assessment | A pretest or posttest, separate from the map and taken once | `assessment_id` |

| `key` | Name | Skill | Stars to open | Essays |
|---|---|---|---|---|
| `story-castle` | Story Castle | Literary comprehension | 0 | Yes |
| `plot-twist-coaster` | Plot Twist Roller Coaster | Elements of a story | 0 | |
| `mystery-manor` | Mystery Manor | Character and setting | 1 | |
| `poetry-carousel` | Poetry Carousel | Poetry and figurative language | 2 | |
| `treasure-island` | Treasure Island | Vocabulary and context clues | 3 | Yes |
| `drama-theater` | Drama Theater | Drama and interpretation | 3 | |

Teachers can change names, stars, scores and stories at any time. Read these from the API instead of writing them into the app. Only the six `key` values are fixed.

## 2. What to call on each screen

| Screen | Call | Notes |
|---|---|---|
| Splash | `GET /config` | Save the reply. Use the saved copy when offline |
| Register | `POST /auth/register` | Grade and section choices come from `config.grade_levels` |
| Sign in | `POST /auth/login` | Students only |
| First download, after sign-in | `POST /sync` with `{}`, then `GET /stories/:id` for each story | Show a progress bar. Save everything for offline |
| Kingdom map | Nothing. Use saved `attractions` | Picture is `config.map_url`. Lock each attraction with `unlocked` |
| Levels in an attraction | Nothing. Use saved `attractions[].levels` | Lock each level with `unlocked` |
| Read the whole story | Nothing. Use the saved story's `full_story` | Hide the button when the list is empty |
| Play a level | Nothing. Use the saved passage | Score on the phone, then add the attempt to the queue |
| Result | `POST /sync` when online | Offline, show the phone's own score |
| Pretest and posttest | `GET /assessments/:id`, then `POST /sync` | No answers are sent to the phone |
| Profile | Nothing. Use saved `profile` | Coins, stars, rank, badges, progress |
| Edit profile | `PATCH /me` | Name and avatar only |
| Change password | `POST /me/password` | Save the new token from the reply |
| Sign out | `POST /sync`, then `POST /auth/logout` | Sync first so no work is lost |

### All endpoints

| Method | Path | Sign-in | Purpose |
|---|---|---|---|
| `GET` | `/config` | No | Grades, sections, attractions, ranks, avatars, scoring rules, pictures |
| `POST` | `/auth/register` | No | Create a student account |
| `POST` | `/auth/login` | No | Sign in |
| `POST` | `/auth/logout` | Yes | End this phone's token |
| `GET` | `/me` | Yes | The profile |
| `PATCH` | `/me` | Yes | Change name or avatar |
| `POST` | `/me/password` | Yes | Change password |
| `POST` | `/me/avatar-upload` | Yes | Permission to upload one photo |
| `GET` | `/stories` | Yes | List of stories in level order |
| `GET` | `/stories/:id` | Yes | One full story with passages, questions and answers |
| `GET` | `/assessments` | Yes | List of tests, with the student's result |
| `GET` | `/assessments/:id` | Yes | One test, without answers |
| `GET` | `/progress` | Yes | Profile and lock state of every level |
| `POST` | `/sync` | Yes | Send finished work, receive everything new |

`/sync` already returns the profile, progress and both lists. Most of the time it is the only call you need besides `/stories/:id`.

## 3. Request basics

- Send and receive JSON, with `Content-Type: application/json`.
- After sign-in, add `Authorization: Bearer TOKEN` to every request.
- Dates are ISO 8601 in UTC, such as `2026-12-12T07:40:00.000Z`. Ids are UUIDs.
- Picture addresses in replies are complete URLs.
- Allow up to 60 seconds for `/sync`.

Errors look like this. `error` is a sentence written for the student, so you can show it as it is. `code` never changes, so use it to decide what to do or to show your own translated text:

```json
{ "error": "That school ID and password do not match.", "code": "wrong_login" }
```

| Status | Meaning | What the app should do |
|---|---|---|
| 400, 422 | Something sent was wrong | Show the message |
| 401 on `/auth/login` | Wrong school ID or password | Show the message |
| 401 anywhere else | The token ended, or the teacher turned the account off | Go to sign-in. **Keep the unsent attempts** |
| 403 on `/auth/login` | Account turned off, or it is a teacher's | Show the message |
| 404 | Not published, or not for this student's grade | Remove it from the phone |
| 429 | Too many tries | Show the message and wait |
| 500 or higher, or no reply | Server or connection problem | Keep everything and try again later |

A wrong method on a real address, such as `DELETE /me`, returns `405` with an empty body. A request over 4 MB is stopped by the host before it reaches the API, and returns `413` with a body that is not ours. Check the status before you parse JSON.

### Error codes

| `code` | Status | Comes from | What the app should do |
|---|---|---|---|
| `wrong_login` | 401 | `/auth/login` | Show the message |
| `account_off` | 403 | `/auth/login` | The teacher turned the account off. Show the message |
| `teacher_account` | 403 | `/auth/login` | Teachers use the website. Show the message |
| `too_many_tries` | 429 | `/auth/login`, `/auth/register`, `/me/password` | Show the message and wait |
| `signed_out` | 401 | Any call that needs sign-in | Go to sign-in. **Keep the unsent attempts** |
| `bad_school_id`, `bad_name`, `bad_password`, `bad_section`, `bad_avatar` | 422 | `/auth/register`, `/me`, `/me/password` | Show the message beside that field |
| `school_id_taken` | 422 | `/auth/register` | Show the message and offer sign-in |
| `section_removed` | 422 | `/auth/register` | Load `/config` again and let the student choose again |
| `wrong_password` | 422 | `/me/password` | The current password is wrong. Show the message |
| `not_found` | 404 | `/stories/:id`, `/assessments/:id`, unknown addresses | Remove it from the phone |
| `uploads_off` | 503 | `/me/avatar-upload` | Offer the drawings in `config.avatars` |
| `bad_json`, `bad_attempts`, `bad_date` | 400, 422 | Any call that takes a body, `/sync` | A bug in the app. Log it |
| `server_error` | 500 | Anywhere | Keep everything and try again later |

`signed_out` covers an ended token, a deleted student and an account the teacher turned off. The app should do the same thing for all three. If the account was turned off, the sign-in that follows answers `account_off`, so the student still sees why.

New codes may be added later. Treat a code you do not know by its status, using the table at the top of this section.

### Limits

| What | Limit |
|---|---|
| School ID | 3 to 30 letters, numbers, dots, dashes or underscores, starting with a letter or number |
| Full name | 2 to 120 characters |
| Password | 8 to 200 characters |
| Wrong passwords | 10 in 15 minutes per school ID, then a 15-minute wait |
| Registrations | 200 an hour from one internet address |
| Attempts in one `/sync` | 50 |
| `answers` in one attempt | 200,000 characters, measured as JSON. Larger is rejected with `too_long` |
| **One request** | **Under 4 MB**, the host's limit. See [8. Offline play and sync](#8-offline-play-and-sync) |
| Essay length | No limit of its own, but it counts toward the two limits above |

## 4. Accounts

### Register

```http
POST /auth/register

{
  "school_id": "2026-001",
  "full_name": "Maria Santos",
  "password": "olive-tree-9",
  "section_id": "ca4c893b-b6b3-445b-93c0-c8fa98ac9273",
  "avatar_url": "https://litera-kingdom.vercel.app/avatars/athena.svg"
}
```

| Field | Rule |
|---|---|
| `school_id` | 3 to 30 letters, numbers, dots, dashes or underscores, starting with a letter or number. Must be unused. Capital letters do not matter |
| `full_name` | 2 to 120 characters |
| `password` | 8 to 200 characters |
| `section_id` | From `config.grade_levels[].sections[].id` |
| `avatar_url` | Optional. One of `config.avatars`. A photo can be added after registering |

A grade with an empty `sections` list is not open yet, so hide it.

### Sign in

```http
POST /auth/login

{ "school_id": "2026-001", "password": "olive-tree-9" }
```

Both return the same reply:

```json
{
  "token": "dYFCWILPiomaAHBy3LSq…",
  "expires": "2027-06-10T10:18:00.434Z",
  "profile": { "…": "see below" }
}
```

Keep the token in the Keychain (iOS) or Keystore (Android). It lasts 180 days and renews itself while the app keeps being used online, so ignore `expires` and simply react to a 401. After 10 wrong passwords in 15 minutes, the account must wait 15 minutes.

### Profile

```json
{
  "id": "f7165242-e8da-42ff-862e-1e03e02e3f03",
  "school_id": "2026-001",
  "full_name": "Maria Santos",
  "avatar_url": "https://litera-kingdom.vercel.app/avatars/athena.svg",
  "grade": "Grade 7",
  "grade_level_id": "eb6198d8-c422-460f-8231-469bef59fa7f",
  "section": "Athena",
  "section_id": "ca4c893b-b6b3-445b-93c0-c8fa98ac9273",
  "coins": 10,
  "stars": 1,
  "progress": {
    "current_level": 1,
    "levels_total": 3,
    "levels_completed": 0,
    "current_story_id": "cf513341-5fc7-4744-912a-b1971689e811",
    "current_story": "The Wings of Icarus",
    "percent": 6
  },
  "rank": {
    "number": 2,
    "title": "Scroll Bearer",
    "motto": "Trusted to carry the old stories.",
    "badge_url": "https://litera-kingdom.vercel.app/ranks/2.svg",
    "book_number": null,
    "book_url": null,
    "next_rank_stars": 3
  },
  "badges": [
    {
      "key": "mystery-manor",
      "name": "Riddle of the Sphinx",
      "earned_at": "2026-12-12T07:30:00.000Z",
      "image_url": "https://litera-kingdom.vercel.app/badges/mystery-manor.svg"
    }
  ]
}
```

- `progress` counts whole levels. A level is complete when all its attractions are passed, and `current_level` is the first one not complete. It is `null` when no story is published for the student's grade.
- `next_rank_stars` is the **total** number of stars needed for the next rank.
- At the highest rank, `next_rank_stars` is `null` and `book_number` is 1 or more. Draw `book_url` beside the rank badge with the number on top. The number never stops growing.

### Change the profile or password

`PATCH /me` accepts `full_name`, `avatar_url` or both, and returns `{ "profile": … }`. Only a teacher can change the school ID or section.

`POST /me/password` accepts `{ "current_password": "…", "new_password": "…" }` and returns a new `token` and `expires`. **Replace the saved token**: the old one stops working on every phone.

`POST /auth/logout` needs no body and returns `{ "ok": true }`.

## 5. Content

### Config

`GET /config` returns everything needed before sign-in. Shortened:

```json
{
  "grade_levels": [
    {
      "id": "169f3010-13bf-4e6a-accc-6e670cc8dac3",
      "category": "secondary",
      "name": "Grade 7",
      "sections": [{ "id": "4193c078-11ac-4d48-86f6-c81545748b85", "name": "SCD-07-000001" }]
    }
  ],
  "attractions": [
    {
      "key": "story-castle",
      "number": 1,
      "name": "Story Castle",
      "subtitle": "The World of Stories",
      "focus": "Literary comprehension",
      "patron": "Athena",
      "instructions": "Read the passage, find its main idea and theme, then answer…",
      "image_url": "https://litera-kingdom.vercel.app/attractions/story-castle.svg",
      "unlock_stars": 0,
      "essays": true,
      "badge_name": "Owl of Athena",
      "badge_url": "https://litera-kingdom.vercel.app/badges/story-castle.svg"
    }
  ],
  "ranks": [
    {
      "number": 1,
      "title": "Mortal Reader",
      "motto": "Every legend opens a first page.",
      "min_stars": 0,
      "badge_url": "https://litera-kingdom.vercel.app/ranks/1.svg"
    }
  ],
  "scoring": {
    "pass_percent": 80,
    "retry_percent": 60,
    "coins_per_level": 10,
    "perfect_bonus": 0,
    "stars_per_book": 3
  },
  "avatars": ["https://litera-kingdom.vercel.app/avatars/athena.svg"],
  "map_url": "https://litera-kingdom.vercel.app/kingdom-map.svg",
  "logo_url": "https://litera-kingdom.vercel.app/logo.jpg",
  "book_url": "https://litera-kingdom.vercel.app/ranks/book.svg",
  "champion_badge_url": "https://litera-kingdom.vercel.app/badges/literature-champion.svg"
}
```

**Many pictures are SVG files**: the map, attractions, badges, ranks, avatars and sample level pictures. The normal image widgets cannot draw SVG, so use `react-native-svg` (React Native) or `flutter_svg` (Flutter). Pictures uploaded by teachers and students are JPG, PNG or WebP, so support both.

### Story list

`GET /stories` returns published stories for the student's grade, in level order:

```json
{
  "stories": [
    {
      "level": 1,
      "id": "cf513341-5fc7-4744-912a-b1971689e811",
      "title": "The Wings of Icarus",
      "author": "Retold from Greek myth",
      "summary": "A clever inventor builds wings so that he and his son can escape…",
      "version": 21,
      "updated_at": "2026-12-12T10:17:57.151Z",
      "image_url": "https://litera-kingdom.vercel.app/levels/icarus.svg"
    }
  ]
}
```

`version` goes up whenever a teacher changes the story. Compare it with your saved copy to know when to download again. Teachers can also reorder stories, so link saved data by `id`, never by `level`.

### Full story

`GET /stories/:id` returns one story for offline play. Shortened:

```json
{
  "story": {
    "id": "cf513341-5fc7-4744-912a-b1971689e811",
    "version": 21,
    "title": "The Wings of Icarus",
    "author": "Retold from Greek myth",
    "summary": "A clever inventor builds wings…",
    "image_url": "https://litera-kingdom.vercel.app/levels/icarus.svg",
    "full_story": ["On the island of Crete, where the cliffs are white…", "Second paragraph…"],
    "image_urls": ["https://litera-kingdom.vercel.app/levels/icarus.svg"],
    "passages": [
      {
        "id": "41d51733-90a7-4289-a330-44e4120183e1",
        "attraction_key": "story-castle",
        "title": "The Tower Above the Sea",
        "body": "On the island of Crete lived Daedalus…",
        "image_url": null,
        "difficulty": "easy",
        "questions": []
      }
    ]
  }
}
```

- `image_url` is the level picture. It can be `null`, so keep a default picture in the app.
- `image_urls` lists every picture in the story. Save them all for offline use.
- `full_story` is the complete myth, one string per paragraph, often 50 to 100 of them. Use a list that draws only what is on screen, such as `FlatList` or `ListView.builder`. It is empty until the teacher adds the text.
- `passages[].body` is the short text the questions are about. It can contain line breaks, so keep them.
- `difficulty` is `easy`, `medium` or `hard`.

### Pretest and posttest

`GET /assessments` lists them. `result` is `null` until the student takes the test:

```json
{
  "assessments": [
    {
      "id": "1d4682ff-ea33-46e3-be62-71d080a53494",
      "kind": "pretest",
      "title": "Litera Kingdom Pretest: Pandora's Jar",
      "version": 11,
      "updated_at": "2026-12-12T10:17:57.151Z",
      "result": { "status": "graded", "percent": 85 }
    }
  ]
}
```

`GET /assessments/:id` returns `{ "assessment": { id, version, kind, title, instructions, passage, questions } }`. Its questions have no `answer`, `hint` or `explanation`.

Each test can be taken **once**, and gives no coins or stars. The server does not force the pretest to come first, so the app should offer the pretest before the first level and the posttest at the end.

## 6. Question types

Every question has `id`, `type`, `prompt`, `image_url` (can be `null`), `points` and `max_score`. Questions in stories also have `hint`, `explanation` and, except for essays, `answer`.

| `type` | Extra fields | Send as the answer | `answer` in stories |
|---|---|---|---|
| `multiple_choice` | `options: [{ id, text }]` | `"opt-3"` (the option's id) | The right option's id |
| `true_false` | | `true` or `false` | `true` or `false` |
| `enumeration` | `blanks`: how many to list | `["spool", "wax", "feathers"]`, in any order | A list of accepted spellings for each item |
| `matching` | `left`, `right` | `{ "left text": "right text" }` | The same shape |
| `sequencing` | `items` | All the items, in the student's order | The items in the right order |
| `essay` | `min_words` | The text | None. A teacher scores it |

**Shuffle** `right` and `items` before you show them, because they arrive in alphabetical order. Send a skipped question as `null`. The server does not enforce `min_words`, so the app should.

Examples:

```json
{
  "id": "5855aebf-a6e0-4d18-8d37-8047da8b30f8",
  "type": "multiple_choice",
  "prompt": "Which event is the climax of the story?",
  "image_url": null,
  "points": 2,
  "max_score": 2,
  "hint": "The climax is the moment of greatest tension, when everything changes.",
  "explanation": "The fall is the turning point…",
  "options": [
    { "id": "opt-1", "text": "Daedalus ties the straps on the wings." },
    { "id": "opt-3", "text": "The wax melts and Icarus falls into the sea." }
  ],
  "answer": "opt-3"
}
```

```json
{
  "id": "5aaca25c-fb9d-4049-a87e-0cb59ad85b68",
  "type": "enumeration",
  "prompt": "List three things on the workbench that are clues to how the prisoners escaped.",
  "image_url": null,
  "points": 1,
  "max_score": 3,
  "hint": "Reread the second paragraph.",
  "explanation": "The empty spool, the pot scraped clean of wax…",
  "blanks": 3,
  "answer": [["spool", "empty spool"], ["pot", "wax"], ["feathers", "feather"]]
}
```

```json
{
  "id": "9eac0f35-3f7d-4d6d-bf2e-bbd24d87cb3e",
  "type": "matching",
  "prompt": "Match each part of the plot with what happens in it.",
  "image_url": null,
  "points": 1,
  "max_score": 2,
  "hint": "Exposition sets things up.",
  "explanation": "The exposition sets the rule…",
  "left": ["Exposition", "Rising action"],
  "right": ["Icarus forgets his fear and begins to climb.", "The wings are finished."],
  "answer": {
    "Exposition": "The wings are finished.",
    "Rising action": "Icarus forgets his fear and begins to climb."
  }
}
```

## 7. Scoring on the phone

The phone scores story questions itself, so feedback works offline. The server scores them again on sync, and **the server's score is the official one**. Use the same rules so the two agree. In TypeScript (translate it if you use Dart, Kotlin or Swift):

```ts
// "The Simile." and "simile" count as the same answer.
export function normalize(s: string): string {
  return s
    .normalize('NFKD').replace(/[̀-ͯ]/g, '') // remove accents
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ') // punctuation becomes a space
    .replace(/\s+/g, ' ').trim()
    .replace(/^(a|an|the) (?=.)/, '')
}

/** Points earned, or null when a teacher must score it. */
export function scoreQuestion(q: any, given: any): number | null {
  switch (q.type) {
    case 'multiple_choice':
    case 'true_false':
      return given === q.answer ? q.points : 0
    case 'enumeration': {
      const typed: string[] = (Array.isArray(given) ? given : []).map((t) => normalize(String(t ?? ''))).filter(Boolean)
      const counted = [...new Set(typed)].slice(0, q.blanks) // extra answers do not count
      return q.answer.filter((spellings: string[]) => spellings.some((s) => counted.includes(normalize(s)))).length * q.points
    }
    case 'matching':
      return Object.keys(q.answer).filter((left) => given?.[left] === q.answer[left]).length * q.points
    case 'sequencing':
      return q.answer.filter((item: string, i: number) => given?.[i] === item).length * q.points
    case 'essay':
      return typeof given === 'string' && given.trim() ? null : 0
    default:
      return 0
  }
}

/** Percent for a whole passage, or null while an essay waits for the teacher. */
export function scorePassage(questions: any[], answers: Record<string, any>): number | null {
  const scores = questions.map((q) => scoreQuestion(q, answers[q.id] ?? null))
  if (scores.includes(null)) return null
  const earned = scores.reduce((sum: number, s) => sum + (s ?? 0), 0)
  const total = questions.reduce((sum: number, q) => sum + q.max_score, 0)
  return total ? Math.round((10000 * earned) / total) / 100 : 0
}
```

What to show after a level, using `config.scoring`:

| Percent | `outcome` | What the app does |
|---|---|---|
| `pass_percent` or more (80) | `pass` | Celebrate, give the reward, open the next level |
| `retry_percent` up to passing (60 to 79) | `retry` | Show `explanation`, offer another try with `hint` |
| Below `retry_percent` (under 60) | `repeat` | Guided feedback, reread the passage, then repeat |
| `null` | `pending_review` | "Your teacher will score your essay" |

Students can replay a level as often as they like. Tests have no `answer`, so show "Submitted" and wait for the server's result.

## 8. Offline play and sync

**Save on the phone:** the config, stories, pictures, tests, profile, attractions, last `server_time`, and a **queue of unsent attempts**. Keep the queue separate for each student, because students may share a phone.

1. When a student finishes a level, make a new UUID and save the attempt in the queue straight away, online or not.
2. Sync when the app opens, when the connection returns, and after each attempt while online. Run only one sync at a time.
3. Send at most **50 attempts** per call, and keep each request **under 4 MB**. Long essays add up: 50 essays of 2,000 words each is already about 0.6 MB, so count the size of the JSON before sending, and send fewer when it is large. If a sync answers `413`, split it in half and send each half. If there are more attempts, call again.

### What to send

```http
POST /sync

{
  "last_synced_at": "2026-12-12T07:40:00.000Z",
  "attempts": [
    {
      "id": "5eea2575-e3c5-4816-803d-81307919170b",
      "passage_id": "cf538c5f-d82b-4681-a871-d830ae70c4cf",
      "version": 21,
      "completed_at": "2026-12-12T07:30:00.000Z",
      "answers": {
        "5855aebf-a6e0-4d18-8d37-8047da8b30f8": "opt-3",
        "9a878697-d24f-437c-89e3-f8f84fa19399": ["First event", "Second event"]
      }
    }
  ]
}
```

| Field | Rule |
|---|---|
| `last_synced_at` | The `server_time` from the last successful sync. Leave it out the first time to get every old result |
| `attempts` | Can be empty or left out |
| `id` | A UUID made on the phone. **Never change it when sending again** |
| `passage_id` | The passage played. For a test, send `assessment_id` instead |
| `version` | The `version` of the saved story or test the student played. They are scored against that version, even if the teacher has changed it since |
| `answers` | One entry per question: question `id` to answer, in the shapes from [section 6](#6-question-types) |

### What comes back

Shortened:

```json
{
  "server_time": "2026-12-12T10:17:55.717Z",
  "received": [
    { "id": "5eea2575-e3c5-4816-803d-81307919170b", "result": "accepted" }
  ],
  "results": [
    {
      "id": "5eea2575-e3c5-4816-803d-81307919170b",
      "passage_id": "cf538c5f-d82b-4681-a871-d830ae70c4cf",
      "assessment_id": null,
      "status": "graded",
      "score": 11,
      "max_score": 11,
      "percent": 100,
      "completed_at": "2026-12-12T07:30:00.000Z",
      "outcome": "pass",
      "answers": [
        {
          "question_id": "5855aebf-a6e0-4d18-8d37-8047da8b30f8",
          "score": 2,
          "max_score": 2,
          "feedback": null
        }
      ]
    }
  ],
  "profile": {},
  "attractions": [],
  "stories": [],
  "assessments": []
}
```

Handle the reply in this order:

1. **`received`**: remove an attempt from the queue for **every** `result` below.

   | `result` | Meaning |
   |---|---|
   | `accepted` | Saved and scored |
   | `duplicate` | Already sent before. Harmless |
   | `already_taken` | This test was already taken. The first result stays |
   | `rejected` | Cannot be saved. `reason` says why. Sending it again will not help |

   A rejected or `already_taken` attempt also has a `code`, so the app can tell the student what happened:

   | `code` | Meaning | Tell the student? |
   |---|---|---|
   | `level_removed` | The teacher deleted this level | Yes: "This level was removed by your teacher" |
   | `test_removed` | The teacher deleted this test | Yes |
   | `not_published` | The teacher unpublished this activity | Yes |
   | `already_taken` | This test was taken before. The first result stays | Yes |
   | `too_long` | The answers are over 200,000 characters | Yes: ask for a shorter essay next time |
   | `bad_id`, `id_in_use`, `bad_answers`, `no_target` | A bug in the app | No. Log it |

2. **`results`**: save the official scores by attempt `id`. This also brings older attempts that changed, such as an essay the teacher just scored, with the teacher's `feedback`. For tests, `outcome` is `null`.
3. **`profile` and `attractions`**: replace the saved copies completely.
4. **`stories` and `assessments`**: download any item you do not have, or whose `version` is higher than yours. Remove saved ones that are no longer listed.
5. **`server_time`**: save it last, for the next `last_synced_at`.

If there is no reply or the status is 500 or higher, keep the queue and send the same attempts again with the **same ids**. This is always safe: nothing is counted twice.

## 9. Progress, unlocking and rewards

`attractions` comes from `/sync` and `/progress`:

```json
{
  "key": "plot-twist-coaster",
  "name": "Plot Twist Roller Coaster",
  "unlocked": true,
  "unlock_stars": 0,
  "levels_passed": 1,
  "levels_total": 3,
  "badge_earned": false,
  "levels": [
    {
      "level": 1,
      "story_id": "cf513341-5fc7-4744-912a-b1971689e811",
      "story_title": "The Wings of Icarus",
      "passage_id": "cf538c5f-d82b-4681-a871-d830ae70c4cf",
      "image_url": "https://litera-kingdom.vercel.app/levels/icarus.svg",
      "difficulty": "medium",
      "passed": true,
      "unlocked": true,
      "best_percent": 100,
      "attempts": 1,
      "pending_review": false
    }
  ]
}
```

| Reward | Rule |
|---|---|
| Star | 1 the first time a passage is passed. Never taken away |
| Coins | `coins_per_level` (10) the first time a passage is passed. `perfect_bonus` more for 100% (now 0, which means off) |
| Attraction opens | The student's `stars` reach its `unlock_stars` |
| Next level opens | The level before it, in the same attraction, is passed |
| Attraction badge | Every level in that attraction is passed |
| Literature Champion badge | All six attraction badges are earned |
| Rank | The highest rank whose `min_stars` the student has reached |

**While offline**, the app can apply these rules itself when its own score is a pass. Show the new stars and coins right away, then replace them with the server's numbers after sync. Do not add your own totals to the server's.

**Essays are different.** Story Castle and Treasure Island can have essays, so a level there stays `pending_review`, and the next level stays locked, until the teacher scores it and the phone syncs. Students can play other attractions while they wait.

The server does not refuse an attempt on a locked level, so the app must enforce the locks.

## 10. Avatar photos

The simplest choice is a drawing from `config.avatars`: send its URL to `PATCH /me`. To use the student's own photo:

1. Call `POST /me/avatar-upload` with no body. It returns `{ "url": "https://api.cloudinary.com/…", "fields": { … } }`.
2. Send a `multipart/form-data` POST to that `url` with **every** entry in `fields`, unchanged, plus `file` (JPG, PNG or WebP). Do not send the student's token to this address. Use the permission within an hour, for one photo.
3. Take `secure_url` from the reply and call `PATCH /me` with `{ "avatar_url": "<secure_url>" }`.

A 503 in step 1 means photo uploads are not set up, so offer the drawings instead.

## 11. Testing

> **The live address is the real school database.** Use one clearly named test student, such as `TEST-001`, and ask the teacher to delete that student when you finish. Do not run automated tests against it.

**Run your own test server instead.** It has its own database, made up data, and no Supabase account. You need Node.js 20.9 or newer and access to the project's code:

1. In the project folder, run `npm install`, then `npm run db:local` and leave it running. It keeps its data in `.localdb/`.
2. Create a file named `.env.local` with these two lines:

   ```text
   DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5433/postgres
   SETUP_CODE=open-sesame
   ```

3. In a second terminal, run `npm run dev`.
4. Open http://localhost:3000. It asks for the setup code (`open-sesame`) and creates a teacher account.
5. Add a section in **Grades & sections**, then click **Add the sample stories** in **Stories**. That gives three levels, a pretest and a posttest.
6. Point the app at the test server:

   | Where the app runs | Base URL |
   |---|---|
   | iOS simulator | `http://localhost:3000/api/v1` |
   | Android emulator | `http://10.0.2.2:3000/api/v1` |
   | A real phone on the same Wi-Fi | `http://YOUR-COMPUTER'S-IP:3000/api/v1` (`npm run dev` prints it as "Network") |

   These addresses use `http`, so allow plain HTTP for them in test builds only.

To start again with an empty database, stop `npm run db:local` and delete the `.localdb` folder.

`npm run test:api` plays the part of the app against your test server and checks every rule in this guide.

Try it from a terminal (Mac, Linux or Git Bash):

```bash
BASE=https://litera-kingdom.vercel.app/api/v1

curl $BASE/config

curl -X POST $BASE/auth/login -H "Content-Type: application/json" \
  -d '{"school_id":"TEST-001","password":"your-password"}'

curl $BASE/stories -H "Authorization: Bearer PASTE_TOKEN_HERE"

curl -X POST $BASE/sync -H "Authorization: Bearer PASTE_TOKEN_HERE" \
  -H "Content-Type: application/json" -d '{}'
```

Keep the base URL in one setting, in case the website moves to its own domain.

## 12. Checklist

- [ ] The token is in the Keychain or Keystore, not in plain storage
- [ ] The app opens and plays with no internet after the first download
- [ ] A finished attempt survives closing the app before it is sent
- [ ] Sending the same attempt twice uses the same id
- [ ] A 401 goes to sign-in without deleting the queue
- [ ] Two students on one phone do not mix their queues or progress
- [ ] SVG pictures show correctly, and a missing level picture has a default
- [ ] Matching and sequencing items are shuffled
- [ ] Essay levels show "waiting for your teacher", then the score and feedback
- [ ] A test cannot be started again after it is taken
- [ ] A story the teacher changes is downloaded again, and an unpublished one disappears
- [ ] `full_story` scrolls smoothly with 100 paragraphs
