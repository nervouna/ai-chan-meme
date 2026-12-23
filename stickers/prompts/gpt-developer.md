# GPT-chan developer expressions

The built-in `image_gen` tool generated eight square stickers on opaque white backgrounds. Each initial call used the shared paragraph, a blank line, and one pose paragraph. The monitor received one additional edit.

All eight calls used [thumbs up](../gpt/gpt-thumbsup.png) followed by [doubt](../gpt/gpt-doubt.png). Coffee, passed, and micdrop also used [innocent](../../assets/s/gpt-innocent.jpg) as the third reference. Micdrop used [flop](../../assets/s/gpt-flop.jpg) as the fourth. These drawings belong to the same set. See [design credits](../../README.md#art-and-license) and [CC BY-NC-SA 4.0](../../LICENSE-ART.md).

## Shared paragraph

```text
Use case: illustration-story. Create a single finished GPT-chan chat sticker, 1254 × 1254 square PNG on an opaque pure white background. The input images are all visual references of ONE character from this sticker set. Use the first two as the exact guide for her linework, colors, clothes and proportions, and any extra image for her seated or full-body proportions. Draw her in a fresh pose as if all were drawn by the same artist. Huge round head, compact body, thick clean dark plum silhouette with finer lavender details, bright high-key white and lilac palette, flat soft cel shading and faint cheek blush. Preserve the long wavy white hair and single curled forelock, two pale lavender ridged dragon horns curving upwards, pointed ears, white knot flower with a single tassel on viewer right, violet eyes, two small lilac dragon wings, white high-collar floral dress and long detached embroidered bell sleeves. Wholesome, fully clothed. Make the gesture and expression unmistakable at 200 px. Clean anatomy with a natural connection from each shoulder through bent elbow and sleeve cuff to a small rounded hand. Where visible, show exactly two hands, with the fingers clearly separated from cheeks, hair and props. Fill the square, keeping the curl, horns, accessories and props inside a slim white margin. One character only, plain pure white surround. No text, letters, numbers, speech balloons, watermarks, brand logos, frames, floor, room or caption area. Do not copy poses or symbols from the references.
```

## gpt-typing.png

```text
TYPING FURIOUSLY. A waist-up front view, leaning eagerly forward over a compact mechanical keyboard that stretches across the bottom foreground. We see the tops of neat rows of blank ivory keycaps with a few pale purple keys, foreshortened in perspective. Two distinct little hands type at opposite ends of the keyboard. One presses down on keys, one is slightly raised with fingers bent. A few bold golden tap sparks and short lavender motion strokes convey furious speed, never extra fingers or ghost hands. A fierce little determined V-brow, sparkling open violet eyes aimed down at the keys, tiny confident open grin. Keep both sleeves visibly attached to the wrists and away from the face. Just the keyboard, no screen.
```

## gpt-stare.png

```text
STARING AT THE MONITOR. In three-quarter view her gigantic face is on the upper left, leaning in way too close, eyes unblinking and wide with tiny violet pupils and a rectangular light reflection in each eye. Flat tiny parted mouth. A small desktop monitor is clearly visible at lower right, shown in three-quarter profile on a short stand, its blank pale mint screen turned towards her. A restrained cool cyan screen glow lights the front of her face from below. Her chin is almost level with the top of the monitor. Exaggerate the silent disbelieving stare at the display. Keep both eyes, mouth and the side tassel visible. Her hands can stay down out of frame. No keyboard, writing or interface on the screen.
```

### Monitor correction

The edit used the initial monitor sticker as its sole input.

```text
Use case: precise-object-edit. Image 1 is the exact finished GPT-chan sticker to correct. Make just one local correction in the bottom RIGHT corner. We are looking at the BACK of the monitor that she is gazing at. The broad mint rectangle we see should instead be a SOLID matte pale lavender-gray back casing, all one piece with the frame, a small row of six narrow dark purple ventilation slots angled along the top of the back, and the existing support stand naturally attached to the center of that opaque back casing. Remove the glowing rectangle and its inner screen border from the back. The actual lit screen faces the character on the other side, so keep the original narrow soft cyan light spill on the girl's face and the rectangular glints in her eyes. Keep the monitor position, shape, size and angle. Keep the character identical: same stunned violet eyes, tiny mouth, horns, ears, curled forelock, ornament, wing, dress, colors and line weight. Same square framing, opaque pure white background. No text, numbers, logos or extra objects. One 1254 x 1254 square PNG.
```

## gpt-coffee.png

```text
RUNNING ON COFFEE. A waist-up portrait. Sleepy droopy half-lidded lavender eyes, a little tired smile and flushed cheeks. She hugs one comically large, plain pastel butter-yellow ceramic coffee mug to her chest with both small hands visibly wrapped around the sides, holding it just below her chin. The curved handle is visible on the right. Show the ellipse of rich dark coffee and two small soft spirals of warm steam curling up the side, clear of her face. She looks comforted, barely awake and completely attached to her coffee. Separate the cup rim from her cheeks with a small gap. No saucer, lettering or logo.
```

## gpt-buried.png

```text
BURIED IN CODE. A visual gag. A great chaotic mound of pale blue-white computer printouts fills the lower half of the sticker and rises up both sides of her face. She has sunk into the mound. Only her wide alarmed violet eyes, high eyebrows, bangs, hair ornament, curled forelock and two horns peek out above the top sheets. A lone blue sweat drop. Her mouth, body, hands and arms are fully hidden below the sheets. A couple of loose flying pages at the edges. Draw visible fanfold edges and tiny punched sprocket holes. Suggest rows of code solely by staggered thick solid lilac and muted turquoise horizontal dashes of different lengths, arranged with obvious indentation. Absolutely no actual letters, numbers, glyphs or readable text. Strong simple silhouettes, a clear window around both eyes.
```

## gpt-passed.png

```text
TESTS PASSED. A waist-up portrait bursting with pure relieved joy. Both eyes squeezed into happy upward arcs, huge open laughing smile, bright rosy cheeks. She hugs a single oversized solid bright emerald GREEN CHECK MARK to her chest with both arms. Its silhouette is a clearly legible standalone thick tick, short left stroke down into a low V and a long rising right stroke with rounded ends, outlined in dark plum to match the character. The check mark is freestanding, no circle, no box. Both little hands visibly curl over the outer edges, leaving the center of the tick legible. Its tall tip reaches beside her cheek, clear of her face. Two tiny golden sparkles. No other icons.
```

## gpt-surrender.png

```text
SURRENDER. Waist-up view. Slightly slumped shoulders and an adorably resigned little wobbly smile, eyebrows raised in the middle, eyelids drooping, one small blue teardrop on a cheek. She waves a white surrender flag high to the viewer’s LEFT of her face. The white flag is BLANK, clearly outlined in plum with a pale lavender fold shadow, flying outwards from the top of one slender wooden pole. Two short lilac motion strokes by the flapping fabric. Her one raised hand on the viewer’s left wraps around the middle of that pole in an obvious closed grip, thumb across the front, wrist visible above her cuff. Her other arm falls limp at her side. Keep the flag separate from horns, hair and face. No symbols on the flag.
```

## gpt-overheat.png

```text
OVERHEATED. A front view, waist-up. In a comic moment of mental overload, two unmistakable billowing cartoon steam clouds puff up from either side of her head just outside the horns. Outline the white puffs in purple, with a pair of little red heat squiggles near the temples. Leave room for the steam inside the frame. Her face is flushed warm coral from chin to forehead. Dazed, comically mismatched dizzy eyes with tiny unfocused violet pupils looking in different directions, gaping little round mouth. Both fists held near the chest, well clear of the face. Keep her alert, upright, and frazzled. No fire, smoke damage, cup or extra objects.
```

## gpt-micdrop.png

```text
COOL EXIT. Full-body chibi mid-stride walking confidently toward viewer right and a little away, with her huge head turned back over her shoulder to give us a cheeky confident toothy grin. She wears cool glossy opaque black sunglasses with two white diagonal glints. One little hand gives a casual two-finger V goodbye just outside the face, with an unbroken visible wrist emerging from her embroidered cuff. The other arm swings naturally by her side. A tiny golden glint by her sunglasses. Her long hair trails to viewer left, dress covers legs down to the ankles, one tiny lilac shoe lifted in a jaunty step. Show the turn and walking motion clearly. Fill the frame with a huge head and very small body, same proportions as the seated reference. No microphone or scenery.
```
