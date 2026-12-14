// Illustrative records shared by the timeline, alias diagram and case study.
// Ages are relative to the same instant across all three views.
export const hoursSinceUpdate = [8, 3, 4, 17, 18, 5, 13] as const;
export const studioEvents = [
  { alias: 'A-17', age: 46, group: '02' },
  { alias: 'B-06', age: hoursSinceUpdate[3], group: '04' },
  { alias: 'C-13', age: hoursSinceUpdate[1], group: '02' },
] as const;
export const windows = [6, 24, 72] as const;
