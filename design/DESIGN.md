# Design

A sticker-covered tabletop: cream canvas, big rounded type, flat blocks of saturated colour.
Used by the example project and the docs. The values live in [`tokens.css`](tokens.css).

The library itself stays neutral: its toggle button is a plain dark pill that any site can restyle.

## Colour

| Token      | Light     | Dark      | Use                              |
| ---------- | --------- | --------- | -------------------------------- |
| canvas     | `#ffe9ce` | `#17121f` | page background                  |
| surface    | `#ffffff` | `#241d31` | cards, buttons                   |
| text       | `#000000` | `#fff4e6` | headings and body                |
| text-muted | `#4d4d4d` | `#c9bfd6` | secondary copy                   |
| violet     | `#8a53ff` |           | colour block, badges             |
| coral      | `#fd4b38` |           | stickers, colour block           |
| yellow     | `#ffd80c` |           | stickers, colour block, the ring |
| lime       | `#3ccb09` |           | round badges                     |
| indigo     | `#0500a3` |           | accent text on light blocks      |

## Type

Fredoka (`@fontsource-variable/fredoka`), the only family. Body 18-22px at 1.4; display sizes are
weight 700 at line height 0.95.

## Shape and depth

- Radius: 5px buttons, 15px cards, 144px pills. Tags 10px.
- The only elevation cue is a solid 2px yellow ring. No drop shadows, blur or gradients.
- Spacing: 12, 24, 30, 60, 108px.

## Buttons

Surface fill, 5px radius, semibold text. On hover fill and text swap. Only the main action of a view gets the
yellow ring; navigation is plain text.

## Do

- Alternate full-width colour blocks instead of dividers.
- Rotate stickers between -12 and 12 degrees.
- White text on violet; black text on yellow, coral and lime, for contrast.

## Don't

- No grey buttons, no tinted versions of the block colours.
- No more than four sticker colours in one view.

## Logo

A thin monogram "afx": a round single-storey "a", an "f" whose crossbar runs into the "x", and particles that
drift off the end of the "x". One colour only: `#171b1e` on light, white on dark.

At favicon sizes the monogram falls apart, so the icon is the "a" alone, white on an Astro orange `#ff5d01` tile.
