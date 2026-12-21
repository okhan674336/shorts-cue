# Shorts Cue

Estimate voiceover length from a script and download draft SRT subtitles. Use Hindi, Hinglish, English, or other text with space-separated words. Everything runs locally, with no sign-in or external dependencies.

## Start

Select **Code → Download ZIP**, extract it, and open **index.html** in a modern browser. Choose **Try example** to preview a short bilingual script.

1. Enter your average speaking pace in words per minute and a target length in seconds.
2. Write one caption per line. Cut and paste lines to reorder scenes. The timeline updates on input.
3. Download the SRT and import it into your video editor. Check the timing against your recording before publishing.

Save your original script separately. Reloading the page clears the session.

## Timing model

Each group of characters separated by whitespace counts as one word. Empty lines are skipped. At 120 words per minute, a six-word caption lasts three seconds. Each cue ends at the cumulative word count multiplied by 60,000 and divided by the pace, rounded to the nearest millisecond. The target controls the remaining-time indicator. It never stretches captions or cuts the script.

The estimate excludes pauses, emphasis and music breaks. SRT is exported as UTF-8. Long captions are preserved as written. Split long lines manually for your screen size.

## Development

Run `node --test test.cjs` with Node 20+ to verify timing, invalid inputs, cue boundaries and bilingual SRT output. These checks use a simulated document. For a manual browser check, enter two lines of two words at 120 wpm and a target of 2 seconds. The second cue should start at 1.00s and the result should be right on target.

## Contributing

Please include a small reproducible example and run the tests before opening a pull request. Use fictional inputs in issues and tests.

## License

[MIT](LICENSE)
