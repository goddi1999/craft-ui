/**
 * A made-up voice for the demo: syllables in short bursts with a breath between phrases.
 * Returns the loudness (0 to 1) at a time in seconds.
 */
export function demoVoice(seconds: number): number {
  // a phrase swells and dies away; between two phrases the voice only drops, it is not silent
  const phrase = 0.3 + 0.7 * Math.max(0, Math.sin(seconds * 1.1)) ** 0.4
  const syllable = 0.55 + 0.45 * Math.sin(seconds * 9.5)
  const word = 0.7 + 0.3 * Math.sin(seconds * 3.7 + 1)
  return Math.min(1, phrase * syllable * word * 1.8)
}
