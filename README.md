# now

[https://blog.omgmog.net/now](https://blog.omgmog.net/now), built with [omgmog-theme-jekyll](https://github.com/omgmog/omgmog-theme-jekyll) and deployed on its own so the hourly track refresh doesn't rebuild the blog.

The deploy workflow runs on push and hourly. It fetches the latest track at build time from [now-playing](https://github.com/omgmog/now-playing), a small service on my VPS that polls Spotify, at `https://np.omgmog.net/recent.json`. It sends a custom user agent so Cloudflare lets the runner through, and if the fetch fails the card is dropped. `_data/now/songs.json` is an empty stub, so locally the card only shows after fetching it by hand: `curl -fsS https://np.omgmog.net/recent.json -o _data/now/songs.json`. No secrets needed.

Local: `docker compose up`, then http://localhost:4001/now/

"In rotation" shows what I'm playing (`_data/now/playing.yml`, a list of games) and the last three films from my watched-films sheet. `.github/film.js` fetches the sheet at build time and keeps only title, year and date. It needs two repo secrets: `FILM_CSV_URL` (the sheet's published CSV link) and `OMDB_API_KEY` (optional, for direct IMDb links; without it the links are IMDb searches). `_data/now/film.json` is an empty stub.
