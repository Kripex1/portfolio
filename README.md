# Muhammad Aqil

I’m a second-year Computer Science student at IIUM. This portfolio features [Quizlah](https://quizlah.onrender.com/), IIUM Schedule and interactive language examples.

Scroll down to open the laptop, then scroll back up to close it. Visitors who prefer reduced motion see a still image and a project grid.

## Chess

Open Chess in the navigation to play a casual bot or share a board on one device. Select a piece and its destination with a pointer or use the arrow keys and Enter. Closing the dialog preserves the position until the page reloads.

Choose **Online** to challenge [Kripex2 on Lichess](https://lichess.org/?user=Kripex2#friend) or create a one-use invitation. Keep the host tab open. The first guest to join plays Black. Send the link privately. PeerJS 1.5.5 uses PeerJS Cloud for signaling and a WebRTC data channel for moves. Both players validate every move. Networks that block WebRTC can use the Lichess option. The MIT license is included in `vendor/peer.js`.

## My desk

Click **My desk** or press `/` for the terminal. Try `help`, `projects`, `skills`, `chess` or `music`. Use the arrow keys for history. Commands run only inside the interface.

The calendar shows public GitHub activity. It checks the Jogruber GitHub Contributions API when the desk opens and keeps a dated snapshot from GitHub if that request fails. Run `node activity.mjs` to refresh the bundled snapshot.

My desk reads public Last.fm activity for [Kripex1](https://www.last.fm/user/Kripex1) via the third-party Last.fm Last Played service. It refreshes every 30 seconds while visible. Selecting the track opens Last.fm. The optional [Spotify Worker](spotify/README.md) overrides Last.fm when configured in `settings.js`.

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
