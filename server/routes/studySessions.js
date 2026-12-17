import { Router } from "express";
import db from "../db.js";
import { findCourse } from "../mappers.js";
import {
  isRealDate,
  parseStudySession,
  sendValidation,
  validateId,
} from "../validate.js";

const router = Router();

const SELECT_SESSIONS = `
  SELECT s.id, s.course_id, s.date, s.minutes, c.code AS course_code, c.name AS course_name
  FROM study_sessions s JOIN courses c ON c.id = s.course_id
`;

function mapSession(row) {
  return {
    id: row.id,
    courseId: row.course_id,
    courseCode: row.course_code,
    courseName: row.course_name,
    date: row.date,
    minutes: row.minutes,
  };
}

router.get("/", (req, res) => {
  const { course, from, to } = req.query;
  const errors = {};
  const conditions = ["s.user_id = ?"];
  const params = [req.user.id];

  if (course !== undefined && course !== "") {
    const id = Number(course);
    if (!Number.isInteger(id) || id < 1) {
      errors.course = "course must be a positive integer";
    } else {
      conditions.push("s.course_id = ?");
      params.push(id);
    }
  }
  if (from !== undefined && from !== "") {
    if (!isRealDate(from)) {
      errors.from = "from must be a valid date (YYYY-MM-DD)";
    } else {
      conditions.push("s.date >= ?");
      params.push(from);
    }
  }
  if (to !== undefined && to !== "") {
    if (!isRealDate(to)) {
      errors.to = "to must be a valid date (YYYY-MM-DD)";
    } else {
      conditions.push("s.date <= ?");
      params.push(to);
    }
  }

  if (Object.keys(errors).length > 0) {
    return sendValidation(res, errors);
  }

  const rows = db
    .prepare(
      `${SELECT_SESSIONS} WHERE ${conditions.join(" AND ")} ORDER BY s.date DESC, s.id DESC`,
    )
    .all(...params);
  res.json(rows.map(mapSession));
});

router.post("/", (req, res) => {
  const { errors, value } = parseStudySession(req.body);

  if (!errors.courseId && !findCourse(req.user.id, value.courseId)) {
    errors.courseId = "Course not found";
  }
  if (Object.keys(errors).length > 0) {
    return sendValidation(res, errors);
  }

  const result = db
    .prepare(
      "INSERT INTO study_sessions (user_id, course_id, date, minutes) VALUES (?, ?, ?, ?)",
    )
    .run(req.user.id, value.courseId, value.date, value.minutes);
  const row = db
    .prepare(`${SELECT_SESSIONS} WHERE s.id = ?`)
    .get(Number(result.lastInsertRowid));

  res.status(201).json(mapSession(row));
});

router.delete("/:id", validateId, (req, res) => {
  const result = db
    .prepare("DELETE FROM study_sessions WHERE id = ? AND user_id = ?")
    .run(res.locals.id, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Study session not found" });
  }
  res.status(204).end();
});

export default router;
