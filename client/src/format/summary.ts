import type { PreviewRow } from "../types";

// 1 -> "1 käynti", 6 -> "6 käyntiä"
export const visitCount = (count: number) =>
  `${count} ${count === 1 ? "käynti" : "käyntiä"}`;

// "6 käyntiä: 4 omalla siivoojalla, 2 sijaisella, 3 siirretty"
export const summarizePreview = (rows: PreviewRow[]) => {
  const counts: [number, string][] = [
    [rows.filter((row) => row.status === "OK").length, "omalla siivoojalla"],
    [rows.filter((row) => row.status === "SUBSTITUTE").length, "sijaisella"],
    [
      rows.filter((row) => row.status === "UNASSIGNED").length,
      "ilman siivoojaa",
    ],
    [rows.filter((row) => row.originalDate !== null).length, "siirretty"],
  ];

  const parts = counts
    .filter(([count]) => count > 0)
    .map(([count, label]) => `${count} ${label}`);

  return `${visitCount(rows.length)}: ${parts.join(", ")}`;
};
