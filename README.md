# @repo/lazy

Creates a lazy-initialized proxy that defers object construction until first interaction.

Useful to circumvent import dependencies when e.g. a global constant is created but only needed within logic used later (e.g. functions).

## Example

### Create a lazy **object**

```ts
import lazy from "@repo/lazy";

const counter = lazy(() => {
    console.log("Created");
    let value = 0;
    return { next: () => value++ };
});
console.log(counter.next()); // "Created" logged, then 0
console.log(counter.next()); // 1 (same instance reused)
```

### Create a lazy **Function**

```ts
import { lazyFn } from "@repo/lazy";

const counter = lazyFn(() => {
    console.log("Created");
    let value = 0;
    return () => value++;
});
console.log(counter()); // "Created" logged, then 0
console.log(counter()); // 1 (same instance reused)
```
