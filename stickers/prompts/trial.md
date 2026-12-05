# Generation prompts

All six images were generated using the built-in image_gen tool. Reference PNGs were passed as actual visual inputs via referenced_image_paths after being inspected with view_image. One call per image; no regenerations or post-generation image edits.

## claude-chibi-deadpan.png

Reference image inputs:
- ref/claude-front.png
- ref/claude-face-smile.png
- ref/gpt-chibi-front.png
- ref/gpt-chibi-laugh.png

Complete final prompt:

```text
Use case: illustration-story. Create one chat sticker, exactly 1024x1024 pixels, square, one character only, solid plain white background. Cute and modest, no romance or suggestive framing. No text, letters, numbers, speech bubbles, signatures, watermarks or added logos. A requested question mark is permitted only as a simple manga expression mark. Preserve the reference character identity and ornament shapes.
Input images are visual references: claude-front, claude-face-smile, gpt-chibi-front, gpt-chibi-laugh. Use the matching character images for identity; GPT chibi images, when provided for Claude, are style references only, do not transfer horns, wings or white hair to Claude.
Claude-chan: very long straight orange hair with loose strands; amber-gold droopy eyes; orange chrysanthemum hair ornament on her left (viewer right), black ribbon and cream tassels; gold tassel earrings; cream-white high ruffled collar, orange flower brooch, black cravat; cream capelet with orange flower embroidery. Preserve her slightly sleepy character.
Chibi style matching the supplied GPT chibi references: about 2.5 heads tall, oversized head, compact modest body, thick clean outlines, flat cel shading, expression readable at 200 pixels wide. Upper-body framing with entire head and accessories inside the canvas and small white margins.
Speechless and unimpressed: half-lidded eyes, a flat line mouth, one small sweat drop.
```

## claude-chibi-salute.png

Reference image inputs:
- ref/claude-front.png
- ref/claude-face-smile.png
- ref/gpt-chibi-front.png
- ref/gpt-chibi-laugh.png

Complete final prompt:

```text
Use case: illustration-story. Create one chat sticker, exactly 1024x1024 pixels, square, one character only, solid plain white background. Cute and modest, no romance or suggestive framing. No text, letters, numbers, speech bubbles, signatures, watermarks or added logos. A requested question mark is permitted only as a simple manga expression mark. Preserve the reference character identity and ornament shapes.
Input images are visual references: claude-front, claude-face-smile, gpt-chibi-front, gpt-chibi-laugh. Use the matching character images for identity; GPT chibi images, when provided for Claude, are style references only, do not transfer horns, wings or white hair to Claude.
Claude-chan: very long straight orange hair with loose strands; amber-gold droopy eyes; orange chrysanthemum hair ornament on her left (viewer right), black ribbon and cream tassels; gold tassel earrings; cream-white high ruffled collar, orange flower brooch, black cravat; cream capelet with orange flower embroidery. Preserve her slightly sleepy character.
Chibi style matching the supplied GPT chibi references: about 2.5 heads tall, oversized head, compact modest body, thick clean outlines, flat cel shading, expression readable at 200 pixels wide. Upper-body framing with entire head and accessories inside the canvas and small white margins.
Cheerful salute with one hand at her forehead, a plain brown leather book tucked under the other arm. Cheerful smile; anatomically coherent hands.
```

## claude-bust-doubt.png

Reference image inputs:
- ref/claude-front.png
- ref/claude-face-smile.png
- ref/claude-face-surprised.png

Complete final prompt:

```text
Use case: illustration-story. Create one chat sticker, exactly 1024x1024 pixels, square, one character only, solid plain white background. Cute and modest, no romance or suggestive framing. No text, letters, numbers, speech bubbles, signatures, watermarks or added logos. A requested question mark is permitted only as a simple manga expression mark. Preserve the reference character identity and ornament shapes.
Input images are visual references: claude-front, claude-face-smile, claude-face-surprised. Use the matching character images for identity; GPT chibi images, when provided for Claude, are style references only, do not transfer horns, wings or white hair to Claude.
Claude-chan: very long straight orange hair with loose strands; amber-gold droopy eyes; orange chrysanthemum hair ornament on her left (viewer right), black ribbon and cream tassels; gold tassel earrings; cream-white high ruffled collar, orange flower brooch, black cravat; cream capelet with orange flower embroidery. Preserve her slightly sleepy character.
Chest-up bust portrait matching the supplied face reference painting style, framing, fine line quality, soft colors and detailed shading, like a ninth expression from the same sheet. Keep full head and horns or hair ornament inside the square.
Doubtful: one eyebrow raised, frowning, one hand on chin, a small sweat drop and one question mark near her head.
```

## gpt-chibi-doubt.png

Reference image inputs:
- ref/gpt-front.png
- ref/gpt-face-smile.png
- ref/gpt-chibi-front.png
- ref/gpt-chibi-laugh.png

Complete final prompt:

```text
Use case: illustration-story. Create one chat sticker, exactly 1024x1024 pixels, square, one character only, solid plain white background. Cute and modest, no romance or suggestive framing. No text, letters, numbers, speech bubbles, signatures, watermarks or added logos. A requested question mark is permitted only as a simple manga expression mark. Preserve the reference character identity and ornament shapes.
Input images are visual references: gpt-front, gpt-face-smile, gpt-chibi-front, gpt-chibi-laugh. Use the matching character images for identity; GPT chibi images, when provided for Claude, are style references only, do not transfer horns, wings or white hair to Claude.
GPT-chan: long wavy white hair and ahoge; two pale lavender-white dragon horns curving up, pointed elf ears, lavender eyes, white knot-shaped flower hair ornament with tassel, white high-collar sleeveless dress. Preserve her reference ornament as a physical hair accessory.
Chibi style matching the supplied GPT chibi references: about 2.5 heads tall, oversized head, compact modest body, thick clean outlines, flat cel shading, expression readable at 200 pixels wide. Upper-body framing with entire head and accessories inside the canvas and small white margins.
Doubtful: frowning, head tilted, one sweat drop and one question mark. Include her two small lavender dragon wings.
```

## gpt-chibi-thumbsup.png

Reference image inputs:
- ref/gpt-front.png
- ref/gpt-face-smile.png
- ref/gpt-chibi-front.png
- ref/gpt-chibi-laugh.png

Complete final prompt:

```text
Use case: illustration-story. Create one chat sticker, exactly 1024x1024 pixels, square, one character only, solid plain white background. Cute and modest, no romance or suggestive framing. No text, letters, numbers, speech bubbles, signatures, watermarks or added logos. A requested question mark is permitted only as a simple manga expression mark. Preserve the reference character identity and ornament shapes.
Input images are visual references: gpt-front, gpt-face-smile, gpt-chibi-front, gpt-chibi-laugh. Use the matching character images for identity; GPT chibi images, when provided for Claude, are style references only, do not transfer horns, wings or white hair to Claude.
GPT-chan: long wavy white hair and ahoge; two pale lavender-white dragon horns curving up, pointed elf ears, lavender eyes, white knot-shaped flower hair ornament with tassel, white high-collar sleeveless dress. Preserve her reference ornament as a physical hair accessory.
Chibi style matching the supplied GPT chibi references: about 2.5 heads tall, oversized head, compact modest body, thick clean outlines, flat cel shading, expression readable at 200 pixels wide. Upper-body framing with entire head and accessories inside the canvas and small white margins.
Smug grin with a confident thumbs up, anatomically coherent hand. Include her two small lavender dragon wings.
```

## gpt-bust-deadpan.png

Reference image inputs:
- ref/gpt-front.png
- ref/gpt-face-smile.png
- ref/gpt-face-surprised.png

Complete final prompt:

```text
Use case: illustration-story. Create one chat sticker, exactly 1024x1024 pixels, square, one character only, solid plain white background. Cute and modest, no romance or suggestive framing. No text, letters, numbers, speech bubbles, signatures, watermarks or added logos. A requested question mark is permitted only as a simple manga expression mark. Preserve the reference character identity and ornament shapes.
Input images are visual references: gpt-front, gpt-face-smile, gpt-face-surprised. Use the matching character images for identity; GPT chibi images, when provided for Claude, are style references only, do not transfer horns, wings or white hair to Claude.
GPT-chan: long wavy white hair and ahoge; two pale lavender-white dragon horns curving up, pointed elf ears, lavender eyes, white knot-shaped flower hair ornament with tassel, white high-collar sleeveless dress. Preserve her reference ornament as a physical hair accessory.
Chest-up bust portrait matching the supplied face reference painting style, framing, fine line quality, soft colors and detailed shading, like a ninth expression from the same sheet. Keep full head and horns or hair ornament inside the square.
Speechless and unimpressed: half-lidded lavender eyes and flat mouth.
```

