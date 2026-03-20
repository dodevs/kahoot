"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { games, questions, answers, players, playerAnswers } from "@/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { nanoid } from "nanoid";

const ANSWER_COLORS = ["#ef4444", "#22c55e", "#3b82f6", "#eab308"];

export async function createGame(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const createdBy = formData.get("createdBy") as string;

  const code = nanoid(6).toUpperCase();

  const [game] = await db
    .insert(games)
    .values({
      code,
      title,
      description,
      createdBy,
    })
    .returning();

  revalidatePath("/games");
  redirect(`/games/${game.id}/questions`);
}

export async function getGameById(id: string) {
  const [game] = await db.select().from(games).where(eq(games.id, id)).limit(1);
  return game ?? null;
}

export async function getGameByCode(code: string) {
  const [game] = await db.select().from(games).where(eq(games.code, code)).limit(1);
  return game ?? null;
}

export async function getGamesByUser(userId: string) {
  return db
    .select()
    .from(games)
    .where(eq(games.createdBy, userId))
    .orderBy(desc(games.createdAt));
}

export async function updateGame(id: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;

  await db
    .update(games)
    .set({
      title,
      description,
      updatedAt: new Date(),
    })
    .where(eq(games.id, id));

  revalidatePath(`/games/${id}`);
}

export async function deleteGame(id: string) {
  await db.delete(games).where(eq(games.id, id));
  revalidatePath("/games");
  redirect("/games");
}

export async function createQuestion(gameId: string, formData: FormData) {
  const text = formData.get("text") as string;
  const timeLimit = parseInt(formData.get("timeLimit") as string) || 20;
  const points = parseInt(formData.get("points") as string) || 100;

  const existingQuestions = await db
    .select()
    .from(questions)
    .where(eq(questions.gameId, gameId));

  const [question] = await db
    .insert(questions)
    .values({
      gameId,
      text,
      timeLimit,
      points,
      orderIndex: existingQuestions.length,
    })
    .returning();

  const answerTexts = formData.getAll("answers") as string[];
  const correctIndex = parseInt(formData.get("correctAnswer") as string);

  for (let i = 0; i < answerTexts.length; i++) {
    await db.insert(answers).values({
      questionId: question.id,
      text: answerTexts[i],
      isCorrect: i === correctIndex,
      color: ANSWER_COLORS[i % ANSWER_COLORS.length],
    });
  }

  revalidatePath(`/games/${gameId}/questions`);
  return question;
}

export async function getQuestionsByGame(gameId: string) {
  return db
    .select()
    .from(questions)
    .where(eq(questions.gameId, gameId))
    .orderBy(questions.orderIndex);
}

export async function getQuestionWithAnswers(questionId: string) {
  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId))
    .limit(1);

  if (!question) return null;

  const questionAnswers = await db
    .select()
    .from(answers)
    .where(eq(answers.questionId, questionId));

  return { ...question, answers: questionAnswers };
}

export async function getCurrentQuestion(gameId: string, index: number) {
  const [question] = await db
    .select()
    .from(questions)
    .where(
      and(
        eq(questions.gameId, gameId),
        eq(questions.orderIndex, index)
      )
    )
    .limit(1);

  if (!question) return null;

  const questionAnswers = await db
    .select()
    .from(answers)
    .where(eq(answers.questionId, question.id));

  return { ...question, answers: questionAnswers };
}

export async function deleteQuestion(id: string) {
  await db.delete(questions).where(eq(questions.id, id));
}

export async function updateQuestion(questionId: string, formData: FormData) {
  const text = formData.get("text") as string;
  const timeLimit = parseInt(formData.get("timeLimit") as string) || 20;
  const points = parseInt(formData.get("points") as string) || 100;

  await db
    .update(questions)
    .set({
      text,
      timeLimit,
      points,
    })
    .where(eq(questions.id, questionId));

  // Update answers
  const answerTexts = formData.getAll("answers") as string[];
  const correctIndex = parseInt(formData.get("correctAnswer") as string);

  const questionAnswers = await db
    .select()
    .from(answers)
    .where(eq(answers.questionId, questionId))
    .orderBy(answers.createdAt);

  for (let i = 0; i < questionAnswers.length && i < answerTexts.length; i++) {
    await db
      .update(answers)
      .set({
        text: answerTexts[i],
        isCorrect: i === correctIndex,
      })
      .where(eq(answers.id, questionAnswers[i].id));
  }

  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId))
    .limit(1);

  revalidatePath(`/games/${question?.gameId}/questions`);
  return question;
}

export async function startGame(gameId: string) {
  await db
    .update(games)
    .set({
      isActive: true,
      currentQuestionIndex: 0,
      updatedAt: new Date(),
    })
    .where(eq(games.id, gameId));

  revalidatePath(`/games/${gameId}/play`);
}

export async function nextQuestion(gameId: string) {
  const game = await getGameById(gameId);
  if (!game) return;

  const gameQuestions = await getQuestionsByGame(gameId);
  const nextIndex = (game.currentQuestionIndex ?? 0) + 1;

  if (nextIndex >= gameQuestions.length) {
    await db
      .update(games)
      .set({
        isActive: false,
        updatedAt: new Date(),
      })
      .where(eq(games.id, gameId));
  } else {
    await db
      .update(games)
      .set({
        currentQuestionIndex: nextIndex,
        updatedAt: new Date(),
      })
      .where(eq(games.id, gameId));
  }

  revalidatePath(`/games/${gameId}/play`);
}

export async function joinGame(gameCode: string, nickname: string) {
  const game = await getGameByCode(gameCode);
  if (!game || !game.isActive) {
    return { error: "Game not found or not active" };
  }

  const [player] = await db
    .insert(players)
    .values({
      gameId: game.id,
      nickname,
    })
    .returning();

  return { player, game };
}

export async function submitAnswer(
  playerId: string,
  questionId: string,
  answerId: string,
  timeTaken: number
) {
  const [answer] = await db
    .select()
    .from(answers)
    .where(eq(answers.id, answerId))
    .limit(1);

  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId))
    .limit(1);

  let pointsEarned = 0;
  if (answer?.isCorrect && question) {
    const timeLimit = question.timeLimit ?? 20;
    const points = question.points ?? 100;
    const timeBonus = Math.max(0, timeLimit - timeTaken);
    pointsEarned = Math.round((timeBonus / timeLimit) * points);
  }

  await db.insert(playerAnswers).values({
    playerId,
    questionId,
    answerId,
    timeTaken,
    pointsEarned,
  });

  await db
    .update(players)
    .set({
      score: sql`${players.score} + ${pointsEarned}`,
    })
    .where(eq(players.id, playerId));

  return { correct: answer?.isCorrect ?? false, pointsEarned };
}

export async function getLeaderboard(gameId: string) {
  return db
    .select({
      id: players.id,
      nickname: players.nickname,
      score: players.score,
    })
    .from(players)
    .where(eq(players.gameId, gameId))
    .orderBy(desc(players.score));
}

export async function getPlayerAnswers(playerId: string, questionId: string) {
  const [result] = await db
    .select()
    .from(playerAnswers)
    .where(
      and(
        eq(playerAnswers.playerId, playerId),
        eq(playerAnswers.questionId, questionId)
      )
    )
    .limit(1);

  return result ?? null;
}
