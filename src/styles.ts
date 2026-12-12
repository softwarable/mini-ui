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

/** Buttons: as tall as the kit's (--mini-control-h: 34px, 44px on a touch screen), its corners, the surface colour;
 *  `.primary` in the accent, `.danger` red; a soft focus halo. */
export const buttons = css`
  button {
    font: inherit;
    color: var(--mini-text);
    background: var(--mini-surface);
    border: 1px solid var(--mini-border);
    border-radius: var(--mini-radius-sm);
    height: var(--mini-control-h);
    min-width: var(--mini-control-h);
    padding: 0 10px;
    cursor: pointer;
    font-weight: var(--mini-weight-medium);
  }
  button:hover {
    background: var(--mini-surface-muted);
  }
  button.primary {
    background: var(--mini-accent);
    border-color: var(--mini-accent);
    color: var(--mini-accent-text, #fff);
  }
  button.primary:hover {
    filter: brightness(1.08);
  }
  button.danger {
    background: #dc2626;
    border-color: #dc2626;
    color: #fff;
  }
  button.danger:hover {
    background: #b91c1c;
  }
  /* keyboard focus: a soft halo in the button's own colour, not the browser's hard outline */
  button:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--mini-accent-line);
  }
  button.danger:focus-visible {
    box-shadow: 0 0 0 3px color-mix(in srgb, #dc2626 35%, transparent);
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
