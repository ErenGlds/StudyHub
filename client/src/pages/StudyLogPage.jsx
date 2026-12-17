import { useState } from "react";
import { Link } from "react-router";
import { createSession, deleteSession } from "../api/studySessions.js";
import { buildQuery } from "../api/request.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import StudySessionForm from "../components/StudySessionForm.jsx";
import WorkloadChart from "../components/WorkloadChart.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { addDays, todayString } from "../utils/dates.js";
import "./courses.css";
import "./studylog.css";

function toList(data, key) {
  return Array.isArray(data) ? data : (data?.[key] ?? []);
}

export default function StudyLogPage() {
  const [week, setWeek] = useState(todayString);
  const [actionError, setActionError] = useState(null);

  const courses = useFetch("/api/courses");
  const workload = useFetch(`/api/stats/workload${buildQuery({ week })}`);
  const sessions = useFetch(
    workload.data
      ? `/api/study-sessions${buildQuery({ from: workload.data.weekStart, to: workload.data.weekEnd })}`
      : null,
  );

  function refresh() {
    workload.reload();
    sessions.reload();
  }

  async function handleCreate(values) {
    await createSession(values);
    refresh();
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete ${item.minutes} min on ${item.date}?`)) {
      return;
    }
    try {
      await deleteSession(item.id);
      setActionError(null);
      refresh();
    } catch (err) {
      setActionError(err);
    }
  }

  const courseList = toList(courses.data, "courses");
  const sessionList = toList(sessions.data, "sessions");
  const data = workload.data;

  return (
    <>
      <h1>Study log</h1>

      {courses.loading && <LoadingSpinner />}
      <ErrorMessage error={courses.error} onRetry={courses.reload} />

      {!courses.loading && !courses.error && courseList.length === 0 ? (
        <p className="muted">
          You need a course first. <Link to="/courses">Add a course</Link>.
        </p>
      ) : (
        !courses.loading &&
        !courses.error && (
          <StudySessionForm courses={courseList} onSubmit={handleCreate} />
        )
      )}

      <div className="week-nav">
        <button type="button" onClick={() => setWeek(addDays(week, -7))}>
          Previous
        </button>
        <h2>{data ? `${data.weekStart} to ${data.weekEnd}` : "Week"}</h2>
        <button type="button" onClick={() => setWeek(addDays(week, 7))}>
          Next
        </button>
        <button type="button" onClick={() => setWeek(todayString())}>
          This week
        </button>
      </div>

      <ErrorMessage error={workload.error} onRetry={workload.reload} />
      <ErrorMessage error={sessions.error} onRetry={sessions.reload} />
      <ErrorMessage error={actionError} />

      {(workload.loading || sessions.loading) && <LoadingSpinner />}

      {data && !workload.loading && (
        <>
          <section className="card">
            <h2>{data.totalHours} h total</h2>
            {data.totalMinutes === 0 ? (
              <p className="muted">No study sessions this week.</p>
            ) : (
              <>
                <WorkloadChart days={data.days} />
                <ul className="deadline-list">
                  {data.courses.map((course) => (
                    <li key={course.courseId}>
                      <span>
                        <strong>{course.code}</strong>{" "}
                        <span className="muted">{course.name}</span>
                      </span>
                      <span>{course.hours} h</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {!sessions.loading && sessionList.length > 0 && (
            <>
              <h2>Sessions</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Course</th>
                      <th>Minutes</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {sessionList.map((item) => (
                      <tr key={item.id}>
                        <td>{item.date}</td>
                        <td>
                          <Link to={`/courses/${item.courseId}`}>
                            {item.courseCode}
                          </Link>
                        </td>
                        <td>{item.minutes}</td>
                        <td>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => handleDelete(item)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
