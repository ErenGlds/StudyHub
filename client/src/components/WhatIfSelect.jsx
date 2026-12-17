import { useWhatIfStore } from "../store/whatIfStore.js";
import { LETTERS } from "../utils/gradeScale.js";

export default function WhatIfSelect({ courseId }) {
  const value = useWhatIfStore((state) => state.overrides[courseId] ?? "");
  const setOverride = useWhatIfStore((state) => state.setOverride);

  return (
    <select
      value={value}
      onChange={(event) => setOverride(courseId, event.target.value)}
      aria-label="What-if letter grade"
    >
      <option value="">Actual</option>
      {LETTERS.map((entry) => (
        <option key={entry.letter} value={entry.letter}>
          {entry.letter}
        </option>
      ))}
    </select>
  );
}
