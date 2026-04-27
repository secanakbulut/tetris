# tetris

![](docs/screenshot.png)

tetris in a browser canvas. ten by twenty grid, the seven standard pieces, line clears, levels that speed up. nothing fancy.

i wrote it over a couple of evenings because i wanted to see how clean a tetris loop could be without a framework. ended up smaller than i expected.

## What is included

- 10 by 20 board on a canvas
- the seven tetrominoes (I, O, T, S, Z, J, L) with their usual colors
- arrow keys to move and rotate, space for hard drop, p to pause
- line clears with classic-ish scoring (single 100, double 300, triple 500, tetris 800, times level)
- level goes up every ten lines and gravity gets faster
- a "next piece" preview and a game over screen with a restart button

## How to run it

no build step. open `index.html` in a browser.

```
git clone https://github.com/secanakbulut/tetris
cd tetris
open index.html
```

if `open` is not your thing, just double click the file.

## Controls

- left / right: move
- up: rotate clockwise
- down: soft drop (one row, small score bonus)
- space: hard drop (slams to the bottom, bigger bonus)
- p: pause and resume

## Where to look in the code

- `pieces.js` - shape matrices and the rotation function. rotation is transpose then reverse each row, which is the clean way for square matrices.
- `game.js` - the game loop, collision check, line clearing, scoring, input.
- `style.css` - dark theme, nothing clever.

gravity is `1000 / (level * 1.2 + 1)` milliseconds. so level 1 is around 454ms per row, level 5 hits 143ms, level 10 about 77ms. it gets uncomfortable fast.

## Stack

vanilla html, css, and javascript. one html file, one stylesheet, two scripts. no dependencies.

## License

PolyForm Noncommercial 1.0.0. fine for personal play and tinkering, not for commercial use. see `LICENSE`.
