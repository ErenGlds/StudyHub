import { Router } from "express";
import db from "../db.js";
import { mapAssessment } from "../mappers.js";
import {
  ASSESSMENT_STATUSES,
  ASSESSMENT_TYPES,
  isRealDate,
  sendValidation,
} from "../validate.js";

const router = Router();

router.get("/", (req, res) => {
  const { course, type, status, from, to } = req.query;
  const errors = {};
  const conditions = ["c.user_id = ?", "a.due_date IS NOT NULL"];
  const params = [req.user.id];

  if (course !== undefined && course !== "") {
    const id = Number(course);
    if (!Number.isInteger(id) || id < 1) {
      errors.course = "course must be a positive integer";
    } else {
      conditions.push("a.course_id = ?");
      params.push(id);
    }
  }
  if (type !== undefined && type !== "") {
    if (!ASSESSMENT_TYPES.includes(type)) {
      errors.type = `type must be one of: ${ASSESSMENT_TYPES.join(", ")}`;
    } else {
      conditions.push("a.type = ?");
      params.push(type);
    }
  }
  if (status !== undefined && status !== "") {
    if (!ASSESSMENT_STATUSES.includes(status)) {
      errors.status = `status must be one of: ${ASSESSMENT_STATUSES.join(", ")}`;
    } else {
      conditions.push("a.status = ?");
      params.push(status);
    }
  }
  if (from !== undefined && from !== "") {
    if (!isRealDate(from)) {
      errors.from = "from must be a valid date (YYYY-MM-DD)";
    } else {
      conditions.push("a.due_date >= ?");
      params.push(from);
    }
  }
  if (to !== undefined && to !== "") {
    if (!isRealDate(to)) {
      errors.to = "to must be a valid date (YYYY-MM-DD)";
    } else {
      conditions.push("a.due_date <= ?");
      params.push(to);
    }
  }

  if (Object.keys(errors).length > 0) {
    return sendValidation(res, errors);
  }

  const rows = db
    .prepare(
      `SELECT a.*, c.code AS course_code, c.name AS course_name
       FROM assessments a JOIN courses c ON c.id = a.course_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY a.due_date, a.id`,
    )
    .all(...params);

  res.json(
    rows.map((row) => ({
      ...mapAssessment(row),
      courseCode: row.course_code,
      courseName: row.course_name,
    })),
  );
});

export default router;
