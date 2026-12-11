/** Marker kept in BC's compressed item properties so it survives room bundles. */
export function markLucyItem(item: any): void {
  if (!item) return;
  item.Property ??= {};
  item.Property.LucyLock = true;
}

export function unmarkLucyItem(item: any): void {
  if (item?.Property) delete item.Property.LucyLock;
}

export function isLucyItem(item: any): boolean {
  return item?.Property?.LucyLock === true;
}
