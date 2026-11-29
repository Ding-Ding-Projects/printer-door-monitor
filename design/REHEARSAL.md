# Review notes

- Guidance: Stageshow, read from a pinned local copy (no download). `SKILL.md`, `references/craft.md` (Restraint, Type, Spacing) and `references/review.md` were applied. Gold example used for reference: `static-card` (quiet hierarchy, real words only where they matter).
- Did not apply: cursor choreography, looping story, poster frame and the `film.mjs` gate. These boards are application screens, not animated marketing demos; motion was checked from end-state frames and a reduced-motion render.
- Frames reviewed: every file in `frames/`, at 1440 px and 360 px, light and dark.

## Findings and fixes

1. The phone bottom navigation drew at the top of the screen: the app bar's backdrop blur made it the containing block for the fixed bar. Fixed by turning the blur off at phone width.
2. "null" text appeared under the doors and cool down panels. Fixed.
3. The doors card left a large empty band beside a taller cool down card. Fixed by laying the page out as two columns that stack independently.
4. The cooled tick inherited the 104 px ring size. Fixed.
5. Gauges were squeezed in narrow cool down cards. Fixed with a container query that stacks the panel under 470 px.
6. "40 °C" could break before the degree sign. Fixed with a non-breaking space.
7. Off and waiting rings read like a running countdown. Off now shows a power mark; waiting says "at most".
8. Sign out showed on the sign-in screen because a button style overrode `hidden`. Fixed globally.
9. Navigation buttons were 40 px tall on desktop. Raised to 48 px.
10. Log cards on a phone stretched the event tag across the row. Fixed.

## Checks run

An automated pass on every state at 1440 and 360 px (English, Cantonese and both) found no horizontal overflow, no target under 48 px, no clipped labels and no unlabelled field after the fixes, and no console errors.
