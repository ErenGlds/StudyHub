export default function GradeCalculator({ targetGrade, needed }) {
  let message;

  if (targetGrade == null) {
    message =
      "Set a target grade on this course to see what you need on the remaining work.";
  } else if (!needed) {
    message = "Add assessments to calculate what you need.";
  } else if (needed.status === "reached") {
    message = `You have already reached your target of ${targetGrade}%.`;
  } else if (needed.status === "unreachable") {
    message =
      needed.remainingWeight === 0
        ? `All assessments are graded and the target of ${targetGrade}% was not reached.`
        : `Even a perfect score on the remaining ${needed.remainingWeight}% is not enough for ${targetGrade}%.`;
  } else {
    message = `You need an average of ${needed.neededPercent}% on the remaining ${needed.remainingWeight}% of the course to reach ${targetGrade}%.`;
  }

  return (
    <section className="card">
      <h2>Target calculator</h2>
      <p>{message}</p>
      {needed && needed.status === "possible" && (
        <p className="needed-value">{needed.neededPercent}%</p>
      )}
    </section>
  );
}
