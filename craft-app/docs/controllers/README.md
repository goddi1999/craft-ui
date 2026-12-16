# Controller models

How the PlayStation 5 and Xbox One controllers in this repo were built from pictures: as code, in millimetres, without a 3D program, a downloaded model or a scan.

## What it does

Each controller is one parametric three.js model. A file of measurements drives the 3D view, the film, the take-apart view and the 2D blueprint sheet, so they cannot disagree. This page explains where the measurements came from, how far to trust them, and how to repeat the process for another object.

| | PlayStation 5 | Xbox One |
| --- | --- | --- |
| Component | [`controller-blueprint`](../../src/components/ui/controller-blueprint) | [`xbox-controller`](../../src/components/ui/xbox-controller) |
| Measurements | [`dimensions.ts`](../../src/components/ui/controller-blueprint/geometry/dimensions.ts) | [`dimensions.ts`](../../src/components/ui/xbox-controller/geometry/dimensions.ts) |
| Page | `/examples/controller-blueprint` | `/examples/xbox-controller` |

## Setup

Node 20.19 or later, from `craft-app/`:

```bash
npm install
```

## Usage

Look at the models:

```bash
npm run dev
```

After changing anything in a `geometry/` folder, draw the 2D views again:

```bash
node scripts/generate-controller-drawings.mjs xbox-controller
```

It prints the corner, width and height of every view in mm. That is also the quickest check of the overall size:

```
front       -76.5 -45.7 153 102.1 30 kB
top         -76.5 -36.8 153 63.6 27 kB
left        -36.8 -45.7 63.6 102.1 21 kB
```

## Output layout

Both components have the same folders:

```
geometry/
  dimensions.ts     every measurement, in mm
  body.ts           the shell, lofted through cross-sections
  shapes.ts         small tools: plate, loft, cord, turned profile
  parts.ts          buildController(): every part in its place
drawings/
  views.data.ts     generated 2D views, never edited by hand
  annotations.ts    dimension lines and labels
stage/
  film.ts           camera positions over time
  materials.ts      plastics, gloss, softboxes
  textures.ts       grip texture and lettering, drawn on a canvas
  create-stage.ts   scene, camera and render loop
```

## The process

```
pictures → read positions in pixels → convert to mm → cross-sections → shell
        → parts placed on the shell → 2D views from the model → compare → correct
```

### 1. Give each picture one job

No single picture is enough. What counts is having one flat front view, one side view, and photos for the surfaces.

**PlayStation 5**

| Picture | Used for |
| --- | --- |
| [White technical sheet on black](https://pin.it/4fB942bMJ) | The main source. Front, rear and side views **with printed sizes**: 160 × 106 × 61 mm, stick ø 18, button ø 10 |
| [Line drawing, front](https://pin.it/4pIuv93cS) | Outline, seams, button positions |
| [Wireframe, front](https://pin.it/4UbKKdeUg) | How the surface curves between the outlines |
| [Blue blueprint poster](https://pin.it/3ytaBCuxD) | Top, bottom and side views, order of the inner parts, look of the sheet |
| [10 second film](https://pin.it/1hv4XAM20) | Materials, light bars, camera moves and cuts |

**Xbox One**

| Picture | Used for |
| --- | --- |
| [Button map with a clean line drawing](https://pin.it/Hwt4keikL) | The main source: outline, sticks, d-pad, buttons |
| [Front view with labels](https://pin.it/3dCsVXEzl) | Check of the front, colours of A, B, X and Y |
| [Dark photo of the Xbox One controller](https://pin.it/2EmIImh88) | Panel around the guide button, glossy parts, colours |
| [Three-quarter photo](https://pin.it/4kjgqA4f1) | Volume of the grips, final camera position |
| [Exploded photo](https://pin.it/2Z8BMnqrn) | Order and shape of the inner parts |
| [Close-up film](https://pin.it/cviXHdo2J) | Light running along the edges, cuts |
| [Blue blueprint](https://pin.it/6ZJ6Dytku) | Layout of the sheet and the view angles |
| [Part layout](https://pin.it/46gTY2uCo) | Style of the part drawings only; it shows an Xbox 360 |

### 2. Turn pixels into millimetres

1. Enlarge the flattest front view. Perspective photos are not measured: near parts look too large in them.
2. Find one size you know. For the Xbox front view that is the width of 153 mm, which covered about 1193 px, so 1 mm is about 7.8 px.
3. Read the pixel position of every feature, subtract the middle of the controller and divide by the scale.
4. Write the result into `dimensions.ts`. Only the right half of the shell is written down, the left half is its mirror.

To show the arithmetic with rounded numbers: a stick centre 158 px right of the middle and 39 px below it is at `158 / 7.8 = 20.3` and `-39 / 7.8 = -5`. That is the Xbox right stick, `[20.3, -5]`.

### 3. Build the shell from cross-sections

The shell is the hard part, because it has no simple shape. It is described by 16 slices ("stations") from the middle of the body, over the shoulder, to the tip of the grip. Each slice says:

- `outer`, `inner`: where it starts and ends in the front view. **Read from the picture.**
- `front`, `back`, `edge`: how deep it is, and where the two halves meet. **Estimated from side views and shading.**
- `square`: how boxy it is. 2 is an ellipse, higher is flatter.

`body.ts` joins the slices into a smooth surface. If the outline is wrong, one number in one slice is wrong, so corrections stay local.

### 4. Place parts on the surface

Buttons, seams and sticks are given as front-view positions. The code finds the depth of the shell at that point, so a part sits on the curve instead of floating or sinking. Sticks and rims are turned profiles, flat buttons are plates with a rounded edge, and triggers are lofts like the shell.

### 5. Draw the 2D sheet from the 3D model

The generator looks at the model from each side without perspective, decides which part is in front at every point, and turns the borders into lines. The blueprint is therefore a projection of the model. Nobody draws it separately.

### 6. Compare and correct

This step gives most of the accuracy. Render the model from the same side as the reference, lay both on top of each other, note the largest difference, change one number and repeat. Typical findings were an outline a few millimetres off at the shoulder, a buried socket, a grip tip that was too flat, and the shell showing through a stick dish.

### 7. Materials and film

Plastic looks right because of the light. Large soft light panels give the long reflections, and a fine bump texture breaks them up on the grips.

For the film, the video is split into frames. From those you read the cuts and, at several moments per shot, where the camera stands. Each becomes a line in `film.ts`:

```ts
{ at: 6.53, target: [0, 8.6, 5], turn: 1, lift: 0, roll: 0, height: 122 }
```

`height` is how many mm of the scene fit in the picture. The code moves smoothly between those lines.

## Do you need a vision model?

**Something has to look at the pictures**: you, or an AI assistant that can read images. Here the assistant (Claude) did it: it viewed enlarged crops, read positions, wrote the numbers and compared renders. The measuring and drawing were done by ordinary scripts.

**No special image-to-3D model was used.** No depth estimation, photogrammetry or mesh generator. Which route fits depends on the object:

| You have | Good route | What you get |
| --- | --- | --- |
| A flat drawing with sizes | This process | Clean parts, exact edges, small code |
| One ordinary photo | This process plus one known size; or an image-to-3D model | The back and the depth are guesses either way |
| A video around a real object | Photogrammetry or Gaussian splatting | True shape, but one fused surface without separate parts |
| An organic shape, such as a figure or a face | Image-to-3D model or sculpting | Quick shape, needs cleaning up |
| The manufacturer's CAD file | Use it, if the licence allows | The real thing |

A generated mesh is faster to get, but its buttons are melted into the body. It cannot be taken apart, recoloured by part or turned into a clean drawing, which is why it was not used here.

## Repeat it for another object

Ask for these in order, and check each result before the next one:

1. *"Here are my pictures. Tell me which one is the flattest front view, which shows the side, and what is missing."*
2. *"The object is 153 mm wide. Read the positions of all parts in the front view and list them in mm."*
3. *"Write them in one dimensions file. Mark which are read and which are estimated."*
4. *"Build the body from cross-sections, render the front view and put it on top of the reference."*
5. *"Name the three largest differences, correct them, and compare again."* Repeat until nothing stands out.
6. *"Now add the parts, then materials and light, then the camera."*

Shape first, light last. Good light hides a wrong shape, and you will notice it only when you turn the model.

## Design decisions

- **Code instead of a model file.** Parts can be recoloured, taken apart and drawn in 2D, and a size is changed in one place.
- **Millimetres everywhere.** Any number can be held against a ruler or a data sheet.
- **Generated drawings are committed.** The page shows the 2D sheet without loading three.js. Drawing all 13 views took 4 to 5 seconds per controller (2026-12-15, on the development Mac).
- **No logos.** Both controllers carry neutral signs.

## Known limitations

Size of the model compared with the sizes printed on the reference sheet:

| PlayStation 5 | Reference | Model |
| --- | --- | --- |
| Width | 160 mm | 160 mm |
| Height | 106 mm | 103.1 mm |
| Depth | 61 mm | 63.9 mm |

- **The Xbox size is not from a reference.** Its pictures print no measurements. The width of 153 mm was taken from general knowledge, and everything else is scaled from it.
- **Depth is less certain than the front view**, for both controllers.
- **Inner parts are plausible, not measured.** They follow the exploded pictures.
- "Accurate" means it matches the pictures. It was not checked against a real controller, CAD data or a scan, so do not use it to make parts that must fit.

## Development

| To change | Edit | Then |
| --- | --- | --- |
| A size or position | `geometry/dimensions.ts` | Draw the views again |
| A part | `geometry/parts.ts` | Draw the views again |
| A colour or surface | `stage/materials.ts` | – |
| The film | `stage/film.ts` | – |
| A label on the sheet | `drawings/annotations.ts` | – |

For a third controller, copy one of the component folders, replace `dimensions.ts`, and add its views to `COMPONENTS` in [`generate-controller-drawings.mjs`](../../scripts/generate-controller-drawings.mjs).

If you own the controller, a caliper beats every step above: measure the width, the depth at three places and the stick positions, and put those numbers in first.
