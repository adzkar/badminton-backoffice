/**
 * mapping array based on the idFn
 * @param collection
 * @param idFn
 * @returns
 */
export const arrToMap = <T>(collection: T[], idFn: (val: T) => string): Record<string, T> => {
  return Object.fromEntries(collection.map((item) => [idFn(item), item]));
};

/**
 * grouping array by id fn
 * @param collections
 * @param idFn
 * @returns
 */
export const groupArrayById = <T>(collections: T[], idFn: (value: T) => string) => {
  return collections.reduce(
    (result, collection) => {
      const id = idFn(collection);

      if (result[id]) {
        result[id].push(collection);
      } else {
        result[id] = [collection];
      }

      return result;
    },
    {} as Record<string, T[]>,
  );
};

/**
 * flatten the nested array
 * @param items
 * @param childKey
 * @returns
 */
export function flatten<T>(items: readonly T[], getChildren: (item: T) => T[] | undefined) {
  const result: T[] = [];

  function walk(list: readonly T[]) {
    for (const item of list) {
      const children = getChildren(item);

      result.push(item);

      if (children && Array.isArray(children) && children.length > 0) {
        walk(children);
      }
    }
  }

  walk(items);
  return result;
}

/**
 * Filtering Tree array structure, keep the tree structure
 * @param items
 * @param getChildren
 * @param setChildren
 * @param filterFn
 * @returns
 */
export function filterTree<T>(
  items: readonly T[],
  getChildren: (item: T) => readonly T[] | undefined,
  setChildren: (item: T, children: T[]) => T,
  filterFn: (item: T) => boolean,
): T[] {
  const result: T[] = [];

  for (const item of items) {
    const children = getChildren(item);
    const filteredChildren = children
      ? filterTree(children, getChildren, setChildren, filterFn)
      : [];

    const matchesSelf = filterFn(item);

    if (matchesSelf || filteredChildren.length > 0) {
      result.push(filteredChildren.length > 0 ? setChildren(item, filteredChildren) : item);
    }
  }

  return result;
}

/**
 * Slices an array to return only the items for a specific page.
 * * @param items - The original array to paginate
 * @param currentPage - The current page number (1-indexed)
 * @param pageSize - The number of items per page
 * @returns A new array containing only the items for the requested page
 */
export function paginateArray<T>(items: T[], currentPage: number, pageSize: number): T[] {
  // Clamp the page to a minimum of 1 to prevent negative start indices
  const safePage = Math.max(1, currentPage);

  const startIndex = (safePage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  return items.slice(startIndex, endIndex);
}
