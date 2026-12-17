import { useState } from "react";
import { todayString } from "../utils/dates.js";
import ErrorMessage from "./ErrorMessage.jsx";
import Field from "./Field.jsx";

function validate(values) {
  const errors = {};
  if (values.courseId === "") {
    errors.courseId = "Choose a course";
  }
  if (values.date === "") {
    errors.date = "Date is required";
  }
  const minutes = Number(values.minutes);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
    errors.minutes = "Minutes must be a whole number between 1 and 1440";
  }
  return errors;
}

export default function StudySessionForm({ courses, onSubmit }) {
  const [values, setValues] = useState({
    courseId: "",
    date: todayString(),
    minutes: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [pending, setPending] = useState(false);

  const change = (field) => (event) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate(values);
    setFieldErrors(errors);
    setServerError(null);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setPending(true);
    try {
      await onSubmit({
        courseId: Number(values.courseId),
        date: values.date,
        minutes: Number(values.minutes),
      });
      setValues((current) => ({ ...current, minutes: "" }));
    } catch (err) {
      const hasFieldDetails =
        err.details &&
        typeof err.details === "object" &&
        !Array.isArray(err.details);
      if (hasFieldDetails) {
        setFieldErrors(err.details);
      } else {
        setServerError(err);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit} noValidate>
      <h2>Log a session</h2>
      <ErrorMessage error={serverError} />

      <div className="form-grid">
        <Field label="Course" error={fieldErrors.courseId}>
          <select value={values.courseId} onChange={change("courseId")}>
            <option value="">Select a course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} {course.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date" error={fieldErrors.date}>
          <input type="date" value={values.date} onChange={change("date")} />
        </Field>
        <Field label="Minutes" error={fieldErrors.minutes}>
          <input
            type="number"
            value={values.minutes}
            onChange={change("minutes")}
          />
        </Field>
      </div>

      <div>
        <button type="submit" className="primary" disabled={pending}>
          {pending ? "Saving..." : "Add session"}
        </button>
      </div>
    </form>
  );
}
