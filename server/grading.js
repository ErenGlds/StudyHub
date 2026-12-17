import { scaleEntryFor } from "./gpaScale.js";

const EPSILON = 1e-9;

export function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function totals(assessments) {
  let totalWeight = 0;
  let gradedWeight = 0;
  let earned = 0;

  for (const item of assessments) {
    totalWeight += item.weightPercent;
    if (item.score !== null) {
      gradedWeight += item.weightPercent;
      earned += (item.score / item.maxScore) * item.weightPercent;
    }
  }

  return { totalWeight, gradedWeight, earned };
}

export function summarizeCourse(assessments) {
  const { totalWeight, gradedWeight, earned } = totals(assessments);

  if (gradedWeight <= 0) {
    return {
      totalWeight: round(totalWeight),
      gradedWeight: 0,
      earned: 0,
      grade: null,
      letter: null,
      points: null,
    };
  }

  const grade = round((earned / gradedWeight) * 100);
  const entry = scaleEntryFor(grade);

  return {
    totalWeight: round(totalWeight),
    gradedWeight: round(gradedWeight),
    earned: round(earned),
    grade,
    letter: entry.letter,
    points: entry.points,
  };
}

export function neededOnRemaining(assessments, target) {
  const { totalWeight, gradedWeight, earned } = totals(assessments);

  if (totalWeight <= 0) {
    return null;
  }

  const remainingWeight = totalWeight - gradedWeight;

  if (remainingWeight <= EPSILON) {
    const finalGrade = (earned / totalWeight) * 100;
    return {
      remainingWeight: 0,
      neededPercent: null,
      status: finalGrade + EPSILON >= target ? "reached" : "unreachable",
    };
  }

  const neededPoints = (target / 100) * totalWeight - earned;
  const neededPercent = (neededPoints / remainingWeight) * 100;

  let status = "possible";
  if (neededPercent <= EPSILON) {
    status = "reached";
  } else if (neededPercent > 100 + EPSILON) {
    status = "unreachable";
  }

  return {
    remainingWeight: round(remainingWeight),
    neededPercent: round(Math.max(neededPercent, 0)),
    status,
  };
}

export function gpaOf(items) {
  let credits = 0;
  let weighted = 0;

  for (const item of items) {
    if (item.points === null) {
      continue;
    }
    credits += item.credits;
    weighted += item.points * item.credits;
  }

  return { gpa: credits > 0 ? round(weighted / credits) : null, credits };
}
