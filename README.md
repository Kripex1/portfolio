# Muhammad Aqil

I’m a second-year Computer Science student at IIUM. This portfolio features [Quizlah](https://quizlah.onrender.com/), IIUM Schedule and interactive language examples.

Scroll down to open the laptop, then scroll back up to close it. Visitors who prefer reduced motion see a still image and a project grid.

## Chess

Open Chess in the navigation to play a casual bot or share a board on one device. Select a piece and its destination with a pointer or use the arrow keys and Enter. Closing the dialog preserves the position until the page reloads.

## Run locally

Use Node.js 22.12 or later. The repository includes the media and fonts.

```sh
npm run build
python3 -m http.server 8080 --directory dist
```

Open [localhost on port 8080](http://localhost:8080). Run `node standalone.mjs` to create a single offline HTML file. The project brief form downloads a text file locally and sends nothing.

## Credits

Adapted from the PrettySites Vira Lenn reference. Location images come from PrettySites and their source URLs are listed in `assets.json`. Font licenses are included in `assets/fonts`.

The moving colour effect and chess invitation draw inspiration from [Chroma Atlas](https://prettysites.io/designs/chroma-atlas) and [Keepsy](https://prettysites.io/designs/keepsy). Chess rules use [chess.js 1.4.0](https://github.com/jhlywa/chess.js), bundled with its BSD license in `vendor/chess.js`. The board, pieces and bot are implemented in `game.js`.
