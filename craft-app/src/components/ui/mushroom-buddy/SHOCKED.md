# Shocked

A classic cartoon shock take for the mushroom buddy: `expression="shocked"`.

```tsx
<MushroomBuddy expression="shocked" replay={count} onShockEnd={() => setMood('happy')} />
```

- Changing `expression` to `shocked` plays the take once, then the buddy stays stunned.
- Changing `replay` plays it again, also in the middle of a take.
- `onShockEnd` is called when the take has played to its end, not when it is cut short.
- Any other `expression` cuts it short: the take lets go of its pose in 0.22 s.
- With reduced motion, or `animated={false}`, there is no take: only the stunned face (tall eyes,
  open mouth), and `onShockEnd` after 1.2 s.

## Brief

- **Idea:** it sees something it cannot believe.
- **Who moves:** a soft vinyl toy with a heavy head and a loose wool hat. Light, rubbery.
- **Mood:** comic horror, played big.
- **Medium:** three.js, 60 fps, 2.4 s.

## Principles

| Principle | What it does here |
| --- | --- |
| Staging | Eyes go one way, the body the other, so the line of the pose points at what it sees. |
| Timing | 0.4 s to wind up, 0.08 s to snap: the contrast is the shock. |
| Slow in and out | Self-moved parts ease both ways; the eyes fly home at full speed and hit the head. |
| Anticipation | It ducks and squeezes its eyes shut, the opposite of the extreme. |
| Squash and stretch | 12 % squash in the wind-up, 5 % stretch in the extreme, volume kept. |
| Exaggeration | The eyes leave the face on stalks and grow to three times their size. |
| Follow through and overlap | Arms start 0.02 s late and come home last; the hat lands after the body and jumps again when the eyes hit. |
| Secondary action | The pupils narrow to slits after the eyes have arrived. |
| Arcs | The hop and the flight of the hat are throws: slow at the top. |

Left out on purpose: straight-ahead simulation (every frame is a function of time), and appeal and
solid drawing, which belong to the character and are not changed.

## Timing chart

Seconds from the start. The amounts are added to the pose the buddy has anyway.

| Time | Pose | Why |
| --- | --- | --- |
| 0.00 – 0.18 | **Notice.** Freezes; the stunned face comes in, eyes 8 % larger, head up 3°. | A beat to see it before reacting. |
| 0.18 – 0.40 | **Wind-up.** Squash 12 %, head down 10°, bend forward 5°, arms in by 20°, eyes squeezed shut, mouth shut. | Anticipation: small and low before big and high. |
| 0.40 – 0.48 | **Hold** the wind-up, two frames of film. | Makes the snap feel strong. |
| 0.48 – 0.56 | **Snap.** Eyes shoot out on stalks to 118 %, mouth drops into a scream, body stretches 5 %, bends back 14° and slides back 0.2, overshooting by 15 %. Arms follow 0.02 s later, flung wide (+50°, 30 % longer). | The extreme, reached in 0.08 s. |
| 0.48 – 0.76 | **Hop** 0.1 high, legs split 24°; lands with a 4 % squash. | It is thrown off the ground. |
| 0.50 – 0.90 | **Hat** is thrown 0.36 up, tips back 12°, lands after the body. | Overlap: the loose part is late. |
| 0.56 – 0.80 | Settles from the overshoot; pupils narrow from round to slits. | Secondary action, after the main one. |
| 0.70 – 1.55 | **Moving hold.** Trembles at 13 Hz (eyes ±0.03, head ±1.2°, arms ±4°), fading to half; the eyes creep out to 106 %. | A held pose that is still alive. |
| 1.55 – 2.00 | **Body home**, eased both ways; mouth closes to the stunned one by 1.95. | It moves itself back. |
| 1.65 – 1.79 | **Eyes fly home**, accelerating, and hit the head. | Elastic: full speed into the contact. |
| 1.79 | **Impact.** Eyes splat 35 % larger, head knocked back 6°, hat jumps 0.12. | The hit has weight. |
| 1.62 – 2.12 | **Arms home**, last of the body. | Overlap. |
| 1.79 – 2.40 | Eyes, head and hat ring out and come to rest. | Nothing stops on the same frame. |
| 2.40 | **End.** `onShockEnd`. | |

## Files

- `motion/shock.ts`: the times, the amounts and `shockAt(seconds)`, a pure function of time.
- `motion/shock-take.ts`: plays it, starts it again and cuts it short without a jump.
- `model/pop-eyes.ts`: the stalks, the balls and the pupils, in the eye's own colour. Not drawn
  while the eyes are in.
- `motion/expressions.ts`: the stunned face of the mood.
