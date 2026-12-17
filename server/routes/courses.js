import { Router } from "express";
import db from "../db.js";
import { neededOnRemaining, summarizeCourse } from "../grading.js";
import {
  assessmentsOf,
  findCourse,
  mapAssessment,
  mapCourse,
  userAssessmentsByCourse,
  weightProblem,
} from "../mappers.js";
import { parseAssessment, sendValidation, validateId } from "../validate.js";

const router = Router();

function parseCourse(body) {
  const input = body ?? {};
  const errors = {};

  const code = typeof input.code === "string" ? input.code.trim() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const semester =
    typeof input.semester === "string" ? input.semester.trim() : "";
  const credits = input.credits;
  const targetGrade =
    input.targetGrade === undefined ? null : input.targetGrade;

  if (code.length < 1 || code.length > 20) {
    errors.code = "Code is required (up to 20 characters)";
  }
  if (name.length < 1 || name.length > 120) {
    errors.name = "Name is required (up to 120 characters)";
  }
  if (semester.length < 1 || semester.length > 20) {
    errors.semester = "Semester is required (up to 20 characters)";
  }
  if (!Number.isInteger(credits) || credits < 1 || credits > 30) {
    errors.credits = "Credits must be a whole number from 1 to 30";
  }
  if (
    targetGrade !== null &&
    (typeof targetGrade !== "number" ||
      !Number.isFinite(targetGrade) ||
      targetGrade < 0 ||
      targetGrade > 100)
  ) {
    errors.targetGrade = "Target grade must be a number from 0 to 100";
  }

  return { errors, value: { code, name, semester, credits, targetGrade } };
}

function detail(row) {
  const assessments = assessmentsOf(row.id);
  return {
    ...mapCourse(row),
    assessments,
    summary: summarizeCourse(assessments),
    needed:
      row.target_grade === null
        ? null
        : neededOnRemaining(assessments, row.target_grade),
  };
}

function duplicateCourse(res) {
  return res
    .status(409)
    .json({ error: "You already have this course in this semester" });
}

router.get("/", (req, res) => {
  const { semester, q } = req.query;
  let rows = db
    .prepare(
      "SELECT * FROM courses WHERE user_id = ? ORDER BY semester DESC, code",
    )
    .all(req.user.id);

  if (typeof semester === "string" && semester) {
    rows = rows.filter((row) => row.semester === semester);
  }
  if (typeof q === "string" && q.trim()) {
    const needle = q.trim().toLowerCase();
    rows = rows.filter(
      (row) =>
        row.code.toLowerCase().includes(needle) ||
        row.name.toLowerCase().includes(needle),
    );
  }

  const byCourse = userAssessmentsByCourse(req.user.id);
  res.json(
    rows.map((row) => ({
      ...mapCourse(row),
      summary: summarizeCourse(byCourse.get(row.id) ?? []),
    })),
  );
});

router.post("/", (req, res) => {
  const { errors, value } = parseCourse(req.body);
  if (Object.keys(errors).length > 0) {
    return sendValidation(res, errors);
  }

  try {
    const result = db
      .prepare(
        "INSERT INTO courses (user_id, code, name, credits, semester, target_grade) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(
        req.user.id,
        value.code,
        value.name,
        value.credits,
        value.semester,
        value.targetGrade,
      );
    const row = findCourse(req.user.id, Number(result.lastInsertRowid));
    res.status(201).json(detail(row));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return duplicateCourse(res);
    }
    throw err;
  }
});

router.get("/:id", validateId, (req, res) => {
  const row = findCourse(req.user.id, res.locals.id);
  if (!row) {
    return res.status(404).json({ error: "Course not found" });
  }
  res.json(detail(row));
});

router.put("/:id", validateId, (req, res) => {
  const row = findCourse(req.user.id, res.locals.id);
  if (!row) {
    return res.status(404).json({ error: "Course not found" });
  }

  const { errors, value } = parseCourse(req.body);
  if (Object.keys(errors).length > 0) {
    return sendValidation(res, errors);
  }

  try {
    db.prepare(
      "UPDATE courses SET code = ?, name = ?, credits = ?, semester = ?, target_grade = ? WHERE id = ? AND user_id = ?",
    ).run(
      value.code,
      value.name,
      value.credits,
      value.semester,
      value.targetGrade,
      row.id,
      req.user.id,
    );
    res.json(detail(findCourse(req.user.id, row.id)));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return duplicateCourse(res);
    }
    throw err;
  }
});

router.delete("/:id", validateId, (req, res) => {
  const result = db
    .prepare("DELETE FROM courses WHERE id = ? AND user_id = ?")
    .run(res.locals.id, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Course not found" });
  }
  res.status(204).end();
});

router.get("/:id/assessments", validateId, (req, res) => {
  const row = findCourse(req.user.id, res.locals.id);
  if (!row) {
    return res.status(404).json({ error: "Course not found" });
  }
  res.json(assessmentsOf(row.id));
});

router.post("/:id/assessments", validateId, (req, res) => {
  const course = findCourse(req.user.id, res.locals.id);
  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  const { errors, value } = parseAssessment(req.body);
  if (!errors.weightPercent) {
    const problem = weightProblem(course.id, 0, value.weightPercent);
    if (problem) {
      errors.weightPercent = problem;
    }
  }
  if (Object.keys(errors).length > 0) {
    return sendValidation(res, errors);
  }

  const result = db
    .prepare(
      "INSERT INTO assessments (course_id, title, type, weight_percent, score, max_score, due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      course.id,
      value.title,
      value.type,
      value.weightPercent,
      value.score,
      value.maxScore,
      value.dueDate,
      value.status,
    );
  const row = db
    .prepare("SELECT * FROM assessments WHERE id = ?")
    .get(Number(result.lastInsertRowid));
  res.status(201).json(mapAssessment(row));
});

export default router;
