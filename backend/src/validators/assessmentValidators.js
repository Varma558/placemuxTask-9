import { body, param } from "express-validator";

export const assessmentValidator = [
  body("title").trim().isLength({ min: 3 }),
  body("description").trim().isLength({ min: 10 }),
  body("durationMinutes").isInt({ min: 1 }),
  body("totalQuestions").isInt({ min: 1 }),
  body("status").optional().isIn(["DRAFT", "PUBLISHED", "ARCHIVED"])
];

export const questionValidator = [
  body("questionText").trim().isLength({ min: 5 }),
  body("optionA").trim().notEmpty(),
  body("optionB").trim().notEmpty(),
  body("optionC").trim().notEmpty(),
  body("optionD").trim().notEmpty(),
  body("correctAnswer").isIn(["A", "B", "C", "D"]),
  body("skillTag").trim().notEmpty(),
  body("difficulty").isIn(["EASY", "MEDIUM", "HARD"])
];

export const answerValidator = [
  param("sessionId").isInt(),
  body("questionId").isInt(),
  body("selectedAnswer").isIn(["A", "B", "C", "D"])
];

export const proctoringValidator = [
  param("sessionId").isInt(),
  body("eventType").trim().notEmpty(),
  body("confidenceScore").optional({ nullable: true }).isFloat({ min: 0, max: 1 }),
  body("metadata").optional().isObject()
];
