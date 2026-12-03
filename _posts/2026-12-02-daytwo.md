---
layout: single
title: "Day 02: Running Bonsai 2.5 Locally on M1 & Another 100-100-100"
date: 2026-12-02 18:00:00 +0100
categories:
  - 24 Days of Pump and Code
tags:
  - day-02
  - local-llm
  - bonsai-2-5
  - apple-silicon
  - mlx
  - workout
excerpt: "Testing PrismML's ternary Bonsai 2.5 model locally on a 16 GB MacBook Pro M1, finding the fastest local coding models for Apple Silicon, and logging another 300 reps."
toc: true
toc_sticky: true
---

Welcome to **Day 2** of my **24 Days of Pump and Code** challenge! 

Yesterday was all about laying the foundation with GitHub Pages and Jekyll. Today, I wanted to test the limits of my **MacBook Pro M1 (16 GB RAM)** by running a capable Large Language Model completely offline—specifically taking a closer look at PrismML's newly released **Bonsai 2.5**.

---

## 💻 Today's Code: Local LLMs on 16 GB Apple Silicon

### 1. How to Run Bonsai 2.5 Locally on a Mac

**Bonsai 2.5 (27B)** by PrismML is built using ternary weights (1.75 bits per weight), allowing a 27-billion-parameter model to shrink down to roughly **5.9 GB to 7.6 GB**. This makes it small enough to squeeze into the unified memory of a 16 GB Mac.

Because Bonsai uses custom low-bit packing formats (`PQ2_0` / `PTQ1_0`) or Apple's **MLX** framework, the cleanest and fastest way to get it running is via the official [PrismML Bonsai-demo repository](https://github.com/PrismML-Eng/Bonsai-demo):

1. **Clone the official demo repository:**
   ```bash
   git clone https://github.com/PrismML-Eng/Bonsai-demo.git
   cd Bonsai-demo
   ```
2. **Run the setup script:**
   To save disk space and setup time (skipping the heavy Open WebUI and code interpreter containers), run:
   ```bash
   BONSAI_OPENWEBUI=0 BONSAI_CODE_INTERPRETER=0 ./setup.sh
   ```
   *(This automatically fetches the Apple Silicon binaries and the Bonsai 2.5 27B weights.)*
3. **Launch the local server (MLX or Metal):**
   For Apple Silicon, you can launch the native MLX server or the Metal-accelerated `llama.cpp` server:
   ```bash
   # Option A: Using the Metal llama.cpp server (opens at http://localhost:8080)
   ./scripts/start_llama_server.sh

   # Option B: Using native Apple MLX
   ./scripts/start_mlx_server.sh
   ```
4. **Pro Tip for 16 GB RAM:** Set the reasoning effort to `medium` (instead of the default `xhigh`) and keep the context window around `4096` to `8192` tokens so your Mac doesn't swap memory to disk.

---

### 2. Best Local Coding Models for a 16 GB MacBook Pro M1 (Focus on Speed)

While running a compressed 27B model like Bonsai 2.5 on 16 GB RAM is an impressive tech demo, **token generation speed on an M1 is strictly limited by memory bandwidth**. Moreover, macOS only allocates around 10–12 GB of your 16 GB unified memory to the GPU. 

If your main goal is **fast, snappy coding assistance** (tab completion, quick refactoring, and chat) without sluggish responses, smaller **7B to 9B models running via Apple's MLX framework** (or Ollama with MLX backend) are the sweet spot:

| Model | Size (4-bit MLX / GGUF) | Why It Fits the M1 16 GB | Speed & Best Use Case |
| :--- | :--- | :--- | :--- |
| **Qwen 3.5 9B** *(or Qwen 2.5 Coder 7B)* | ~5.0 – 5.5 GB | Leaves plenty of RAM headroom for Docker, VS Code, and browser tabs. | **Fastest all-rounder.** High tokens/sec, great syntax accuracy, and ideal for daily coding chat. |
| **Bonsai 2 (9B / 4B MLX)** | ~2.5 – 3.5 GB | Ultra-light ternary weights leave massive room for long context windows. | **Blazing fast.** Great if you want near-instant responses and tool calling. |
| **Gemma 4 12B (4-bit)** | ~7.5 GB | Pushes the memory limit slightly, so close heavy apps first. | **Strongest reasoning** in the 16 GB tier, though noticeably slower (~8–11 tok/s on M1). |

**My Verdict for Speed:** Use **MLX** instead of standard CPU-bound runtimes, and stick to **Qwen 3.5 9B** (or **Qwen 2.5 Coder 7B**) for daily coding tasks where speed matters most—saving **Bonsai 2.5 27B** for heavier offline reasoning tasks when you have a few extra seconds to spare.

Tomorow I want to look for an alternative for creativ writing...

---

## 🏋️‍♂️ Today's Pump: Back-to-Back 100-100-100

Consistency beats intensity. Since schedules were tight again today, I stuck with the indoor **One Punch Routine** for a second straight day:

* **100 Push-ups**
* **100 Squats**
* **100 Sit-ups**

My chest and quads definitely remembered yesterday's session, especially around rep 60 of the squats. Splitting the sets throughout the afternoon kept the form clean and the energy high before diving into terminal configs.

---

Day 2 is done! Local AI is humming along on the M1, and 600 total reps are in the bank so far. Tomorrow, I plan to put one of these local models to work on a real micro-app. See you on Day 3!
