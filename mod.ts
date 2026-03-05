// deno-lint-ignore-file ban-types

/** Shared lazy logic with variable proxy {@link target} */
function lazyInternal<T extends object>(factory: () => T, target: T): T {
  let instance: T;

  const getInstance = (): T => {
    if (instance) return instance;

    const created = factory();

    const requiredType = typeof target === "function" ? "function" : "object";
    if (created === null || typeof created !== requiredType) {
      const targetsFunction = requiredType === "function";

      throw new TypeError(
        `${targetsFunction ? "lazyFn" : "lazy"}: factory must return ${targetsFunction ? "a function" : "an object"}, got ${created === null ? "null" : typeof created}`,
      );
    }

    instance = created;
    return instance;
  };

  return new Proxy<T>(target, {
    get: (_, prop, receiver) => Reflect.get(getInstance(), prop, receiver),
    set: (_, prop, value, receiver) =>
      Reflect.set(getInstance(), prop, value, receiver),
    has: (_, prop) => Reflect.has(getInstance(), prop),
    ownKeys: () => Reflect.ownKeys(getInstance()),
    getOwnPropertyDescriptor: (_, prop) =>
      Reflect.getOwnPropertyDescriptor(getInstance(), prop),
    defineProperty: (_, prop, descriptor) =>
      Reflect.defineProperty(getInstance(), prop, descriptor),
    deleteProperty: (_, prop) => Reflect.deleteProperty(getInstance(), prop),
    getPrototypeOf: () => Reflect.getPrototypeOf(getInstance()),
    setPrototypeOf: (_, proto) => Reflect.setPrototypeOf(getInstance(), proto),
    isExtensible: () => Reflect.isExtensible(getInstance()),
    preventExtensions: () => Reflect.preventExtensions(getInstance()),
    apply: (_, thisArg, args) =>
      Reflect.apply(getInstance() as Function, thisArg, args),
    construct: (_, args, newTarget) =>
      Reflect.construct(getInstance() as Function, args, newTarget),
  });
}

/**
 * Creates a lazy-initialized object proxy that defers object construction until first interaction.
 *
 * Useful to circumvent import dependencies when e.g. a global constant is created but only needed within logic used later (e.g. functions).
 *
 * Use {@link lazyFn} for functions
 *
 * @example
 * ```ts
 * const counter = lazy(() => {
 *     console.log("Created");
 *     let value = 0;
 *     return () => value++;
 * });
 *
 * console.log(counter()); // "Created" logged, then 0
 * console.log(counter()); // 1 (same instance reused)
 * ```
 */
export default function lazy<T extends object>(
  factory: () => [T] extends [Function] ? never : T,
): T {
  return lazyInternal(factory, {} as T);
}

/**
 * Creates a lazy-initialized function proxy that defers function construction until first interaction.
 *
 * Useful to circumvent import dependencies when e.g. a global constant is created but only needed within logic used later (e.g. functions).
 *
 * Use {@link lazy} for objects.
 *
 * @example
 * ```ts
 * const counter = lazyFn(() => {
 *     console.log("Created");
 *     let value = 0;
 *     return { next: () => value++ };
 * });
 *
 * console.log(counter()); // "Created" logged, then 0
 * console.log(counter()); // 1 (same instance reused)
 * ```
 */
export function lazyFn<T extends Function>(factory: () => T): T {
  return lazyInternal(factory, (() => {}) as unknown as T);
}
