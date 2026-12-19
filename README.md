# STILL Beta 0.7l(a)

Upload all five files in this folder into the root of the GitHub Pages repository, replacing existing files. Keep both 0.7l and 0.7k as rollbacks. Refresh after deployment (an installed PWA may need to be closed and reopened).

## New in 0.7l(a) — more distinct chord transitions
- Retains the complete voice-leading optimizer and the same A2–G4 chord register as 0.7l.
- Notes shared between chords continue sounding at the same MIDI pitch and oscillator phase. Each shared voice now dips to 75% of its usual gain over 0.35 seconds, then gently swells back to full gain by 2.5 seconds after the change. This makes the boundary more apparent without retriggering or silencing the note.
- New chord voices have a 2.5-second attack instead of 4.2 seconds. This also applies to the opening chord.
- Outgoing voices retain the same 0.7-second overlap and 5.2-second release setting. Instrument changes continue to crossfade at chord boundaries. Reverb, chord durations, chord progression, controls, mix, and melody generation are unchanged.
- Updated UI version text and service worker cache.

## New in 0.7k
- Chord-tone pitch-class memory is separate from the last three MIDI pitches. The two most recently played melodic chord-tone classes are disfavoured across octaves, including during chord changes. Passing-tone choices also look ahead toward less recently used chord tones. This is a soft preference to preserve voice continuity, exact alternation and valid motif starts.
- Chords change every 14–18.67 seconds (previously 21–28). Chord overlap, release, timbre, progression and reverb are retained. The faster attack and gentle common-tone dip are specific to 0.7l(a).
- Normal melodic range remains the same; the existing guard band is widened by one semitone at each edge (from four to five) where needed to escape oscillation without a larger melodic jump. The score strongly favours returning to the normal range; escape notes can occur more often than in 0.7j.

## Preserved melody and mix
- Strict alternation of actual chord tones and non-chord passing tones at note onset, including all chord extensions, sequences and chord changes.
- Keeps the last three actual MIDI pitches out of selection. The last note finishes at a chord change; the next eligible chord tone favours a nearby resolution.
- Retains the density-dependent chord-tone duration (1.5–2.5 seconds at maximum density, four times longer at minimum) and passing-note duration (0.5–1.25 seconds), plus existing small late-only timing offsets.
- Uses directional local phrase ranges, with short intervals and neighbouring passing tones preferred. If the constraints conflict, strict alternation, pitch memory and continuous motion take priority: a wider interval, additional diatonic pitch in pentatonic mode, or a pitch within five semitones beyond the normal octave may be used. No chromatic fallback.
- Records 3–6 notes, then immediately sequences a suitable motif one scale degree above or below its origin, with an even random draw between two valid starts. If an available motif cannot support both starts, improvisation continues until one can. The sequence follows the transposed contour as closely as the note rules allow. Rhythms are retained when the roles match; otherwise mapped to the new note type's duration range. If harmony rules invalidate a sequence, improvisation resumes.
- Slight phrase-shaped dynamic variation and softer passing tones. Melody envelopes sustain through the next note onset and release gently afterward, with a short overlap independent of duration/density.
- Pink noise gain scale increased from 0.033 to 0.055; chord and melody bus gains trimmed to 82% of their former values. The reverb send now follows the instrument faders so a muted instrument does not leak new wet signal.
- Same presets, independent instruments, volume controls, tonality controls and storage keys. Updated service worker cache name.

## Verification
Automated mocked Web Audio envelope and lifecycle tests validate the 25% dip, recovery, 2.5-second attack, unchanged release and overlap, oscillator identity and instrument switching. JavaScript syntax and archive integrity passed. The musical selection and scheduling code is unchanged from 0.7l.

This is an A/B listening experiment, not a SoundFont build. The actual perceived distinction between chords needs a device listening test.
