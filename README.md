# now

blog.omgmog.net/now, built with [omgmog-theme](../theme) and deployed on its own so the hourly Last.fm refresh doesn't rebuild the blog.

The deploy workflow runs on push and hourly. It fetches the latest track at build time, and drops the track card if Last.fm is down. `_data/now/lastfm.json` is an empty stub, so locally the card only shows after running `node .github/lastfm.js`. Needs a `LASTFM_API_KEY` repo secret.

Local: `docker compose up`, then http://localhost:4001/now/
