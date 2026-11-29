# Whyd Radio

A Next.js listening room for [Openwhyd](https://openwhyd.org), built on the
[Openwhyd Data Export API](https://openwhyd.github.io/openwhyd/API#openwhyd-data-export-api).

- Hot tracks overall and by genre
- Any user's posts and playlists (`/u/<username>`)
- Continuous playback (YouTube, SoundCloud, Vimeo, Dailymotion, audio files) with auto-advance
- JSON / links export for any list

## Develop

```bash
npm install
npm run dev
```

Deployed on Vercel. Server-side requests to openwhyd.org are cached for 5 minutes.
