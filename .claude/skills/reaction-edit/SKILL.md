---
name: reaction-edit
description: Edit the creator's TikTok recordings. Reaction mode (recording + clip): edit a raw talking-head REACTION recording into a finished 9:16 reaction video. Cuts every silence (strictly, on the audio) and wrong takes, keeps the "watch this with me" reaction intro, replaces the parts where the creator played the clip into the mic with the ORIGINAL clip full-screen, and adds captions just above the creator's head. Captions-only mode (a talking-head recording with NO clip): add captions and nothing else. Use when the user asks to edit a reaction video or caption a talking-head video, or drops a reaction recording plus the clip it reacts to (e.g. in the Drive "CONTENT CREATION/TO BE EDITED" folder).
---

# Reaction video editor

## The creator's rules (do not change them)

1. **Cut ALL silences, strictly, but keep the speech flowing.** (27 Nov: the creator found the cuts choppy, so tiny gaps inside a sentence, under 0.2 s, are kept; every pause longer than that is still removed.)
   **Never leave her phone's playback in her own pieces** (27 Nov): every pause where her mic hears the phone (a steady -30..-40 dB bed between her lines, she looks down) is a clip moment. Find the clip time by correlation (2-3 s windows; for music-only parts the match is weak, take the offset several windows agree on) and add it to `clip_runs`, so the clean clip plays there in sync. A clip run must last until her phone's sound STOPS (measure the 50 ms level: the phone bed is a steady -30..-40 dB; her voice starting or a drop to silence ends it), never end where the correlation fades, or her phone keeps playing after the box disappears. When the music-only part makes the audio match ambiguous, confirm the clip time from the picture (what she describes) and the length of her phone's playback. While she watches there is little to no zoom on her (creator's rule, 3 Dec): zoom her picture (`--watch-zoom 1.3`) ONLY if the phone in her hand is visible in a clip frame; otherwise leave it at 1.0. When her phone plays a different copy (repost, reaction video) and waveform correlation fails, boost her track (+12 dB, highpass 150) and transcribe the phone's words to anchor clip times, then match 20 ms loudness envelopes window by window (robust to re-encodes). Her audio is cleaned by `denoise.py` (built into render.py): the room noise is learned from her quietest moments and removed by spectral gating at 85% strength (about -7 dB of noise, her voice unchanged). The heavy FFT/NLM clean-up damaged her voice and was rejected; the light afftdn one did almost nothing. Every moment she is not speaking is removed: pauses between words and sentences, looking down, moving the mic to/from the phone, putting the mic down, breaths. Boundaries are taken from the AUDIO, never from ASR word times (those drift up to 0.4 s and both leave silence in and clip words). Nothing she actually says may be clipped: let every word finish.
2. **Cut wrong takes only when they are clearly wrong takes**: a sentence abandoned and restarted, a repeated phrase, a spoken instruction to the editor ("cut that part") together with the flubbed line it refers to. Don't cut small words, fillers inside a sentence or anything that might be intentional. When unsure, keep it and mention it.
3. **KEEP the reaction intro** ("I want you to watch this clip with me", "I need you to watch this video with me"). It tells viewers this is a reaction video. The creator explicitly asked for it to stay. Mid-video bridging lines like "let's continue hearing what she has to say" may be cut (she approved that in the first video); if in doubt, keep and ask.
4. **Clip parts play in a box while she stays on screen (coach layout, the creator's standing choice).** While she recorded, she held the mic to her phone; those stretches mark *which part of the clip she wants heard*. In the edit the ORIGINAL clip (video and its own audio) plays in a BIG box CENTRED at the top, covering more than half of the screen (1000x1050 at x 40, y 70 by default; creator's rule, 3 Dec: the corner box was too small), showing the clip's speaker from the head down to the chest/waist with their on-screen captions visible, never only the top of the picture or titles with the person cut off, and under it she is on screen watching: her own footage from the moment that clip part was playing in her recording. When she speaks, it is her alone, full frame, with captions. (`render.py` does this by default: `--layout pip`.)
5. **Ratio 9:16** (1080x1920, 30 fps).
6. **Captions only on the creator's speech**, 1 to 3 words at a time, positioned **just below her chest** in reaction videos with the big centred box (creator's rule, 3 Dec), always fully on screen; just above her head in captions-only videos. No captions over the clip (it has its own).
7. That's all. No B-roll or transitions unless the user asks. The zoom effect follows the 11 Dec rule under "Quick effects" (no black-and-white effect). Background music follows the 15 Dec rule under "Background music": every edit gets its own instrumental under her voice.
8. **Clip and creator never overlap.** While the clip plays, she is only watching or listening; while she speaks, the clip is not playing. She is never seen speaking without sound while the clip plays, and no line of hers is ever seen or heard twice. (In the pip layout her footage under the box must come from the exact moment that clip part was playing in her recording, never from a moment she was talking: render.py refuses otherwise. Check with a face strip: sample her face every ~1 s through every clip part and confirm her mouth is closed or reacting, not talking.)
9. **Follow-button CTA: PAUSED (coach, 22 Nov).** Do NOT add it. Her coach wants it hidden until she has done 60 days of one-on-one coaching (from 22 Nov 2026, so not before ~21 Jan 2027, and only when she asks). The asset is ready: `assets/follow_cta.mov` (from `scripts/make_cta.py`: a red "Follow" button, cursor click, "Following", once every 10 s, top-left, never any "follow my account" text); switch it on with `render.py --cta ../assets/follow_cta.mov`.
10. **Frozen clip during the hook (coach's rule, 22 Nov).** When she opens the video with her own words before the first clip part, the clip sits FROZEN in its box (top-right) on the exact frame it will start from, for as long as she talks. It starts playing only when she stops. render.py does this by default (`--hook-freeze off` to disable). While the frozen box is up, her captions stay at the same height but slide left of the box (shrinking only if a chunk is too wide, never below 60 px). Apply to every reaction video edited from now on; older videos are only redone one at a time when she brings them.
11. **Crop the clip to its speaker (coach, 22 Nov).** In the box, show the person in the clip from about the belly/waist to the top of the head: no ceiling, fans, lights, empty walls or titles above them. render.py does it by default (`--clip-crop subject`): it finds the speaker's face in the clip parts used and crops 4:5 with a little headroom down to the belly. Clips with no person (animals, landscapes, film wide shots) fall back to the picture-area crop. Check the box in the frames every time.

## One video at a time (creator's rule)

When there are several videos to edit, do them strictly ONE AFTER ANOTHER:
1. Edit video 1 completely.
2. Cross-check it against EVERY rule (silence check, word check for clipped/missing words, clip is the original and plays in the box, face strip shows her only watching under the clip (rule 8), intro kept, only clear wrong takes cut, captions above the head, 9:16, ffprobe, frames).
3. Fix anything that fails and re-check.
4. Send it to the chat (SendUserFile) and move its raw files to DONE.
5. Only then start video 2.
Never batch-render several and check afterwards; never start the next one while the current one has an open problem.

## Two modes

| What she uploads | Mode | What to do |
|---|---|---|
| A recording **plus** the clip it reacts to | **Reaction** | Everything below: rules 1-7. |
| A recording **alone** (just her talking, no clip to react to) | **Captions only** | Add captions, and that is all: no cuts, no silence removal, nothing added. The video plays exactly as recorded. |

### Captions-only mode

```bash
python3 -I $SK/captions_only.py video.mp4 WORK --models "$MODELS"          # prints WORDS [id|time]word
python3 -I $SK/captions_only.py video.mp4 WORK --models "$MODELS" --say 37=eight --say 38=ball. --say 56=
python3 -I $SK/render.py WORK "<name> - EDITED.mp4"
```
- Same caption style and position as reaction mode (1-3 words, just above her head, Inter Black, white with black outline).
- Review the WORDS like an editor: fix accent mishearings (cross-check doubtful lines with whisper small.en), and hide stammered or restarted words in the captions only (`--say ID=`). The audio and video are never changed.
- Check: duration equals the original, frames show captions above the head, then deliver as usual.

## Sending clips for her to react to (creator's rule)

She downloads clips to her phone to play them while she records, and full-quality files are too slow to download. Whenever you send her a saved clip to react to, send the small phone copy, never the full file:

```bash
bash $SK/scripts/phonecopy.sh "<title> (original).mp4" "<#> - <title>.mp4"   # 480p, ~290 kbps: 1-6 MB
```

Name it with its number first ("53 - Be the first.mp4") so her recording can be matched to it. Keep the full-quality original for editing: the edit always uses the original, never the phone copy.

## Colour grade and quick effects (creator's rule, 9 Dec 2026)

**Grade every new recording** to her standard look unless she says it's already graded (then leave its colour alone). Her own setting in Samsung Studio was Exposure +38, Contrast +53 and Sharpness +71. Matched against her graded "TEST" video (same room), it gives deeper curtains, warmer and richer skin, and more punch and sharpness. The ffmpeg equivalent is:

```
colorchannelmixer=rr=1.02:gg=0.99:bb=0.94,curves=master='0/0 0.12/0.03 0.235/0.12 0.40/0.33 0.596/0.604 0.78/0.83 1/1',eq=saturation=1.15,unsharp=5:5:0.9
```

Check one frame before and after: skin should look rich brown, not orange, and highlights on her forehead should not burn out. In a different room or light, re-match it against TEST.

**Quick effects: zoom only, and only where she earns it** (creator's rule, 11 Dec 2026, replaces the 9 Dec list):
- **No `think` (black and white) effect.** She found it unnecessary. Don't use it unless she asks for it again.
- `zoom` + `whoosh`: a short punch-in on her face (about 1 s, 1.08-1.12x; use 1.08 when the caption sits high) with a `whoosh` in the pause just before it. Use it only at a moment where **both** are true:
  1. **The transcript** shows her doubting or correcting herself, then carrying on: a self-correction ("It is, in fact, it's not even you, it is your future you"), a hedge ("I think, to an extent"), or a pause while she searches for the word ("in... quality currency").
  2. **Her face** shows a gesture there (raised brows, a look aside, a smirk). Check a frame before you place it.
- If no moment meets both, add no effect. One or two per video at most. `chime` is still allowed in a pause after a warm line.

The sounds are synthesized in `fx.py`, so there's no copyright risk. Trending TikTok sounds have to be added in the TikTok app. Put effects only where her delivery gives a natural moment, and say where they went.

## Background music (creator's rule, 15 Dec 2026)

Every finished edit gets an instrumental bed, added as the LAST step (after zooms and SFX):
- **Pick by the script's mood.** Read the transcript: calm, soothing, reflective or spiritual → calm music (soft piano, lo-fi). Straightforward, motivational or authoritative → faster, driving music (uplifting cinematic, Afrobeat/Amapiano groove). She likes the "Uplifting cinematic" style best.
- **A different track for each video** in a batch. The ready-made library is in the scratchpad `bgm/` folder (Soft lo-fi chill, Amapiano groove, Uplifting cinematic 1-3: 120 s each, looped if the video is longer). New tracks: vidIQ `generate_music` (25 credits), or, when vidIQ is short of credits, fal `fal-ai/stable-audio-25/text-to-audio` through Composio (prompt + `seconds_total` ≤ 190; fetch the result from `queue.fal.run/.../requests/{id}`). Instrumental only, no vocals.
- **Never louder than the speaker.** Normalise the music to -28 LUFS (about 14 dB under her voice), duck it further whenever anyone speaks (sidechain), fade in 1 s and out 2.5 s, and keep the video stream untouched:

```bash
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN"); FO=$(python3 -c "print($D-2.5)")
ffmpeg -y -i "$IN" -stream_loop -1 -i "$MUSIC" -filter_complex "[1:a]atrim=0:$D,asetpts=PTS-STARTPTS,loudnorm=I=-28:TP=-4:LRA=11,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=1,afade=t=out:st=$FO:d=2.5[m];[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit[v][sc];[m][sc]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=350[md];[v][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$OUT"
```
- **Check:** transcribe a stretch of the mixed file and compare with the unmixed one (the words must match), and listen for the clip's own audio staying clear. Say which track went on each video.

For talking-only videos, grade, captions (strip above her head), effects and sound all go on in one pass:

```bash
python3 -I $SK/captions_only.py video.mp4 WORK --models "$MODELS"     # words; fix them in WORK/edl.json
python3 -I $SK/fx.py $SK WORK video.mp4 "<name> - EDITED.mp4" WORK/fx.json
# fx.json: {"grade": "<filter above, or null if already graded>", "face_center": [x, y],
#           "effects": [{"kind": "zoom"|"think", "from": FRAME, "to": FRAME or -1, "scale": 1.12}],
#           "sfx": [{"name": "whoosh"|"boom"|"chime", "at": SECONDS}]}
```
A phone recording at 120 fps (or rotated) must first be made into an upright 30 fps master
(`ffmpeg -i raw -vf fps=30,scale=1080:1920 -c:v libx264 -crf 12 -c:a copy m.mp4`), because fx.py cuts by frame number.

For reaction videos, the grade goes on in render.py (`--grade "<filter>"`; it grades only her footage, never the clip). Effects come after, as a second pass on the rendered edit with `"captions": false` in fx.json. Use `$S/txcode/maptime.py`-style mapping (from the piece list in edl.json) to turn source times into output frames.

Split-layout framing (creator's rule, 11 Dec 2026, replaces 9 Dec):
- **The clip must not cover half the screen.** It sits at the top in a 1080x780 box (render.py's default `SPLIT_H = 780`, about 40%), and her panel below it is 1080x1140.
- **No empty space above her head.** Never show the wall, curtains or ceiling light above her. Her head (hair top) touches the top of her panel, and the panel shows her head, neck and upper chest down to just above her breast. Never cut off her jaw or neck.
  - Set `--me-crop-y Y` from a gridded frame of HER during the clip playback: Y = hair top minus ~10-20 px. analyze.py's head_top is often wrong (#61 said 272 when her hair top was ~650), so always check a frame.
  - If her head is small in the recording (she sat back from the phone, e.g. #55 and #56, where the panel at 1x showed her down to the waist), add `--me-zoom 1.2`-`1.25`: the panel zooms in around her face so it shows head to just above the chest. `--me-crop-y` stays the panel top in her 1080x1920 frame.
- `--clip-crop-rect 1080,780,0,Y`: pick Y from a gridded clip frame so the clip speaker shows from head to neck/shoulders. If the clip's own subtitles don't fit too, keep the speaker's face.
- Check one mid-clip frame of the output before sending: there should be no gap above her head, and her jaw and neck must be in view. Check the clip box on several frames too: the speaker moves, so a crop that fits one frame can cut her head on another (#56: Y=550 cut the headband, Y=420 fit).
- "Delete" said on camera is an instruction to the editor (#55: "The information they give you is verdict. Delete. The information they give you, their behavior is…"): cut it AND the flubbed line before it.

**Clip not played in the recording** (#69, #70, #73, #74 on 9 Dec: she talked her own version and never held the mic to the phone): there are no clip runs. Edit it as a talking piece: cut silences and restarts as usual, then render with `--layout split` and no clip (full frame, chip captions above her head). Don't insert the clip, because it marks nothing she wanted heard. Tell her, so she can say if she wanted the clip at the start.

## The clip must be the ORIGINAL

**Exception (creator, 27 Nov): when she reacted to a reactor's/pastor's video and says to follow that version, use THAT version's scene, cut out of it** (only the scene area: no reactor face, voice or talking parts; watermark blurred with `delogo`; letterboxed into 1080x1920 and cropped with `--clip-crop-rect`). Her phone then matches it exactly, so every playback syncs by waveform. Always check which copy her phone played before choosing the clip.

If the uploaded clip is someone else's reaction to a video (another person talking over it, an inset, a screen recording of TikTok, a repost or compilation), do NOT use it. Find the original post that footage came from and edit with that: see `references/find-original.md` (search, download through the Composio workbench, save "<title> (original).mp4" to TO BE EDITED, confirm by frames). Credit the original poster.

## Inputs

Two files per video, normally in Drive `CONTENT CREATION/TO BE EDITED`:
- the reaction recording (large, phone video; often 100 MB+, HEVC, rotated)
- the clip being reacted to (small, usually the downloaded TikTok)

Tell them apart by size/duration and by the frames (the creator vs the other person). Getting them:
- Files under 10 MB: Google Drive connector `download_file_content` (it saves to disk and prints the path).
- Larger files: Composio `GOOGLEDRIVE_DOWNLOAD_FILE` (account = the creator's Drive) returns a signed `s3url`; `curl` it within the hour.

## Pipeline

```bash
SK=.claude/skills/reaction-edit/scripts
bash $SK/setup.sh "$MODELS"                                    # once per machine (~1.1 GB, cached)
python3 -I $SK/analyze.py reaction.mp4 clip.mp4 WORK --models "$MODELS"
#   finds the CLIP runs (rec time -> clip time) and the face/caption position
python3 -I $SK/edl.py WORK --models "$MODELS"
#   cuts on the audio and prints WORDS as [id|time]word plus the piece list. Nothing is cut yet
python3 -I $SK/edl.py WORK --models "$MODELS" --cut 9-30,82-88 --say <id=Text> ...   # ids/ranges comma-separated in ONE --cut
#   ids come from THIS script's WORDS line (they change whenever clip_runs change: re-read them)
python3 -I $SK/render.py WORK "OUT.mp4"                       # ~1 min after the first run
python3 -I $SK/check_gaps.py OUT.mp4 -45                      # must print "none" for her pieces
```

### Review step (this is where the judgement goes)

Read the analyze.py transcript top to bottom like an editor:
- **Wrong takes**: a phrase said twice, a restart ("when you have bigger ones, bigger amounts of money" -> cut "bigger ones,"), a sentence abandoned midway. `--cut` the ids of the discarded version.
- **Clip runs**: each should match a moment she played the clip. If a run is missing or extra, fix `clip_runs` in `analysis.json` (rec start/end, clip start/end) and rerun edl.py.
- **Instructions to the editor said on camera** ("cut that part", "remove this", "start again"): cut the instruction AND the flubbed line it refers to.
- **Clip edges**: check each clip piece's in/out against the clip's own word timings (run `analyze.py`'s parakeet on clip.wav, or peek at a few seconds). The first clip usually starts at 0:00 even if detection says ~1 s; never start or end a clip piece mid-word.
- **Short replays** (under ~1.5 s, too short to auto-detect; her audio is quiet like the playback, ~1/3 of her own voice level): she held the mic up, so she wants it heard. Add it to `clip_runs` in `analysis.json` (find its clip time by cross-correlating that second against clip.wav) so it plays as a full-screen clip moment, like the rest of the clip.
- **Music-only clips** (no one talking, e.g. an animal video with a song): edl.py detects this and never trims the clip edges; pieces she paused between are joined exactly, so no footage is lost.
- **Other people's voices** (27 Nov: a man in the room said "Look at this video" right after her intro): anything said by someone who isn't her is cut. Be suspicious of short lines that repeat her intro or don't fit her sentence, and check them before keeping them.
- **Asides** ("what am I saying?", talking to someone off camera, usually quieter than her normal voice): cut them, like an editor instruction. Re-check doubtful lines with the second model (whisper small.en) before deciding.
- **Playback speed**: her phone sometimes plays the clip faster (~1.25x), so the offset drifts and detection stops early. If her transcript contains the clip speaker's words right after a clip run, extend that run by hand (rec end = where her own voice starts; clip end = a clean word boundary in the ORIGINAL clip, at normal speed).
- **Watch the WHOLE clip before deciding where it ends.** If her playback stops before the clip's payoff (the moment the clip is about and that she reacts to, e.g. "Left church": the uncle lights a cigarette after leaving church), extend the clip piece to include it, normally to the clip's end. Her stopping early is not a choice to cut the punchline.
- **Accidental clip snippets before the real playback** (she tapped play, then restarted from 0:00): cut them like a false start.
- **A word ending edl.py dropped** ("dropped wordless burst ... check it is not a word" that IS a word, e.g. #28 "attract them" lost "them"): rerun edl.py with `--keep-time 42.3-42.5` (rec time) so that burst is always kept.
- **Clipped words are the worst error.** Bursts of her voice with no word of their own (word endings like "acti-vities", "hap-pens") are kept automatically when they touch speech; never drop them. Confirm by listing `kept wordless burst` pieces and checking each is -10..-25 dB voice, not a bump.
- **Clip playback that analyze.py misses** (her phone played it ~1.25x and held close, so it is as loud as her voice): her transcript then contains the clip speaker's sentences. Map them by hand: get the clip's word times (normal speed) and set `clip_runs` (rec start/end where the playback is, clip start/end at clean sentence boundaries); `--cut-time` scrubbing fragments and false starts.
- **Silent / mime reactions** (no speech in her recording, e.g. recreating another creator's gestures): ask which sound plays under her part before editing. For a lip-sync to another creator's audio, build ONE continuous soundtrack (clip audio, real silence, their line placed on her matching moment) as a WAV and mux it; never rely on adelay/apad gaps, they leave timestamp holes that drop audio on some players. Credit both creators.
- **Caption spelling**: the ASR is English-only. In her accent "eagle" comes out as "ego"/"Igolo"; fix every one. Fix Nigerian words and mishearings with `--say` (e.g. `--say 30=Money --say 76=Omo, --say 77=` where an empty value hides a word). This changes captions only, never the audio.
- Never cut the creator's actual opinion, story or punchline to shorten the video.

### Layouts
- `--layout pip` (DEFAULT, the creator's standing choice since 21 Nov): she stays on screen, using her own footage from while the clip played, and the clip plays with its sound in a 4:5 box in the top corner away from her face. The box is 1000x1050 centred at the top (x 40, y 70); `--box W,H,X,Y` overrides (e.g. 1000,1200,40,70 for a clip with titles above a film scene). While the box is on screen (hook and watching) her picture is moved down (top filled with a blurred stretch of the wall) so her eyes sit just below the box; when she talks alone she is shown normally. The crop must show the clip's person head to waist: the face finder picks it automatically; when it picks wrong or finds no face, set `--clip-crop-rect W,H,X,Y` (in the clip's 1080x1920 frame, same shape as the box) by looking at a full clip frame. Check a hook frame and a clip frame for this. The 4:5 crop is centred on the clip's picture, skipping black bars (`--clip-crop-y` overrides). Her footage under the box is mapped from `clip_runs` by playback speed (her phone often played ~1.25x, so it is slowed to fit) and kept 0.15 s after a run starts and 0.5 s before it ends, so her mouth never moves into a line under the clip. If a clip piece runs past what she watched (e.g. the payoff added later), shorten that run's `me_end` to where she still sits watching, and the footage is stretched to cover it. render.py REFUSES to render if any footage under the box overlaps her speech (kept pieces or her words outside runs).
- `--layout full`: the clip fills the frame. Only if she asks for it.
- Check every pip render with a face strip (her face every ~1 s through every clip part): mouth closed or reacting (smile, frown, gasp), never talking; she must not be leaning out of frame. Also check the same clip line never plays twice (drop replay pieces that repeat a line already played). Check frames: the box must sit over the wall or her hair, never over her eyes or mouth. Then run the face-strip check from rule 8.

- **Quiet recordings**: when her voice is soft (edl.py prints the threshold; words go missing from WORDS or the output), rerun edl.py with `--thr -48` (any value above the pauses' noise, usually -60..-70 dB). Word ids change: re-read WORDS before `--cut`/`--say`.
- **Clip watched with the sound off** (she looks down at her phone in silent pauses, then narrates): map each pause to the matching part of the clip by the PICTURE (contact sheet of the clip every 0.5 s vs. what she says next), set those as `clip_runs`, and use `--clip-no-trim`.
- **The saved clip doesn't match what she played** (different dialogue or a different video of the same story): find the version she played. If its first poster can't be traced, cut the clean part from the reaction copy she used, remove the TikTok watermark with `delogo`, keep the reactor's face box out of the pip crop (`--clip-crop-y`), and credit "original creator unknown".

### Check before delivering

0. **Silence check**: `check_gaps.py OUT.mp4 -45` must list no gaps inside her pieces (it maps output times; compare with the piece list). Fix and re-render if it does.
0b. **Word check**: transcribe the output's creator pieces and compare with the WORDS list: every kept word must be there and complete, no filler sounds (hmm/uh/lip smacks) left as their own pieces.
1. Grab frames at a creator piece, at each clip piece and at a cut, and look at them: the clip must fill the frame, captions must sit above the head without covering the face and without running off the edges.
2. `ffprobe` the output: 1080x1920, 30 fps, h264 + aac, duration about equal to the sum printed by edl.py.
3. If captions look off, rerun render.py with `--caption-y <px>` (baseline) or `--size`.

### Deliver

- **TikTok can't decode WebM** (24 Dec 2026: the app said "couldn't decode"). Always ALSO upload the H.264/AAC MP4 to an `EDITED (MP4 - for TikTok)` folder next to the WebM folder; that is the file she posts.
- **Always deliver WebM** (creator's rule, 23 Dec 2026). Convert the finished MP4 (VP9 + Opus, same quality look):
  `ffmpeg -i "<name> - EDITED.mp4" -c:v libvpx-vp9 -crf 32 -b:v 0 -deadline good -cpu-used 4 -row-mt 1 -tile-columns 2 -pix_fmt yuv420p -c:a libopus -b:a 128k "<name> - EDITED.webm"`
  Send the `.webm` with `SendUserFile` (display: render). Name it `<original name> - EDITED.webm`.
- **Upload the WebMs to her Drive**: an `EDITED (WebM)` folder inside the Drive folder the raws came from (Composio Drive account the raws were downloaded with). Large files: Blotato `create_presigned_upload_url` → `curl -T` the file to the presigned URL → in the Composio workbench download the publicUrl, `upload_local_file`, then `GOOGLEDRIVE_RESUMABLE_UPLOAD` with `folder_to_upload_to` (mimetype video/webm). Check each one is listed in the folder with the right size.
- Record it in the sheet "Edited Videos Record" (Sheets artifact https://claude.ai/artifact/VA6ARh4Aaue4y9KHD53L5n, Claude Docs project e404c207-18f6-4252-9639-2cf8fa8e93d1, sheet "Videos"). Columns: A #, B Posted (tick box), C Title, D Status (Edited = yellow, Up next = red, Posted = green), E Mode, F Date edited, G Raw (sec), H Edited (sec), I Link you sent (the link she sent for the clip, or "Clip uploaded to Drive" / "No clip"), J TikTok description, K TikTok post. If the title already has a row (usually "Up next"), update it; otherwise write under the last record, never over another row, and give the new row the tick box and status dropdown. Never record what was cut (she asked for that column to go). Credit notes and captions to check go in the "Details" sheet only if needed.
- Report: final length vs raw length, what was cut (listen lines, wrong takes), and any caption words you corrected.

## How it works (for debugging)

- **Clip detection** (analyze.py `align`): band-passed audio, 1 s windows every 0.25 s, normalised cross-correlation against the whole clip. A real playback keeps the same offset (rec time minus clip time) for seconds; chance matches don't. Runs are grown into quiet edges, tightened with 0.4 s windows, and cut where her own (much louder) voice starts. If she rewound and replayed a bit, the repeat is dropped so the viewer hears each clip line once.
- **Words**: NVIDIA Parakeet TDT 0.6B (sherpa-onnx, offline) on everything outside the clip runs, with token timestamps; word ends are clamped to the speech burst (Silero VAD).
- **Pieces** (edl.py): 10 ms loudness frames; speech = louder than max(floor+30, speech_level-27) dB (about -40 dB on her phone, where silence is gated to ~-90). Runs closer than 0.07 s (inside a word) join; every other gap is removed; 0.02 s / 0.04 s kept before/after each run. Each group of runs is transcribed on its own for accurate words; wordless runs and tiny filler-only runs are dropped. `--cut` splits at the quietest 10 ms between words. Clip edges use the clip's 1-4 kHz band so its music bed isn't mistaken for speech; where she paused mid-phrase the two clip pieces join exactly, where she paused in a silence the silence is trimmed.
- **Render**: both inputs are converted once to upright CFR 1080x1920 mezzanines with loudness-normalised (-14 LUFS) audio; pieces are frame-snapped, trimmed, given 8 ms fades and concatenated; captions are an ASS file (Inter Black, white, black outline) burned in at `head_top - 30` px.
