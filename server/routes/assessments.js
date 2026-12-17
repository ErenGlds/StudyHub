import { Router } from "express";
import db from "../db.js";
import { findAssessment, mapAssessment, weightProblem } from "../mappers.js";
import { parseAssessment, sendValidation, validateId } from "../validate.js";

const router = Router();

router.put("/:id", validateId, (req, res) => {
  const existing = findAssessment(req.user.id, res.locals.id);
  if (!existing) {
    return res.status(404).json({ error: "Assessment not found" });
  }

  const { errors, value } = parseAssessment(req.body);
  if (!errors.weightPercent) {
    const problem = weightProblem(
      existing.course_id,
      existing.id,
      value.weightPercent,
    );
    if (problem) {
      errors.weightPercent = problem;
    }
  }
  if (Object.keys(errors).length > 0) {
    return sendValidation(res, errors);
  }

  db.prepare(
    "UPDATE assessments SET title = ?, type = ?, weight_percent = ?, score = ?, max_score = ?, due_date = ?, status = ? WHERE id = ?",
  ).run(
    value.title,
    value.type,
    value.weightPercent,
    value.score,
    value.maxScore,
    value.dueDate,
    value.status,
    existing.id,
  );

  res.json(
    mapAssessment(
      db.prepare("SELECT * FROM assessments WHERE id = ?").get(existing.id),
    ),
  );
});

router.delete("/:id", validateId, (req, res) => {
  const existing = findAssessment(req.user.id, res.locals.id);
  if (!existing) {
    return res.status(404).json({ error: "Assessment not found" });
  }
  db.prepare("DELETE FROM assessments WHERE id = ?").run(existing.id);
  res.status(204).end();
});

export default router;
