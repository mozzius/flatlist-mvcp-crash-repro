/**
 * FlatList crashes with "Invalid cells around viewport" when
 * maintainVisibleContentPosition shifts the render window past index 0.
 *
 * Setup: minIndexForVisible is 2 and the render window is just row 0 (each
 * row is taller than the screen and windowSize is 1). Two seconds after
 * mount, rows a and b are removed from the front and d, e, f are appended.
 * The anchor row c moves from index 2 to index 0, so getDerivedStateFromProps
 * shifts the window [0, 0] by -2 to [-2, -2]. _constrainToItemCount clamps
 * `first` but not `last`, which gives [0, -2], and _createRenderMask throws.
 *
 * Set minIndexForVisible to 1 and it doesn't crash: the shift is at most -1,
 * so `last` never goes below -1.
 *
 * @format
 */

import { useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

const ROW_HEIGHT = Dimensions.get('window').height * 2;

function App() {
  const [data, setData] = useState(['a', 'b', 'c']);

  useEffect(() => {
    const timer = setTimeout(() => setData(['c', 'd', 'e', 'f']), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>
          data: [{data.join(', ')}]{'\n'}
          In 2s it changes from [a, b, c] to [c, d, e, f].
        </Text>
        <FlatList
          data={data}
          keyExtractor={item => item}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.rowText}>{item}</Text>
            </View>
          )}
          initialNumToRender={1}
          windowSize={1}
          maintainVisibleContentPosition={{ minIndexForVisible: 2 }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    padding: 16,
    fontSize: 16,
  },
  row: {
    height: ROW_HEIGHT,
    borderTopWidth: 1,
    borderColor: '#ccc',
    padding: 16,
  },
  rowText: {
    fontSize: 32,
  },
});

export default App;
