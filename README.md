# A Sky Full of Blue 💙

A cinematic birthday experience made by Hamzah for Harini. The project uses semantic HTML, CSS, vanilla JavaScript, and Three.js for the 3D blue starfield. The Three.js module is loaded from jsDelivr, so visitors need an internet connection for the 3D layer; the CSS and canvas backdrop remains as a fallback. Photos and MP3s are local files; no portraits, stock photography, or third-party audio are bundled.

## Run locally

Because browsers restrict some local file features, serve the folder over HTTP. From this directory, run either:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. You can also use the Live Server extension in VS Code. Serve the folder over HTTP so the browser can load the Three.js ES module. The site can be hosted as a static site.

## Birthday candle interaction

The opening is a dark room with a layered frosted cake. Harini taps each candle, then drags the blue-handled knife to cut through the cake's center. The cut plays a knife stroke, a glowing seam, flying crumbs and a served slice. She opens the curtain once; three colored balloons rise and can be popped one at a time to reveal a wish each. **Step into your birthday** starts the background playlist and celebration. No microphone access is requested, and there is no separate prompt asking her to start music. Track audio depends on the MP3 files being supplied. The playlist loops through its entries, so keep only the tracks you want in the `playlist` array.

## Moving through the experience

The site is a fixed, full-screen chapter experience and does not scroll. Use each scene's on-screen action to move forward. The left and right keyboard arrows also navigate chapters.

## Add Harini's photographs

Copy up to five images to `assets/images/` with these names:

- `harini-01.jpeg`
- `harini-02.jpeg`
- `harini-03.jpeg`
- `harini-04.jpeg`
- `harini-05.jpeg`

JPEG, PNG, and WebP files work in modern browsers. If you use a different extension or filename, update the `galleryConfig` entries at the top of `script.js`. Images are shown with `object-fit: cover` in the grid and their original proportions are preserved in the lightbox. The empty themed cards turn into photos automatically when each local file exists.

### Change captions and descriptions

Edit `galleryConfig` in `script.js`. Each entry has `src`, `caption`, and `alt` fields. Captions appear in the gallery hover treatment and lightbox; alt text is used by screen readers.

## Add the original songs

Put the three MP3 files in `assets/music/`:

- `birthday-magic.mp3`
- `shades-of-blue.mp3`
- `keep-shining.mp3`
- `little-lights.mp3` (optional fourth short track)

Then refresh the page. Playback starts only after the visitor presses play. If a file is missing, the player displays a helpful note and remains usable for the other tracks. The app does not include placeholder or commercial audio.

Track names, artist labels, descriptions, paths and cover paths are configured in the `playlist` array in `script.js`. Optional cover artwork files can be placed in `assets/album-art/` using the names in that configuration. The player has a custom built-in blue cover treatment, so cover art is optional.

## Update birthday wording

The page text is in `index.html`. Find the relevant section heading or message and edit it in place. The creator signature, date, wish card, gift note, and finale are all ordinary editable HTML text.

## Change the colours

The palette is defined as CSS custom properties near the top of `style.css` under `:root`. Change `--night`, `--navy`, `--blue`, `--electric`, `--ice`, `--cyan`, and `--white`. A few gradient accents use literal color values and can be adjusted in the same file.

## Deploy

### GitHub Pages

Commit the project to a repository, then in GitHub open **Settings → Pages**, choose the branch and root folder, and save. The site is static and needs no build step. Keep personal images in the repository only if you are comfortable publishing them.

### Netlify

Create a new site from the repository or drag this project folder into Netlify's manual deploy area. No build command is needed; publish directory is the project root. If you add large photos or audio, check your host's file size limits.

## Asset checklist

**Photos (provided by Hamzah):** `harini-01.jpeg` through `harini-05.jpeg` in `assets/images/`.

**Original audio (provided by Hamzah):** `birthday-magic.mp3`, `shades-of-blue.mp3`, `keep-shining.mp3`, and optional `little-lights.mp3` in `assets/music/`.

**Optional album art:** matching JPGs in `assets/album-art/`.

Missing assets are expected during setup. The site uses themed placeholders until the corresponding local photos or MP3 files are added.
