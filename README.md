# Screen Recorder

Record your screen, one window or a browser tab with your voice, straight from the browser. Add a round camera bubble for tutorials and product demos. No install, no account, no watermark, and the video never leaves your computer.

**Live demo:** https://itsmefaijas.github.io/screen-recorder/

## Features

- Screen, window or tab, with microphone and tab/system sound mixed together
- Optional camera bubble in any corner, drawn into the video
- 720p, 1080p or 1440p at 24, 30 or 60 fps; MP4 when the browser supports it, otherwise WebM
- Pause and resume, live timer and file size, stops when you end sharing
- Countdown before recording, automatic stop after 1–30 minutes, and a size estimate before you start
- Microphone level meter, so you know your voice is being picked up
- Chapter marks while recording (button or Alt+M); after you stop, copy them as YouTube chapters, with checks for YouTube's rules
- Camera-only mode for quick video messages; three bubble sizes
- Shortcuts: Alt+P pause, Alt+S stop
- Preview, rename, download or delete each recording

Works in desktop Chrome, Edge and Firefox. Phones do not allow screen capture from a web page.

## Run locally

Screen capture needs `https` or `localhost`, so run a small server, for example `npx serve .`, then open the address it prints. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
