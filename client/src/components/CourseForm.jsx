import { useState } from "react";
import ErrorMessage from "./ErrorMessage.jsx";
import Field from "./Field.jsx";

const EMPTY = {
  code: "",
  name: "",
  credits: "3",
  semester: "",
  targetGrade: "",
};

function toValues(course) {
  if (!course) {
    return EMPTY;
  }
  return {
    code: course.code,
    name: course.name,
    credits: String(course.credits),
    semester: course.semester,
    targetGrade: course.targetGrade == null ? "" : String(course.targetGrade),
  };
}

function validate(values) {
  const errors = {};
  if (values.code.trim() === "") {
    errors.code = "Code is required";
  }
  if (values.name.trim() === "") {
    errors.name = "Name is required";
  }
  const credits = Number(values.credits);
  if (!Number.isInteger(credits) || credits < 1 || credits > 30) {
    errors.credits = "Credits must be a whole number between 1 and 30";
  }
  if (values.semester.trim() === "") {
    errors.semester = "Semester is required";
  }
  if (values.targetGrade !== "") {
    const target = Number(values.targetGrade);
    if (Number.isNaN(target) || target < 0 || target > 100) {
      errors.targetGrade = "Target must be between 0 and 100";
    }
  }
  return errors;
}

export default function CourseForm({ course, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toValues(course));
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
        code: values.code.trim(),
        name: values.name.trim(),
        credits: Number(values.credits),
        semester: values.semester.trim(),
        targetGrade:
          values.targetGrade === "" ? null : Number(values.targetGrade),
      });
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
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit} noValidate>
      <h2>{course ? "Edit course" : "New course"}</h2>
      <ErrorMessage error={serverError} />

      <div className="form-grid">
        <Field label="Code" error={fieldErrors.code}>
          <input
            value={values.code}
            onChange={change("code")}
            placeholder="CMP301"
          />
        </Field>
        <Field label="Name" error={fieldErrors.name}>
          <input value={values.name} onChange={change("name")} />
        </Field>
        <Field label="Credits" error={fieldErrors.credits}>
          <input
            type="number"
            value={values.credits}
            onChange={change("credits")}
          />
        </Field>
        <Field label="Semester" error={fieldErrors.semester}>
          <input
            value={values.semester}
            onChange={change("semester")}
            placeholder="2026-Fall"
          />
        </Field>
        <Field label="Target grade (optional)" error={fieldErrors.targetGrade}>
          <input
            type="number"
            value={values.targetGrade}
            onChange={change("targetGrade")}
            placeholder="70"
          />
        </Field>
      </div>

      <div className="row">
        <button type="submit" className="primary" disabled={pending}>
          {pending ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}
