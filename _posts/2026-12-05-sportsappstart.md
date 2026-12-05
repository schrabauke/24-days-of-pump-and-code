---
layout: single
title: "Day 05: From Python to Mobile – Starting My Own Fitness App"
date: 2026-12-05 12:00:00
categories:
  - 24 Days of Pump and Code
tags:
  - day-05
  - mobile-development
  - react-native
  - expo
  - javascript
  - fitness-app
  - workout
excerpt: "Starting a cross-platform fitness app with React Native and Expo, exploring the possibilities of mobile development, and completing another demanding outdoor strength session."
toc: true
toc_sticky: true
---

Welcome to **Day 5** of my **24 Days of Pump and Code** challenge!

Five days in, and things are starting to get interesting.

After experimenting with local LLMs, creative writing, Vim, and command-line tools, today I decided to take on a slightly bigger challenge: **building my own mobile application.**

The idea is to develop a personal fitness tracker that eventually runs on both iOS and Android.

But there is one important rule for this challenge: I don't want to spend all 24 days working on one single project. The goal is to explore different technologies, experiment with interesting tools, build small applications, and learn something new every day.

The fitness app will be one of the bigger ongoing projects, but definitely not the only one.

---

## 💻 Today's Code: Starting My Own Mobile App

### 1. The Idea – A Personal Fitness Tracker

I've been thinking about building my own fitness application for a while. Rather than starting with an overly ambitious project, I want to develop it step by step.

The initial concept is relatively simple:

A personal workout and running tracker that allows me to document training sessions, monitor progress, and eventually use AI to analyze my training habits.

Some features I'd like to implement along the way:

- **Dashboard:** An overview of recent activities and weekly progress.
- **Running:** Distance, pace, and running history.
- **Strength Training:** Exercises, sets, repetitions, and variations.
- **Statistics:** Visualizing training volume and progress over time.
- **AI Coach:** Using an LLM to analyze workouts and suggest improvements.

GPS tracking and live location sharing are interesting ideas for the future, but they won't be part of the initial version.

The first objective is simply to get a working application onto my smartphone.

### 2. Choosing the Technology

Since I want the application to work on both iOS and Android, choosing the right technology is important.

After looking at different options, I decided to go with **React Native and Expo**.

The main advantage is that I can build both versions using a shared codebase.

My planned technology stack:

| Technology | Purpose |
|---|---|
| JavaScript | Main programming language |
| React Native | Building the mobile application |
| Expo | Development environment |
| Expo Router | Application navigation |
| AsyncStorage | Local data storage |
| Supabase | Future cloud database |
| Ollama / LLM APIs | AI-powered workout analysis |

I'm approaching this as a learning project, so I want to understand the individual components rather than simply generating an application with AI.

### 3. First Development Steps

The first milestone is setting up the development environment.

The tools I'll be using:

- [Node.js](https://nodejs.org/)
- [Visual Studio Code](https://code.visualstudio.com/)
- [Expo](https://expo.dev/)
- [Expo Go](https://expo.dev/go)

Once everything is installed, creating a new project is surprisingly straightforward:

```bash
npx create-expo-app@latest PumpAndCode
cd PumpAndCode
npx expo start
```

Expo provides a development server and a QR code that allows me to open the application directly on my smartphone using Expo Go.

This is particularly useful because I can test changes immediately without having to build and install a new native application every time.

### 4. The 24-Day Strategy

One thing I want to avoid is turning this challenge into a 24-day commitment to a single application.

Instead, I want to keep exploring.

The fitness tracker will evolve over several days, while other days will be dedicated to completely different experiments.

Some topics I'd like to explore:

- **AI & Local LLMs:** Running models locally, experimenting with prompts, and building small AI assistants.
- **Automation:** Writing scripts to automate everyday tasks.
- **Web Development:** Building small websites and interactive dashboards.
- **Developer Tools:** Exploring terminal applications, editors, and productivity tools.
- **Data & Visualization:** Turning raw data into meaningful insights.
- **Mobile Development:** Gradually building my fitness application.
- **Creative Coding:** Experimenting with generative AI and other interesting technologies.

The idea is to finish the challenge with a collection of small projects, new skills, and hopefully one more substantial application.

---

## 🏋️‍♂️ Today's Pump: 3K Run & One Hour of Strength Training

Today's workout was another combination of running and bodyweight strength training.

I started with a **3-kilometer run**, followed by approximately one hour of strength training.

Instead of focusing on just one exercise, I worked through several variations to challenge different muscle groups.

### Today's Training

**Running:**
- Distance: 3 km

**Strength Training:**

| Exercise | Variations |
|---|---:|
| Pull-ups | 7 |
| Dips | 4 |
| Push-ups | 5 |

For the push-ups, I completed 5 sets of 6 repetitions for each variation.

The focus was on variety, controlled movements, and building upper-body strength.

Combining a short run with a longer strength session made for a solid all-round workout.

**Today's takeaway:** You don't always need a long run or a complicated training plan. A little variety can make a big difference.

---

## 📊 Day 5 Summary

| Category | Achievement |
|---|---|
| Main Project | Personal Fitness Tracker |
| Mobile Framework | React Native |
| Development Environment | Expo |
| Programming Language | JavaScript |
| Running | 3 km |
| Strength Training | 7 pull-up, 4 dip and 5 push-up variations |
| Next Milestone | First working mobile app |

---

Five days completed, nineteen to go!

The interesting part of this challenge is that I don't yet know exactly where every experiment will lead. Some ideas might turn into useful tools, others might just be fun to explore.

And that's precisely the point.

**Build something. Learn something. Move something. Repeat.**

See you on Day 6!
