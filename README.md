# STILL Beta 0.7j

Upload all five files in this folder into the root of the GitHub Pages repository, replacing the existing files. Keep 0.7i as a rollback. Refresh after deployment (an installed PWA may need to be closed and reopened).

## Experimental melody and mix
- Strict alternation of actual chord tones and non-chord passing tones at note onset, including all chord extensions, sequences and chord changes.
- Keeps the last three actual MIDI pitches out of selection. The last note finishes at a chord change; the next eligible chord tone favours a nearby resolution.
- Retains the density-dependent chord-tone duration (1.5–2.5 seconds at maximum density, four times longer at minimum) and passing-note duration (0.5–1.25 seconds), plus existing small late-only timing offsets.
- Uses directional local phrase ranges, with short intervals and neighbouring passing tones preferred. If the constraints conflict, strict alternation, pitch memory and continuous motion take priority: a wider interval, additional diatonic pitch in pentatonic mode, or a pitch within four semitones beyond the normal octave may be used. No chromatic fallback.
- Records 3–6 notes, then immediately sequences a suitable motif one scale degree above or below its origin, with an even random draw between two valid starts. If an available motif cannot support both starts, improvisation continues until one can. The sequence follows the transposed contour as closely as the note rules allow. Rhythms are retained when the roles match; otherwise mapped to the new note type's duration range. If harmony rules invalidate a sequence, improvisation resumes.
- Slight phrase-shaped dynamic variation and softer passing tones. Melody envelopes sustain through the next note onset and release gently afterward, with a short overlap independent of duration/density.
- Pink noise gain scale increased from 0.033 to 0.055; chord and melody bus gains trimmed to 82% of their former values. The reverb send now follows the instrument faders so a muted instrument does not leak new wet signal.
- Same presets, independent instruments, volume controls, tonality controls and storage keys. Updated service worker cache name.

## Notes
This remains a synthesized native Web Audio prototype, not the SoundFont stage. The final build passed JavaScript syntax, archive integrity and a 12,000-note simulated melody run covering both tonalities, both scale modes and three density values. No alternation or three-note MIDI repeat violations occurred in that run. The remaining interval/scale/neighbor exceptions reflect the experimental priority rules above. Audio playback and perceived naturalness need listening tests on the target device.
