const BrandSymbol = Symbol("Brand")
/** Make a primitive type unique. Enforce that enums are checked. */
export type Brand<T, B> = T & { [BrandSymbol]: B }

export type Rebrand<T extends object, B> = {
  [K in keyof T]: Brand<T[K], B>
}
