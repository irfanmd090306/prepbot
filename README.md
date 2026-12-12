# PrepBot — Daily Interview Questions 🤖

PrepBot is a free daily interview-preparation web app for **Diploma and BTech students**.
Pick your education level and branch once, and every day you get 5–10 fresh interview
questions with model answers — software and core branches alike.

**Live app:** https://irfanmd090306.github.io/prepbot/

## Features

- **492 interview questions with model answers** across software, BTech and Diploma branches

- **All branches covered** — BTech (CSE, IT, AI/ML, Data Science, ECE, EEE, Mechanical,
  Civil, Chemical, Automobile, Aerospace, Biomedical, Biotechnology, Mining, Metallurgy,
  Petroleum) and Diploma (Civil, Mechanical, EEE, ECE, Computer Science, IT, Automobile,
  Mining, Metallurgy, Chemical, Textile Technology, Architecture Assistantship,
  Commercial & Computer Practice, General), plus a software bank (HTML, CSS, JavaScript,
  React, Java, Python, SQL, DSA, OOP, DBMS, AI/ML)
- **Daily question sets** — a fresh set every day for your branch, easing from easy to hard
- **Try first, then reveal** — answers stay hidden behind a "Show answer" tap
- **Practice tracking** — mark "I knew it" or "Need revision", bookmark questions
- **Streak counter** and a progress dashboard with topic-wise mastery
- **Mock interview mode** — 5 questions, 2-minute timer each
- **Weekly quiz** — 10 mixed questions with a score
- **One-tap sharing** — send today's set to WhatsApp or email
- Dark theme by default with a light toggle, fully mobile responsive
- No account and no server: your profile and progress are saved in your own browser

## Tech

Plain HTML, CSS and JavaScript — no build step, no dependencies.
Hosted free on **GitHub Pages**.

```
index.html              App shell and views
styles.css              Styling (dark/light themes)
app.js                  App logic (daily sets, streaks, mock, quiz, progress)
questions-software.js   Software question bank
questions-btech.js      BTech branch question bank
questions-diploma.js    Diploma branch question bank
```

## Run locally

```bash
git clone https://github.com/irfanmd090306/prepbot.git
cd prepbot
# open index.html in a browser, or serve it:
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Author

**Mohammad Irfan** — B.Tech Artificial Intelligence and Machine Learning student at
Balaji Institute of Technology and Science (BITS), Warangal.

Also check out [MathFriend](https://mathfriend-five.vercel.app), my all-topics maths solver.
