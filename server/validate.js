export const ASSESSMENT_TYPES = [
  "quiz",
  "assignment",
  "midterm",
  "project",
  "final",
];
export const ASSESSMENT_STATUSES = ["pending", "submitted", "graded"];
const OPEN_STATUSES = ["pending", "submitted"];

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

export function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }
  res.locals.id = id;
  next();
}

export function sendValidation(res, details) {
  return res.status(400).json({ error: "Validation failed", details });
}

export function parseAssessment(body) {
  const input = body ?? {};
  const errors = {};

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const type = input.type;
  const weightPercent = input.weightPercent;
  const maxScore = input.maxScore === undefined ? 100 : input.maxScore;
  const score = input.score === undefined ? null : input.score;
  const dueDate =
    input.dueDate === undefined || input.dueDate === "" ? null : input.dueDate;

  if (title.length < 1 || title.length > 120) {
    errors.title = "Title is required (up to 120 characters)";
  }
  if (!ASSESSMENT_TYPES.includes(type)) {
    errors.type = `Type must be one of: ${ASSESSMENT_TYPES.join(", ")}`;
  }
  if (!isNumber(weightPercent) || weightPercent <= 0 || weightPercent > 100) {
    errors.weightPercent = "Weight must be a number above 0 and up to 100";
  }
  if (!isNumber(maxScore) || maxScore <= 0) {
    errors.maxScore = "Max score must be a number above 0";
  }
  if (score !== null) {
    const tooHigh = isNumber(maxScore) && maxScore > 0 && score > maxScore;
    if (!isNumber(score) || score < 0 || tooHigh) {
      errors.score = "Score must be a number from 0 to the max score";
    }
  }
  if (dueDate !== null && !isRealDate(dueDate)) {
    errors.dueDate = "Due date must be a valid date (YYYY-MM-DD)";
  }

  let status = "pending";
  if (score !== null) {
    status = "graded";
  } else if (OPEN_STATUSES.includes(input.status)) {
    status = input.status;
  }

  return {
    errors,
    value: { title, type, weightPercent, maxScore, score, dueDate, status },
  };
}

export function parseStudySession(body) {
  const input = body ?? {};
  const errors = {};
  const { courseId, date, minutes } = input;

  if (!Number.isInteger(courseId) || courseId < 1) {
    errors.courseId = "Choose a course";
  }
  if (!isRealDate(date)) {
    errors.date = "Date must be a valid date (YYYY-MM-DD)";
  }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
    errors.minutes = "Minutes must be a whole number from 1 to 1440";
  }

  return { errors, value: { courseId, date, minutes } };
}
