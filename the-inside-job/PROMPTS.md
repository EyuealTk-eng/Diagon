# The Inside Job: shot prompts

Part 1 of the pipeline. Each prompt is complete on its own, so you can paste it as is. The style block, character sheets and framing line are word for word the same everywhere they appear; if you change one, change it in every prompt.

**How to use them**

1. Generate the reference sheet below and pick the best result. Attach it as the character or image reference for every shot, and open the image prompt with: Use the attached character sheet for faces, markings, ink line and paint texture. This does more for consistency than any wording.
2. For each shot, generate the still from the **Image** prompt, then animate that still with the **Motion** prompt (image-to-video, 1080x1920 or the closest 9:16 size).
3. Save each clip under the file name shown, in `clips/`. A 5 s clip covers every slot. Shot 7 needs 5.5 s and is slowed by about 10% if you give it 5.
4. Run `npm install` once (FFmpeg must be on your PATH), then `node assemble-short.mjs`. If a clip's action starts late, set that shot's `in` value in `timeline.mjs` to skip its head.

Besides the reference sheet, attach one finished still as a second reference. It keeps the sets and scale consistent between shots:

| Shots | Second reference | What it carries over |
| --- | --- | --- |
| 2, 3, 7 | shot 1's still | the bakery, sign, moon and lanterns |
| 5, 8A, 8B, 8C | shot 6's still | cat and raccoon at the right relative size. Say in the prompt that it is a different place, or the whole setting gets copied |
| 1, 6 | shot 4's still | paint texture and palette |

For a 16:9 version, change "Vertical 9:16" to "Horizontal 16:9" in each image prompt and use `--16x9`.

Do not ask the generator for snow-heavy air or on-screen text. The script adds foreground snow, grade, shake and captions so they match across all shots.

**Negative prompt** (same for every shot). If your tool has no negative field, add this to the end of the image prompt after the word "Avoid:".
Shots 1, 2, 3 and 7 may show the bakery sign, so allow that lettering there.

```text
3D render, CGI, photorealism, flat vector art, geometric shapes, smooth digital gradients, plastic shading, daylight, neon colors, extra limbs, extra tails, duplicate characters, changed markings, captions, subtitles, watermark, logo, border
```

## Reference sheet (make this first)

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

MOUSE BAKER: tiny round field mouse who reaches the cat's elbow. Warm grey-brown fur, large pink-lined ears, big dark eyes, thin pink tail. Tall floppy white chef hat and a white apron dusted with flour.

DONUT: one giant ring donut as wide as the raccoon's chest, golden dough, glossy pink frosting, scattered rainbow sprinkles.

SCENE: Character reference sheet on plain warm-grey paper. The raccoon, the guard cat and the mouse baker stand side by side at correct relative size, each shown full body in front view, side view and back view, with one row of head close-ups: raccoon grinning, cat glaring, cat smirking, baker panicking. The donut sits beside them at true scale. Even neutral light, no background scenery, no lettering.
```

## 1. Bakery, midnight

`0:00 – 0:01` · save as `clips/01.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

BAKERY: small two-storey timber bakery with a steep snow-loaded roof, crooked stone chimney with thin smoke, rounded amber-lit door on the left, wide amber display window on the right, hand-painted wooden sign above that reads "24H BAKERY".

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

SCENE: Wide static shot of the bakery alone in a snowy clearing at midnight. An oversized misty full moon hangs low behind the roofline. The raccoon crouches on the snowy ridge of the roof, a dark silhouette rimmed with moonlight against the moon's disc, ringed tail hanging clear of its body, only its amber eyes catching light. Amber light pours from the door and the display window, where one giant pink-frosted donut sits on a stand. Untouched blue snow in the foreground, black pines on both sides. No other characters.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
Locked camera. Snow drifts down, chimney smoke curls, window light flickers gently. The raccoon's tail gives one slow flick and its head lowers toward the window as it coils to jump.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: First second is used. The coil should be under way from the start.

## 2. The leap

`0:01 – 0:02` · save as `clips/02.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

BAKERY: small two-storey timber bakery with a steep snow-loaded roof, crooked stone chimney with thin smoke, rounded amber-lit door on the left, wide amber display window on the right, hand-painted wooden sign above that reads "24H BAKERY".

SCENE: Low-angle shot from the bakery yard looking up. The raccoon is at the start of a huge leap off the snowy roof edge, body stretched long, arms reaching forward, ringed tail streaming behind, crossing in front of the giant misty moon. Snow kicked loose from the roof hangs in the air. The top of the amber window glows at the lower right.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
The raccoon launches immediately, arcs high across the moon, hangs for a beat at the top, then dives toward the lower right and the glowing window, growing larger in frame. Camera tilts down slightly to follow. Loose roof snow trails after it.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: The whole arc has to fit in one second. Raise `speed` if the clip is slower.

## 3. Smash and grab

`0:02 – 0:06` · save as `clips/03.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

MOUSE BAKER: tiny round field mouse who reaches the cat's elbow. Warm grey-brown fur, large pink-lined ears, big dark eyes, thin pink tail. Tall floppy white chef hat and a white apron dusted with flour.

DONUT: one giant ring donut as wide as the raccoon's chest, golden dough, glossy pink frosting, scattered rainbow sprinkles.

BAKERY: small two-storey timber bakery with a steep snow-loaded roof, crooked stone chimney with thin smoke, rounded amber-lit door on the left, wide amber display window on the right, hand-painted wooden sign above that reads "24H BAKERY".

SCENE: Eye-level shot in the snow just outside the bakery at the instant of the break-in. The display window on the right bursts outward in a spray of glass, flour and snow. The raccoon explodes out of it toward the camera, large in frame, hugging the giant donut to its chest with both arms, eyes wide with glee. Behind it on the left, in the open amber doorway, the tiny mouse baker throws both paws in the air, mouth open in a scream, clearly visible and not hidden by flour. The window display stand is empty. Nobody is on the roof. No cat in this scene.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
Glass is already flying on the first frame and a big white cloud of flour billows out of the broken window. 0 to 1.5 seconds: the raccoon sprints on its hind legs toward the right with the donut and leaves the frame on the right, kicking up snow. 1 to 2.5 seconds: the mouse baker scrambles out of the door after it and stumbles in the snow. 2.5 to 4 seconds: the baker stops center frame, hopping and waving both arms in panic, looking off to the right. Camera eases in on the baker.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: The crash must land on the cut. If it comes late, set `in` to the moment the glass breaks. Captions sit low in frame from 2.45 s to 5.6 s.

## 4. The guard cat wakes

`0:06 – 0:09` · save as `clips/04.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

SCENE: Close-up at floor level in the open timber doorway of a small bakery at night. The enormous guard cat sleeps on a worn mat on the threshold, lying down on all fours like a real cat, chin resting on its crossed forepaws, both eyes fully closed, filling most of the frame. Deep amber light from inside the bakery glows behind it, with soft shelves of bread out of focus. The near side of its face and shoulder is edged with cold blue moonlight from the snowy yard, snow drifted against the doorstep in the foreground. Its breath makes a small cloud. The gold tag rests on its paw.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
0 to 1 second: the cat sleeps, slow breath, flank rising and falling, small cloud of breath. At 1 second: one ear twitches and the gold tag swings. At 1.5 seconds: one eye cracks open, then both eyes snap wide and narrow into a hard, focused glare as the green-gold pupils shrink to slits. The sleepy smile drops into a stern frown. 2 to 3 seconds: the head lifts off the paws and the heavy shoulders rise and tense, ready to launch, eyes locked forward. After 3 seconds: hold the glare, breathing hard. Slow push-in on the eyes throughout.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: Tag jingle is at 7.15 s and the eyes snap at 7.5 s, which is 1.15 s and 1.5 s into this shot.

## 5. Aerial chase

`0:09 – 0:12` · save as `clips/05.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

DONUT: one giant ring donut as wide as the raccoon's chest, golden dough, glossy pink frosting, scattered rainbow sprinkles.

SCENE: High aerial view looking straight down on a wide field of crisp blue moonlit snow. A single dotted line of small paw prints winds up the middle of the frame between snow-capped pines that cast long blue shadows. Near the bottom, seen from directly above, the orange guard cat is at full gallop along the trail, front legs reaching, a fan of snow bursting behind it. Far ahead near the top, the tiny raccoon runs with the pink donut held over its head.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
Overhead camera tracks upward with the cat at high speed. The cat gallops in long bounding strides, each landing throwing up a burst of powder and leaving large prints over the small ones. It closes the gap to the raccoon quickly. In the last moment it gathers and springs, its shadow separating from its body on the snow.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: Footsteps run at eight per second. The spring should fall in the last 0.3 s.

## 6. The tackle

`0:12 – 0:17` · save as `clips/06.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

DONUT: one giant ring donut as wide as the raccoon's chest, golden dough, glossy pink frosting, scattered rainbow sprinkles.

SCENE: Side view at snow level in a moonlit clearing, a tall snow-laden pine and a deep snowdrift on the right. The guard cat leaps in from the left on a four-legged pounce, body stretched long, forepaws slamming into the raccoon, both off the ground, a huge plume of white snow erupting around them. The giant pink donut has just popped free and spins in the air above, clean and whole. The raccoon is knocked backward to the right, limbs flung wide, eyes bulging. Slapstick cartoon energy, nobody is hurt.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
Impact on the first frame: the snow burst grows into a huge white explosion that fills the frame. Camera tracks right. The donut spins up and sails out of the top left of frame toward the bakery. The raccoon tumbles through the air into the snowdrift under the pine and snow drops from the branches on top of it. The powder clears to show the cat planted in a wide, low stance, glaring. The raccoon's head pops out, snarls once, meets the cat's stare, then sinks slowly back behind the drift until only its ears show.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: Impact must land on the cut. If it comes late, set `in` to the frame of contact.

## 7. The reward

`0:17 – 0:22.5` · save as `clips/07.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

MOUSE BAKER: tiny round field mouse who reaches the cat's elbow. Warm grey-brown fur, large pink-lined ears, big dark eyes, thin pink tail. Tall floppy white chef hat and a white apron dusted with flour.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

BASKET: huge round wicker basket with a tall arched handle and red gingham cloth, overflowing with whole pink salmon, golden croissants and crusty loaves.

DONUT: one giant ring donut as wide as the raccoon's chest, golden dough, glossy pink frosting, scattered rainbow sprinkles.

BAKERY: small two-storey timber bakery with a steep snow-loaded roof, crooked stone chimney with thin smoke, rounded amber-lit door on the left, wide amber display window on the right, hand-painted wooden sign above that reads "24H BAKERY".

SCENE: Warm medium shot in front of the bakery, amber window light flooding the snow. The huge guard cat sits upright and proud on the left, chest out, gold tag shining. The tiny mouse baker stands on the right hugging the giant donut with happy tears in its eyes. Between them sits the overflowing wicker basket, nearly as tall as the baker.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
The baker squeezes the donut in relief, sets it down, then pushes the basket across the snow to the cat with both paws and gives a small grateful bow. The cat accepts with a dignified nod. As the baker turns away, the cat's eyes slide left, then right. It hooks one paw through the basket handle, and a sly half-smile creeps up one side of its face. Camera pushes in slowly on the cat.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: Side-eye falls around 20.5 to 21.5 s, which is 3.5 s to 4.5 s into this shot.

## 8. The inside job

`0:22.5 – 0:32` · three camera set-ups

Most image-to-video tools cannot cut between angles from one still, so this shot is written as three prompts. Save them as `08a.mp4`, `08b.mp4` and `08c.mp4` and the script cuts them together. If your tool does multi-shot video, you can deliver one 9.5 s clip as `08.mp4` instead, with cuts at 4.5 s and 6.9 s.

### 8A. Over the log

`0:22.5 – 0:27` · save as `clips/08a.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

BASKET: huge round wicker basket with a tall arched handle and red gingham cloth, overflowing with whole pink salmon, golden croissants and crusty loaves.

SCENE: Dark snowy forest behind the town, tall black pines closing in, thin blue moonlight between the trunks. A fallen snow-covered log lies across the lower left. The guard cat is in mid-hop over the log with the basket handle in its teeth, basket swinging. On the right the raccoon waits against a tree with folded arms and a knowing grin. A very faint amber glow shows far off between the trees.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
The cat clears the log, lands softly and sets the basket down in the middle of the frame. The raccoon steps forward rubbing its paws. They sit on either side of the basket and dig in together, the cat tearing into salmon, the raccoon into a croissant, crumbs and steam in the cold air. Camera drifts in slowly.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: Landing is best around 23.3 s, 0.8 s into this shot.

### 8B. Wide from behind

`0:27 – 0:29.4` · save as `clips/08b.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

BASKET: huge round wicker basket with a tall arched handle and red gingham cloth, overflowing with whole pink salmon, golden croissants and crusty loaves.

SCENE: Very wide shot from behind. The guard cat and the raccoon sit side by side on the crest of a snowy hill, small in the lower middle of the frame, seen entirely from the back as dark shapes rimmed with moonlight, the half-empty basket between them. Far below in the misty valley, one tiny timber bakery glows amber, the only warm light in an enormous slate-blue night under the misty moon.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
Nearly still. Snow falls, the two tails sway slowly in step, the distant window flickers. Camera eases back a little.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: No faces. Their silhouettes have to read at phone size.

### 8C. Matching smirks

`0:29.4 – 0:32` · save as `clips/08c.mp4`

**Image**

```text
Frame from a hand-drawn 2D animated short, classic theatrical cel animation with a winter storybook feel. Expressive charcoal ink outlines with uneven line weight and a slight pencil wobble. Flat painted characters with a single soft shadow tone. Textured gouache and watercolor backgrounds with visible brush grain and paper tooth. Cold moonlit slate-blue night, from #0d1a2e in the deepest shadows to #49719c on lit snow, against warm amber #ffaa3b lantern and window light that falls on the snow in soft pools. Misty air, light snowfall, a faint glow around every lamp.

GUARD CAT: enormous, powerfully muscled orange tabby built like a bulldog, massive chest, thick neck, bulging shoulders and forelegs, narrow waist, solid muscle and not fat. Burnt-orange fur with dark rust stripes, cream chest and muzzle, square jaw, thin old scar across the bridge of the nose, green-gold eyes. Wide red leather collar with one round gold tag. No other clothing.

RACCOON: lean, scruffy street raccoon, half the cat's height. Slate-grey fur, pale cream muzzle and brow stripes, crisp black bandit mask across the eyes, bushy tail with five charcoal rings, small notch torn from the left ear, narrow amber eyes, crooked grin. No clothing.

SCENE: Tight close-up of two partners in crime, the big guard cat on the left and the smaller raccoon on the right, heads and shoulders, filling most of the frame, side by side deep in a dark blue snowy forest, soft trunks behind them, no buildings in sight. They have turned their heads toward each other in three-quarter view and their eyes meet. Both wear the same scheming, one-sided smirk, each with one eyebrow raised, matching expressions. A croissant crumb on the cat's chin. Faint amber light catches the inner edges of their faces, cold moonlight the outer edges. Both faces fully visible at a similar height.

Vertical 9:16 composition. Faces and key action stay in the middle 65% of the width and above the bottom quarter of the frame, which is left as quiet snow or shadow. One single full-frame scene, not a character sheet.
```

**Motion**

```text
The clip ends on the supplied picture. It starts with both characters facing the camera with blank poker faces and holds for half a second. By 1 second they have turned their heads toward each other at the same speed, their eyes meet, and the same one-sided smirk spreads across both faces at once as one eyebrow each goes up. Hold the supplied pose to the end.

Hand-drawn 2D animation on twos, strong poses, squash and stretch, painted background holds still. Keep every character's markings, proportions and colors exactly as in the first frame. Ink outlines stay charcoal and textured. No morphing, no added characters, no text, no camera cut.
```

Timing: This still is the last frame, so attach it as the end frame and leave the start frame empty. If your tool only takes a start frame, use it there and ask for a slow blink and a growing smirk instead. The smirks should be complete by 30.5 s. Caption sits low in frame from 29.7 s to 31.7 s.
