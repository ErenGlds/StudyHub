export const LETTERS = [
  { letter: "AA", points: 4.0 },
  { letter: "BA", points: 3.5 },
  { letter: "BB", points: 3.0 },
  { letter: "CB", points: 2.5 },
  { letter: "CC", points: 2.0 },
  { letter: "DC", points: 1.5 },
  { letter: "DD", points: 1.0 },
  { letter: "FD", points: 0.5 },
  { letter: "FF", points: 0 },
];

export function pointsFor(letter) {
  return LETTERS.find((entry) => entry.letter === letter)?.points ?? null;
}

export function projectGpa(courses, overrides) {
  let points = 0;
  let credits = 0;
  for (const course of courses) {
    const override = overrides[course.id];
    const value = override ? pointsFor(override) : course.points;
    if (value == null) {
      continue;
    }
    points += value * course.credits;
    credits += course.credits;
  }
  return {
    gpa: credits > 0 ? Math.round((points / credits) * 100) / 100 : null,
    credits,
  };
}
