# AGENTS.md

## Showcase: recording demo GIFs

Each branch keeps an animated `demo.gif` next to its demo page and embeds it at the top of its README. Record it from the real Helium browser with the `browse` tools; don't fake a frame sequence.

1. Serve the repo on localhost (background):

   ```sh
   python3 -m http.server 4173 --bind 127.0.0.1
   ```

2. Open the demo page in Helium:

   ```js
   tools.browse.navigate({ url: "http://127.0.0.1:4173/dog_sticker/", allowedOrigins: ["http://127.0.0.1:4173"], group: "doggie-demos" })
   ```

3. Set the capture viewport:

   - `dog_sticker`: `420×420`
   - `card_sticker`: `480×640`

   ```js
   tools.browse.emulate({ tab, viewport: { width: 420, height: 420, deviceScaleFactor: 1 } })
   ```

4. Start tab recording. The path must live under `/tmp/opencode` (the browse file root):

   ```js
   tools.browse.recording({ action: "start", tab, path: "/tmp/opencode/dog.webm", frameRate: 20, quality: 92, maxDurationMs: 20000 })
   ```

5. Run the ~8s storyboard in one `tools.browse.eval` call. Dispatch timed `PointerEvent`s (`bubbles: true, composed: true, pointerId: 1, pointerType: "mouse"`) on the shadow `#petZone` element so they bubble to both `petZone` and `window` handlers. Don't use separate tool calls inside the timed loop — each call costs ~1s.

   - 250ms settle
   - 2.5s Lissajous pointer sweep over the widget (tilt + holo)
   - 320ms move to head center
   - 14 alternating left/right moves across the head (`left/right/...`, first move sets direction, the next 13 are pats, ~90–110ms apart) → a small counter badge at the bottom of the sticker counts up 1–13 → 13th stroke spins 360° (dog shows white paper back; no oval marker or floating combo text)
   - 1s wait for spin/finish
   - 2.2s happy tilt sweep (pointer stays over widget)
   - 260ms move pointer off the widget → 750ms wait for reset to sad

6. Stop recording:

   ```js
   tools.browse.recording({ action: "stop", tab })
   ```

7. Convert to a small looping GIF (palette, 12fps):

   ```sh
   # dog_sticker
   ffmpeg -y -i /tmp/opencode/dog.webm \
     -vf "fps=12,scale=300:300:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=64:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
     -loop 0 dog_sticker/demo.gif

   # card_sticker
   ffmpeg -y -i /tmp/opencode/card.webm \
     -vf "fps=12,scale=240:320:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=64:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
     -loop 0 card_sticker/demo.gif
   ```

8. Verify with a contact sheet before committing (check tilt, pips, spin/back, happy, reset):

   ```sh
   ffmpeg -y -i dog_sticker/demo.gif -vf "fps=3,scale=144:144,tile=7x4" -frames:v 1 /tmp/opencode/contact.png
   ```

9. Embed in the widget README (`![Demo](demo.gif)`), mention `demo.gif` in the file list, commit, and push.

10. Cleanup: close the tab group (`tools.browse.tabs({ action: "close", group: "doggie-demos" })`) and stop the local server.
