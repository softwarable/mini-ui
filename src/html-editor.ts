// <mini-html-editor>: an HTML document, edited as formatted text: framed, with a toolbar (the full set with
// tools="full"), a source view (source) and a word count (count). Pasted and loaded HTML is cleaned (editor-format.ts:
// safe tags only, http(s) links and pictures). The editing itself is rich-editor.ts, which <mini-md-editor> shares.
import { define } from 'mini'
import { RichEditor } from './rich-editor'

export class HtmlEditor extends RichEditor {}

define('mini-html-editor', HtmlEditor)
