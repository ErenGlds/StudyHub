import { Router } from "express";
import db from "../db.js";
import { GRADE_SCALE } from "../gpaScale.js";
import { gpaOf, summarizeCourse } from "../grading.js";
import { userAssessmentsByCourse } from "../mappers.js";

const router = Router();

router.get("/", (req, res) => {
  const rows = db
    .prepare(
      "SELECT * FROM courses WHERE user_id = ? ORDER BY semester DESC, code",
    )
    .all(req.user.id);
  const byCourse = userAssessmentsByCourse(req.user.id);

  const items = rows.map((row) => {
    const summary = summarizeCourse(byCourse.get(row.id) ?? []);
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      credits: row.credits,
      semester: row.semester,
      grade: summary.grade,
      letter: summary.letter,
      points: summary.points,
    };
  });

  const grouped = new Map();
  for (const item of items) {
    if (!grouped.has(item.semester)) {
      grouped.set(item.semester, []);
    }
    grouped.get(item.semester).push(item);
  }

  const semesters = [...grouped.entries()].map(([semester, courses]) => {
    const { gpa, credits } = gpaOf(courses);
    return { semester, gpa, credits, courses };
  });

  const cumulative = gpaOf(items);

  res.json({ scale: GRADE_SCALE, cumulative, semesters });
});

export default router;
