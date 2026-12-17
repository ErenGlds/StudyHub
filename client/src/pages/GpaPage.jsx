import { Link } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import GpaTable from "../components/GpaTable.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { useWhatIfStore } from "../store/whatIfStore.js";
import { projectGpa } from "../utils/gradeScale.js";
import "./courses.css";
import "./gpa.css";

export default function GpaPage() {
  const { data, error, loading, reload } = useFetch("/api/gpa");
  const overrides = useWhatIfStore((state) => state.overrides);
  const reset = useWhatIfStore((state) => state.reset);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={reload} />;
  }

  const semesters = data.semesters ?? [];
  const courses = semesters.flatMap((semester) => semester.courses);
  const projected = projectGpa(courses, overrides);
  const current = data.cumulative?.credits > 0 ? data.cumulative.gpa : null;
  const changed = Object.keys(overrides).length > 0;
  const delta =
    changed && projected.gpa != null && current != null
      ? Math.round((projected.gpa - current) * 100) / 100
      : null;

  return (
    <>
      <h1>GPA</h1>

      {semesters.length === 0 ? (
        <p className="muted">
          No courses yet. <Link to="/courses">Add a course</Link> to see your
          GPA.
        </p>
      ) : (
        <>
          <div className="summary-grid">
            <section className="card">
              <h2>Cumulative GPA</h2>
              <p className="big-number">{current ?? "-"}</p>
              <p className="muted">{data.cumulative?.credits ?? 0} credits</p>
            </section>

            <section className="card">
              <h2>What-if GPA</h2>
              <p className="big-number">
                {projected.gpa ?? "-"}{" "}
                {delta != null && delta !== 0 && (
                  <span className={delta > 0 ? "delta-up" : "delta-down"}>
                    {delta > 0 ? "+" : ""}
                    {delta}
                  </span>
                )}
              </p>
              <p className="muted">
                Pick a letter grade for any course to try it out.
              </p>
              {changed && (
                <button type="button" onClick={reset}>
                  Reset what-if
                </button>
              )}
            </section>
          </div>

          <div className="gpa-stack">
            {semesters.map((semester) => (
              <GpaTable key={semester.semester} semester={semester} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
