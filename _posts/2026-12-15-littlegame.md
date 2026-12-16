---
layout: single
title: "Day 14 – Saving Christmas, One Line of Code at a Timel"
date: 2026-12-15 12:00:00
tags:
  - day-14
  - HTML
  - Game
  - Terminal
  - walking
  - DuckAI
excerpt: "I love games, so let's make a Christmas game with the help of Duck.ai..."
toc: true
toc_sticky: true
---


## The Christmas Rush Is Real

Well, who would have thought that the Christmas season could get so busy? :)
Today wasn't exactly a massive workout day. After meeting up with some friends, I managed to squeeze in a 4 km walk on my way home. Not quite the intense training session I might have planned, but sometimes that's just how December goes.
Between Christmas preparations, social events, and everything else going on, finding time for both fitness and coding is becoming a little challenge of its own.
But hey, that's exactly what this project is about: adapting, staying consistent, and getting something done—even when things don't go according to plan.

### Today's Coding Challenge: Operation Save Christmas

Yesterday I experimented with making music using code and Strudel. Today I wanted to try something completely different.
The result: a little Christmas-themed hacker terminal game built with the help of Duck.ai.

The story is simple: It's Christmas Eve, the North Pole's computer system has been hacked, Santa's delivery network is offline, and all the reindeer GPS coordinates have disappeared. Naturally, it's up to me to save Christmas.

Since I had almost no time today, I leaned heavily on Duck.ai for this one. My prompt was super simple:
"Let's make a fun little Christmas game with a terminal and some commands you can use."

From just that single sentence, Duck.ai built a retro-style terminal using HTML, CSS, and JavaScript. Instead of clicking through a normal game interface, you have to type commands to interact with the system. Commands like login, scan, decrypt, and restore guide you through the adventure—and there are even a few little surprises hidden in the terminal. ;)

I didn't spend hours grinding through code today, so I didn't learn a ton of new syntax, but I was genuinely surprised that Duck.ai managed to put together a whole playable mini-game with such minimal input.

<div style="width: 100%; margin: 2rem 0;">
  <iframe 
    src="{{ '/assets/games/christmas-hacker-terminal.html' | relative_url }}" 
    width="100%" 
    height="500px" 
    style="border: 2px solid #333; border-radius: 8px; background: #000;"
    title="Christmas Terminal Game">
  </iframe>
</div>


### Deep Dive: What is Duck.ai (and How Does It Compare)?

Since I used Duck.ai today, it's worth taking a quick look at what this tool actually is—especially if you haven't tried it yet.
Duck.ai is DuckDuckGo's privacy-focused AI chat interface. Instead of building its own massive language model from scratch, DuckDuckGo acts as an anonymizing middleman: it lets you chat with several popular third-party AI models (like models from OpenAI, Anthropic, Mistral, and Meta) under one roof.

### Why Duck.ai is Great
  -  Privacy First: You don't need an account to use it. DuckDuckGo strips out your IP address and personal metadata before sending your prompt to the AI provider, and they have agreements in place so your chats aren't used to train future models.
  -  Model Variety: You can easily switch between different AI models in one place to see how they handle the same prompt.
  -  Zero Friction: It's free to start, fast, and keeps your recent chat history stored locally on your own device rather than in the cloud.

### The Downsides Compared to Google (Gemini) & Claude

While Duck.ai was more than enough for today's quick coding experiment, it does have clear limitations if you compare it directly to using Claude or Google Gemini natively:
 - No Live Web Access or Ecosystem: Unlike Google Gemini, which is deeply connected to live Google Search, Gmail, and Google Drive, Duck.ai is mostly a pure text chat without real-time internet access.
 - Missing Power-User Features: Native platforms give you specialized workspaces. Claude, for example, shines with Artifacts (live previews of code and apps right next to the chat) and massive context windows for huge coding projects. Google and Claude also let you upload big documents, generate images, or use voice modes—things Duck.ai doesn't offer.
 - Lighter Models & Strict Limits: On the free tier of Duck.ai, you are mostly using smaller, faster versions of the big models (like Haiku or Mini variants), and there is a daily message cap. If you want to build complex, multi-file software or debug intricate code, the flagship models directly on Claude or Gemini are noticeably stronger.
For a fast, private brainstorming session or a fun 10-minute Christmas mini-game, though? Duck.ai is awesome.


## 🏋️‍♂️ Today's Pump

No time for a workout today, so I just walked home from my evening hangout. A solid 4 km walk goes into the books for Day 14.

  
## 📊 Day 14 Summary

Not a huge coding marathon today, just a fun little terminal game whipped up by Duck.ai—and a great reminder that small steps still count. If you care about privacy and want a quick way to test different AI models without signing up for ten accounts, definitely check Duck.ai out.
Merry Hacking! 🎅💻
