<p align="center"><img src="public/logo.svg" width="112" alt="MealsOnWheels logo: a steaming bowl on wheels"></p>

<h1 align="center">MealsOnWheels</h1>

<p align="center">
  <strong>A hot meal, brought to the door.</strong><br>
  A registration system for a meal programme in Lagos, designed for the Saint Vincent de Paul Society.
</p>

<p align="center"><a href="https://mealsonwheels.vercel.app"><strong>Open the demo</strong></a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img src="docs/screenshots/home.png" alt="Home page with a plate of jollof rice">
</picture>

> [!NOTE]
> This is a demo. The people in it are made up, and everything you enter stays in your own browser. Please don't enter real details.

## Why it exists

The society registered people on paper. That made it hard to see who was waiting, who had decided what, and why. This project turns the paper form into a clear path from first visit to first meal.

## What it does

| | |
|---|---|
| <img src="docs/screenshots/register.png" width="460" alt="Registration form"> | **Register someone.** Four short steps cover the person, their need, the food that fits and a final check. |
| <img src="docs/screenshots/dashboard.png" width="460" alt="Review dashboard"> | **Review applications.** Admins search, filter, approve or turn down. Turning someone down needs a reason. |
| <img src="docs/screenshots/track.png" width="460" alt="Tracking page"> | **Track with a code.** The person follows progress without an account. The page shows only a first name, the status and the food plan. |

Try the tracker with `MOW-7K4P2X`, `MOW-Q9R3TM` or `MOW-D2V5YA`.

<details>
<summary><strong>More screens</strong></summary>
<br>
<img src="docs/screenshots/food.png" width="70%" alt="Food options"> <img src="docs/screenshots/mobile.png" width="26%" alt="Home page on a phone">
</details>

## Who can do what

| Role | Can do |
|---|---|
| Anyone | Track an application with its code |
| Member | Register people and follow their own applications |
| Admin | See everything, review applications and partners |

## Run it

```bash
git clone https://github.com/samuelaberenika/mealsonwheels.git
cd mealsonwheels
npm install
npm run dev
```

`npm test` checks registering, reviewing and tracking.

## Adding a real database

Every read and write goes through the `Repository` interface in `src/lib/repository.ts`. The demo version uses browser storage. To go live, write a version that calls an API and change the last line of that file.

Before real people's details go in, it also needs:

- real sign-in, with roles checked on the server
- limits on how often codes can be guessed
- a privacy notice, consent and a rule for deleting old records

## Built with

React, TypeScript, Vite, Tailwind CSS, [shadcn/ui](https://ui.shadcn.com) and [Hugeicons](https://hugeicons.com). Fonts are Bricolage Grotesque and Figtree, both under the Open Font License.

## Picture credits

- [Jollof rice](https://commons.wikimedia.org/w/index.php?curid=144798031) by Kambai Akau and [egusi soup](https://commons.wikimedia.org/w/index.php?curid=187319822) by Fatimah Bello, both CC0
- [Peppers](https://commons.wikimedia.org/wiki/File:Ata_rodo_(Pepper).jpg) by Similitude01 and [market](https://commons.wikimedia.org/wiki/File:PEPPER_AND_TOMATOES_MARKET.jpg) by Obihoja, both [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), resized and converted to WebP
- People from [Humaaans](https://www.humaaans.com) by Pablo Stanley, CC0

Built by [Samuel Aberenika](https://github.com/samuelaberenika), University of Plymouth.
