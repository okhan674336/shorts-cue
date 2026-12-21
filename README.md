# Shorts Cue

Draft subtitles from a script, or fix a constant timing offset in an existing SRT file. Export SRT for editors or WebVTT for a website. All processing happens locally in your browser. No account, uploads or model download.

## Quick start

Select **Code → Download ZIP**, extract the archive and open **index.html**. Each workflow has a **Try example** button. Download your edits before reloading.

### Fix early or late subtitles

1. Choose **Adjust existing SRT**. Open a UTF-8 SRT file up to 2 MB, or paste the text. You can edit the captions and timestamps directly.
2. If captions appear half a second early, enter `500` in **Shift (ms)**. If they appear half a second late, enter `-500`. The shift applies to the original text each time, so you can experiment without compounding the offset.
3. Check the preview and download the result. The original file stays unchanged.

For example, a 500 ms delay moves the first cue from `00:00:01,000` to `00:00:01,500`. It keeps each duration and gap intact. The shift cannot fix gradual drift. For that, edit individual timestamps against your recording.

Use plain-text SRT with blank lines between cues and a time range such as `00:00:01,000 --> 00:00:03,500`. Numeric cue IDs are optional and regenerated at export. Multimedia formatting and position metadata are unsupported. WebVTT export treats tags as literal text. Overlaps, reversed ranges and negative start times block export. This editor handles existing captions, including simple SRT transcripts from Whisper. It does not transcribe audio.

### Estimate narration from a script

1. Choose **Plan from script**. Set a speaking pace, a target length and optionally a pause in milliseconds.
2. Write one caption per line in Hindi, Hinglish, English or another language that separates words with spaces. Reorder lines with cut and paste.
3. Check the timeline. Dark gaps indicate pauses. Export your draft and fine-tune the timing against the recorded voice.

At 120 words per minute, two lines of two words take two seconds. A 300 ms pause changes that to 2.3 seconds. Empty lines are skipped. The calculator rounds cumulative speech time to milliseconds, adding a pause only between captions. Target length never trims or stretches a cue.

## Development

Run `node --test test.cjs` with Node 20+ to verify timing, invalid inputs, cue boundaries and bilingual SRT output. These checks use a simulated document. For a manual browser check, enter two lines of two words at 120 wpm and a target of 2 seconds. The second cue should start at 1.00s and the result should be right on target.

## Contributing

Please include a small reproducible example and run the tests before opening a pull request. Use fictional inputs in issues and tests.

## License

[MIT](LICENSE)
