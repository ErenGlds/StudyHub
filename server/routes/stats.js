import { Router } from "express";
import db from "../db.js";
import { addDays, todayString, weekRange } from "../dates.js";
import { round } from "../grading.js";
import { isRealDate, sendValidation } from "../validate.js";

const router = Router();

router.get("/workload", (req, res) => {
  const { week } = req.query;

  if (week !== undefined && week !== "" && !isRealDate(week)) {
    return sendValidation(res, {
      week: "week must be a valid date (YYYY-MM-DD)",
    });
  }

  const { start, end } = weekRange(week ? week : todayString());

  const courseRows = db
    .prepare(
      `SELECT s.course_id, c.code, c.name, SUM(s.minutes) AS minutes
       FROM study_sessions s JOIN courses c ON c.id = s.course_id
       WHERE s.user_id = ? AND s.date BETWEEN ? AND ?
       GROUP BY s.course_id
       ORDER BY minutes DESC`,
    )
    .all(req.user.id, start, end);

  const dayRows = db
    .prepare(
      `SELECT date, SUM(minutes) AS minutes FROM study_sessions
       WHERE user_id = ? AND date BETWEEN ? AND ?
       GROUP BY date`,
    )
    .all(req.user.id, start, end);
  const minutesByDate = new Map(dayRows.map((row) => [row.date, row.minutes]));

  const days = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const date = addDays(start, offset);
    const minutes = minutesByDate.get(date) ?? 0;
    days.push({ date, minutes, hours: round(minutes / 60) });
  }

  const courses = courseRows.map((row) => ({
    courseId: row.course_id,
    code: row.code,
    name: row.name,
    minutes: row.minutes,
    hours: round(row.minutes / 60),
  }));
  const totalMinutes = courses.reduce((sum, row) => sum + row.minutes, 0);

  res.json({
    weekStart: start,
    weekEnd: end,
    totalMinutes,
    totalHours: round(totalMinutes / 60),
    courses,
    days,
  });
});

export default router;
