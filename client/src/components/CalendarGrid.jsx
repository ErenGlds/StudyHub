import { Link } from "react-router";
import { calendarCells, todayString } from "../utils/dates.js";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_VISIBLE = 2;

export default function CalendarGrid({ month, items }) {
  const today = todayString();
  const byDate = new Map();
  for (const item of items) {
    const list = byDate.get(item.dueDate) ?? [];
    list.push(item);
    byDate.set(item.dueDate, list);
  }

  return (
    <div className="calendar-scroll">
      <div className="calendar">
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-head">
            {day}
          </div>
        ))}
        {calendarCells(month).map((date, index) => {
          if (!date) {
            return (
              <div key={`empty-${index}`} className="calendar-cell empty" />
            );
          }
          const dayItems = byDate.get(date) ?? [];
          return (
            <div
              key={date}
              className={`calendar-cell${date === today ? " today" : ""}`}
            >
              <span className="calendar-day">{Number(date.slice(8))}</span>
              {dayItems.slice(0, MAX_VISIBLE).map((item) => (
                <Link
                  key={item.id}
                  to={`/courses/${item.courseId}`}
                  className={`chip chip-${item.status}`}
                  title={`${item.courseCode}: ${item.title}`}
                >
                  {item.courseCode}: {item.title}
                </Link>
              ))}
              {dayItems.length > MAX_VISIBLE && (
                <span className="muted">
                  +{dayItems.length - MAX_VISIBLE} more
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
