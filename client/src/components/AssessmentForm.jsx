import { useState } from "react";
import ErrorMessage from "./ErrorMessage.jsx";
import Field from "./Field.jsx";

const TYPES = ["quiz", "assignment", "midterm", "project", "final"];

function toValues(assessment) {
  if (!assessment) {
    return {
      title: "",
      type: "quiz",
      weightPercent: "",
      score: "",
      maxScore: "100",
      dueDate: "",
    };
  }
  return {
    title: assessment.title,
    type: assessment.type,
    weightPercent: String(assessment.weightPercent),
    score: assessment.score == null ? "" : String(assessment.score),
    maxScore: String(assessment.maxScore),
    dueDate: assessment.dueDate ?? "",
  };
}

function validate(values) {
  const errors = {};
  if (values.title.trim() === "") {
    errors.title = "Title is required";
  }
  const weight = Number(values.weightPercent);
  if (
    values.weightPercent === "" ||
    Number.isNaN(weight) ||
    weight <= 0 ||
    weight > 100
  ) {
    errors.weightPercent = "Weight must be above 0 and at most 100";
  }
  const max = Number(values.maxScore);
  if (values.maxScore === "" || Number.isNaN(max) || max <= 0) {
    errors.maxScore = "Max score must be above 0";
  }
  if (values.score !== "") {
    const score = Number(values.score);
    if (Number.isNaN(score) || score < 0) {
      errors.score = "Score must be 0 or more";
    }
  }
  return errors;
}

export default function AssessmentForm({ assessment, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toValues(assessment));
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
        title: values.title.trim(),
        type: values.type,
        weightPercent: Number(values.weightPercent),
        score: values.score === "" ? null : Number(values.score),
        maxScore: Number(values.maxScore),
        dueDate: values.dueDate === "" ? null : values.dueDate,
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
      <h2>{assessment ? "Edit assessment" : "New assessment"}</h2>
      <ErrorMessage error={serverError} />

      <div className="form-grid">
        <Field label="Title" error={fieldErrors.title}>
          <input value={values.title} onChange={change("title")} />
        </Field>
        <Field label="Type" error={fieldErrors.type}>
          <select value={values.type} onChange={change("type")}>
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Weight (%)" error={fieldErrors.weightPercent}>
          <input
            type="number"
            value={values.weightPercent}
            onChange={change("weightPercent")}
          />
        </Field>
        <Field label="Score (blank if not graded)" error={fieldErrors.score}>
          <input
            type="number"
            value={values.score}
            onChange={change("score")}
          />
        </Field>
        <Field label="Max score" error={fieldErrors.maxScore}>
          <input
            type="number"
            value={values.maxScore}
            onChange={change("maxScore")}
          />
        </Field>
        <Field label="Due date" error={fieldErrors.dueDate}>
          <input
            type="date"
            value={values.dueDate}
            onChange={change("dueDate")}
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
