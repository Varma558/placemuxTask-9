import { prisma } from "../config/db.js";
import { AppError } from "../utils/errors.js";
import { requestNextItem } from "./aiService.js";
import { trackEvent } from "./analyticsService.js";

const orderByDifficulty = { EASY: 0, MEDIUM: 1, HARD: 2 };

const publicQuestion = (question) => question && ({
  id: question.id,
  assessmentId: question.assessmentId,
  questionText: question.questionText,
  optionA: question.optionA,
  optionB: question.optionB,
  optionC: question.optionC,
  optionD: question.optionD,
  skillTag: question.skillTag,
  difficulty: question.difficulty
});

export const listAssessments = () =>
  prisma.assessment.findMany({ where: { status: "PUBLISHED" }, include: { _count: { select: { questions: true } } } });

export const startSession = async (userId, assessmentId) => {
  const assessment = await prisma.assessment.findFirst({
    where: { id: Number(assessmentId), status: "PUBLISHED" }
  });
  if (!assessment) throw new AppError("Assessment not found", 404);
  const session = await prisma.assessmentSession.create({
    data: { userId, assessmentId: assessment.id, status: "IN_PROGRESS" },
    include: { assessment: true }
  });
  await trackEvent({ userId, eventName: "ASSESSMENT_STARTED", metadata: { assessmentId: assessment.id, sessionId: session.id } });
  return session;
};

export const getSession = (userId, sessionId) =>
  prisma.assessmentSession.findFirst({
    where: { id: Number(sessionId), userId },
    include: { assessment: true, responses: { include: { question: true } }, score: true, proctoringEvents: true }
  });

export const getNextQuestion = async (userId, sessionId) => {
  const session = await getSession(userId, sessionId);
  if (!session) throw new AppError("Session not found", 404);
  if (session.status === "SUBMITTED") throw new AppError("Session already submitted", 409);
  const answeredIds = session.responses.map((response) => response.questionId);
  const ai = await requestNextItem({
    sessionId: session.id,
    currentDifficulty: session.currentDifficulty,
    responses: session.responses.map((response) => ({ isCorrect: response.isCorrect, skillTag: response.question.skillTag }))
  });
  const desiredDifficulty = ai.difficulty || session.currentDifficulty;
  const question = await prisma.question.findFirst({
    where: { assessmentId: session.assessmentId, id: { notIn: answeredIds }, difficulty: desiredDifficulty },
    orderBy: { id: "asc" }
  }) || await prisma.question.findFirst({
    where: { assessmentId: session.assessmentId, id: { notIn: answeredIds } },
    orderBy: [{ difficulty: "asc" }, { id: "asc" }]
  });
  return publicQuestion(question);
};

export const saveAnswer = async (userId, sessionId, { questionId, selectedAnswer }) => {
  const session = await getSession(userId, sessionId);
  if (!session) throw new AppError("Session not found", 404);
  const question = await prisma.question.findFirst({ where: { id: Number(questionId), assessmentId: session.assessmentId } });
  if (!question) throw new AppError("Question not found", 404);
  const isCorrect = question.correctAnswer === selectedAnswer;
  const nextDifficultyIndex = Math.max(0, Math.min(2, orderByDifficulty[question.difficulty] + (isCorrect ? 1 : -1)));
  const nextDifficulty = ["EASY", "MEDIUM", "HARD"][nextDifficultyIndex];
  const response = await prisma.response.upsert({
    where: { sessionId_questionId: { sessionId: session.id, questionId: question.id } },
    update: { selectedAnswer, isCorrect },
    create: { sessionId: session.id, questionId: question.id, selectedAnswer, isCorrect }
  });
  await prisma.assessmentSession.update({ where: { id: session.id }, data: { currentDifficulty: nextDifficulty } });
  return response;
};

export const recordProctoringEvent = async (userId, sessionId, data) => {
  const session = await getSession(userId, sessionId);
  if (!session) throw new AppError("Session not found", 404);
  return prisma.proctoringEvent.create({
    data: {
      sessionId: session.id,
      eventType: data.eventType,
      confidenceScore: data.confidenceScore ?? null,
      metadata: data.metadata || {}
    }
  });
};

export const submitSession = async (userId, sessionId) => {
  const session = await getSession(userId, sessionId);
  if (!session) throw new AppError("Session not found", 404);
  const responses = await prisma.response.findMany({ where: { sessionId: session.id }, include: { question: true } });
  const totalQuestions = responses.length;
  const correctAnswers = responses.filter((response) => response.isCorrect).length;
  const wrongAnswers = totalQuestions - correctAnswers;
  const percentage = totalQuestions ? Number(((correctAnswers / totalQuestions) * 100).toFixed(2)) : 0;
  const severeEvents = session.proctoringEvents.filter((event) =>
    ["TAB_SWITCH", "WINDOW_BLUR", "FULLSCREEN_EXIT", "NO_FACE", "MULTIPLE_FACES"].includes(event.eventType)
  ).length;
  const verified = totalQuestions > 0 && severeEvents <= 2;
  const integrityVerdict = verified ? "VERIFIED" : "REVIEW_REQUIRED";
  const score = await prisma.score.upsert({
    where: { sessionId: session.id },
    update: { totalQuestions, correctAnswers, wrongAnswers, percentage, verified, integrityVerdict },
    create: { sessionId: session.id, userId, totalQuestions, correctAnswers, wrongAnswers, percentage, verified, integrityVerdict }
  });
  await prisma.assessmentSession.update({ where: { id: session.id }, data: { status: "SUBMITTED", endedAt: new Date() } });
  await generateSkillPassport(userId, responses);
  await trackEvent({ userId, eventName: "ASSESSMENT_SUBMITTED", metadata: { sessionId: session.id, percentage, verified } });
  
  // Recalculate denormalized profile scores
  const { recalculateStudentScores } = await import("./scoreService.js");
  await recalculateStudentScores(userId);

  return score;
};

const generateSkillPassport = async (userId, responses) => {
  const grouped = responses.reduce((acc, response) => {
    const skill = response.question.skillTag;
    acc[skill] ||= { total: 0, correct: 0 };
    acc[skill].total += 1;
    if (response.isCorrect) acc[skill].correct += 1;
    return acc;
  }, {});
  return Promise.all(Object.entries(grouped).map(([skillName, stat]) =>
    prisma.skillPassport.upsert({
      where: { userId_skillName: { userId, skillName } },
      update: { score: Number(((stat.correct / stat.total) * 100).toFixed(2)) },
      create: { userId, skillName, score: Number(((stat.correct / stat.total) * 100).toFixed(2)) }
    })
  ));
};
