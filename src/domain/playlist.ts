import type { PlaylistItem } from "./types";

function compareItems(a: PlaylistItem, b: PlaylistItem): number {
  return a.position - b.position || a.id.localeCompare(b.id);
}

export function groupOrderedItems(items: PlaylistItem[]): Map<string, PlaylistItem[]> {
  const groups = new Map<string, PlaylistItem[]>();
  for (const item of items) {
    const group = groups.get(item.playlistId);
    if (group) group.push(item);
    else groups.set(item.playlistId, [item]);
  }
  for (const group of groups.values()) group.sort(compareItems);
  return groups;
}

export function orderedItems(items: PlaylistItem[], playlistId: string): PlaylistItem[] {
  return items
    .filter((item) => item.playlistId === playlistId)
    .sort(compareItems);
}

function reorderOrdered(
  items: PlaylistItem[],
  playlistId: string,
  trackIds: string[],
  current: PlaylistItem[],
): PlaylistItem[] {
  const others = items.filter((item) => item.playlistId !== playlistId);
  const byTrack = new Map<string, PlaylistItem>();
  for (const item of current) byTrack.set(item.trackId, item);
  const next: PlaylistItem[] = [];
  trackIds.forEach((trackId, index) => {
    const existing = byTrack.get(trackId);
    if (!existing) return;
    next.push({ ...existing, position: index });
    byTrack.delete(trackId);
  });
  return [...others, ...next];
}

export function reorderItems(items: PlaylistItem[], playlistId: string, trackIds: string[]): PlaylistItem[] {
  return reorderOrdered(items, playlistId, trackIds, orderedItems(items, playlistId));
}

export function moveItem(items: PlaylistItem[], playlistId: string, trackId: string, direction: -1 | 1): PlaylistItem[] {
  const ordered = orderedItems(items, playlistId);
  const index = ordered.findIndex((item) => item.trackId === trackId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= ordered.length) return items;
  const ids = ordered.map((item) => item.trackId);
  const [removed] = ids.splice(index, 1);
  ids.splice(target, 0, removed);
  return reorderOrdered(items, playlistId, ids, ordered);
}
