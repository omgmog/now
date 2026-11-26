# now

blog.omgmog.net/now, built with [omgmog-theme](../theme) and deployed on its own so the hourly Last.fm refresh doesn't rebuild the blog.

The deploy workflow runs on push and hourly. It fetches the latest track at build time, falling back to the committed `_data/now/lastfm.json` if Last.fm is down. Needs a `LASTFM_API_KEY` repo secret.

Local: `docker compose up`, then http://localhost:4001/now/
