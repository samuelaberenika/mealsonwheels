<p align="center"><img src="public/logo.svg" width="112" alt="MealsOnWheels logo: a steaming bowl on wheels"></p>

<h1 align="center">MealsOnWheels</h1>

<p align="center">
  <strong>A hot meal, brought to the door.</strong><br>
  A registration system for a meal programme in Lagos, built for the Saint Vincent de Paul Society.
</p>

<p align="center"><a href="https://mealsonwheels.vercel.app"><strong>Open the demo</strong></a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img src="docs/screenshots/home.png" alt="Home page with a plate of jollof rice">
</picture>

> [!NOTE]
> This is a demo. The people in it are made up, and the data is stored in your browser unless the API is running. Please don't enter real details.
>
> The hosted demo runs with browser storage. The API and PostgreSQL path in this repository is fully built and tested; run it with Docker or the two commands below, and the app uses it automatically when `/api/health` answers.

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
| Admin | See everything, review applications and partners, reset the demo data |

## How it is built

```
browser (React + TypeScript)
        |
        |  fetch /api/...
        v
FastAPI API  --->  SQLite (demo) or PostgreSQL (production)
```

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Hugeicons.
- **Backend:** Python 3.14, FastAPI, SQLAlchemy, Pydantic.
- **Data:** SQLite by default so the whole thing runs with one command. Point `DATABASE_URL` at PostgreSQL for a real deployment.
- **One interface:** the browser has a repository interface in `src/lib/repository.ts`. The API implementation is the default; the browser-storage version stays for tests and offline use.

Every read and write goes through the API, so the frontend never touches the database directly. Reviews and rejections are checked server-side: members get a 403, and a rejection without a reason gets a 422.

## Run it

**Frontend only** (stores data in the browser):

```bash
npm install
npm run dev
```

**With the database** (two terminals):

```bash
cd server
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload      # http://localhost:8000

# in the project root
npm run dev                        # /api is proxied to :8000
```

The API is documented at <http://localhost:8000/docs>.

**With Docker** (frontend, API and PostgreSQL):

```bash
docker compose up --build
```

The web app is on <http://localhost:8080> and the API on <http://localhost:8000>.

**Tests:**

```bash
npm test                 # frontend repository logic
cd server && pytest -q   # API routes and rules, against a real database
npm run typecheck
npm run build
```

## Adding a real database

The default is SQLite so the project runs anywhere. For production, set `DATABASE_URL` to a PostgreSQL URL and the same models and routes work unchanged. Before real people's details go in, it also needs:

- real sign-in, with roles checked on the server instead of a member id
- limits on how often codes can be guessed
- a privacy notice, consent and a rule for deleting old records

## Built with

React, TypeScript, Vite, Tailwind CSS, shadcn/ui and Hugeicons on the frontend; FastAPI, SQLAlchemy and Pydantic on the backend. Fonts are Bricolage Grotesque and Figtree, both under the Open Font License. CI runs typecheck, unit tests, the build and the API tests on every push and pull request.

## Picture credits

- [Jollof rice](https://commons.wikimedia.org/wiki/File:Jollof_rice_05.jpg) by Zakaria Tunsung and [egusi soup](https://commons.wikimedia.org/wiki/File:Egusi_soup_with_beef.jpg) by Fatimah Bello, both CC0
- [Peppers](https://commons.wikimedia.org/wiki/File:Ata_rodo_(Pepper).jpg) by Similitude01 and [market](https://commons.wikimedia.org/wiki/File:PEPPER_AND_TOMATOES_MARKET.jpg) by Obihoja, both [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), resized and converted to WebP
- People from [Humaaans](https://www.humaaans.com) by Pablo Stanley, CC0

Built by [Samuel Aberenika](https://github.com/samuelaberenika), University of Plymouth.