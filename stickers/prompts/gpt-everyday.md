# GPT-chan everyday expressions

The built-in `image_gen` tool generated each square PNG separately. Each initial call used the shared paragraph below, a blank line, then the corresponding pose paragraph. The originals are 1254 × 1254 pixels with an opaque background.

The first two reference images were [thumbs up](../gpt/gpt-thumbsup.png) and [doubt](../gpt/gpt-doubt.png), in that order. The flop call also received [exhausted](../gpt/gpt-exhausted.png) as the third reference. These earlier drawings come from the same pack. See [design credits](../../README.md#art-and-license) and the [CC BY-NC-SA 4.0 license](../../LICENSE-ART.md).

## Shared paragraph

```text
Use case: illustration-story. Make a single finished square GPT-chan chat sticker for the same pack, 1254 x 1254 PNG, opaque pure white background. The images are visual references for one character, her identity, proportions and drawing style. Draw a new pose in the same hand. Match the thick clean dark plum outside contour, fine lavender interior lines, light flat cel shading, soft blush and very high-key whites. The oversized round head dominates the frame. Preserve the curled white forelock and wavy white hair, exactly two pale lilac ridged upward-curving dragon horns, pointed elf ears, white knot-flower ornament with dangling white tassel on viewer right, lavender eyes, tiny lilac dragon wings, white high-neck floral dress with two knotted waist tassels and detached long embroidered bell sleeves. Cute, wholesome, modest, fully clothed. Big readable silhouette at 200 pixels. Keep the entire top curl, horns, hands and ornament within a slim clean white margin. One character only. No lettering, numbers, punctuation, icons, logos, watermarks, speech balloons, scenery, caption area, decorative border or drop shadow. No extras from reference poses.
```

## gpt-sheepish.png

```text
SHEEPISH. Waist-up portrait, large head, shoulders hunched up to her ears. She has just been caught making a wildly overconfident prediction. Both pupils guiltily dart all the way to the viewer's left, both brows slope up in the middle, lips stretched into an awkward crooked closed grin. One comically large glossy blue sweat bead at her temple. One hand reaches up behind her own head to rub the back of her neck, elbow sticking out. Her other arm hangs down. A very clear guilty side glance. No pointing or crossed arms.
```

### Raised hand correction

The first sheepish drawing was the sole input to one additional built-in `image_gen` edit. The original pose hid the fingers and merged the wrist with the cheek. The final sticker shows the fingers scratching the hair above the ear.

```text
Use case: precise-object-edit. Image 1 is the exact existing square chat sticker to correct. Preserve this drawing with one small localized anatomy fix on the viewer's LEFT, the character's own RIGHT arm.

Redraw the raised arm on the viewer's left so it reads immediately as her scratching the side of her head in sheepish embarrassment. The current sleeve ends in a mysterious flesh-colored patch at the jaw with no visible hand. Remove that entire patch. Restore the uninterrupted cheek outline and the pale lavender hair behind it. Show a clearly connected bent arm: from her right shoulder the upper arm goes outward to a low elbow, the forearm rises inside her embroidered white bell sleeve with its scalloped cuff facing UP, then a short narrow wrist and ONE small, clearly visible chibi hand emerge from the cuff. Show the back of the little hand with softly curled fingers, two fingertips gently scratching the OUTSIDE of the white hair just above her pointed ear, below the horn. The hand rests fully in front of the pale hair on the far left of the head. Leave a conspicuous strip of white hair between the hand and the edge of her face. No skin touches the cheek or jaw, no fingers near the eyes. Use the same fine plum contour, delicate coral knuckle lines and simple rounded chibi anatomy as the rest of the pack. Make the gesture clear even at 200 px.

Keep her guilty side glance, tilted head, awkward crooked smile, blush, single blue sweat bead, both horns and curled forelock, flower ornament and tassel, left arm on the viewer's right, dress, wings, proportions, line weight, coloring and framing exactly as in the source. Do not change the other side of the drawing. No new symbols, motion lines, text or logos. One square 1254 × 1254 PNG, same pure white opaque background and margins.
```

## gpt-peek.png

```text
PEEKING. She cautiously peeks around a clean narrow vertical lavender door jamb, just inside the LEFT side of the sticker. Tilt her head out to the right and stack two small hands at different heights with fingers curling visibly around the upright edge. Almost all of her round face and both horns show. Big attentive lavender eyes looking out to the right and a tiny round o mouth. Her body is concealed by the door apart from a glimpse of a sleeve, hair and one wing. Use the leftmost quarter for the blank white wall, a single slender vertical lavender edge, and let the big face fill the other three quarters. The edge and hands are well inside the frame. White background both sides.
```

## gpt-innocent.png

```text
PLAYING INNOCENT. Straight-on, symmetric full chibi seated portrait, exaggerated spotless good behavior. With an extremely upright posture she sits back on her heels in seiza, long white dress neatly covering folded legs. Both tiny hands placed very precisely palm down, one on each fabric-covered knee. Huge round sparkling violet eyes looking straight at us, eyebrows high, tiniest polite catlike closed smile. Two small yellow four-point glints near her face. Tiny seated body and enormous round head, filling the square vertically, wings tucked at the sides. No furniture, no halo.
```

## gpt-blush.png

```text
BLUSHING. Large waist-up portrait of shy delight just after being complimented. Her head ducks a little, eyes looking down and to one side under soft lashes, a timid happy closed smile. Give her an unmistakable broad rose-pink blush with diagonal hatch marks across BOTH cheeks and the bridge of her nose. Hold the small hands just below her chin, both index fingertips pointing horizontally inward and touching tip to tip, other fingers curled, in the classic fidgety shy pose. Her shoulders draw inward. No sweat bead or tears. No hearts.
```

## gpt-eyeroll.png

```text
EYE ROLL. Upper-body portrait. She folds both arms firmly across her chest, hands tucked under the opposite upper arms, embroidered sleeves visibly overlapping. Chin tilted up a little in comical exasperation. Both eyes are open, with the violet irises rolled HIGH up toward the top left, whites clearly visible beneath them. One raised brow, one low brow. Tiny sideways downturned mouth. The feeling is a deliberate theatrical eye roll at absurd bureaucracy. Keep the forehead clear, no sweat, no anger mark, no hand near face.
```

## gpt-watermelon.png

```text
SPECTATING. Upper-body portrait. She is peacefully enjoying the latest plot twist while mid-bite on one large bright coral-red crescent slice of watermelon with dark seeds, white pith, and curved striped green rind on the bottom. Hold the slice with both hands, one hand gripping each end just below her mouth. A small scalloped bite missing from the top of the slice, cheeks full, eyes wide and fascinated looking to the viewer's left, delighted and curious. Keep her eyes, cheeks and hair ornament fully visible. Only the fruit adds a vivid accent color. No other props.
```

## gpt-mischief.png

```text
MISCHIEVOUS GRIN. Big close waist-up portrait. Playful little trickster about to spring a harmless joke, leaning forward and cocking her head. Narrowed violet eyes with one eyebrow slyly raised, broad asymmetric open impish grin with a single tiny white triangular fang on the upper edge. Both little hands brought together with fingertips touching in a conspiratorial steeple low BELOW the chin. Leave the entire wicked smile fully visible, no hand over her mouth. One small golden glint beside the eye. Distinctly cheeky, conspiratorial energy.
```

## gpt-flop.png

```text
FLOPPED OVER. Full chibi, sprawled on her BACK on a pure white ground like a tiny starfish, completely giving up on work. High three-quarter overhead camera so we see her face, front of dress, both limp little arms stretched out to the sides and two tiny lavender shoes. Head toward upper left and feet toward lower right. Long dress neatly covers her legs to the ankles. Huge head, hair spread flat on the ground like a pillow. Comically vacant blank open eyes with tiny dot pupils looking straight up into space, a short flat mouth, total stillness. Small lilac wings splayed flat under her. Fit her whole silhouette inside the square, filling the frame. No spiral eyes, ghost, tears or drool. Face UP, never lying on her stomach.
```
