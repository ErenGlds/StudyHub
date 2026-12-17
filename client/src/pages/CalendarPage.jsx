import { Link, useSearchParams } from "react-router";
import { buildQuery } from "../api/request.js";
import CalendarGrid from "../components/CalendarGrid.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { useFetch } from "../hooks/useFetch.js";
import {
  currentMonth,
  isMonthString,
  monthLabel,
  monthRange,
  shiftMonth,
} from "../utils/dates.js";
import "./calendar.css";
import "./courses.css";

const TYPES = ["quiz", "assignment", "midterm", "project", "final"];
const STATUSES = ["pending", "submitted", "graded"];

function toList(data, key) {
  return Array.isArray(data) ? data : (data?.[key] ?? []);
}

export default function CalendarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const monthParam = searchParams.get("month");
  const month = isMonthString(monthParam) ? monthParam : currentMonth();
  const course = searchParams.get("course") ?? "";
  const type = searchParams.get("type") ?? "";
  const status = searchParams.get("status") ?? "";
  const { from, to } = monthRange(month);

  const courses = useFetch("/api/courses");
  const deadlines = useFetch(
    `/api/deadlines${buildQuery({ course, type, status, from, to })}`,
  );

  function update(key, value) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      return next;
    });
  }

  function clearFilters() {
    setSearchParams(month === currentMonth() ? {} : { month });
  }

  const items = toList(deadlines.data, "deadlines")
    .filter((item) => item.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const hasFilters = course !== "" || type !== "" || status !== "";

  return (
    <>
      <h1>Calendar</h1>

      <div className="filters">
        <select
          value={course}
          onChange={(event) => update("course", event.target.value)}
          aria-label="Course"
        >
          <option value="">All courses</option>
          {toList(courses.data, "courses").map((item) => (
            <option key={item.id} value={item.id}>
              {item.code}
            </option>
          ))}
        </select>
        <select
          value={type}
          onChange={(event) => update("type", event.target.value)}
          aria-label="Type"
        >
          <option value="">All types</option>
          {TYPES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => update("status", event.target.value)}
          aria-label="Status"
        >
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      <div className="month-nav">
        <button
          type="button"
          onClick={() => update("month", shiftMonth(month, -1))}
        >
          Previous
        </button>
        <h2>{monthLabel(month)}</h2>
        <button
          type="button"
          onClick={() => update("month", shiftMonth(month, 1))}
        >
          Next
        </button>
        <button type="button" onClick={() => update("month", "")}>
          Today
        </button>
      </div>

      {deadlines.loading && <LoadingSpinner />}
      <ErrorMessage error={deadlines.error} onRetry={deadlines.reload} />

      {!deadlines.loading && !deadlines.error && (
        <>
          <CalendarGrid month={month} items={items} />

          <h2>This month</h2>
          {items.length === 0 ? (
            <p className="muted">
              {hasFilters
                ? "No deadlines match your filters."
                : "No deadlines this month. Add due dates to your assessments."}
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Due</th>
                    <th>Course</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Weight</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.dueDate}</td>
                      <td>
                        <Link to={`/courses/${item.courseId}`}>
                          {item.courseCode}
                        </Link>
                      </td>
                      <td>{item.title}</td>
                      <td>{item.type}</td>
                      <td>{item.weightPercent}%</td>
                      <td>
                        <span className="badge">{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
