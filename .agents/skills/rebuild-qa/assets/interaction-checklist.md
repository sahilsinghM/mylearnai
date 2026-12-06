# REBUILD — Interaction Checklist

Use this during a live playthrough or static review of `src/app/game/page.tsx`.

## Title screen

- [ ] Title and subtitle are readable.
- [ ] "Begin" button is obvious and responds to click/tap.
- [ ] Audio can start after the button press (browser autoplay policy).
- [ ] "headphones recommended" hint is visible.

## Dialogue / scene flow

- [ ] Clicking the dialogue box advances one line at a time.
- [ ] Pressing Space or Enter advances one line at a time.
- [ ] Pressing the key again does not skip the next line.
- [ ] Text appears with typewriter effect by default.
- [ ] With `prefers-reduced-motion: reduce`, text appears instantly.
- [ ] The speaker portrait is lit when speaking and dimmed when not.
- [ ] The correct character portrait matches who is talking.
- [ ] Choice buttons are easy to read and respond to selection.
- [ ] Phone messages look like a phone screen and are readable.

## Audio

- [ ] Music starts after the title screen.
- [ ] Music changes between scenes.
- [ ] Mute button is visible and works.
- [ ] Mute state persists or is easy to toggle.
- [ ] Solved-puzzle sting respects mute state.

## Prologue gate puzzle

- [ ] The 10 queue items are visible.
- [ ] Clicking a queue item shows their details.
- [ ] Sliders update the decision map live.
- [ ] Math card shows the selected person's score calculation.
- [ ] Counter shows correct/total.
- [ ] A valid solution exists and is discoverable.
- [ ] Solving the puzzle plays the sting and reveals "Open the gate".

## Chapter 1 records puzzle

- [ ] All 8 records are visible.
- [ ] Each record can be toggled between Kept and Removed.
- [ ] "What the model learns" panel updates live.
- [ ] Counter shows correct/total.
- [ ] Removing all biased records solves the puzzle.
- [ ] Solving reveals "Continue".

## Continuity

- [ ] End of prologue card has a Continue button to Chapter 1.
- [ ] Chapter 1 intro plays after Continue.
- [ ] Chapter 1 outro leads to Chapter 1 end card.
- [ ] "Play again" returns to title screen.

## Mobile / responsive

- [ ] Game is playable in phone landscape.
- [ ] No text is cut off.
- [ ] Buttons are large enough to tap.
- [ ] Decision map and records list are scrollable if needed.

## Console / network

- [ ] No JavaScript errors in the console during playthrough.
- [ ] No 404 errors for referenced assets.
- [ ] Missing portraits fall back to initials, not broken images.
