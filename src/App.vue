<template>
  <div class="h-screen bg-background text-foreground">
    <div class="p-4 grid md:grid-cols-2 gap-4">
      <div class="flex flex-col justify-between">
        <div>
          <h1 class="text-3xl font-bold mb-4">JSON<br>Transform<br>Tools</h1>
          <ol class=" list-decimal list-inside italic font-serif pb-10">
            <li>Data is processed locally</li>
            <li>Transform JSON for AI or for Share</li>
            <li>Visualize result with <a class="underline" href="https://github.com/bcakmakoglu/vue-flow">Vue Flow</a></li>
          </ol>
        </div>

        <small class="font-serif italic">Open Sourced at <a class="underline" href="https://github.com/riceball-tw/json-transform-tools">GitHub</a></small>
      </div>

      <div class="flex flex-col gap-4">
        <Accordion type="multiple">
          <AccordionItem value="tools">
            <AccordionTrigger class="text-lg cursor-pointer">{ Tools }</AccordionTrigger>
            <AccordionContent class="flex flex-wrap justify-start gap-4">
              <Button as-child variant="outline">
                <Label :class="cn('p-8 cursor-pointer', isDarkMode && 'font-bold border-primary')">
                  <Switch :model-value="isDarkMode" @update:model-value="toggleDarkMode" />
                  Dark Mode
                </Label>
              </Button>

              <Button as-child variant="outline">
              <Label :class="cn('p-8 cursor-pointer', isPopulateWithFakeData && 'font-bold border-primary')">
                <Switch :model-value="isPopulateWithFakeData" @update:model-value="isPopulateWithFakeData = !isPopulateWithFakeData" />
                Populate Fake Data
                </Label>
              </Button>

              <Button as-child variant="outline">
                <Label :class="cn('p-8 cursor-pointer', isTrimContent && 'font-bold border-primary')">
                  <Switch :model-value="isTrimContent" @update:model-value="isTrimContent = !isTrimContent" />
                  Trim Content
              </Label>
              </Button>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem v-if="isPopulateWithFakeData || isTrimContent" value="config">
            <AccordionTrigger class="text-lg cursor-pointer">{ Config }</AccordionTrigger>
            <AccordionContent class="flex flex-wrap justify-start gap-4">
              <Label v-if="isPopulateWithFakeData" class="grid gap-2">
              Fake Data (string)
              <Input :model-value="fakeStringData" @update:model-value="(e) => {fakeStringData = e}" type="text" placeholder="Enter Fake Data" />
              </Label>
              <Label v-if="isTrimContent" class="grid gap-2">
                Trim Limit (layer)
                <NumberField :model-value="trimLimit" @update:model-value="(e) => {trimLimit = Number(e)}" id="age"  :min="0">
                  <NumberFieldContent>
                    <NumberFieldDecrement class="cursor-pointer" />
                    <NumberFieldInput />
                    <NumberFieldIncrement class="cursor-pointer" />
                  </NumberFieldContent>
                </NumberField>
              </Label>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="status">
            <AccordionTrigger class="text-lg cursor-pointer">{ Status }</AccordionTrigger>
            <AccordionContent class="flex flex-wrap justify-start gap-4">
              <ul class="flex flex-col gap-2">
                <ul class="flex gap-4 w-full">
                  <ul>
                    <li>{{ json.length }} character(s)</li>
                  </ul>
                  <span class="text-center">→</span>
                  <ul class="text-right">
                    <li>{{ formattedJson.length }} character(s)</li>
                  </ul>
                </ul> 
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
      
    </div>
    <div class="h-full flex">
      <Tabs :model-value="activeTabs" @update:model-value="(e) => activeTabs = e" class="w-full">
        <TabsList class="bg-transparent">
          <TabsTrigger class="data-[state=active]:shadow-none data-[state=active]:before:content-['{'] data-[state=active]:after:content-['}'] cursor-pointer" value="all">
            All
          </TabsTrigger>
          <TabsTrigger class="data-[state=active]:shadow-none data-[state=active]:before:content-['{'] data-[state=active]:after:content-['}'] cursor-pointer" value="editor">
            Editor
          </TabsTrigger>
          <TabsTrigger class="data-[state=active]:shadow-none data-[state=active]:before:content-['{'] data-[state=active]:after:content-['}'] cursor-pointer" value="graph">
            Graph
          </TabsTrigger>
        </TabsList>
        <div class="h-full flex flex-col lg:flex-row">
          <TabsContent :force-mount="true" value="graph" :class="cn('hidden h-full', (activeTabs === 'all' || activeTabs === 'editor') && 'block')">
            <vue-monaco-diff-editor
              :theme="isDarkMode ? 'vs-dark' : 'vs-light'"
              :original="json"
              :modified="formattedJson"
              language="json"
              :options="{
                automaticLayout: true,
                formatOnType: true,
                formatOnPaste: true,
                originalEditable: true,
                renderSideBySideInlineBreakpoint: 600
              }"
              @mount="handleMount"
            />
          </TabsContent>
          <TabsContent :force-mount="true" value="editor" :class="cn('hidden h-full', (activeTabs === 'all' || activeTabs === 'graph') && 'block')">
            <VueFlow :nodes="nodes" :edges="edges" :node-types="{ jsonObject: JsonObjectNode }" :class="{ dark: isDarkMode }">
              <Background />
            </VueFlow>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import demo from '@/json/demo.json' 
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/ui/number-field"
import { cn } from './lib/utils'
import JsonObjectNode from '@/components/JsonObjectNode.vue'
import { ref, shallowRef, watch } from 'vue'
import { VueMonacoDiffEditor } from '@guolao/vue-monaco-editor'
import type { editor } from 'monaco-editor'
import { replaceJson, trimJson } from '@/lib/transformObject'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { useDark, useToggle } from '@vueuse/core'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import { jsonToFlow } from '@/lib/jsonToFlow'

// Tool Toggle States
const isDarkMode = useDark()
const toggleDarkMode = useToggle(isDarkMode)
const isPopulateWithFakeData = ref<boolean>(false)
const isTrimContent = ref<boolean>(false)

// Config States
const fakeStringData = ref<string | number>('fakeData')
const trimLimit = ref<number>(1)

// Editor States
const json = ref(JSON.stringify(demo, null, 2))
const formattedJson = ref(JSON.stringify(demo, null, 2))

// Graph States
const nodes = ref<any[]>([])
const edges = ref<any[]>([])

const { fitView } = useVueFlow()

const activeTabs = ref<string | number>('all')

const handleMount = (diffEditorInstance: editor.IStandaloneDiffEditor) => {
  const diffEditor = shallowRef<editor.IStandaloneDiffEditor>()
  diffEditor.value = diffEditorInstance
  const originalEditor = diffEditorInstance.getOriginalEditor()
  originalEditor.onDidChangeModelContent(() => {
    json.value = originalEditor.getValue()
  })
  const modifiedEditor = diffEditorInstance.getModifiedEditor()
  modifiedEditor.onDidChangeModelContent(() => {
    formattedJson.value = modifiedEditor.getValue()
  })
}

watch([json, isPopulateWithFakeData, fakeStringData, isTrimContent, trimLimit], () => {
  try {
    let parsedJson = JSON.parse(json.value)
    
    if (isPopulateWithFakeData.value) {
      parsedJson = replaceJson(parsedJson, String(fakeStringData.value))
    }

    if (isTrimContent.value) {
      parsedJson = trimJson(parsedJson, trimLimit.value)
    }

    formattedJson.value = JSON.stringify(parsedJson, null, 2)
  } catch (e) {
    console.error('Invalid JSON', e)
  }
}, { immediate: true })

watch(formattedJson, (newVal) => {
  try {
    const parsedJson = JSON.parse(newVal)
    const { nodes: newNodes, edges: newEdges } = jsonToFlow(parsedJson)
    nodes.value = newNodes
    edges.value = newEdges
    fitView()
  } catch (e) {
    console.error('Invalid formatted JSON', e)
  }
}, { immediate: true })

</script>