---
layout: single
title: "Day 16 – Building a Pixel Art Animator with AI"
date: 2026-12-17 12:00:00
tags:
  - day-14
  - pixel-art
  - animation
  - javascript
  - html
  - AI
  - creative-coding
  - workout
excerpt: "What started as a frustrating positioning task turned into a project of its own: building a browser-based Pixel Art Animator with the help of AI."
toc: true
toc_sticky: true
---

## 💻 Today's Challenge

Yesterday's project turned out to be a little more time-consuming than expected.

I wanted to create an animated pixel-art scene of a cozy alpine cabin. A fireplace, a laptop displaying code, a steaming cup of coffee, falling snow outside the window and a few other small details were supposed to bring the entire scene to life.

The idea was simple. The implementation wasn't.

Getting every animation element positioned correctly took much longer than anticipated. Constantly adjusting CSS percentages, refreshing the browser and checking whether an effect was finally in the right place became quite tedious.

So I decided to change direction.

**What if I built a tool that makes positioning animation elements much easier?**

With the help of Big Pickel, I ended up creating a small standalone application: the **Pixel Animator**.

And what started as a solution to a problem quickly became an interesting coding project of its own.

## 🎨 Introducing Pixel Animator

Pixel Animator is a browser-based tool for bringing static images to life using animated effects.

It works with HTML, CSS and JavaScript and doesn't require any installation or external dependencies.

The idea is to load an image, draw individual animation areas directly onto it, select an effect and adjust its settings.

Instead of manually calculating coordinates and changing CSS values, you can work directly on the image using your mouse.

This makes positioning significantly easier and much more intuitive.

### 1. Loading images

The first step is simply loading an image.

Pixel Animator supports PNG and JPG images, with additional image formats accepted by the file selector.

You can either use the image-loading button or drag and drop an image directly into the workspace.

Once loaded, the image becomes the canvas for all subsequent animations.

### 2. Drawing and positioning animation areas

This is where the tool really becomes useful.

With the **Draw Area** tool, you can simply draw a rectangle over the part of the image you want to animate.

For example:
- Draw a rectangle around the fireplace.
- Select the coffee cup to create a steam effect.
- Mark the window area for falling snow.
- Create a small area around a lamp to simulate flickering light.

Each area can be moved with the mouse and resized using its edges and corners.

You can also use the grid and snapping functionality to position elements more precisely.

This is probably my favourite feature because it eliminates much of the trial and error involved in manually positioning animations.

### 3. A variety of animation effects

Pixel Animator comes with several different effects that can be assigned to individual areas.

The available effects include:

- **Fire:** Animated flames and fire-like movement.
- **Smoke / Steam:** Rising smoke or coffee steam.
- **Snowfall:** Falling snow particles.
- **Rain:** Animated rain effects.
- **Sparkles:** Small sparkling particles.
- **Glow / Light Source:** Simulates glowing objects and light sources.
- **Flickering:** Creates irregular changes in brightness.
- **Blinking:** Repeated on-and-off lighting effects.
- **Pulsing:** Smoothly increasing and decreasing intensity.
- **Water / Waves:** Animated water movement.
- **Fog:** Creates a foggy atmosphere.
- **Scanlines:** Adds a retro display effect.

Depending on the selected effect, you can adjust parameters such as intensity, speed and colour.

The really interesting part is that you can combine multiple effects in the same image.

For example, the fireplace can flicker, the coffee can produce steam, snow can fall outside and Christmas lights can sparkle independently.

### 4. Multiple animation areas

You are not limited to a single animation.

You can create as many individual areas as needed and assign a different effect to each one.

This makes it possible to build much more complex scenes without having to write individual animation code for every element.

Each area has its own position, dimensions and animation settings.

### 5. Zoom and pixel-perfect positioning

Another useful feature is the integrated zoom functionality.

You can zoom in to work on smaller details and use the grid to align animation areas accurately.

The grid can be switched on or off, its size can be adjusted, and snapping can be enabled to make precise positioning easier.

There is also a pixel-preview option designed to preserve the crisp appearance of pixel art.

### 6. Preview and playback controls

Naturally, you need to see how everything looks once the effects are running.

The application includes playback controls to pause and resume the animation, as well as a reset function.

This allows you to check individual effects and see how they interact with the rest of the scene.

Keyboard shortcuts make the workflow a little faster:

| Shortcut | Function |
|---|---|
| V | Selection tool |
| R | Draw area |
| Delete | Delete selected area |
| Space | Pause / Play |

### 7. Saving and exporting projects

One of the most important features is the ability to save your work.

Pixel Animator offers two different export options.

**Save Project (.json)**

This saves the complete project, including the image, animation areas and their settings.

You can reopen the JSON file later and continue working on your animation.

**Export HTML**

This creates a standalone HTML file containing the image and its animation.

The exported file can be opened directly in a browser and even works offline.

This is particularly useful if you want to share your finished animation with someone else without requiring them to install anything.

## 🚀 Why I like this project

What I particularly like about this experiment is how it evolved.

Initially, I simply wanted to animate a cozy pixel-art cabin. But rather than spending another hour manually adjusting coordinates, I decided to build a tool that solves the underlying problem.

The result is a small but surprisingly versatile animation editor.

It demonstrates how AI can be useful not only for generating code, but also for turning an idea into a practical application.

And perhaps the best part: The tool isn't limited to my original Christmas cabin project. Anyone can load their own image and experiment with different effects.


## 🧰 Try it yourself!

Want to bring your own pixel art to life?

I've made Pixel Animator available online.
You can load your own images, draw animation
areas, experiment with different effects and
export your finished animations as standalone HTML files.

**[Launch Pixel Animator](https://schrabauke.github.io/24-days-of-pump-and-code/tools/pixel-animator/)**

## 🏋️‍♂️ Today's Pump

Back to running shoes today!

After a few days of coding experiments and the classic 100-100-100 workout, it was time to get outside again.

Today's plan:

- 10 km running
- A few small strength exercises along the way

Nothing too complicated. Just a solid run, some additional bodyweight exercises and a good opportunity to clear my head after spending quite a bit of time in front of the computer.

## 📊 Day 14 Summary

**Today's achievements:**

- Built a browser-based Pixel Art Animator with the help of Big Pickel.
- Implemented image loading via file selection and drag & drop.
- Added interactive drawing, moving and resizing of animation areas.
- Integrated 12 different animation effects.
- Added zoom, grid, snapping and pixel-preview functionality.
- Implemented project saving and loading using JSON.
- Added standalone HTML export for sharing finished animations.
- Completed a 10 km run with additional strength exercises.

**Today's lesson:**

Sometimes the best solution to a programming problem is to build a tool that makes the problem disappear.

What started as a frustrating task involving CSS positioning turned into a reusable animation editor.

Another reminder that AI-assisted coding can be particularly useful when you identify a practical problem and experiment with ways to solve it.

**Tomorrow's mission:**

Back to our cozy alpine cabin! Time to use the new Pixel Animator and see how much life we can bring into our little winter scene. ❄️🔥
