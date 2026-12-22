# Cal Def

**Cal Def tells you exactly how many calories to eat each day to lose weight, then helps you stick to it.**

Enter your body details once and get a personal daily calorie target. Log meals by typing what you ate in plain words, see how much of your day is left, work out how long a walk or run takes to burn off extra calories, and ask an AI coach questions about your deficit.

Frontend repo: https://github.com/YOUR-USERNAME/caldef-frontend

![Dashboard](docs/dashboard.png)

## The problem

Losing weight comes down to eating fewer calories than your body burns, but most people get stuck on the practical parts:

- **They don't know their number.** Generic advice like "eat 1,500 calories" ignores your weight, height, age and activity level, and some of it is unsafe.
- **Logging food is tedious.** Searching a database for every ingredient and portion makes people quit within days, and local dishes like jollof rice or egusi can be hard to find.
- **They can't tell what extra calories cost.** Eating over your target is easier to deal with when you can see it means, say, 30 minutes of jogging.
- **Questions go unanswered.** "Is it okay to go over once?" gets very different answers online.

## The solution

Cal Def handles each of these:

| Problem | What Cal Def does |
|---|---|
| Not knowing your number | Calculates your daily target from your body and activity level, with safety floors of 1,500 kcal (men) and 1,200 kcal (women) |
| Tedious logging | Describe a meal in plain text and the AI breaks it into items with portion sizes and calories. You review and edit before saving |
| Not knowing what calories "cost" | Converts any calorie amount into minutes of walking, running, cycling, swimming or skipping at your weight |
| Unanswered questions | An AI coach that sees your real target and today's intake, and is limited to calorie and fitness topics |

## Features

- **Accounts:** signup and login with JWT authentication
- **Personal plan:** weight, height, age, sex, activity level and a deficit you choose
- **Daily dashboard:** target, calories eaten, calories remaining, and a progress bar that flags when you go over
- **AI meal estimates:** type "2 eggs, 2 slices of bread and tea" and get an itemised estimate
- **Manual logging:** enter a meal and its calories directly
- **Exercise calculator:** minutes of each activity needed to burn a set number of calories
- **AI coach:** ask calorie deficit questions and get answers based on your own numbers
- **Landing page** that explains how it all works

## How your target is calculated

1. **BMR** (calories burned at rest), using the Mifflin-St Jeor formula:
   - Men: `10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5`
   - Women: `10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161`
2. **TDEE** (calories burned in a day) = BMR × an activity multiplier (sedentary 1.2, light 1.375, moderate 1.55, very active 1.725)
3. **Daily target** = TDEE − deficit (500 by default, about 0.5 kg a week), never below the safety floor
4. **Exercise time** = `calories ÷ (MET × weight(kg)) × 60` minutes

Example: an 84 kg, 182 cm, 20 year old man with moderate activity has a BMR of about 1,880, a TDEE of about 2,920, and a daily target of about 2,420 kcal.

## Tech stack

**Backend:** Python, FastAPI, PostgreSQL, SQLAlchemy, Pydantic, JWT, bcrypt, SlowAPI (rate limiting), Google Gemini API
**Frontend:** React, Vite, React Router, Axios

## API overview

All routes sit under `/api/v1`. Interactive docs are at `/docs`.

| Method | Route | What it does |
|---|---|---|
| POST | `/auth/signup` | Create an account |
| POST | `/auth/login` | Log in and get a token |
| PUT | `/profile` | Create or update your profile |
| GET | `/profile` | Read your profile |
| GET | `/profile/target` | Your BMR, TDEE and daily target |
| POST | `/meals` | Log a meal |
| GET | `/meals` | List meals for a day |
| GET | `/meals/summary` | Eaten vs target for a day |
| DELETE | `/meals/{id}` | Delete one of your meals |
| GET | `/exercise/burn?calories=300` | Minutes of each activity to burn those calories |
| POST | `/ai/estimate-meal` | Estimate calories from a text description |
| POST | `/ai/chat` | Ask the AI coach a question |

## Project structure

```
app/
├── main.py              # app setup, CORS, rate limiter
├── database.py          # engine and session
├── models.py            # User, Profile, Meal tables
├── schemas.py           # request and response models
├── crud.py              # database queries
├── services.py          # ties the calculator to a user's profile
├── calculator.py        # BMR, TDEE, target, exercise maths (pure Python)
├── ai_service.py        # Gemini prompts and response handling
├── dependencies.py
├── core/                # config, security, rate limiter
└── api/
    ├── routers.py
    └── endpoints/       # auth, profile, meals, exercise, ai
```

## Run locally

1. Clone the repo and create a virtual environment
2. `pip install -r requirements.txt`
3. Create a PostgreSQL database called `calorie_tracker`
4. Copy `.env.example` to `.env` and fill in the values
5. `uvicorn app.main:app --reload`
6. Open http://127.0.0.1:8000/docs

## Design decisions

- **Python does the maths, the AI does the language.** All calorie calculations are plain Python functions. Gemini only estimates foods and explains, and the backend validates its output and adds up the totals itself.
- **AI output is a suggestion.** Meal estimates are shown to the user to edit before anything is saved.
- **Safety built in.** The daily target has a minimum, the coach is restricted to food and fitness topics, and it is told to point users to a doctor for health conditions.
- **User data is isolated.** Every meal query is filtered by the logged-in user, so one user can't read or delete another user's data.
- **Cost control.** AI endpoints are rate limited and inputs are length limited.
- **AI prompts are separated from user text** using system instructions, and user text is treated as data only.

## Limitations and next steps

- Login tokens expire after 15 minutes and there is no refresh token yet
- AI calorie estimates are approximate
- Planned: weight log with a progress chart, saved favourite meals, deployment

## Disclaimer

Cal Def is for adults aged 18 and over and is not medical advice. Talk to a doctor before changing your diet if you have a health condition or are pregnant.