import { Link } from "react-router";
import { useAuth } from "../auth/useAuth.js";

const FEATURES = [
  [
    "Course grades",
    "Add assessments with weights and see your current grade and letter.",
  ],
  [
    "Final-exam calculator",
    "Find out what score you need to reach your target grade.",
  ],
  [
    "GPA and what-if",
    "See semester and cumulative GPA and try different grades safely.",
  ],
  ["Deadlines", "A calendar of every quiz, project and exam in one place."],
  ["Study log", "Log study sessions and see your weekly hours per course."],
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <section className="hero">
        <h1>StudyHub</h1>
        <p className="muted">
          Track your courses, deadlines and grades in one place and see where
          you stand.
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          {isAuthenticated ? (
            <Link to="/dashboard" className="button primary">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="button primary">
                Get started
              </Link>
              <Link to="/login" className="button">
                Login
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="grid">
        {FEATURES.map(([title, text]) => (
          <article key={title} className="card">
            <h2>{title}</h2>
            <p className="muted">{text}</p>
          </article>
        ))}
      </section>
    </>
  );
}
