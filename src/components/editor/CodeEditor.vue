<template>
  <div class="code-editor-shell ltr-code" :class="{ 'is-readonly': readonly }">
    <div ref="editorMountRef" class="cm-host"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { EditorState, Compartment, StateEffect, StateField } from '@codemirror/state'
import {
  Decoration,
  EditorView,
  highlightActiveLine,
  keymap,
  lineNumbers,
  type DecorationSet
} from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab, undo, redo } from '@codemirror/commands'
import { searchKeymap, highlightSelectionMatches, openSearchPanel } from '@codemirror/search'
import { autocompletion, completionKeymap } from '@codemirror/autocomplete'
import { bracketMatching, indentOnInput } from '@codemirror/language'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { vue } from '@codemirror/lang-vue'
import { oneDark } from '@codemirror/theme-one-dark'
import type { CodeLanguage } from '@/types'

const props = withDefaults(
  defineProps<{
    modelValue: string
    language: CodeLanguage
    showLineNumbers?: boolean
    activeLine?: number | null
    readonly?: boolean
    minHeight?: string
  }>(),
  {
    showLineNumbers: true,
    activeLine: null,
    readonly: false,
    minHeight: '260px'
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'run'): void
  (e: 'line-click', lineNumber: number, lineText: string): void
}>()

const editorMountRef = ref<HTMLElement | null>(null)
let view: EditorView | null = null

const langCompartment = new Compartment()
const lineNumCompartment = new Compartment()
const readOnlyCompartment = new Compartment()

// Active execution line decoration state field
const setHighlightLine = StateEffect.define<number | null>()

const highlightLineField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none
  },
  update(decorations, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setHighlightLine)) {
        if (!effect.value || effect.value < 1 || effect.value > tr.state.doc.lines) {
          return Decoration.none
        }
        const line = tr.state.doc.line(effect.value)
        return Decoration.set([
          Decoration.line({ attributes: { class: 'cm-exec-active-line' } }).range(line.from)
        ])
      }
    }
    return decorations.map(tr.changes)
  },
  provide: (f) => EditorView.decorations.from(f)
})

function resolveLanguageExtension(lang: CodeLanguage) {
  switch (lang) {
    case 'html':
      return html()
    case 'css':
      return css()
    case 'vue':
      return vue()
    case 'javascript':
    default:
      return javascript()
  }
}

const madarEditorTheme = EditorView.theme({
  '&': {
    backgroundColor: '#0B0E17',
    color: '#F2F4F8',
    fontSize: 'var(--editor-font-size, 14px)',
    fontFamily: 'var(--editor-font-family, monospace)',
    minHeight: props.minHeight,
    maxHeight: '560px',
    direction: 'ltr',
    textAlign: 'left'
  },
  '.cm-scroller': {
    overflow: 'auto',
    fontFamily: 'var(--editor-font-family, monospace)',
    lineHeight: '1.65'
  },
  '.cm-gutters': {
    backgroundColor: '#0D111C',
    color: '#64748B',
    borderRight: '1px solid rgba(255,255,255,0.07)'
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(86, 139, 255, 0.14)',
    color: '#62D9E8'
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(255, 255, 255, 0.035)'
  },
  '.cm-exec-active-line': {
    backgroundColor: 'rgba(98, 217, 232, 0.18) !important',
    boxShadow: 'inset 3px 0 0 #62D9E8'
  },
  '&.cm-focused': {
    outline: 'none'
  }
})

onMounted(() => {
  if (!editorMountRef.value) return

  const state = EditorState.create({
    doc: props.modelValue,
    extensions: [
      lineNumCompartment.of(props.showLineNumbers ? lineNumbers() : []),
      readOnlyCompartment.of(EditorState.readOnly.of(props.readonly)),
      langCompartment.of(resolveLanguageExtension(props.language)),
      history(),
      indentOnInput(),
      bracketMatching(),
      highlightActiveLine(),
      highlightSelectionMatches(),
      autocompletion(),
      highlightLineField,
      oneDark,
      madarEditorTheme,
      keymap.of([
        {
          key: 'Mod-Enter',
          run: () => {
            emit('run')
            return true
          }
        },
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
        ...searchKeymap,
        ...completionKeymap
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          emit('update:modelValue', update.state.doc.toString())
        }
        if (update.selectionSet) {
          const pos = update.state.selection.main.head
          const line = update.state.doc.lineAt(pos)
          emit('line-click', line.number, line.text)
        }
      })
    ]
  })

  view = new EditorView({
    state,
    parent: editorMountRef.value
  })

  if (props.activeLine) {
    view.dispatch({ effects: setHighlightLine.of(props.activeLine) })
  }
})

watch(
  () => props.modelValue,
  (next) => {
    if (!view) return
    const current = view.state.doc.toString()
    if (next !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: next }
      })
    }
  }
)

watch(
  () => props.language,
  (lang) => {
    view?.dispatch({ effects: langCompartment.reconfigure(resolveLanguageExtension(lang)) })
  }
)

watch(
  () => props.showLineNumbers,
  (show) => {
    view?.dispatch({ effects: lineNumCompartment.reconfigure(show ? lineNumbers() : []) })
  }
)

watch(
  () => props.readonly,
  (ro) => {
    view?.dispatch({ effects: readOnlyCompartment.reconfigure(EditorState.readOnly.of(ro)) })
  }
)

watch(
  () => props.activeLine,
  (line) => {
    if (!view) return
    view.dispatch({ effects: setHighlightLine.of(line ?? null) })
    if (line && line >= 1 && line <= view.state.doc.lines) {
      const lineObj = view.state.doc.line(line)
      view.dispatch({ effects: EditorView.scrollIntoView(lineObj.from, { y: 'center' }) })
    }
  }
)

onUnmounted(() => {
  view?.destroy()
  view = null
})

defineExpose({
  triggerUndo: () => view && undo(view),
  triggerRedo: () => view && redo(view),
  triggerSearch: () => view && openSearchPanel(view)
})
</script>

<style scoped>
.code-editor-shell {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  background: #0B0E17;
}

.cm-host {
  width: 100%;
}
</style>
