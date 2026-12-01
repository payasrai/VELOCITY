# VELOCITY. - The Human Performance Platform

Web Development Mini-Project (2026FSWD100) - Bennett University  
Batch: **111** | Section: **S-56**  
Tagline: **TRAIN. TRACK. TRANSFORM.**

---

## About the Project

VELOCITY is a multi-page fitness tracking and training web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. We used **Chart.js** for the dashboard graphs and **Lucide Icons** for UI icons. All data is saved locally in the browser using `localStorage` (no backend server or login required).

---

## Folder Structure

- `index.html` - Homepage with hero campaign, intro, live stats, platform links, and stories
- `performance.html` - Workout dashboard, Chart.js graphs, reaction time test, 1RM & volume calculators, and Performance Score
- `training.html` - Searchable 21-exercise library, technique modal, custom plan builder, and set tracker
- `nutrition.html` - Mifflin-St Jeor calorie/macro estimator, meal log, and hydration tracker
- `challenges.html` - Weekly challenges, achievement badges, and sample leaderboard
- `profile.html` - Athlete profile editor, personal records, saved plans, and JSON export
- `css/` - `global.css`, `components.css`, `home.css`, `dashboard.css`, `training.css`, `nutrition.css`, `responsive.css`
- `js/` - `data.js`, `main.js`, `performance.js`, `training.js`, `nutrition.js`, `challenges.js`, `profile.js` (plus bundled `chart.umd.min.js` and `lucide.min.js`)
- `assets/` - Local fonts (`Bebas Neue`, `Space Grotesk`, `Inter`), SVG brand icon, and images

---

## How to Run Locally

1. Open `index.html` directly in Chrome, Edge, Safari, or Firefox (all fonts, scripts, and images work offline).
2. Or run a quick local server from inside the `VELOCITY` folder:
   ```bash
   python3 -m http.server 8080
   ```
   Then open `http://localhost:8080/index.html`.

---

## How Key Parts Work

- **Data & `localStorage` (`js/data.js`):** Seeds sample demo records on first visit using `ensureSeeded()` so the dashboard and charts have realistic starting entries, while allowing users to clear everything or reset demo data anytime.
- **Dashboard & Lab (`js/performance.js`):** Loops through saved workouts to calculate totals, weekly frequency, and consecutive day streaks. Redraws Chart.js bar/line charts whenever sessions are added or deleted. The Reaction Time Test uses `performance.now()` after a random timeout (`1.4s–3.8s`) and cancels the timer if clicked early.
- **Training Lab (`js/training.js`):** Filters the 21-exercise array using `.filter()` on keyword, muscle group, and difficulty, opens a detail modal, and saves custom workout routines to `localStorage`.
- **Nutrition Engine (`js/nutrition.js`):** Computes BMR using the Mifflin-St Jeor equation and scales it by activity level and fitness goal (clearly marked as educational estimates, not medical advice). Keeps macro percentage sliders balanced to 100%.

---

## Team Contribution Split

- **Member 1 - Payas Rai (`S26CSEU3269`):** Homepage (`index.html`, `css/home.css`), global CSS tokens (`css/global.css`), shared state/UI (`js/data.js`, `js/main.js`), and Performance Dashboard & Lab (`performance.html`, `css/dashboard.css`, `js/performance.js`).
- **Member 2 - Mohd. Maaz Khan (`S26CSEU3265`):** Shared components (`css/components.css`), Training Lab (`training.html`, `css/training.css`, `js/training.js`), and Challenges & Leaderboard (`challenges.html`, `js/challenges.js`).
- **Member 3 - Rashi Rajput (`S26CSEU3288`):** Nutrition Engine (`nutrition.html`, `css/nutrition.css`, `js/nutrition.js`), Personal Profile (`profile.html`, `js/profile.js`), responsive CSS (`css/responsive.css`), and cross-device testing.