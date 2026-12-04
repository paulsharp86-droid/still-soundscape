# STILL Beta 0.7g

Upload the contents of this folder into the root of the GitHub Pages repository, replacing the existing files.

## Beta 0.7g changes
- Prevents the same actual MIDI pitch from recurring within the previous four melody notes, including chord-change resolutions.
- Gives passing tones a modestly higher chance of appearing while preserving the existing neighbour rule: each passing tone is one scale degree from either the previous note or the intended next note, with a 50/50 anchor choice.
- Prevents consecutive passing tones. If recent-pitch history blocks a passing tone, the melody selects a fresh chord tone; a fresh scale tone is a final fallback to keep the line moving.
- Preserves the 0.7f chord voicing, longer chord envelope, reverb, and gentle late-only timing humanisation.
- Preserves independent chord and melody instrument selectors, separate voice/noise levels, presets, tonality and scale controls.

## Notes
This remains a synthesized native Web Audio prototype. It does not yet use SoundFont samples. The instrument selectors change the current synthesized timbres and are intended to be connected to the SoundFont engine in a later beta. Audio needs listening tests on a real device.
