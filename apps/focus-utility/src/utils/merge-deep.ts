type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Shallow-safe deep merge. Arrays and primitives from `patch` replace. */
export function mergeDeep<T extends PlainObject>(base: T, patch: Partial<T>): T {
  const output: PlainObject = { ...base };

  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    const current = output[key];
    if (isPlainObject(current) && isPlainObject(value)) {
      output[key] = mergeDeep(current, value);
    } else {
      output[key] = value;
    }
  }

  return output as T;
}
