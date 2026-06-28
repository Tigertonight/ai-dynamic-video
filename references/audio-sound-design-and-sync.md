# Audio, Sound Design And Sync (P1)

Use this when a product video needs to feel *dynamic* — because half of "动感" is heard, not seen. Launch films (Apple, Vercel, Linear, Codex, Gemini keynote cuts) feel kinetic because UI events have sound: ticks, whooshes, clicks, sub-bass hits, and a beat that the visuals land on. This file makes audio a first-class, time-synced layer instead of a late afterthought.

Read alongside `motion-physics-and-timing.md` (§7 rhythm grid) and `web-video-presentation-integration.md`.

## 0. Two audio modes — decide first

| Mode | Timing truth source | When |
| --- | --- | --- |
| **Narration-driven** | the narration script + word timestamps | explainer, "introducing X", tutorial-style |
| **Music + SFX driven** | a BPM beat grid + sound-cue timeline | hype launch film, social cut, sizzle reel |

Most premium launch videos are **music + SFX driven** with optional sparse VO. Pick the mode before building the timeline — it determines what the visuals snap to.

## 1. The Sound-Cue Manifest (single source of truth)

Keep ALL audio as a data file, same as the storyboard. Every visual beat that should be heard gets a cue.

```ts
// audio/cues.ts
export const audioCues = [
  { t: 0.0,  type: "music",  asset: "bed-ambient.mp3", gain: -14, loop: true },
  { t: 0.0,  type: "sfx",    asset: "brand-riser.wav", gain: -6  },   // brand open
  { t: 2.0,  type: "sfx",    asset: "ui-tick.wav",     gain: -10 },   // prompt card appears
  { t: 2.0,  type: "sfx",    asset: "type-clack.wav",  gain: -12 },   // typing starts
  { t: 4.5,  type: "sfx",    asset: "whoosh-up.wav",   gain: -8  },   // generation begins
  { t: 6.0,  type: "sfx",    asset: "data-blips.wav",  gain: -12 },   // counters ticking
  { t: 8.0,  type: "sfx",    asset: "success-pop.wav", gain: -6  },   // artifact done
  { t: 12.0, type: "sfx",    asset: "transition-swish.wav", gain: -8 }, // scene cut
  { t: 20.0, type: "sfx",    asset: "sub-bass-hit.wav", gain: -4  },  // brand close
  { t: 0.0,  type: "vo",     asset: "vo-line-01.wav", gain: 0, lines: ["One prompt."] },
];
```

This manifest is what the render pipeline mixes (see scripts/encode.sh) and what the visual timeline reads to know *when* events must land.

## 2. SFX vocabulary — what each UI action sounds like

| Visual action | Sound type | Character | Example asset name |
| --- | --- | --- | --- |
| Element/card enters | UI tick | short, soft, high | `ui-tick.wav` |
| Typing / prompt | key clack (sparse, not every char) | dry, light | `type-clack.wav` |
| AI generating / processing | rising tone / shimmer | building | `whoosh-up.wav`, `ai-shimmer.wav` |
| Counter / data updating | blips | rhythmic, subtle | `data-blips.wav` |
| Success / publish / done | pop + chime | bright, resolved | `success-pop.wav` |
| Scene transition | whoosh / swish | directional | `transition-swish.wav` |
| Camera push/zoom | low whoosh | deep movement | `camera-move.wav` |
| Big reveal / scale wall | riser → impact | tension+release | `riser.wav` + `impact.wav` |
| Brand open/close | designed sting | signature | `brand-sting.wav` |
| Final logo lock | sub-bass hit | weighty, final | `sub-bass-hit.wav` |

Sound design rules:
- **Layer music bed (−14 to −18 dB) + SFX (−6 to −12 dB) + VO (0 dB / loudest).** VO always wins.
- **Don't sound every event** — sparse is premium. Pick the 6–10 most important hits.
- **SFX should match motion physics:** a fast `EASE.out` entrance gets a short bright tick; a slow camera push gets a long low whoosh. Sound duration ≈ motion duration.
- **Avoid cartoon SFX** on enterprise UI (no boings/cartoony pops). Use clean, designed, "expensive" UI sounds.

## 3. The pre-trigger trick (critical for "tight" feel)

Audio that lands *exactly* on the visual frame feels slightly late to the ear (perceptual latency). **Fire SFX 2–3 frames (≈60–100ms) BEFORE the visual peak.**

```ts
// schedule SFX slightly ahead of the visual landing frame
const visualLandFrame = 60;          // counter hits target at frame 60 (@30fps = 2.0s)
const sfxLeadFrames = 2;             // ~66ms early
const sfxTime = (visualLandFrame - sfxLeadFrames) / fps;
```

This single adjustment is the difference between "synced" and "punchy/tight."

## 4. Beat-synced motion (music-driven mode)

Snap major visual events to the music's beat grid. See motion-physics §7.

```ts
const BPM = 120;                 // launch-video sweet spot 110–128
const beat = 60 / BPM;           // 0.5s per beat
// schedule scene cuts, big reveals, counter landings on beat boundaries:
const cuts = [0, 8, 16, 24].map(b => b * beat);   // cut every 8 beats (4s phrases)
```

- Cut on **phrase boundaries** (every 4 or 8 beats), not random beats.
- Land **emphasis events** (counter peaks, logo hit, success) on a downbeat.
- Let secondary motion (drift, ambient particles) run free between beats.
- If you have a real music track, detect its BPM/onsets first (see §6 onset detection) and build the cut list from real beats.

## 5. Narration-driven mode — VO as timing truth

When the video explains, the spoken word timing IS the storyboard timing.

Workflow:
1. Write `narration.md` — one line per beat, the way it will be *spoken* (rhythm, pauses, emphasis).
2. Synthesize each line to audio (see §7) → get per-line durations.
3. Build the visual timeline so each beat's motion **fits inside its VO line's duration** (motion must not outrun or lag the words).
4. Mix VO over a quiet music bed; duck the bed −6 dB under VO.

Rule (from SKILL.md): do not render final video until visual motion fits within the spoken/audio beat timing.

## 6. Generating / sourcing audio assets

### Music + SFX libraries (free, render-safe — sandbox can reach these via proxy)
- **Mixkit** — free music + SFX, no attribution. `https://mixkit.co/free-sound-effects/` , `/free-stock-music/`
- **Freesound** — huge SFX pool (check per-asset license). `https://freesound.org`
- **Pixabay Audio** — free music + SFX. `https://pixabay.com/sound-effects/`
- **Uppbeat / Bensound** — free music beds with simple terms.

Store under `assets/audio/` and record source+license in `assets/audio/README.md` (same contract as Lottie assets).

### BPM / onset detection (build cut list from real music)
- `librosa` (Python): `librosa.beat.beat_track(y, sr)` → tempo + beat frames; `librosa.onset.onset_detect` → transients to sync hits.
- Quick CLI: `ffmpeg` + a beat-detect script, or `aubio` (`aubioonset`, `aubiotrack`).

## 7. Generating narration (TTS) — what's actually available here

This environment does NOT have a standalone `mmx`/`sag` CLI in PATH. Use one of these real paths:

1. **OpenClaw `tts` tool** — the assistant's built-in text-to-speech. Generate a VO line, capture the returned audio, save to `assets/audio/vo-line-NN.wav`. Good for quick previews / single lines.
2. **MiniMax provider via OpenClaw** — MiniMax portal auth + media providers exist under the platform (`/app/.../providers/minimax`). For production multi-line VO with voice selection, route through the platform's MiniMax TTS rather than assuming a CLI.
3. **User-provided VO** — if the user records or supplies VO, treat their files as the timing truth and skip synthesis.

TTS workflow:
```text
narration.md (one line per beat)
-> synthesize each line (tts tool / MiniMax)
-> save assets/audio/vo-line-01.wav ... and record each line's duration
-> write durations into audio/cues.ts
-> build visual timeline to fit each line
-> mix in encode step (ffmpeg amix/adelay)
```

Do NOT hardcode a CLI that isn't present. Verify the available TTS path at runtime before promising synthesized VO.

## 8. Mixing & muxing into the final video (ffmpeg)

The render pipeline (scripts/encode.sh) muxes the silent video with the mixed audio. Reference patterns:

```bash
# place each cue at its time with adelay, mix with amix, then mux onto video
ffmpeg -y -i video-silent.mp4 \
  -i bed.mp3 -i ui-tick.wav -i success-pop.wav \
  -filter_complex "\
    [1:a]volume=-14dB[bed]; \
    [2:a]adelay=2000|2000,volume=-10dB[s1]; \
    [3:a]adelay=8000|8000,volume=-6dB[s2]; \
    [bed][s1][s2]amix=inputs=3:normalize=0[mix]" \
  -map 0:v -map "[mix]" -c:v copy -c:a aac -b:a 192k -shortest final.mp4
```

- `adelay=<ms>|<ms>` places a cue (both channels).
- `volume=<dB>` sets per-cue gain from the manifest.
- `amix=normalize=0` keeps your manual gains (don't let amix auto-normalize).
- For VO ducking, use `sidechaincompress` with the VO as the sidechain key.
- `-shortest` trims to video length; `-c:v copy` avoids re-encoding the visuals.

## 9. Audio QA

Before final render:
- VO is intelligible and sits above music/SFX.
- No more than ~10 SFX hits; each maps to a real visual event.
- Major events land on beat (music mode) or inside their VO line (narration mode).
- SFX pre-trigger applied (events feel tight, not late).
- Music bed loops/ends cleanly; final hit lands on the logo lock.
- Loudness sane (target ≈ −14 LUFS integrated for web; check with `ffmpeg -af loudnorm=print_format=summary`).
- Licenses recorded for every audio asset.

## 10. Anti-patterns

- Adding audio only at the very end, then forcing visuals to ignore it.
- Sounding every single UI event (noise, not design).
- Cartoon SFX on serious enterprise UI.
- Music that fights VO (no ducking).
- SFX landing exactly on-frame (feels late) instead of pre-triggered.
- Random cuts that ignore the beat grid in a music-driven film.
- Hardcoding a TTS CLI that isn't installed.
