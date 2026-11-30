# now

[https://blog.omgmog.net/now](https://blog.omgmog.net/now), built with [omgmog-theme-jekyll](https://github.com/omgmog/omgmog-theme-jekyll) and deployed on its own so the hourly Last.fm refresh doesn't rebuild the blog.

The deploy workflow runs on push and hourly. It fetches the latest track at build time, and drops the track card if Last.fm is down. `_data/now/lastfm.json` is an empty stub, so locally the card only shows after running `node .github/lastfm.js`. Needs a `LASTFM_API_KEY` repo secret.

Local: `docker compose up`, then http://localhost:4001/now/

"In rotation" shows what I'm playing (`_data/now/playing.yml`, a list of games) and the last three films from my watched-films sheet. `.github/film.js` fetches the sheet at build time and keeps only title, year and date. It needs two repo secrets: `FILM_CSV_URL` (the sheet's published CSV link) and `OMDB_API_KEY` (optional, for direct IMDb links; without it the links are IMDb searches). `_data/now/film.json` is an empty stub.
