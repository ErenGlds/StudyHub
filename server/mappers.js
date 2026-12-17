import db from "./db.js";
import { round } from "./grading.js";

export function mapCourse(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    credits: row.credits,
    semester: row.semester,
    targetGrade: row.target_grade,
  };
}

export function mapAssessment(row) {
  return {
    id: row.id,
    courseId: row.course_id,
    title: row.title,
    type: row.type,
    weightPercent: row.weight_percent,
    score: row.score,
    maxScore: row.max_score,
    dueDate: row.due_date,
    status: row.status,
  };
}

export function findCourse(userId, id) {
  return db
    .prepare("SELECT * FROM courses WHERE id = ? AND user_id = ?")
    .get(id, userId);
}

export function findAssessment(userId, id) {
  return db
    .prepare(
      "SELECT a.* FROM assessments a JOIN courses c ON c.id = a.course_id WHERE a.id = ? AND c.user_id = ?",
    )
    .get(id, userId);
}

export function assessmentsOf(courseId) {
  return db
    .prepare(
      "SELECT * FROM assessments WHERE course_id = ? ORDER BY due_date IS NULL, due_date, id",
    )
    .all(courseId)
    .map(mapAssessment);
}

export function userAssessmentsByCourse(userId) {
  const rows = db
    .prepare(
      "SELECT a.* FROM assessments a JOIN courses c ON c.id = a.course_id WHERE c.user_id = ? ORDER BY a.id",
    )
    .all(userId);
  const byCourse = new Map();
  for (const row of rows) {
    if (!byCourse.has(row.course_id)) {
      byCourse.set(row.course_id, []);
    }
    byCourse.get(row.course_id).push(mapAssessment(row));
  }
  return byCourse;
}

export function weightProblem(courseId, exceptId, weightPercent) {
  const { total } = db
    .prepare(
      "SELECT COALESCE(SUM(weight_percent), 0) AS total FROM assessments WHERE course_id = ? AND id != ?",
    )
    .get(courseId, exceptId);

  if (total + weightPercent > 100 + 1e-9) {
    return `Total weight of the course cannot exceed 100% (${round(100 - total)}% left)`;
  }
  return null;
}
