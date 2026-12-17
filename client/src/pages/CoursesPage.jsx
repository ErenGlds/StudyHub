import { useState } from "react";
import { createCourse } from "../api/courses.js";
import { buildQuery } from "../api/request.js";
import CourseCard from "../components/CourseCard.jsx";
import CourseForm from "../components/CourseForm.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { useFetch } from "../hooks/useFetch.js";
import "./courses.css";

export default function CoursesPage() {
  const [q, setQ] = useState("");
  const [semester, setSemester] = useState("");
  const [showForm, setShowForm] = useState(false);
  const { data, error, loading, reload } = useFetch(
    `/api/courses${buildQuery({ q: q.trim(), semester: semester.trim() })}`,
  );

  async function handleCreate(values) {
    await createCourse(values);
    setShowForm(false);
    reload();
  }

  const courses = Array.isArray(data) ? data : (data?.courses ?? []);
  const filtered = q.trim() !== "" || semester.trim() !== "";

  return (
    <>
      <div className="page-head">
        <h1>Courses</h1>
        {!showForm && (
          <button
            type="button"
            className="primary"
            onClick={() => setShowForm(true)}
          >
            Add course
          </button>
        )}
      </div>

      {showForm && (
        <CourseForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      <div className="filters">
        <input
          type="search"
          placeholder="Search by code or name"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          aria-label="Search courses"
        />
        <input
          placeholder="Semester, e.g. 2026-Fall"
          value={semester}
          onChange={(event) => setSemester(event.target.value)}
          aria-label="Filter by semester"
        />
      </div>

      {loading && <LoadingSpinner />}
      <ErrorMessage error={error} onRetry={reload} />

      {!loading && !error && courses.length === 0 && (
        <p className="muted">
          {filtered
            ? "No courses match your filters."
            : "No courses yet. Add your first course."}
        </p>
      )}

      <div className="grid">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </>
  );
}
