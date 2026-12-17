export const GRADE_SCALE = [
  { letter: "AA", min: 90, points: 4.0 },
  { letter: "BA", min: 80, points: 3.5 },
  { letter: "BB", min: 75, points: 3.0 },
  { letter: "CB", min: 70, points: 2.5 },
  { letter: "CC", min: 60, points: 2.0 },
  { letter: "DC", min: 55, points: 1.5 },
  { letter: "DD", min: 50, points: 1.0 },
  { letter: "FD", min: 40, points: 0.5 },
  { letter: "FF", min: 0, points: 0.0 },
];

export function scaleEntryFor(grade) {
  return (
    GRADE_SCALE.find((entry) => grade >= entry.min) ??
    GRADE_SCALE[GRADE_SCALE.length - 1]
  );
}
