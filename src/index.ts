// The main import: <mini-toast>, <mini-dialog>, <mini-menu> and <mini-drawer>, defined on import, and the helpers
// around them. The rest have their own imports, so a page carries only what it uses: mini-ui/date-picker,
// mini-ui/swatches, mini-ui/icon-picker, mini-ui/icons, mini-ui/node (with title and note), mini-ui/add-row,
// mini-ui/editor.
export type { DatePicker, DateShortcut } from './date-picker'
export type { Drawer, DrawerCloseReason } from './drawer'
export { type ConfirmOptions, closeDialog, confirmDialog, isDialogOpen } from './dialog'
export type { Menu, MenuCloseReason } from './menu'
export type { Swatch, Swatches } from './swatches'
export { hideToast, type ToastOptions, toast } from './toast'
export { focusedElement, isTyping } from './lib/focus'
export {
  formatRange,
  formatWhen,
  type DateRange,
  type TitleMark,
  type TitleParser,
  type TitleParts,
  type When,
} from './lib/when'
import './drawer'
import './menu'
