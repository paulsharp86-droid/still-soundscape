# STILL Beta 0.7l

Upload all five files in this folder into the root of the GitHub Pages repository, replacing the existing files. Keep 0.7k as a rollback. Refresh after deployment (an installed PWA may need to be closed and reopened).

## New in 0.7l — continuous chord voice leading
- The complete chord voicing is selected against the immediately preceding sounding voicing, retaining shared pitch classes at the exact same MIDI note. All original chord pitch classes, including extensions, are preserved.
- Each common note has its own sustained audio voice: there is no retrigger, release or volume reset when that pitch continues into the next chord. Only departing pitches are released and arriving pitches are attacked. When the chord instrument changes, old and new timbres crossfade at the chord boundary.
- Remaining voices favour small moves, natural inversions, restrained spacing and comfortable placement. The chord register is bounded to MIDI 45–67 (A2–G4), with a preference for the central register; this prevents the accumulated octave drift in earlier builds. Individual voicings can therefore sound different even though the harmonic progression stays identical.
- Same 14–18.67-second chord changes, chord timbres, 4.2-second attack, 0.7-second overlap, 5.2-second release setting, reverb and mix. No new UI controls, and no changes to the melody rules or motif development yet.
- Persistent chord voices are cleaned up after release or when playback stops. Updated version text and service worker cache name.

## New in 0.7k
- Chord-tone pitch-class memory is separate from the last three MIDI pitches. The two most recently played melodic chord-tone classes are disfavoured across octaves, including during chord changes. Passing-tone choices also look ahead toward less recently used chord tones. This is a soft preference to preserve voice continuity, exact alternation and valid motif starts.
- Chords change every 14–18.67 seconds (previously 21–28). Chord attack, overlap, release, timbre, progression and reverb are unchanged in 0.7l; common pitches now stay sustained.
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
- 1,980 paired simulated chord transitions with identical harmonic choices and timing, including tonality changes: all 3,243 shared pitch classes remained at the same MIDI pitch (versus 1,191 in 0.7k). All new voicings stayed inside MIDI 45–67 and preserved every chord pitch class.
- 7,200 paired melody events with both tonalities, both scale modes and three density levels: identical note pitches, roles, durations and expressive levels to 0.7k under the same random stream. Zero alternation or three-note MIDI memory violations. All 75 sequence starts passed the adjacent-degree check.
- Mocked Web Audio test verified sustained oscillator and gain identity, departing voice release timing, node cleanup and crossfading when an instrument changes.
- JavaScript syntax and ZIP integrity passed.

This is a synthesized native Web Audio prototype, not the SoundFont stage. The automated tests are not a listening test; actual chord balance and naturalness need to be assessed on the target device.
