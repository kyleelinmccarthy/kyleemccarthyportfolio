/**
 * The text colours for each theme. app/globals.css declares the same values as
 * `--ink` and `--muted` (a test keeps the two in step); they live here so the
 * contrast test and the share image can read them.
 */
export const textColors = {
  day: { ink: '#16193A', muted: '#1E274B' },
  night: { ink: '#F2F0FF', muted: '#BAC1EE' },
} as const
