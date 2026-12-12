# Phone API

For the developer building the Litera Kingdom app for Android and iOS.

Base address: `https://YOUR-SITE/api/v1`. Everything is JSON. Dates are ISO 8601 in UTC.

After sign-in, send `Authorization: Bearer TOKEN` with every request. A token lasts 180 days and renews itself while the app keeps syncing. Keep it in the Keychain (iOS) or Keystore (Android).

Errors look like `{ "error": "Sentence you can show the student." }`.

| Status | Meaning |
|---|---|
| 400, 422 | Something sent was wrong. Show the message |
| 401 | Sign in again. **Keep unsynced attempts on the phone** |
| 403 | The account is turned off, or belongs to a teacher |
| 404 | Not published, or not for this student's grade |
| 429 | Too many tries. Wait |
| 500, 503 | Try again later |

## Endpoints

| | | |
|---|---|---|
| `GET` | `/config` | Grade levels with sections, attractions, ranks, avatars, scoring rules, map and logo. No sign-in needed |
| `POST` | `/auth/register` | `{ school_id, full_name, password, section_id, avatar_url? }` returns `{ token, expires, profile }` |
| `POST` | `/auth/login` | `{ school_id, password }` returns `{ token, expires, profile }` |
| `POST` | `/auth/logout` | Ends this token |
| `GET` `PATCH` | `/me` | The profile. `PATCH` accepts `full_name` and `avatar_url` |
| `POST` | `/me/password` | `{ current_password, new_password }` returns a new `token`; other phones are signed out |
| `POST` | `/me/avatar-upload` | A ticket for uploading one photo (below) |
| `GET` | `/stories` | Published stories in level order, with `version` |
| `GET` | `/stories/:id` | One full story package for offline play, answers included |
| `GET` | `/assessments` | Pretests and posttests. `result` is `null` until taken |
| `GET` | `/assessments/:id` | One test, without answers |
| `GET` | `/progress` | Profile and the lock state of every level |
| `POST` | `/sync` | Sends offline work, returns everything new |

## Profile

```json
{
  "full_name": "Maria Santos", "school_id": "2026-001", "grade": "Grade 7", "section": "Athena",
  "avatar_url": "https://…/avatars/athena.svg", "coins": 50, "stars": 5,
  "progress": {
    "current_level": 2, "levels_total": 3, "levels_completed": 1, "percent": 61,
    "current_story_id": "e1b7…", "current_story": "Persephone and the Six Seeds"
  },
  "rank": {
    "number": 3, "title": "Apprentice Scribe", "motto": "Sets down each word with care.",
    "badge_url": "https://…/ranks/3.svg", "book_number": null, "book_url": null, "next_rank_stars": 6
  },
  "badges": [{ "key": "mystery-manor", "name": "Riddle of the Sphinx", "image_url": "https://…", "earned_at": "…" }]
}
```

`progress` counts whole levels: a level is complete when all six of its attractions are passed, and `current_level` is the first one not complete. `percent` covers every attraction in every level. `current_level` is `null` when nothing is published for the student's grade.

At the highest rank, `book_number` is 1 or more and `next_rank_stars` is `null`. Draw `book_url` beside the rank badge with the number on top. It has no upper limit.

## Level pictures

Each story is one level. Its picture is `image_url` in `/stories`, in the story package and in every level of `attractions` (from `/progress` and `/sync`). It is `null` until the teacher adds one, so keep a default in the app. It is also in the package's `image_urls`, so it is saved for offline use with the rest. When a teacher changes it, the story's `version` goes up.

## The whole story

A story package has the complete text in `full_story`, a list with one string per paragraph, often 50 to 100 of them. A paragraph can contain line breaks, for example in a poem. The list is empty until the teacher adds the text, so hide the "Read the whole story" button then. Use a list that draws only what is on screen, such as `FlatList` or `ListView.builder`.

The `body` of each of the six `passages` is separate: it is the short text the questions are about. `full_story` comes only from `/stories/:id`, not from the `/stories` list or `/sync`.

## Offline and sync

1. After sign-in, call `/stories`, then `/stories/:id` for each. Save the package and every address in its `image_urls`. Save `/config` and its pictures too.
2. Let the student play offline. Check answers on the phone with the `answer` field for instant feedback, and show `explanation`. Show `hint` on a retry.
3. Save each finished attempt on the phone with a **new UUID**, and put it in a queue.
4. When the phone is online, send the queue to `/sync`, 50 at a time at most.

```json
POST /sync
{
  "last_synced_at": "2026-12-12T07:40:00.000Z",
  "attempts": [{
    "id": "3f0c…", "passage_id": "25ea…", "version": 22, "completed_at": "2026-12-12T07:30:00.000Z",
    "answers": { "QUESTION_ID": "opt-2", "ANOTHER_ID": true }
  }]
}
```

For a test, send `assessment_id` instead of `passage_id`. Always send the `version` of the package the student played: they are scored against that version, even if the teacher has changed it since. Leave out `last_synced_at` the first time to get every result.

The reply has:

- `received`: one entry per attempt. Remove it from the queue when `result` is `accepted`, `duplicate` (sent before, which is harmless), `already_taken` (a test was already taken) or `rejected` (see `reason`; sending it again will not help). If there is no reply, send the same attempts again with the **same ids**.
- `results`: the official scores, plus any older attempt that changed, such as an essay the teacher has now scored. Each answer has its `score`, `max_score` and the teacher's `feedback`.
- `profile` and `attractions`: coins, stars, rank, badges, and `unlocked` / `passed` for every level. Replace what the phone has.
- `stories` and `assessments`: the current list. Download any id you do not have or whose `version` is higher than yours. Remove any story no longer listed.
- `server_time`: save it and send it as `last_synced_at` next time.

`outcome` is `pass`, `retry`, `repeat` or `pending_review` (an essay is waiting, so `percent` is `null`). The server's score is the official one. While offline, the app can open the next level when its own score reaches `scoring.pass_percent`.

## Questions

Each has `id`, `type`, `prompt`, `image_url`, `points` and `max_score`. Story packages add `answer`, `explanation` and `hint`.

| `type` | Also has | What to send in `answers` | `answer` |
|---|---|---|---|
| `multiple_choice` | `options: [{ id, text }]` | The option id, `"opt-2"` | Option id |
| `true_false` | | `true` or `false` | Boolean |
| `enumeration` | `blanks` (how many to list) | `["simile", "metaphor"]`, any order | A list of accepted spellings for each item |
| `matching` | `left`, `right` | `{ "left text": "right text" }` | The same shape |
| `sequencing` | `items` | The items in the student's order | The items in the right order |
| `essay` | `min_words` | The text | None. A teacher scores it |

`right` and `items` arrive in alphabetical order. **Shuffle them** before showing them. Send a skipped question as `null`.

The last three automatic types give `points` for each correct part. Enumeration ignores capital letters, accents, punctuation and a leading "a", "an" or "the"; only the first `blanks` different answers count. Copy the rules from [lib/questions.ts](../lib/questions.ts) (`normalize` and `scoreResponse`) so the phone and the server always agree.

## Uploading an avatar photo

1. `POST /me/avatar-upload` returns `{ url, fields }`.
2. Send a `multipart/form-data` POST to `url` with every entry of `fields` plus `file` (JPG, PNG or WebP). Use the ticket within an hour.
3. Take `secure_url` from Cloudinary's reply and `PATCH /me` with `{ "avatar_url": secure_url }`.

The app can also offer the ready-made drawings in `config.avatars`.
