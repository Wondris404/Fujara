import { expect, test } from "vitest";
import { groupOrderedItems, orderedItems } from "./playlist";
import type { PlaylistItem } from "./types";

test("groups every playlist without mutating input and preserves tie order", () => {
  const rows: PlaylistItem[] = [
    { id: "c", playlistId: "p1", position: 0, trackId: "3" },
    { id: "b", playlistId: "p2", position: 0, trackId: "2" },
    { id: "a", playlistId: "p1", position: 0, trackId: "1" },
    { id: "d", playlistId: "p1", position: 1, trackId: "4" },
  ];
  const grouped = groupOrderedItems(rows);
  for (const id of ["p1", "p2", "absent"]) {
    expect(grouped.get(id) ?? []).toEqual(orderedItems(rows, id));
  }
  expect(grouped.get("p1")?.map((row) => row.id)).toEqual(["a", "c", "d"]);
  expect(rows.map((row) => row.id)).toEqual(["c", "b", "a", "d"]);
});
