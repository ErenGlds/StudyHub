import { Link } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import { buildQuery } from "../api/request.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import StatCard from "../components/StatCard.jsx";
import WorkloadChart from "../components/WorkloadChart.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { addDays, todayString } from "../utils/dates.js";
import "./dashboard.css";

function toList(data, key) {
  return Array.isArray(data) ? data : (data?.[key] ?? []);
}

export default function DashboardPage() {
  const { user } = useAuth();
  const today = todayString();
  const gpa = useFetch("/api/gpa");
  const courses = useFetch("/api/courses");
  const deadlines = useFetch(
    `/api/deadlines${buildQuery({ from: today, to: addDays(today, 7) })}`,
  );
  const workload = useFetch("/api/stats/workload");

  const courseList = toList(courses.data, "courses");
  const upcoming = toList(deadlines.data, "deadlines").filter(
    (item) => item.status !== "graded",
  );
  const cumulative = gpa.data?.cumulative;

  return (
    <>
      <h1>Welcome, {user.name}</h1>

      <div className="stat-grid">
        <StatCard
          label="Cumulative GPA"
          value={
            gpa.loading
              ? "..."
              : cumulative && cumulative.credits > 0
                ? cumulative.gpa
                : "-"
          }
          hint={
            cumulative && cumulative.credits > 0
              ? `${cumulative.credits} credits`
              : "No graded courses yet"
          }
        />
        <StatCard
          label="Courses"
          value={courses.loading ? "..." : courseList.length}
        />
        <StatCard
          label="Due in 7 days"
          value={deadlines.loading ? "..." : upcoming.length}
        />
        <StatCard
          label="Studied this week"
          value={
            workload.loading ? "..." : `${workload.data?.totalHours ?? 0} h`
          }
        />
      </div>

      <ErrorMessage error={gpa.error} onRetry={gpa.reload} />
      <ErrorMessage error={courses.error} onRetry={courses.reload} />

      <div className="dashboard-cols">
        <section className="card">
          <h2>Upcoming deadlines</h2>
          {deadlines.loading && <LoadingSpinner />}
          <ErrorMessage error={deadlines.error} onRetry={deadlines.reload} />
          {!deadlines.loading && !deadlines.error && upcoming.length === 0 && (
            <p className="muted">Nothing due in the next 7 days.</p>
          )}
          <ul className="deadline-list">
            {upcoming.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <div className="muted">
                    <Link to={`/courses/${item.courseId}`}>
                      {item.courseCode}
                    </Link>{" "}
                    <span className="badge">{item.type}</span>
                  </div>
                </div>
                <span>{item.dueDate}</span>
              </li>
            ))}
          </ul>
          <p>
            <Link to="/calendar">Open calendar</Link>
          </p>
        </section>

        <section className="card">
          <h2>Study hours this week</h2>
          {workload.loading && <LoadingSpinner />}
          <ErrorMessage error={workload.error} onRetry={workload.reload} />
          {workload.data && workload.data.totalMinutes === 0 && (
            <p className="muted">
              No study sessions this week yet.{" "}
              <Link to="/study-log">Log one</Link>.
            </p>
          )}
          {workload.data && workload.data.totalMinutes > 0 && (
            <WorkloadChart days={workload.data.days} />
          )}
        </section>
      </div>
    </>
  );
}
