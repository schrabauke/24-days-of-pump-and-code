---
layout: single
title: "Writing a Thriller Locally: KoboldCpp, SillyTavern and a Hardware Upgrade"
date: 2026-12-18 12:00:00
tags:
  - koboldcpp
  - sillytavern
  - local-llm
  - creative-writing
  - thriller
  - hardware
  - rtx-5080
excerpt: "Moving my writing project from a MacBook to a desktop with an RTX 5080 changed what is practical. Here is how I set up KoboldCpp and SillyTavern, what each tool does well and where it falls short."
toc: true
toc_sticky: true
---
## Today's Challenge

My current project is a psychological thriller about a man who hides serious debts from his wife. An old friend helps him out, but the help comes at a moral price, and he slowly loses track of where his limits are. The story lives or dies on its atmosphere and on small shifts in the protagonist's behaviour from chapter to chapter.

That is hard to sustain in a long text. A single chat window forgets details, drifts in tone and repeats itself. So the question for this week was simple: how do I set up a local writing environment that keeps a long manuscript consistent?

The answer turned out to be two tools, KoboldCpp and SillyTavern, running on a desktop PC instead of my MacBook.
### Why the Hardware Move Mattered

I moved the project from the MacBook to a desktop with an NVIDIA RTX 5080 (16 GB VRAM) and 64 GB of system RAM. That change affects writing in three ways:

    Model size: A 12B model in Q6_K quantisation fits comfortably in VRAM and runs at a pace that makes iterative writing practical.
    Speed: Responses come quickly enough that I can try several versions of a scene without waiting.
    Context length: This is the real game-changer. At 16k tokens, roughly 10,000 to 12,000 words stay in view at once. On the laptop I was constantly summarising earlier chapters to make room.

For fiction, context is everything. A thriller depends on details planted in chapter three that pay off in chapter twelve. A larger window means the model can see those connections instead of guessing.
### KoboldCpp: Strengths and Weaknesses

KoboldCpp is a single program that loads GGUF models and serves them locally. It also ships with Kobold Lite, a browser interface with a Story mode suited to manuscripts.
Aspect	Advantages	Disadvantages
Installation	One executable, no Python environment, runs on Windows, Linux and macOS.	Menu names and options change between versions, so older guides can mislead.
Performance	Solid GPU offloading on NVIDIA cards. A 12B Q6_K model runs well in 16 GB VRAM.	Large contexts consume VRAM quickly. You need to check the layer count when the model loads.
Writing tools	Story mode, Memory and a Lorebook help keep characters and timelines consistent.	Kobold Lite is functional but plain compared with dedicated writing software.
Model support	Handles GGUF models from most major families.	Brand-new architectures sometimes need an update before they load correctly.
API	Provides a local API that other frontends can connect to.	The server only runs while the console window is open. Closing it stops generation.

The biggest practical advantage is control. You decide which model runs, how much context it gets and how it is sampled. The biggest drawback is maintenance: when a new version changes a menu, you have to find the new location yourself.
###🔌 Connecting KoboldCpp to SillyTavern

SillyTavern is a frontend for character-based and long-form writing. It talks to KoboldCpp through the API, so the two tools work as a pair: KoboldCpp runs the model, SillyTavern manages everything around it.
Step 1: Start KoboldCpp

Launch KoboldCpp, select your model, set the context size and make sure all GPU layers are offloaded. Wait until the console reports that the model has loaded. The default address is usually http://127.0.0.1:5001.
Step 2: Configure SillyTavern

    Open the API Connections panel.
    Select Text Completion as the API type.
    Choose KoboldCpp as the backend.
    Enter the server URL from step 1.
    Click Connect. A successful connection shows the loaded model's name.

Step 3: Match the sampler settings

Use a sampler preset that suits prose. Moderate temperature values around 0.8 to 1.0 usually give natural sentences without drifting into incoherence. Keep repetition penalties modest, because overly strong penalties make prose stiff.
### 🧩 What SillyTavern Adds for Thriller Writing

SillyTavern is more than a chat window. For a manuscript with several characters and a timeline, four features matter most.

Character cards store each character's background, motives, speech patterns and secrets. For my protagonist, I can record his debts, his rationalisations and the lies he has told so far. The model then keeps his voice consistent across sessions.

World Info (lorebooks) inject information only when relevant keywords appear in the text. A lorebook entry for the friend's apartment, for example, appears only when the scene involves her. This keeps the context window efficient, which matters even at 16k tokens.

Summaries compress earlier chapters into shorter notes. This is essential once a manuscript exceeds the context window, because the model still needs the arc, even if it no longer sees every sentence.

Swipes generate alternative versions of a reply. For a tense scene, this is valuable: you can compare three versions of the same confrontation and keep the one with the best pacing.

For a psychological thriller, where the protagonist's inner erosion matters as much as the plot, these tools let you track how he changes over time and whether his choices still follow from who he has become.
### 📚 Model Choice and Writing Approach

For the manuscript, I use a general-purpose 12B instruct model. I deliberately avoid finetunes marketed as "uncensored" or aimed at explicit content, because the story does not need them. Tension in this book comes from secrecy, guilt, power imbalance and the slow loss of moral certainty, and general models handle those themes well.

Scenes involving the erotic industry stay in the background: contracts, dependencies, debts, silence and blackmail risk. The story is about what the protagonist tells himself, not about explicit detail.
### 🔭 The Next Step: Desktop as Server

The longer-term plan is to keep the desktop running KoboldCpp as a server and connect from the MacBook over the local network. That would let me write on the laptop while the GPU does the heavy lifting.

It is a project for another day, probably after the holidays. Before that, the priority is getting the current setup stable: a reliable model, a clean lorebook and a summary structure that survives long sessions.
## 🏋️‍♂️ Today's Pump

Today's training was a 30-minute run followed by 30 minutes of Freeletics. Running clears the head, and the bodyweight circuit finishes the session with a full-body load. When the workload at the keyboard gets heavy, a fixed training slot helps keep the rest of the week in shape.
## 📊 Day Summary

Today's achievements:

    Moved the writing project to a desktop with an RTX 5080 (16 GB VRAM) and 64 GB RAM.
    Compared KoboldCpp's strengths and weaknesses for long-form fiction.
    Connected KoboldCpp to SillyTavern through the Text Completion API.
    Planned a lorebook and summary structure for a psychological thriller.
    Completed a 30-minute run and 30 minutes of Freeletics.

Today's lesson:

A larger context window changes how you write, not just how much you can write. When the model can see the whole arc, you spend less time repairing continuity and more time shaping tension.

Tomorrow's mission:

Fill the lorebook with the protagonist, the friend and the first three chapters, then test whether the model keeps their voices and secrets consistent across a full session. 🔍
