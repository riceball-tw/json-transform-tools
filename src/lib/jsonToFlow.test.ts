import { test, describe } from 'node:test';
import { ok } from 'node:assert';
import { jsonToFlow } from './jsonToFlow';

describe('jsonToFlow', () => {
  test('should combine primitive object properties into a single node with data properties', () => {
    const json = { id: 1, name: 'test', details: { active: true } };
    const { nodes, edges } = jsonToFlow(json);

    // Root node should contain 'id' and 'name' in its data properties
    const rootNode = nodes.find(n => n.type === 'jsonObject');
    ok(rootNode, 'Root node should exist');
    const props = rootNode.data.properties;
    ok(props.find((p: any) => p.key === 'id' && p.value === '1'), 'Root node should contain id: 1');
    ok(props.find((p: any) => p.key === 'name' && p.value === 'test'), 'Root node should contain name: test');

    // 'details' should be a separate node because it's an object
    const detailsNode = nodes.find(n => n.data.label === 'details');
    ok(detailsNode, 'Details node should exist');
    ok(detailsNode.data.properties.find((p: any) => p.key === 'active' && p.value === 'true'), 'Details node should contain its properties');

    // Edge should exist between root and details
    const edge = edges.find(e => e.source === rootNode.id && e.target === detailsNode.id);
    ok(edge, 'Edge should exist between root and details');
  });

  test('should represent object summaries and flatten array children and ignore index', () => {
    const json = { foos: [{ a: 1 }, { b: 2 }] };
    const { nodes } = jsonToFlow(json);

    // Root node should contain 'foos' summary in its data properties
    const rootNode = nodes.find(n => n.id === 'node-0');
    ok(rootNode, 'Root node should exist');
    ok(rootNode.data.properties.find((p: any) => p.key === 'type' && p.value === '{1 props}'), 'Root node should contain type indicator');

    // Children of 'foos' should be flattened: 'a: 1' and 'b: 2'
    const aNode = nodes.find(n => n.data.properties.find((p: any) => p.key === 'a' && p.value === '1'));
    const bNode = nodes.find(n => n.data.properties.find((p: any) => p.key === 'b' && p.value === '2'));
    ok(aNode, "Node with property 'a: 1' should exist");
    ok(bNode, "Node with property 'b: 2' should exist");
  });

  test('should handle nested arrays and summaries correctly without index', () => {
    const json = [ [10], [] ];
    const { nodes } = jsonToFlow(json);

    // Root node should be [2 items]
    const rootNode = nodes.find(n => n.id === 'node-0');
    ok(rootNode, 'Root node should exist');
    ok(rootNode.data.properties.find((p: any) => p.key === 'type' && p.value === '[2 items]'));

    // First item is [10], which is flattened. Its element is 10.
    const elementNode = nodes.find(n => n.data.properties.find((p: any) => p.key === 'value' && p.value === '10'));
    ok(elementNode, "Node with property 'value: 10' should exist");

    // Second item is [], which is NOT flattened because it's empty
    const emptyArrayNode = nodes.find(n => n.data.properties.find((p: any) => p.key === 'type' && p.value === '[0 items]'));
    ok(emptyArrayNode, "Node with property 'type: [0 items]' should exist");
  });
});
