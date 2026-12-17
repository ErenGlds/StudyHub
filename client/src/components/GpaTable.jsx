import { Link } from "react-router";
import WhatIfSelect from "./WhatIfSelect.jsx";

export default function GpaTable({ semester }) {
  return (
    <section className="card">
      <div className="page-head">
        <h2>{semester.semester}</h2>
        <span className="muted">
          GPA {semester.gpa ?? "-"} ({semester.credits} credits)
        </span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Credits</th>
              <th>Grade</th>
              <th>Letter</th>
              <th>Points</th>
              <th>What-if</th>
            </tr>
          </thead>
          <tbody>
            {semester.courses.map((course) => (
              <tr key={course.id}>
                <td>
                  <Link to={`/courses/${course.id}`}>{course.code}</Link>{" "}
                  <span className="muted">{course.name}</span>
                </td>
                <td>{course.credits}</td>
                <td>{course.grade == null ? "-" : `${course.grade}%`}</td>
                <td>{course.letter ?? "-"}</td>
                <td>{course.points ?? "-"}</td>
                <td>
                  <WhatIfSelect courseId={course.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
