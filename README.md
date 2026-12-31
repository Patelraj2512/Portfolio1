# Raj Patel · Cloud Town

A playful, hand-made looking portfolio. The page opens on a little 3D island town
floating in the sky, and every building is a project. Click a building and the camera
flies to it while a felt project card slides in.

## What's inside

- **Toy-block loader** that spells RAJ while the town is built, with real progress and "Skip intro"
- **The town** (Three.js, built in code, no model files). It grows in with a springy
  build-up: trees sprout, buildings drop in with a puff of dust, and Bit flies in last.
  - Watchtower (ZeroTrace) with a sweeping searchlight
  - Fort (CyberSentinel) with a shield and a waving flag
  - Bucket Yard (Auto-Remediation): buckets pop open and a yellow λ Lambda drone flies over to shut each one
  - Control Room (SIEM dashboard) with blinking screens
  - Observatory (Cyber Sentinel X) with a spinning globe and satellite
  - Radar (nvscan) with ping rings that light up hosts as they pass
  - Farm (Agri Connect) with a barn, crops and a windmill
  - Signal Mast (Network Monitoring Tool): glowing packets fly to every building and back;
    now and then one comes back red and the hut screen flashes
  - A CI/CD conveyor belt: boxes leave the build hut, pass the test gate and rocket up to the AWS cloud
  - **Bit**, a robot who patrols the rooftops, watches your cursor and talks when clicked
  - **Day and night**: the town starts in day; the moon button switches it to night (and the
    choice is remembered). At night the windows glow, street lamps come on and fireflies come out.
  - Confetti and a jelly wobble when you pick a building
- **Live counter** in the hero: deploys, locked buckets and pings since you arrived
- **Rotating hero word**: clouds that fix, ship, scale and defend themselves
- **Project panel** with big numbers that count up, an animated "How it works" chain,
  next/previous, arrow keys and Esc; a bottom sheet on phones
- **Blueprints**: the eight projects as taped-on cards that tilt toward the cursor,
  plus a filterable workshop of every other project
- **Ribbons** of tools that speed up and skew with your scroll
- **How I ship**: a pinned section where the stations of a pipeline slide past a parcel
  on a conveyor belt (a plain grid on phones and with reduced motion)
- **Toolbox**: skill stickers you can drag and throw around a felt board
- **Beat my Lambda**: a 30 second mini game. Buckets go public; lock them before the data
  leaks (click, tap or keys 1 to 9). Your best score is remembered in the browser.
- **Journey** as a board-game road; a little Bit token rides it as you scroll
- **Certifications** as embroidered patches
- **Postcard** contact form that opens the visitor's mail app, plus resume tickets
- Optional **sound effects**, synthesized in the browser (off until the visitor turns them on)
- Responsive, keyboard friendly, respects `prefers-reduced-motion`, and falls back
  to an illustration when WebGL is not available

## Run it locally

ES modules need a web server (opening `index.html` directly will not work):

```bash
cd Portfolio-v2
python -m http.server 8000
# then open http://localhost:8000
```

Or use the VS Code "Live Server" extension, or `npx serve`.

## Edit the content

Everything lives in **`js/data.js`**: profile links, the eight town projects (with their
numbers and "How it works" steps), the cloud, the workshop list, the pipeline stations,
the ribbon words, skills, journey, certifications and the lines Bit says.

- Paste a project's GitHub link into its `repo` field. Empty links fall back to your GitHub profile.
- `stats` are the big numbers on cards and panels; keep them to three.
- `badge` adds a yellow award sticker (Agri Connect uses it for the hackathon top 10).
- Add a certificate to `certs` and it appears as a new patch, and the count in About updates.
- Resumes are in `assets/resume/`. Replace the PDFs with newer versions using the same names.
- The town layout (where each building stands) is `SPOTS` near the top of `js/town.js`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page structure |
| `css/style.css` | All styling: felt, night sky, stickers, pipeline, game, postcard, responsive rules |
| `js/data.js` | All the content |
| `js/town.js` | The 3D island, buildings, animations, day and night, camera and clicks |
| `js/main.js` | Loader, panel, live counter, reveals, ribbons, pipeline, game, journey road, contact form |
| `js/board.js` | Draggable sticker physics |
| `js/sound.js` | Synthesized sound effects |

## Deploy (free)

No build step: upload the folder as it is.

- **GitHub Pages:** push this folder to a repo, then Settings → Pages → deploy from branch.
- **Netlify:** drag the folder onto app.netlify.com/drop.
- **Vercel:** `npx vercel` inside the folder.

## Tech

Three.js 0.170, GSAP 3.13 + ScrollTrigger, Lenis smooth scroll, Web Audio,
plain HTML/CSS/JS. Fonts: Fredoka, Figtree, Kalam, JetBrains Mono.
