---
title: "Day 20 – Making 8-Bit Sound Effects with the Web Audio API"
excerpt: "Can I make a jump, a coin pickup and a game over sound in one hour? Just a browser and a few lines of JavaScript."
date: 2026-12-20 12:00:00
tags:
  - day-20
  - soundboard
  - pixel-art
  - ChatGPT
  - creative-coding
  - workout
excerpt: "How far can AI-assisted game development go? Today I challenged ChatGPT to build three increasingly complex browser games, starting with a skateboard and ending with medieval world domination."
toc: true
toc_sticky: true
---

On [Day 14](https://schrabauke.github.io/24-days-of-pump-and-code/littlegame/), I built a little Christmas game. Then I spent two days pushing pixels around. Today I have a question: **What does a pixel sound like?**

More specifically, can I make a jump, a coin pickup and a slightly depressing game over sound in one hour? No samples, no music software. Just a browser and a few lines of JavaScript.

<div id="day18-sounds" markdown="0">
  <strong>Try the sounds:</strong>
  <button type="button">Jump</button>
  <button type="button">Coin</button>
  <button type="button">Game over</button>
</div>
<script>
(() => {
  let audio;
  document.querySelectorAll('#day18-sounds button').forEach(button => {
    button.onclick = async () => {
      audio ??= new AudioContext();
      await audio.resume();
      const t = audio.currentTime;
      function note(hz, delay, length, target) {
        const start = t + delay;
        const wave = audio.createOscillator();
        const volume = audio.createGain();
        wave.type = 'square';
        wave.frequency.setValueAtTime(hz, start);
        if (target) wave.frequency.exponentialRampToValueAtTime(target, start + 0.18);
        volume.gain.setValueAtTime(0.08, start);
        volume.gain.exponentialRampToValueAtTime(0.001, start + length);
        wave.connect(volume).connect(audio.destination);
        wave.start(start);
        wave.stop(start + length);
      }
      switch (button.textContent) {
        case 'Jump': note(220, 0, 0.25, 880); break;
        case 'Coin': note(988, 0, 0.08); note(1319, 0.08, 0.35); break;
        case 'Game over':
          [392, 330, 262, 196].forEach((hz, i) => note(hz, i * 0.16, i === 3 ? 0.55 : 0.16));
      }
    };
  });
})();
</script>

## First 15 minutes: Make a beep

Back on [Day 13](https://schrabauke.github.io/24-days-of-pump-and-code/somemusicfun/), I used Strudel to make drum & bass. This time I want to get underneath all the clever stuff and build a single note.

The [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) lets me wire up three things: an oscillator that makes a tone, a gain node that controls its volume and a destination (my speakers). Think of a keyboard plugged into a volume pedal plugged into an amp.

Start with a button. Browsers often block sound until you interact with the page, so I create the audio context on the first click. Save this as `jump.html` and open it in your browser. For the plain beep, leave out the line starting with `wave.frequency.exponential` for now.

```html
<button id="jump">Jump</button>
<script>
  let audio;
  document.querySelector('#jump').onclick = async () => {
    audio ??= new AudioContext();
    await audio.resume();
    const t = audio.currentTime;
    const wave = audio.createOscillator();
    const volume = audio.createGain();

    wave.type = 'square';
    wave.frequency.setValueAtTime(220, t);
    wave.frequency.exponentialRampToValueAtTime(880, t + 0.18);
    volume.gain.setValueAtTime(0.08, t);
    volume.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    wave.connect(volume).connect(audio.destination);
    wave.start(t);
    wave.stop(t + 0.25);
  };
</script>
```

## 15–35 minutes: Give it a jump

Put that line back in. The pitch now climbs from 220 Hz to 880 Hz in 0.18 seconds. That’s two octaves in less time than it takes me to get off the couch.

Try swapping those two numbers. Same button, same length, same volume. Suddenly the little guy sounds like he’s falling down a hole.

Now change `square` to `sine`. Hear how smooth it gets? The buzzy edges of the square wave are what sell the old console sound to me. The “8-bit” part here is a style, not a setting that changes the audio’s bit depth.

## 35–55 minutes: Coins and bad news

For the coin, I want two distinct notes instead of a slide. Play 988 Hz for 0.08 seconds, then start 1319 Hz right as the first note ends. Let the second one ring for 0.35 seconds.

Game over gets four notes: 392, 330, 262 and 196 Hz. Start them 0.16 seconds apart and let the last one linger. Use the same starting time `t` for all four and add the offsets to it. The audio clock handles the timing, so there’s no need for four JavaScript timers.

## Last 5 minutes: The dad test

Play the sounds for the kids without showing them the buttons. Can they tell which one means they just lost? If they can, I’m calling it a day. If they can’t, well… there goes the one-hour limit.

## 🏋️‍♂️ Today’s Pump

3 Km run and 1 hour workout.

## 📊 Day 20 Summary

The bit I like most is how much you can say with just the direction of a pitch change. Up, you jump. Down, you’re in trouble. Now I’m wondering if my [workout timer](https://schrabauke.github.io/24-days-of-pump-and-code/24%20days%20of%20pump%20and%20code/Christmasparty/) needs a game over sound.

Probably not during the plank.
