// The three-state checkbox's styles, apart from styles.ts: only the components that draw one import them, so an app
// that never shows a checkbox doesn't carry them.
import { check3Css } from './check'

/** The three-state checkbox (mini-css/check's check3()): mini-css's own .check3, for a shadow root. Colours:
 *  --check-line, --check-bg, --check-doing, --check-done, --check-mark, --check-hover; size --check-size; its border's
 *  style --check-border-style (solid; an app's own state, such as dashed). Its tap area is --mini-hit across. */
export const checks = check3Css
