/**
 * @format
 */

import { FlatList, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';

function List({ data }: { data: string[] }) {
  return (
    <FlatList
      data={data}
      keyExtractor={item => item}
      renderItem={({ item }) => <Text>{item}</Text>}
      initialNumToRender={1}
      maintainVisibleContentPosition={{ minIndexForVisible: 2 }}
    />
  );
}

/*
 * Fails on react-native 0.89.1 with:
 * Invariant Violation: Invalid cells around viewport "[0, -2]" was passed to
 * VirtualizedList._createRenderMask
 */
test('removing rows in front of the anchor does not crash', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<List data={['a', 'b', 'c']} />);
  });
  await ReactTestRenderer.act(() => {
    renderer.update(<List data={['c', 'd', 'e', 'f']} />);
  });
});
