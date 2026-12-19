# Product Requirements — غِراس (Ghiras)

## Vision
A calm, beautiful, trustworthy place where Muslim children aged 4–13 learn the basics of their faith through stories, play and gentle daily habits, with parents in control and no data leaving the device.

## Principles
- Free forever, no ads, no in-app purchases, no accounts.
- Accuracy before quantity: religious content is published only after human scholarly review.
- Encouragement without manipulation: learning points measure learning, never worship; no guilt, punishment, gambling or devotion rankings.
- Arabic-first (RTL), mobile-first, offline-capable, accessible (WCAG 2.2 AA target).

## Users
| Persona | Needs |
| --- | --- |
| Child 4–6 (بذور) | Big targets, pictures, narration of educational text, very short tasks |
| Child 7–9 (براعم) | Stories, simple quizzes, garden rewards |
| Child 10–12 (أشجار) / 13 (ثمار) | Harder questions, memorization tools, challenges |
| Parent / teacher | Simple progress report, export/import, privacy, optional PIN, custom challenges |
| Family | One-device quiz for 2–6 players of mixed ages |
| Scholar reviewer | Clear sources, review status per item, checklist |

## Scope (v1) and status
| Area | Requirement | Status |
| --- | --- | --- |
| Onboarding | 5 steps: welcome, nickname (no real name), age group, avatar, theme; guest mode | Done |
| Profiles | Several local child profiles, switch, edit, reset, delete with confirmation | Done |
| Home | Greeting, learning points, daily goal, continue, recommendations, mini garden | Done |
| Prayer & wudu | Illustrated step lessons (faceless), quizzes, ordering activities | Done, content pending review |
| Quran | Surah 1 + Juz' 'Amma (38 surahs) from verified source; read, memorize (hide words), exercises, meanings, spaced review | Done; text gated until human verification; no audio |
| Stories | 10 prophets' stories in chapters with questions and moral | Done, pending review |
| Akhlaq | 31 "what would you do?" scenarios with gentle feedback | Done (non-religious, published) |
| Adhkar | 24 adhkar, counter without points, "learned" marker | Done, pending review |
| Games | 10 games, 100+ questions | Done (109 questions) |
| Garden | 7 levels (0/100/300/700/1500/3000/5000), place/move/remove items, watering, seasons, day/night, never wilts | Done |
| Challenges | 3 daily scored + 1 offline, deterministic per day/profile, parent custom challenges | Done |
| Achievements | 12 configurable achievements | Done |
| Family challenge | 2–6 players, age-adjusted questions and timers, teams | Done |
| Parents | Report, print, export/import JSON, reset/delete, optional PIN (casual barrier), settings | Done |
| PWA | Manifest, icons, offline fallback, safe update banner | Done |
| Content pipeline | Zod validation, publication gate, export leak scan | Done |

## Point rules
lesson 10 · story 20 · quiz 15 · game 10 (once per game+difficulty per day) · challenge 25 · milestone 30. Defined only in `src/config/rewards.ts`. Each award gives 1 watering can.

## Out of scope (v1)
Accounts, cloud sync, leaderboards, chat, user-generated content, payments, runtime AI, Quran audio (until a licensed recitation source is approved).

## Success measures (privacy-preserving)
No analytics are collected. Success is judged by reviewer sign-off on content, accessibility audits, offline reliability and family feedback gathered outside the app.
