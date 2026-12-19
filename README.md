# STILL Beta 0.7m

Upload all five files in this folder into the root of the GitHub Pages repository, replacing the existing files. Keep 0.7l(a) as a rollback. Refresh after deployment (an installed PWA may need to be closed and reopened).

## New in 0.7m — delayed motif recall
- A session-local memory stores up to eight distinct three-to-six-note melodic ideas, with their actual pitches, scale-degree contours, durations and note roles. It remembers motifs selected for immediate sequencing and occasionally an improvised phrase if no such motif has been available.
- The immediate sequence engine still uses the existing +/- one scale-degree start with an even random choice when both directions are feasible. Delayed recall is separate, and never interrupts an immediate sequence.
- A motif must be at least 45 generated seconds and 14 melody notes old before it is eligible for recall. Completed recalls schedule another opportunity after approximately 55–95 seconds plus musical feasibility (and at least 14 notes); the same stored motif cannot return again for at least 120 seconds. Actual timing varies with density and the availability of a suitable melodic/harmonic path.
- Earlier ideas return at a different pitch class through diatonic transposition. Most retain the rhythmic character of the original; some are gently stretched (12–20% before duration limits) or given a slightly different intended ending. Current harmony, density and note-role duration limits always take priority.
- The recall planner follows the original contour as closely as possible, subject to strict alternating chord/passing notes, actual three-note pitch memory, short steps and passing-note neighbour constraints. It uses the separate chord-tone pitch-class memory as a soft preference. The rest of a motif is reconsidered at each note, so a chord change can adapt it or end it early; ordinary improvisation continues with no inserted rest.
- Recall is deliberately subtle and occasional. All memory is reset on a new playback session or incompatible tonality/scale change. No new UI controls or changes to the hybrid chord engine, mix or instrument selectors.

## Preserved 0.7l(a) — more distinct chord transitions
- Retains the complete voice-leading optimizer and the same A2–G4 chord register as 0.7l.
- Notes shared between chords continue sounding at the same MIDI pitch and oscillator phase. Each shared voice now dips to 75% of its usual gain over 0.35 seconds, then gently swells back to full gain by 2.5 seconds after the change. This makes the boundary more apparent without retriggering or silencing the note.
- New chord voices have a 2.5-second attack instead of 4.2 seconds. This also applies to the opening chord.
- Outgoing voices retain the same 0.7-second overlap and 5.2-second release setting. Instrument changes continue to crossfade at chord boundaries. Reverb, chord durations, chord progression, controls, mix, and melody generation are unchanged.
- Updated UI version text and service worker cache.

## Preserved 0.7k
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
JavaScript syntax and ZIP integrity passed. A seeded test of 13,200 melody events across both tonalities, both scale modes and three density settings checked actual chord/passing roles, strict alternation, three-note MIDI repeat memory, chord-tone class memory, duration bounds and bounded motif memory. There were zero alternation or MIDI repeat violations. All 108 immediate sequence starts were adjacent diatonic degrees (47 above and 61 below).
The test produced 385 delayed recall starts (267 completed, 117 safely interrupted, one still in progress at the end of a run), with all returns meeting the minimum age. 855 of 975 recalled melodic movements retained the original direction, including intentionally altered endings. Scale/tonality change tests also passed. The hybrid chord audio/voicing functions were verified byte-identical to 0.7l(a).
This remains a synthesized native Web Audio prototype. The automated tests are not an audio audition: listen on the target device to judge recognizability, frequency and naturalness.
