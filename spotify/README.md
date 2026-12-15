# Connect Spotify to My desk

The portfolio runs on GitHub Pages. A separate Cloudflare Worker keeps Spotify credentials out of the public repository. Connecting it makes your currently playing track title, artists and Spotify link public. Paused playback and local files display as inactive.

1. In the [Spotify developer dashboard](https://developer.spotify.com/dashboard), create a Web API app and register `http://127.0.0.1:8877/callback` exactly. Use the account whose playback should appear.
2. Install Node.js 22.12 or newer and the [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/). Run `wrangler login` and deploy the Worker from this directory.

   ```sh
   cd spotify
   wrangler deploy
   ```

3. On your own computer, set the two credentials in the local environment. In Bash, use hidden prompts to keep them out of shell history.

   ```bash
   read -rsp 'Client ID ' SPOTIFY_CLIENT_ID
   read -rsp 'Client secret ' SPOTIFY_CLIENT_SECRET
   export SPOTIFY_CLIENT_ID SPOTIFY_CLIENT_SECRET
   node authorize.mjs
   unset SPOTIFY_CLIENT_ID SPOTIFY_CLIENT_SECRET
   ```

4. Open the printed authorization URL on that computer and grant `user-read-currently-playing`. The helper sends the credentials and refresh token directly to Wrangler secret storage. Never commit the values or send them in chat.
5. Play a song and visit the public Worker URL from step 2. Confirm the JSON shows the track. In the repository root, set `window.musicEndpoint` in `settings.js` to that public HTTPS URL with a trailing slash. Commit the URL only. The desk checks every 30 seconds while open. The Worker allows browser reads from `https://kripex1.github.io`. Adjust that origin if the site moves.

Run `node --test spotify/worker.test.mjs` from the repository root to test with simulated Spotify responses. To stop sharing, revoke the app in Spotify, remove the Worker and clear the public URL.
