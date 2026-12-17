# STILL Beta 0.7k

Upload all five files in this folder into the root of the GitHub Pages repository, replacing the existing files. Keep 0.7j as a rollback. Refresh after deployment (an installed PWA may need to be closed and reopened).

## New in 0.7k
- Chord-tone pitch-class memory is separate from the last three MIDI pitches. The two most recently played melodic chord-tone classes are disfavoured across octaves, including during chord changes. Passing-tone choices also look ahead toward less recently used chord tones. This is a soft preference to preserve voice continuity, exact alternation and valid motif starts.
- Chords change every 14–18.67 seconds (previously 21–28). Chord attack, overlap, release, timbre, progression and reverb are otherwise unchanged.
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
JavaScript syntax and ZIP integrity passed. In a paired comparison of 200 fixed 16-note opening phrases per version (both tonalities and scale modes, maximum density, held opening harmony), the proportion of chord tones repeating the chord tone two chord-tone events earlier fell from 73.25% (879/1200) to 27.25% (327/1200). All jumps in this isolated opening test were four semitones or smaller. The additional guard-band notes are a musical trade-off.
A further 7,200 melody events simulated with changing chords, both tonalities, both scale modes and three density levels had zero role alternation or three-note MIDI memory violations and correctly maintained the separate chord-tone history. 86 sequence starts were validated for exact adjacent scale-degree transposition. Larger intervals remain possible when note constraints conflict, as in 0.7j.

This is a synthesized native Web Audio prototype, not the SoundFont stage. Live audio playback and perceived naturalness still need listening tests on the target device.
