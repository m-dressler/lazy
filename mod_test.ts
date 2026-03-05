import { assertEquals } from "jsr:@std/assert/equals";
import lazy, { lazyFn } from "./mod.ts";

Deno.test("Basic README example", () => {
  let initialized = false;

  const counter = lazy(() => {
    initialized = true;
    let value = 0;
    return { next: () => value++ };
  });

  assertEquals(initialized, false, "Not initialized before access");

  assertEquals(counter.next(), 0, "Returns correct first `next()` value");
  assertEquals(initialized, true, "Counter has initialized");
  assertEquals(
    counter.next(),
    1,
    "Returns correct second `next()` value keeping same lazy reference",
  );
});

Deno.test("Basic Function example", () => {
  let initialized = false;

  const counter = lazyFn(() => {
    initialized = true;
    let value = 0;
    return () => value++;
  });

  assertEquals(initialized, false, "Not initialized before access");

  assertEquals(counter(), 0, "Returns correct first value");
  assertEquals(initialized, true, "Counter has initialized");
  assertEquals(
    counter(),
    1,
    "Returns correct second value keeping same lazy reference",
  );
});
