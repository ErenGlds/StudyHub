import { Link } from "react-router";

export default function CourseCard({ course }) {
  const { summary } = course;

  return (
    <Link to={`/courses/${course.id}`} className="card course-card">
      <div className="row">
        <strong>{course.code}</strong>
        <span className="badge">{course.semester}</span>
      </div>
      <div>{course.name}</div>
      <div className="muted">{course.credits} credits</div>
      <div className="course-grade">
        {summary && summary.grade != null ? (
          <>
            {summary.grade}% <span className="badge">{summary.letter}</span>
          </>
        ) : (
          <span className="muted">No grades yet</span>
        )}
      </div>
    </Link>
  );
}
