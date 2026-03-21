import { type Node, type Edge, Position } from '@vue-flow/core'
import dagre from 'dagre'

export interface GraphData {
  nodes: Node[]
  edges: Edge[]
}

export function jsonToFlow(json: any): GraphData {
  const nodes: Node[] = []
  const edges: Edge[] = []
  let idCounter = 0

  function traverse(obj: any, _parentId?: string, label?: string): string {
    const id = `node-${idCounter++}`
    
    if (typeof obj !== 'object' || obj === null) {
      nodes.push({
        id,
        label: label ? `${label}: ${obj}` : String(obj),
        position: { x: 0, y: 0 },
        data: { 
          label: label,
          properties: [{ key: label || 'value', value: String(obj) }]
        },
        type: 'jsonObject'
      })
      return id
    }

    const isArray = Array.isArray(obj)
    if (isArray) {
      const len = obj.length
      const typeIndicator = `[${len} items]`
      const displayLabel = label ? `${label}: ${typeIndicator}` : typeIndicator

      nodes.push({
        id,
        label: displayLabel,
        position: { x: 0, y: 0 },
        data: { 
          label: label,
          properties: [{ key: 'type', value: typeIndicator }]
        },
        type: 'jsonObject'
      })

      obj.forEach((item, _index) => {
        if (typeof item !== 'object' || item === null || (Array.isArray(item) ? item.length === 0 : Object.keys(item).length === 0)) {
          const childId = traverse(item, id) // Omit itemLabel
          edges.push({
            id: `edge-${id}-${childId}`,
            source: id,
            target: childId,
          })
        } else {
          // Flatten: link properties/elements of 'item' directly to this node
          if (Array.isArray(item)) {
            item.forEach((subItem, _subIndex) => {
              const childId = traverse(subItem, id) // Omit itemLabel and subIndex
              edges.push({
                id: `edge-${id}-${childId}`,
                source: id,
                target: childId,
              })
            })
          } else {
            Object.entries(item).forEach(([key, value]) => {
              const childId = traverse(value, id, key) // Use key but omit itemLabel prefix
              edges.push({
                id: `edge-${id}-${childId}`,
                source: id,
                target: childId,
              })
            })
          }
        }
      })
    } else {
      // It's an object
      const entries = Object.entries(obj)
      const primitiveEntries = entries.filter(([_, value]) => typeof value !== 'object' || value === null)
      const complexEntries = entries.filter(([_, value]) => typeof value === 'object' && value !== null)
      
      let displayLabel = ''
      const properties: Array<{ key: string, value: any }> = []

      if (primitiveEntries.length > 0) {
        const propsLabel = primitiveEntries.map(([k, v]) => `${k}: ${v}`).join('\n')
        displayLabel = label ? `${label}\n${propsLabel}` : propsLabel
        primitiveEntries.forEach(([k, v]) => {
          properties.push({ key: k, value: String(v) })
        })
      } else if (complexEntries.length === 0) {
        // Empty object
        displayLabel = label ? `${label}: {}` : '{}'
        properties.push({ key: label || 'object', value: '{}' })
      } else {
        const typeIndicator = `{${entries.length} props}`
        displayLabel = label ? `${label}: ${typeIndicator}` : typeIndicator
        properties.push({ key: 'type', value: typeIndicator })
      }

      nodes.push({
        id,
        label: displayLabel,
        position: { x: 0, y: 0 },
        data: { 
          label: label,
          properties: properties
        },
        type: 'jsonObject'
      })

      complexEntries.forEach(([key, value]) => {
        const childId = traverse(value, id, key)
        edges.push({
          id: `edge-${id}-${childId}`,
          source: id,
          target: childId,
        })
      })
    }

    return id
  }

  try {
    traverse(json)
  } catch (e) {
    console.error('Failed to traverse JSON', e)
  }

  return layout(nodes, edges)
}

function layout(nodes: Node[], edges: Edge[]): GraphData {
  const dagreGraph = new dagre.graphlib.Graph()
  dagreGraph.setDefaultEdgeLabel(() => ({}))
  dagreGraph.setGraph({ rankdir: 'LR', nodesep: 20, ranksep: 120 })

  nodes.forEach((node) => {
    // Estimate size based on properties and label
    const data = node.data as { label?: string, properties: Array<{ key: string, value: any }> }
    const propertyLines = data.properties.length
    const maxKeyLength = Math.max(...data.properties.map(p => p.key.length), 0)
    const maxValueLength = Math.max(...data.properties.map(p => String(p.value).length), 0)
    
    const labelLines = data.label ? 1 : 0
    const totalLines = labelLines + propertyLines
    
    // keys and values are side by side, plus padding
    const width = Math.max(180, (maxKeyLength + maxValueLength) * 8 + 60)
    const height = Math.max(40, totalLines * 28 + 10)
    
    dagreGraph.setNode(node.id, { width, height })
  })

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target)
  })

  dagre.layout(dagreGraph)

  const positionedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id)
    return {
      ...node,
      targetPosition: Position.Left,
      sourcePosition: Position.Right,
      position: { x: nodeWithPosition.x - nodeWithPosition.width / 2, y: nodeWithPosition.y - nodeWithPosition.height / 2 },
    }
  })

  return { nodes: positionedNodes, edges }
}
