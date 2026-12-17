import { describe, expect, it } from "vitest";
import { scaleEntryFor } from "./gpaScale.js";
import { gpaOf, neededOnRemaining, summarizeCourse } from "./grading.js";

function item(weightPercent, score, maxScore = 100) {
  return { weightPercent, score, maxScore };
}

describe("scaleEntryFor", () => {
  it("maps boundaries to the right letter", () => {
    expect(scaleEntryFor(90).letter).toBe("AA");
    expect(scaleEntryFor(89.99).letter).toBe("BA");
    expect(scaleEntryFor(60).letter).toBe("CC");
    expect(scaleEntryFor(59.9).letter).toBe("DC");
    expect(scaleEntryFor(0).letter).toBe("FF");
  });
});

describe("summarizeCourse", () => {
  it("has no grade while nothing is graded", () => {
    const summary = summarizeCourse([item(30, null), item(70, null)]);
    expect(summary.grade).toBeNull();
    expect(summary.letter).toBeNull();
    expect(summary.points).toBeNull();
    expect(summary.gradedWeight).toBe(0);
    expect(summary.totalWeight).toBe(100);
  });

  it("averages only the graded assessments by weight", () => {
    const summary = summarizeCourse([
      item(30, 78),
      item(20, 90),
      item(50, null),
    ]);
    expect(summary.grade).toBeCloseTo(82.8, 2);
    expect(summary.letter).toBe("BA");
    expect(summary.points).toBe(3.5);
    expect(summary.gradedWeight).toBe(50);
    expect(summary.totalWeight).toBe(100);
  });

  it("respects the max score of each assessment", () => {
    const summary = summarizeCourse([item(20, 40, 50), item(80, null)]);
    expect(summary.grade).toBe(80);
    expect(summary.earned).toBe(16);
  });

  it("handles a course with no assessments", () => {
    const summary = summarizeCourse([]);
    expect(summary.grade).toBeNull();
    expect(summary.totalWeight).toBe(0);
  });
});

describe("neededOnRemaining", () => {
  const partial = [item(30, 78), item(20, 90), item(50, null)];

  it("computes the score needed on the remaining weight", () => {
    const needed = neededOnRemaining(partial, 70);
    expect(needed.status).toBe("possible");
    expect(needed.remainingWeight).toBe(50);
    expect(needed.neededPercent).toBeCloseTo(57.2, 2);
  });

  it("reports an unreachable target", () => {
    const needed = neededOnRemaining(partial, 95);
    expect(needed.status).toBe("unreachable");
    expect(needed.neededPercent).toBeGreaterThan(100);
  });

  it("reports a target that is already reached", () => {
    const needed = neededOnRemaining(partial, 40);
    expect(needed.status).toBe("reached");
    expect(needed.neededPercent).toBe(0);
  });

  it("compares the final grade when everything is graded", () => {
    const graded = [item(50, 80), item(50, 60)];
    expect(neededOnRemaining(graded, 70).status).toBe("reached");
    expect(neededOnRemaining(graded, 75).status).toBe("unreachable");
    expect(neededOnRemaining(graded, 70).neededPercent).toBeNull();
  });

  it("scales to the total weight when it is below 100", () => {
    const needed = neededOnRemaining([item(40, 50), item(40, null)], 60);
    expect(needed.neededPercent).toBeCloseTo(70, 2);
  });

  it("returns null when the course has no assessments", () => {
    expect(neededOnRemaining([], 70)).toBeNull();
  });
});

describe("gpaOf", () => {
  it("weights grade points by credits and skips ungraded courses", () => {
    const result = gpaOf([
      { credits: 3, points: 4 },
      { credits: 4, points: 3 },
      { credits: 3, points: null },
    ]);
    expect(result.credits).toBe(7);
    expect(result.gpa).toBe(3.43);
  });

  it("has no GPA without graded courses", () => {
    expect(gpaOf([])).toEqual({ gpa: null, credits: 0 });
    expect(gpaOf([{ credits: 3, points: null }])).toEqual({
      gpa: null,
      credits: 0,
    });
  });
});
