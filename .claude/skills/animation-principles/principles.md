# The 12 principles

Source: Frank Thomas and Ollie Johnston, _The Illusion of Life_ (1981), as explained in StudioBinder's [The 12 Principles of Animation](https://www.youtube.com/watch?v=tYc1yUt0IeA). Times like `2:40` point into that video.

Amounts marked † are starting points, not from the video. Frames are at 24 fps (1 frame ≈ 42 ms). Tune by eye.

They do four jobs:

| Job | Principles |
| --- | --- |
| Make it clear | 3 Staging, 2 Anticipation, 8 Secondary action |
| Make it physical | 1 Squash and stretch, 5 Follow through, 6 Slow in/out, 7 Arcs, 9 Timing |
| Make it felt | 10 Exaggeration, 12 Appeal |
| How you work | 4 Straight ahead / pose to pose, 11 Solid drawing |

## 1. Squash and stretch · 2:40

Shape changes show mass and material. The more it deforms, the softer it is. What grows on one axis shrinks on the others, so the volume stays the same.

- **In the video:** the dwarfs' faces in _Snow White_ squash and stretch as they react, so they look harmless. Living flesh always changes shape when it moves, even on a bony body.
- **2D:** scale around the contact point, not the middle. Stretch along the direction of travel. In a face, cheeks and jaw follow the mouth.
- **3D:** `y = s`, `x = z = 1/√s`. Use shape keys or a lattice for bodies; scaling a parent shears its rotated children.
- **Type and logos:** on impact only, then back to the exact shape.
- **Amount†:** stone 0 %, hard plastic 3–5 %, body 10–20 %, rubber 30–50 %. Full squash lasts 1–2 frames.
- **Fails when:** stretched at the top of a jump, where it is slow. Stretch belongs to speed. It should be round again just before the contact or at the top.

## 2. Anticipation · 4:21

A move before the move, usually the opposite way. It prepares the viewer and stores the energy.

- **In the video:** two balls rise; one dips first, and only that one seems to jump by itself. Gaston's huge wind-up promises a hard punch. Yao pulls his mouth back before he bites the pole.
- **2D:** pull back 10–20 %† of the travel. A look or a blink towards the target also works.
- **3D:** the weight moves first: hips down and back, then the chest, then the arm.
- **Camera and graphics:** a small push the wrong way before a whip; a letter that leans back before it flies off.
- **Amount†:** 4–8 frames, 12 or more for something heavy. The bigger the wind-up, the bigger the action it promises.
- **Fails when:** the action is smaller than its wind-up. Leave it out on purpose for a surprise, or when an outside force moves the object: a hit ball does not prepare.

## 3. Staging · 5:55

Pose, frame, light, colour and set all say the one idea.

- **In the video:** Lampwick's transformation stays in the middle of the frame, so the eye never searches. Bob's office says "joyless" through a red DENIED stamp, his slump and grey colours, in two shots.
- **2D:** one thing moves at a time. Space around the silhouette: an arm in front of the chest is invisible, an arm beside it is not.
- **3D:** choose the camera before you animate, and pose for that camera. Wide for actions, close for expressions.
- **Across cuts:** put the next point of interest where the eye already is.
- **Fails when:** two movements compete, or a background loop is faster than the subject.

## 4. Straight ahead and pose to pose · 9:21

Two ways to work. Straight ahead goes frame by frame and finds its own end. Pose to pose sets the important poses, then fills in.

- **In the video:** two walking figures, the first drawn in order, the second from its outer poses inwards. Fire and panic suit the first, acting with several beats the second.
- **2D:** hold the keys, then breakdowns, then in-betweens.
- **3D:** block in stepped keys, then change to curves. Simulations are straight ahead.
- **Together:** body pose to pose, then hair, cloth and tail straight ahead on top.
- **Fails when:** curves are smoothed before the poses are right. Smooth in-betweens hide weak poses.

## 5. Follow through and overlapping action · 10:50

Not everything starts or stops together. Four ideas in one:

| Term | Meaning |
| --- | --- |
| Follow through | loose parts go on after the body has stopped |
| Drag | loose parts start after the body has started |
| Overlap | parts of one body move at different rates |
| Moving hold | even at rest, something breathes, blinks or shifts |

- **In the video:** in live-action research, a man's trouser legs come down after his feet. The Genie's feather still goes one way while his head already goes the other. Peter Pan jumps: torso, then arms, then legs.
- **2D:** parent, child, grandchild: the same movement, 2–3 frames† later each, with the tip turning the most.
- **3D:** offset the keys down the chain from the hips outwards, or use spring bones.
- **Graphics:** lines, shadows and labels arrive 2–4 frames† after the shape they belong to.
- **Amount†:** settle in 8–16 frames with 1–2 visible swings. Light parts swing faster, long parts slower.
- **Fails when:** the offset is equal everywhere and reads as a wave, or the settle is longer than the action.

## 6. Slow in and slow out · 13:30

Things need time to gain and lose speed. More drawings near the ends, fewer in the middle.

- **In the video:** four balls cross the same distance with four speed graphs, from a flat top to a sharp peak. The distance and the time are the same; the character is not. The bouncing ball has its drawings close together at the top and far apart near the ground.
- **2D and 3D:** an S-curve in the value graph is a hill in the speed graph. Judge the hill: its peak is where the energy is. Move the peak early for a snap, late for effort.
- **Fails when:** every key has the same default ease, so everything moves like syrup; or the ball eases into the floor.

## 7. Arcs · 14:36

Living things turn around joints, so they travel in curves.

- **In the video:** a bouncing ball draws its path while two dots show x and y apart: x is even, y goes up and down. The arc comes from the two together. Dawson's head moves in small arcs even while he only talks.
- **2D:** draw the path of the hand, nose or centre. Give x and y different easing, or use a motion path.
- **3D:** rotate the joints instead of moving the hand straight. In a head turn the chin dips in the middle. Rotate with quaternions.
- **Fails when:** one frame sits off the curve, which reads as a twitch. Straight lines are right for machines, punches at full reach and falling.

## 8. Secondary action · 15:35

A second movement that supports the main one and says how or why.

- **In the video:** Mima runs and her arms pump hard; her double hardly moves her arms, so running costs her nothing and she is frightening. Anastasia plays with her hair while she lies, and her hands never cross her face.
- **2D and 3D:** ask "what else would it do in this mood?" Tap, fidget, look away, adjust the hat.
- **Not the same as overlap:** overlap is physics and happens by itself; a secondary action is a choice.
- **Fails when:** it is larger, faster or brighter than the main action, or happens on the same frame. Put it before or after the main beat.

## 9. Timing · 17:21

The number of frames decides weight, size and mood. The same poses with other timing are another story.

- **In the video:** Jack reaches out slowly, over dozens of frames: curious. He shakes his head in a few: dazed. Hobie in _Across the Spider-Verse_ has his body on twos and threes, his jacket on fours and his guitar on sixes: a person who follows no rule.
- **Ones, twos, threes:** a new drawing every 1, 2 or 3 frames. The video calls twos better for faster action. Common practice is the other way round: ones for fast moves and moves with the camera, twos for normal acting, threes and fours for a graphic look.
- **3D on twos:** step the character, keep the camera on ones.
- **Amount†:** blink 5–7 frames, snap 3–5, normal gesture 10–16, heavy start 16–24. Hold a pose at least 8 frames so it can be read.
- **Weight:** a fall takes `√(2h/g)`. A drop of twice the height takes 1.4 times as long, not twice.
- **Fails when:** all beats are equally long. Contrast makes rhythm: fast, hold, fast.

## 10. Exaggeration · 19:45

Not less real: more convincing. Push what matters.

- **In the video:** Timon and Pumbaa cry with huge mouths and flying tears, so the sadness reads in a wide shot. Bambi's legs are too long and clumsy, but his anatomy is right.
- **2D and 3D:** push the line of action, the gap between poses, or the hold. One of them, not all.
- **Scale:** the smaller it is on screen, the more it needs.
- **Fails when:** everything is pushed by the same amount, so nothing stands out.

## 11. Solid drawing · 21:40

It has weight, depth and balance, from every side.

- **In the video:** a lamp moves around a ball, and its shading makes the circle a sphere. Disney animators keep a small 3D model (a maquette) beside them for angles that are hard to draw from memory. A perfectly symmetrical Mickey is the warning.
- **2D:** build from boxes and balls, overlap shapes, change size with depth. Light from one side, and keep it there.
- **3D:** the computer gives volume, not balance. Keep the centre of mass over the feet, or let it fall. Put pivots where the joints are; something standing on the floor tips over its edge, not its centre. Look at it from two other angles.
- **Twinning:** left and right must not do the same thing on the same frame. Change angle, height or time by 2–3 frames†.
- **Fails when:** feet slide, parts cut through each other, or the pose is a mirror image.

## 12. Appeal · 23:30

Animation's charisma: you want to look at it. Villains need it too.

- **In the video:** a circle, a triangle and a square become three people when they get faces. Dumbo has the large eyes and round shapes of a baby. Mickey can be recognised by two circles. Anton Ego is thin, angular and tall like his judgement.
- **2D and 3D:** simple shapes with one clear theme: round is friendly, square is steady, pointed is dangerous. Mix big, medium and small instead of equal sizes.
- **Motion has it too:** a clear pose, a clean path, a confident hold.
- **Fails when:** details replace design. If the silhouette is not recognised at 32 px, simplify.
