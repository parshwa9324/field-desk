# Field Desk

A phone app for the person who hands out head cameras in a workshop: consent, cameras, video, pay. It never waits for the network and catches up later.

Try to break it: https://parshwa9324.github.io/work/field-desk.html
Cut the line. Kill the app. Break a card. Press Pay three times.

## Five promises

1. No video is lost. A card is emptied only when the office has the whole file and its fingerprint is right.
2. Nobody is paid twice or too little. Pay follows the hours worked, not the files that survived.
3. No camera without a yes.
4. When a person takes the yes back, the video is deleted on the card and in the office. The hours are still paid.
5. When one camera is with two people at the same time, the office is told, in whatever order the notes arrive.

## How it works

- **Written down first, sent later.** A tap and what it changes are saved on the phone in one write. If the app dies, it starts again from there.
- **Every note has a number.** When an answer gets lost, the phone asks again. The office gives the same answer and does nothing twice.
- **One set of rules.** The same function runs on the phone and in the office, so the phone can say no without a network.

`engine.js` holds the phone, the office and the rules (143 lines, no libraries). `storm.js` plays one bad day made by chance: two phones, lost questions, lost answers, damaged pieces, and an app that dies at any moment. `page/` is the demo.

## Test

```
node test.mjs 1000
```

It plays the days and checks the five promises after every step. My last long run: 20,000 days, 52,506 shifts, the app died 129,960 times, 89,757 questions or answers got lost, 0 broken days.

Then it puts ten known mistakes into the engine, one at a time (a new payment number at every tap, a card emptied too early, a break that is paid, ...). A test that doesn't notice them is worth nothing. All ten are noticed, the slowest on day 26.

## Where it is weak

- One browser plays both sides, and the videos are small stand-ins. People, hours and pay are invented.
- A phone that is lost before it could send takes its last notes with it. The cards are still there.
- Cards that go by road need a bag number, so that a missing one is noticed. That is not built.
- No sign-in and no roles.
- No real site lead has used it. That is where the next mistakes are.

Built with Claude Code. The type is Anek, one family for all three scripts, under the Open Font License (`page/fonts/OFL.txt`).
