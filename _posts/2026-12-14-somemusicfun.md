---
layout: single
title: "Day 13 – Coding a Christmas Drum & Bass Track with Strudel"
date: 2026-12-14 12:00:00
tags:
  - day-13
  - Strudel
  - music
  - D&B
  - workout
excerpt: "I wanted to try something creative: making music with code..."
toc: true
toc_sticky: true
---


## 💻 Today's Challange

Today I decided to take a slightly different direction with my coding experiment.

Instead of building another app, exploring an AI model, or working on a traditional programming challenge, I wanted to try something creative: **making music with code**.

I've always enjoyed Drum & Bass, so the idea was pretty straightforward: What if I could produce my own Christmas-themed D&B track without using a traditional DAW as my starting point?

That's how I ended up discovering **[Strudel](https://strudel.cc/)**.

Strudel is a browser-based live coding environment that allows you to create music by writing patterns directly in code. Instead of arranging everything manually on a timeline, you describe rhythms, sounds, melodies and effects using a small pattern language.

And naturally, since it's December, we're going to make it festive.

### The concept: Christmas Jump Up

The musical direction for this experiment is:

- **Genre:** Jump Up Drum & Bass
- **Tempo:** 174 BPM
- **Mood:** Happy, funky and danceable
- **Sounds:** Punchy drums, wobble bass, Christmas bells and festive vocal samples

I want something that combines the energy of a proper Jump Up track with the familiar atmosphere of Christmas music.

The plan is to build the track step by step, starting with the drums before adding basslines, melodies, vocal samples and eventually a complete arrangement.

### Step 1: Building the rhythm

The first task was getting a basic D&B groove running.

Here's the initial pattern:

```javascript
setcps(174/60/4)

stack(
  // Kick
  s("bd ~ ~ bd"),

  // Snare
  s("~ sd ~ sd"),

  // Closed Hi-Hats
  s("hh*8").gain(0.3),

  // Open Hi-Hat
  s("~ ~ oh ~").gain(0.2),

  // Clap
  s("~ cp ~ cp").gain(0.15)
)
```

Even with just a handful of lines, Strudel produces a working rhythm.

The interesting part is how quickly you can experiment. Changing a single pattern or adjusting the gain can noticeably change the groove.

For now, this is just the foundation. The next steps will be much more interesting: creating a funky Jump Up bassline, adding Christmas-inspired melodies and experimenting with vocal samples.

I'm particularly curious to see how far I can take this without relying on a conventional music production workflow.

### Why Strudel?

What I like about this experiment is that it combines two things that don't necessarily seem connected at first: programming and music.

Instead of thinking in terms of traditional music production tools, I'm approaching the track as a collection of patterns and instructions.

It also makes experimentation incredibly accessible. You don't need to understand an entire music production environment before creating your first beat.

And who knows? Maybe by the end of the challenge I'll have something that actually sounds like a Christmas D&B track rather than a collection of random computer noises.

## 🏋️‍♂️ Today's Pump

Back to the classics today.

No complicated workout structure, no new exercises and no special challenges. Just the good old 100-100-100.

- 100 Push-ups
- 100 Sit-ups
- 100 Squats

Sometimes the simplest routines are exactly what you need. Three exercises, three sets of 100 repetitions to complete, and a good reminder that consistency matters more than constantly reinventing your training.

## 📊 Day 13 Summary

**Today's achievements:**

- Discovered Strudel as a live coding music environment.
- Set up a 174 BPM Drum & Bass project.
- Created the first basic drum pattern.
- Defined the direction for an original Christmas Jump Up track.
- Completed the classic 100-100-100 workout.

**Today's lesson:**

Coding doesn't always have to solve a practical problem. Sometimes it can simply be a tool for creativity.

Today was a reminder that programming can be used to explore completely different interests – even making music.

**Tomorrow's mission:**

Continue building the Christmas D&B track. Next up: a funky Jump Up bassline, some festive melodies and the first proper vocal elements.

One day closer to Christmas. One day stronger. 🎄💪
