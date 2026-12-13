# Happy Birthday, Papa

A scroll-driven birthday film: opening titles, a 3D family cake cutting, a memories
gallery, a handwritten letter and a closing portrait.

## Run it

You need Node.js 20.19 or newer.

```bash
npm install
npm run dev        # open the address it prints
npm run build      # production build in dist/
npm run preview    # try the production build
```

To test on your phone, run `npm run dev -- --host` and open the "Network" address
while the phone is on the same Wi-Fi. Opening `index.html` by double-click will not work.

## Before you give it to Papa

- [ ] Add your family photos and captions
- [ ] Add a family portrait for the last scene (optional)
- [ ] Set the birthday date (optional)
- [ ] Check each person's look in `src/data/family.js`
- [ ] Read the whole letter once on a phone
- [ ] Open the deployed link on Papa's kind of phone, with sound on

## Personalisation guide

| To change | Edit |
| --- | --- |
| Father, mother, sister, you, brother | `src/data/family.js` |
| Photos and captions | `src/data/memories.js` + `public/assets/photos/` |
| Letter, headings, promise lines | `src/data/letter.js` |
| Names, birthday date, colours, speed, audio | `src/data/settings.js` |

### Family appearance
Each entry in `family.js` has `skin`, `hair` (`short`, `side`, `spiky`, `long`, `bun`),
`hairColor`, `outfit` (`shirt`, `kurta`, `dress`, `saree`, `tee`), `top`, `accent`,
`bottom`, `glasses`, `mustache`, `beard` and `height`. The entry's `id` says who it is,
so you can edit the values freely. These are stylised characters; reference photos are
used by eye to choose these values, not loaded into the faces.

### Photographs
1. Copy photos into `public/assets/photos/`.
2. List them in `src/data/memories.js`. Add or remove lines as you like.
3. Run `python3 scripts/compress_photos.py` to shrink them for mobile.

The cards crop to 4:5. If a face is cut off, set `position`, e.g. `'center top'`.
The full-screen view always shows the original shape. Use JPG, PNG or WebP
(convert iPhone HEIC files first).

### Family portrait
Put it in `public/assets/family/` and set
`export const familyPortrait = 'assets/family/portrait.jpg'` in `family.js`.

### Birthday date, colours, speed
In `settings.js`: `birthdayDate` (shown under the opening title), `colors`, and
`animationSpeed` (0.8 slower, 1.3 quicker). The 3D room's furniture colours are in
`src/components/CelebrationRoom.jsx`.

### Music and sounds
Replace `public/assets/music/birthday-theme.mp3`, or point `settings.audio.music`
at another file. Use only music you have the right to use. The included piano track
and effects were synthesised for this project by `scripts/make_audio.py`
(needs numpy and ffmpeg), so there are no licences to worry about.

iPhones ignore volume settings from web pages: fades do not happen there, and the
loudness is whatever is in the file, so keep a replacement track quiet.

## Using real 3D character models

The built-in characters are jointed, code-animated figures. To replace one:

1. Export a `.glb` with the character standing, facing +Z, feet at the origin,
   about 1.9 units tall.
2. Name the animation clips `idle`, `clap`, `cut` and `celebrate` (any may be missing).
   - `cut` is scrubbed by scrolling: it spans 40% to 80% of the scene.
   - The knife is drawn by the site, so Father's right hand in `cut` should follow
     the path in `KNIFE` in `src/components/FamilyCharacters.jsx` (adjust either one).
3. Put it in `public/assets/models/` and set `model: 'assets/models/father.glb'`.

Keep each model under about 2 MB and 30k triangles, with textures of 1024px or less.
Draco or Meshopt compression helps. If a file is missing or broken, the built-in
character appears instead. Models are used in the 3D scene only; the lightweight
fallback and closing illustration keep the drawn characters.

## Phones and slower devices

- Desktop gets shadows and more particles; phones get a lighter 3D scene, and
  resolution drops automatically if frames slow down.
- Devices with no WebGL, very little memory, or "reduce motion" turned on get an
  illustrated animated version. With reduce motion, pinned scroll effects are also
  replaced by normal scrolling.
- Add `?lite` to the address to see the light version, or `?3d` to force 3D.

## Deploy on Vercel

**From GitHub:** push this folder to a repository (make it private, it holds your
letter and photos), then on vercel.com choose *Add New → Project*, import it and
press *Deploy*. Vite is detected automatically (build `npm run build`, output `dist`).

**From your computer:** `npx vercel` (first time it asks you to sign in), then
`npx vercel --prod`.

Anyone who has the link can see a public Vercel site. The page asks search engines
not to list it, but that is not a password.

## Layout

```
src/
  components/   one file per scene (FamilyScene + CelebrationRoom hold the 3D set)
  hooks/        scroll pinning and the audio engine
  data/         everything you edit
  styles/       look and keyframes
  utils/        textures, device detection, scroll lock
public/assets/  photos, music, sounds, models, family portrait
```
