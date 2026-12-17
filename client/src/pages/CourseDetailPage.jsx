import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  createAssessment,
  deleteAssessment,
  deleteCourse,
  updateAssessment,
  updateCourse,
} from "../api/courses.js";
import AssessmentForm from "../components/AssessmentForm.jsx";
import AssessmentTable from "../components/AssessmentTable.jsx";
import CourseForm from "../components/CourseForm.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import GradeCalculator from "../components/GradeCalculator.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { useFetch } from "../hooks/useFetch.js";
import "./courses.css";

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useFetch(`/api/courses/${id}`);
  const [editingCourse, setEditingCourse] = useState(false);
  const [assessmentForm, setAssessmentForm] = useState(null);
  const [actionError, setActionError] = useState(null);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <>
        <ErrorMessage error={error} onRetry={reload} />
        <Link to="/courses">Back to courses</Link>
      </>
    );
  }

  const course = data.course ?? data;
  const assessments = data.assessments ?? course.assessments ?? [];
  const summary = data.summary ?? course.summary;
  const needed = data.needed ?? course.needed ?? null;

  async function handleCourseSave(values) {
    await updateCourse(course.id, values);
    setEditingCourse(false);
    reload();
  }

  async function handleDeleteCourse() {
    if (!window.confirm(`Delete ${course.code} and all its assessments?`)) {
      return;
    }
    try {
      await deleteCourse(course.id);
      navigate("/courses");
    } catch (err) {
      setActionError(err);
    }
  }

  async function handleAssessmentSave(values) {
    if (assessmentForm.id) {
      await updateAssessment(assessmentForm.id, values);
    } else {
      await createAssessment(course.id, values);
    }
    setAssessmentForm(null);
    reload();
  }

  async function handleDeleteAssessment(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) {
      return;
    }
    try {
      await deleteAssessment(item.id);
      setActionError(null);
      reload();
    } catch (err) {
      setActionError(err);
    }
  }

  return (
    <>
      <p>
        <Link to="/courses">Back to courses</Link>
      </p>

      <div className="page-head">
        <div>
          <h1>
            {course.code} <span className="muted">{course.name}</span>
          </h1>
          <p className="muted">
            {course.semester}, {course.credits} credits
            {course.targetGrade != null && `, target ${course.targetGrade}%`}
          </p>
        </div>
        <div className="row">
          <button type="button" onClick={() => setEditingCourse(true)}>
            Edit
          </button>
          <button type="button" className="danger" onClick={handleDeleteCourse}>
            Delete
          </button>
        </div>
      </div>

      <ErrorMessage error={actionError} />

      {editingCourse && (
        <CourseForm
          course={course}
          onSubmit={handleCourseSave}
          onCancel={() => setEditingCourse(false)}
        />
      )}

      <div className="summary-grid">
        <section className="card">
          <h2>Current grade</h2>
          {summary && summary.grade != null ? (
            <p className="big-number">
              {summary.grade}% <span className="badge">{summary.letter}</span>
            </p>
          ) : (
            <p className="muted">No graded assessments yet.</p>
          )}
          {summary && (
            <p className="muted">
              Graded {summary.gradedWeight}% of {summary.totalWeight}% total
              weight
            </p>
          )}
          {summary && summary.totalWeight < 100 && (
            <p className="muted">
              Total weight is below 100%. Add the remaining assessments.
            </p>
          )}
        </section>

        <GradeCalculator targetGrade={course.targetGrade} needed={needed} />
      </div>

      <div className="page-head">
        <h2>Assessments</h2>
        {!assessmentForm && (
          <button
            type="button"
            className="primary"
            onClick={() => setAssessmentForm({})}
          >
            Add assessment
          </button>
        )}
      </div>

      {assessmentForm && (
        <AssessmentForm
          key={assessmentForm.id ?? "new"}
          assessment={assessmentForm.id ? assessmentForm : null}
          onSubmit={handleAssessmentSave}
          onCancel={() => setAssessmentForm(null)}
        />
      )}

      <AssessmentTable
        assessments={assessments}
        onEdit={setAssessmentForm}
        onDelete={handleDeleteAssessment}
      />
    </>
  );
}
