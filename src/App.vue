<template>

<div class="h-screen">
    <vue-monaco-editor
    language="json"
    v-model:value="code"
    theme="vs-dark"
    :options="MONACO_EDITOR_OPTIONS"
    @mount="handleMount"
  />
</div>
</template>

<script lang="ts" setup>
import { ref, shallowRef } from 'vue'
import { VueMonacoEditor } from '@guolao/vue-monaco-editor'

const MONACO_EDITOR_OPTIONS = {
  automaticLayout: true,
  formatOnType: true,
  formatOnPaste: true,
}

const code = ref('// some code...')
const editor = shallowRef()
const handleMount = (editorInstance: any) => (editor.value = editorInstance)

// your action
// function formatCode() {
//   editor.value?.getAction('editor.action.formatDocument').run()
// }
</script>