// The three-state checkbox's styles, apart from styles.ts: only the components that draw one import them, so an app
// that never shows a checkbox doesn't carry them.
import { check3Css } from './check'

/** The three-state checkbox (check.ts's check3()): the kit's own .mini-check3, for a shadow root. Colours:
 *  --mini-check-line, --mini-check-bg, --mini-check-doing, --mini-check-done, --mini-check-mark-color, --mini-check-hover; size --mini-check-size; its border's
 *  style --mini-check-border-style (solid; an app's own state, such as dashed). Its tap area is --mini-hit across. */
export const checks = check3Css
