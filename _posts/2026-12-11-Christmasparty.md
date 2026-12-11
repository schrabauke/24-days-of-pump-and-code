---
layout: single
title: "Day 10: Building a Background Workout Timer – Making Cindy Work on iOS and Android"
date: 2026-12-10 12:00:00
categories:
  - 24 Days of Pump and Code
tags:
  - day-10
  - react-native
  - expo
  - cindy-timer
  - notifications
  - mobile-development
  - workout
excerpt: "After a Christmas party break, it's back to coding! Today I tackled one of the trickier parts of mobile development: making a workout timer work reliably even when the phone is locked or running in the background."
toc: true
toc_sticky: true
---

## 💻 Today's Code: Making the Cindy Timer Work in the Background ⏱️

Yesterday was our Christmas party, which meant another day away from the challenge. But that's part of the deal: sometimes real life gets in the way, especially during the Christmas season.

Today, however, it's back to coding!

My focus was on continuing the development of my **Cindy Workout Timer**. What initially sounded like a relatively simple feature turned into a pretty interesting technical challenge: making sure the timer keeps working reliably even when the app is running in the background or the phone is locked.

A countdown timer is easy enough when the app stays open. But what happens when someone locks their phone, switches to another app or puts their device into power-saving mode?

That's where things get interesting.

### 📱 1. Two Different Ways to Handle Audio

One of the most important things I learned today is that mobile operating systems treat background applications very differently from applications that are currently active.

On a mobile device, JavaScript doesn't simply keep running in the background. In particular, `setInterval` cannot be trusted to execute at regular intervals once the app is suspended.

The solution is to use two separate signal mechanisms:

| Situation | Audio mechanism | Purpose |
|---|---|---|
| App is active | `expo-audio` | Plays sounds directly inside the app |
| App is in the background / phone locked | `expo-notifications` | Uses scheduled system notifications |

Both mechanisms need to work with exactly the same time reference. Otherwise, the sounds could become unsynchronized.

This separation was probably the most important architectural decision of the day.

### 🕒 2. Stop Counting Seconds – Start Using Real Time

Another important lesson was how to calculate the remaining time.

Instead of continuously subtracting seconds from a countdown, I decided to use actual timestamps.

The basic calculation looks like this:

```javascript
startedAt        = timestamp when the timer starts
accumulatedMs    = elapsed time from previous segments
elapsed          = accumulatedMs + (Date.now() - startedAt)
remaining        = totalMs - elapsed
```

This approach has several advantages:

- A `setInterval` running every 200 milliseconds only updates the display.
- The timer itself doesn't depend on how frequently JavaScript executes.
- Even if the operating system delays the interval, the remaining time stays accurate.
- Pausing and resuming becomes much easier to manage.

Pausing simply stores the elapsed time and resets the start timestamp:

```javascript
accumulatedMs += Date.now() - startedAt;
startedAt = null;
```

Resuming only requires setting a new timestamp:

```javascript
startedAt = Date.now();
```

I also kept the timer's state machine deliberately simple:

`idle → running → paused → running → finished`

Keeping the state transitions predictable makes the rest of the implementation considerably easier.

### 🔔 3. Scheduling Notifications

The next challenge was making sure the timer could trigger sounds while the app wasn't active.

Rather than relying on JavaScript timers, I started scheduling local notifications for every remaining minute.

The important detail is that these notifications use **absolute dates**, not relative countdowns.

The calculation is based on:

```javascript
triggerAt = segmentStartedAt + minute * 60_000 - baseElapsedMs;
```

Here, `baseElapsedMs` represents the time that has already elapsed. This is important because the timer must also work correctly after pausing and resuming.

A few additional rules were necessary:

- Notifications scheduled for the immediate future (within 500 milliseconds) are skipped to avoid duplicate signals.
- The final minute receives a special `finish.wav` sound and the message "Cindy finished".
- Pause, reset and completion cancel all previously scheduled notifications.

This ensures that old notifications don't continue playing after the workout has already stopped.

### ⚠️ 4. Two Bugs I Had to Think About

While implementing the notification logic, I came across two particularly interesting problems.

**Race conditions when scheduling notifications**

Imagine quickly pressing Pause and then Start again.

An older notification-scheduling process might still be running in the background. It could finish after the new timer has already started and accidentally create notifications for the previous session.

To prevent this, I introduced a `scheduleTokenRef`.

Every time notifications are cancelled, the token is incremented. Each scheduling process checks whether its token is still valid before and after every `await`.

If the token has changed, the process stops and removes any notification it may just have created.

**Duplicate sounds while the app is open**

Another potential problem is that both the notification system and the in-app audio player could play the same sound.

To prevent this, I configured the notification handler to suppress banners and system sounds while the app is active:

```javascript
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
```

The actual sound is then handled by `expo-audio`.

This way, the user hears exactly one signal instead of two overlapping beeps.

### 🔄 5. Handling the Return to the App

Mobile apps can spend several minutes in the background.

When the user returns, the timer needs to determine what happened during that time.

I use the app's `AppState` to detect when it becomes active again.

Two small mechanisms help keep everything synchronized:

- `lastMinuteRef = Math.floor(elapsed / 60_000)` ensures that missed minute signals aren't played again.
- `suppressFinishSoundRef` prevents the finish sound from playing twice if the workout already ended in the background and the operating system has played the notification sound.

The idea is simple: the timer should always reflect reality, regardless of what happened while the app wasn't visible.

### 🤖 6. Android vs. iOS: Different Rules, Different Challenges

One of today's bigger learnings was just how differently Android and iOS handle notifications and sounds.

**Android**

Android 8 and newer use notification channels to control notification sounds.

I created two separate channels:

| Channel | Sound |
|---|---|
| `cindy-minute` | `beep.wav` |
| `cindy-finish` | `finish.wav` |

The channels use high importance and alarm-style audio settings.

One particularly important discovery: **Android notification channel properties cannot simply be changed after the channel has been created.**

If you change the sound later, you need to create a new channel ID or reinstall the app during development.

**iOS**

iOS handles notification sounds differently. Here, the sound is specified directly in the notification content:

```javascript
content.sound = 'beep.wav';
```

Both platforms also require the sound files to be registered through the Expo Notifications config plugin:

```json
[
  "expo-notifications",
  {
    "sounds": [
      "./assets/sounds/beep.wav",
      "./assets/sounds/finish.wav"
    ]
  }
]
```

Without this configuration, the operating system won't be able to locate the custom sound files.

### 🧩 7. Other Things I Learned Along the Way

There were quite a few additional details worth documenting:

- **Expo Go isn't enough:** Custom notification sounds require a Development Build, for example through `npx expo run:android` or `eas build`.
- **iOS Silent Mode:** System notifications can be suppressed by Silent Mode and Focus settings. For active in-app audio, `playsInSilentMode: true` is important.
- **Android exact alarms:** Android 12 may require additional permission handling for exact alarms. `USE_EXACT_ALARM` is also an option for qualifying timer applications on newer Android versions.
- **iOS notification limit:** iOS allows a maximum of 64 pending local notifications. A 60-minute timer needs 59 minute signals plus one finish notification, so longer sessions require scheduling in blocks.
- **Notification delivery:** I use `delivery: 'bestEffort'` rather than `alarmClock`. I don't want a workout timer to trigger an intrusive full-screen alarm.
- **Web compatibility:** `expo-audio` caused problems during server-side rendering because `Audio` isn't available there. Creating the audio players inside `useEffect` with `createAudioPlayer` solved this issue.
- **Permissions:** On startup, the app checks permissions using `getPermissionsAsync()` and requests them if necessary. If `canAskAgain === false`, the user can be directed to the system settings using `Linking.openSettings()`.
- **Cleanup:** When leaving the timer screen, all pending notifications need to be cancelled. Otherwise, the phone might continue beeping long after the workout has finished.

### 🗂️ 8. Where to Find the Code

For anyone interested in the implementation, these are the most relevant files:

| File | Purpose |
|---|---|
| `src/app/cindy.tsx` | Timer logic and UI |
| `assets/sounds/beep.wav` | Minute signal |
| `assets/sounds/finish.wav` | Workout completion sound |
| `app.json` | Expo plugin configuration and permissions |
| `src/components/app-tabs.tsx` | App navigation |
| `src/components/app-tabs.web.tsx` | Web navigation |

There is still room for improvement, but this was a great opportunity to understand some of the less obvious challenges of mobile development.

What I particularly enjoyed was realizing that building a reliable timer isn't really about counting down seconds. It's about coordinating different systems, managing application states and making sure everything stays synchronized.

---

## 🏋️‍♂️ Today's Pump: 300 Repetitions

After yesterday's Christmas party, it was time to get moving again.

Nothing complicated today. I went back to my familiar 100-100-100 workout.

| Exercise | Repetitions |
|---|---:|
| Push-ups | 100 |
| Sit-ups | 100 |
| Squats | 100 |
| **Total** | **300** |

A simple workout, but a good way to get back into the routine.

And there is something quite satisfying about completing another 300 repetitions, especially when you've spent most of the day thinking about code instead of moving around.

---

## 📊 Day 10 Summary

**Today's achievements:**

- Continued developing the Cindy Workout Timer.
- Learned how to handle audio separately in foreground and background situations.
- Implemented timestamp-based time calculations instead of relying on countdown intervals.
- Explored local notification scheduling and cancellation.
- Addressed race conditions and duplicate audio signals.
- Learned more about the differences between Android and iOS notification systems.
- Completed 100 push-ups, 100 sit-ups and 100 squats.

**Today's lesson:**

A reliable mobile timer is much more than a countdown running in the background. The operating system, application lifecycle, audio playback and notification scheduling all need to work together. Using real timestamps as the foundation makes the entire system considerably more robust.

**Tomorrow's mission:**

Time to take the Cindy Timer a little further! One idea is to implement workout durations in blocks of 30 minutes. Another is to add a sound test button and experiment with notification-based audio.

One day closer to Christmas. One day stronger. 🎄💪
