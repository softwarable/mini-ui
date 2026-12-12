// Styles the components share. They draw in shadow roots, so a page's CSS doesn't reach them; the tokens
// (--mini-*) do, so each app's theme (light/dark, accent, font) still applies.
import { css } from 'mini'

/** What every component starts with (a page's own resets don't reach a shadow root). */
export const base = css`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
`

/** A quick fade in, for things that pop up. */
export const fadeIn = css`
  @keyframes mini-fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`
