import { describe, expect, it } from "vitest";
import { isRealDate, parseAssessment, parseStudySession } from "./validate.js";

describe("isRealDate", () => {
  it("accepts real dates only", () => {
    expect(isRealDate("2026-12-17")).toBe(true);
    expect(isRealDate("2026-02-30")).toBe(false);
    expect(isRealDate("17-12-2026")).toBe(false);
    expect(isRealDate(20261217)).toBe(false);
  });
});

describe("parseAssessment", () => {
  it("accepts a graded assessment and sets the status", () => {
    const { errors, value } = parseAssessment({
      title: "Midterm",
      type: "midterm",
      weightPercent: 30,
      score: 78,
    });
    expect(errors).toEqual({});
    expect(value.status).toBe("graded");
    expect(value.maxScore).toBe(100);
    expect(value.dueDate).toBeNull();
  });

  it("keeps an open status when there is no score", () => {
    const open = parseAssessment({
      title: "Quiz",
      type: "quiz",
      weightPercent: 5,
      status: "submitted",
    });
    expect(open.value.status).toBe("submitted");

    const claimed = parseAssessment({
      title: "Quiz",
      type: "quiz",
      weightPercent: 5,
      status: "graded",
    });
    expect(claimed.value.status).toBe("pending");
  });

  it("rejects bad values with a message per field", () => {
    const { errors } = parseAssessment({
      title: "",
      type: "exam",
      weightPercent: 0,
      maxScore: 50,
      score: 60,
      dueDate: "2026-02-30",
    });
    expect(Object.keys(errors).sort()).toEqual(
      ["dueDate", "score", "title", "type", "weightPercent"].sort(),
    );
  });
});

describe("parseStudySession", () => {
  it("accepts a valid session", () => {
    const { errors, value } = parseStudySession({
      courseId: 1,
      date: "2026-12-17",
      minutes: 90,
    });
    expect(errors).toEqual({});
    expect(value.minutes).toBe(90);
  });

  it("rejects missing course, bad date and bad minutes", () => {
    const { errors } = parseStudySession({ date: "yesterday", minutes: 0 });
    expect(Object.keys(errors).sort()).toEqual(["courseId", "date", "minutes"]);
  });
});
