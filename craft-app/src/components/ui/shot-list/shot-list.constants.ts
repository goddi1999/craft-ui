/*
 * Read from the reference frame by frame (https://www.instagram.com/reel/Dhc_Ui8BZ7s/), which
 * runs at 25 frames per second: the bar is white for two frames, then has its colour at once.
 */
export const FLASH_MS = 90;
/** The list has rolled one row on by the time the flash is over. */
export const ROLL_MS = 120;

export const SHOT_LENGTH = 1.6;
export const LOOP_HOLD = 0.6;

/** Rows that can be seen above and below the running shot. */
export const REACH = 2;
/** One row, in rem. */
export const ROW = 1.75;
/** How bright a row is, by its distance from the running shot. */
export const ROW_OPACITY = [1, 0.72, 0.36] as const;

/** The timeline moves this many pixels in a second; the playhead stands still. */
export const PER_SECOND = 56;
/** Where the playhead stands, in percent of the width. */
export const PLAYHEAD = 40;
/** Tracks below the shots. */
export const EXTRA_TRACKS = 4;
