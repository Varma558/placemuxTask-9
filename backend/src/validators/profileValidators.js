import { body } from "express-validator";

export const profileValidator = [
  body("college").optional({ nullable: true }).trim().isLength({ max: 120 }),
  body("branch").optional({ nullable: true }).trim().isLength({ max: 120 }),
  body("graduationYear").optional({ nullable: true }).isInt({ min: 2000, max: 2100 }),
  body("skills").optional().isArray().withMessage("Skills must be an array")
];
