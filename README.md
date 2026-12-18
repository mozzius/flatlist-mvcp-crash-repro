# FlatList `maintainVisibleContentPosition` crash: "Invalid cells around viewport"

Upstream issue: https://github.com/react/react-native/issues/61166

Reproducer for a crash in `VirtualizedList` on `react-native@0.89.1` (also seen on 0.88.1).

With `maintainVisibleContentPosition={{minIndexForVisible: 2}}`, if the render window lies wholly before the anchor item and rows are removed in front of the anchor (and the item count changes), `getDerivedStateFromProps` shifts the window to a negative range. `_constrainToItemCount` clamps `first` but not `last`, and `_createRenderMask` throws:

```
Invariant Violation: Invalid cells around viewport "[0, -2]" was passed to VirtualizedList._createRenderMask
```

## Run it

- **Jest (no device needed):** `cd ReproducerApp && yarn && yarn test`. The test in [`__tests__/App.test.tsx`](ReproducerApp/__tests__/App.test.tsx) fails with the error above.
- **App:** `cd ReproducerApp && yarn && (cd ios && bundle install && bundle exec pod install) && yarn ios`. [`App.tsx`](ReproducerApp/App.tsx) changes `data` from `[a, b, c]` to `[c, d, e, f]` two seconds after mount, and the app shows a redbox.

## Why

1. `minIndexForVisible: 2`, so `firstVisibleItemKey` is `c` (index 2).
2. The render window is `[0, 0]`. In the app, each row is taller than the screen and `windowSize` is 1; in Jest it's `initialNumToRender={1}` before layout.
3. `data` becomes `[c, d, e, f]`. `c` is now at index 0, so the adjustment is `0 - 2 = -2` and the window becomes `[-2, -2]`.
4. `_constrainToItemCount` returns `{first: clamp(0, -2, maxFirst), last: Math.min(3, -2)}`, which is `[0, -2]`.
5. `_createRenderMask` asserts `last >= first - 1` and throws.

`minIndexForVisible: 1` can't crash this way: the shift is at most -1, so `last` never drops below -1.

## Possible fix

Clamp `last` too in `_constrainToItemCount`:

```diff
-      last: Math.min(lastPossibleCellIndex, cells.last),
+      last: clamp(-1, cells.last, lastPossibleCellIndex),
```

With that change, the Jest test passes.

![screenshot](screenshot.png)

Found by model-checking `VirtualizedList` with [TLA-ts](https://tla-ts.com).
