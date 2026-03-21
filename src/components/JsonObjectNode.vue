<template>
  <div 
    class="json-object-node border border-primary/20 rounded-md overflow-hidden bg-card text-card-foreground shadow-sm transition-all duration-200"
    :class="[
      'hover:border-primary/50 hover:shadow-md hover:bg-accent/10',
      selected ? 'border-primary ring-2 ring-blue-400 shadow-lg scale-[1.2]' : ''
    ]"
  >
    <Handle type="target" :position="targetPosition || Position.Left" />
    <div v-if="data.label" class="bg-primary/10 px-2 py-1 text-xs font-semibold border-b border-primary/20">
      {{ data.label }}
    </div>
    <div class="p-0">
      <table class="w-full text-xs border-collapse">
        <tbody>
          <tr v-for="(prop, index) in data.properties" :key="index" :class="index !== 0 ? 'border-t border-primary/10' : ''">
            <td class="px-2 py-1 font-medium bg-muted/30 text-muted-foreground whitespace-nowrap border-r border-primary/10">{{ prop.key }}</td>
            <td class="px-2 py-1 font-mono break-all">{{ prop.value }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <Handle type="source" :position="sourcePosition || Position.Right" />
  </div>
</template>

<script setup lang="ts">
import { Handle, Position, type NodeProps } from '@vue-flow/core'

defineProps<NodeProps<{
  label?: string
  properties: Array<{ key: string; value: any }>
}>>()
</script>

<style scoped>
.json-object-node {
  min-width: 150px;
}
</style>
