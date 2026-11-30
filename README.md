# STILL Beta 0.7e

Upload the contents of this folder into the root of the GitHub Pages repository, replacing the existing files.

## Beta 0.7e changes
- Replaces the continuous major/minor gravity slider with a clear Major / Minor selector. Tonality changes are applied at the next chord change.
- Adds independent chord and melody instrument selectors (piano, violin, harp and steel-string guitar). These are distinct synthesized approximations for now; SoundFont samples are planned for a later version.
- Moves the chord voicing down one octave.
- Adds independent chord, melody and pink-noise volume sliders. There is no master slider; use the device volume for overall loudness.
- Adds occasional stepwise non-chord passing tones, with no consecutive passing tones. Passing tones are adjacent by one scale degree to either the previous note or the intended next note.
- Uses discrete 0.25-second duration choices with subtle timing variation. Chord-tone durations scale from 1–2 seconds at maximum density to 4–8 seconds at minimum density. Passing tones remain 0.25–1 second at all density settings.
- Preserves the existing progression engine, presets, reverb, offline PWA structure and saved settings. Existing 0.7 settings are migrated where possible.

## Notes
This remains a synthesized native Web Audio prototype. It does not yet use SoundFont samples. The instrument selectors change the current synthesized timbres and are intended to be connected to the SoundFont engine in a later beta. Audio needs listening tests on a real device.
