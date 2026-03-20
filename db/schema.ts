import { pgTable, uuid, text, timestamp, integer, boolean, index } from "drizzle-orm/pg-core";

export const games = pgTable(
  "games",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull().unique(),
    title: text("title").notNull(),
    description: text("description"),
    createdBy: text("created_by").notNull(),
    isActive: boolean("is_active").default(false),
    currentQuestionIndex: integer("current_question_index").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    createdByIdx: index("games_created_by_idx").on(table.createdBy),
    isActiveIdx: index("games_is_active_idx").on(table.isActive),
  })
);

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    gameId: uuid("game_id").references(() => games.id, { onDelete: "cascade" }).notNull(),
    text: text("text").notNull(),
    timeLimit: integer("time_limit").default(20),
    points: integer("points").default(100),
    orderIndex: integer("order_index").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    gameIdIdx: index("questions_game_id_idx").on(table.gameId),
    gameOrderIdx: index("questions_game_order_idx").on(table.gameId, table.orderIndex),
  })
);

export const answers = pgTable(
  "answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id").references(() => questions.id, { onDelete: "cascade" }).notNull(),
    text: text("text").notNull(),
    isCorrect: boolean("is_correct").default(false),
    color: text("color").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    questionIdIdx: index("answers_question_id_idx").on(table.questionId),
  })
);

export const players = pgTable(
  "players",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    gameId: uuid("game_id").references(() => games.id, { onDelete: "cascade" }).notNull(),
    nickname: text("nickname").notNull(),
    score: integer("score").default(0),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (table) => ({
    gameIdIdx: index("players_game_id_idx").on(table.gameId),
    gameScoreIdx: index("players_game_score_idx").on(table.gameId, table.score),
  })
);

export const playerAnswers = pgTable(
  "player_answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    playerId: uuid("player_id").references(() => players.id, { onDelete: "cascade" }).notNull(),
    questionId: uuid("question_id").references(() => questions.id, { onDelete: "cascade" }).notNull(),
    answerId: uuid("answer_id").references(() => answers.id, { onDelete: "cascade" }).notNull(),
    timeTaken: integer("time_taken"),
    pointsEarned: integer("points_earned").default(0),
    answeredAt: timestamp("answered_at").defaultNow().notNull(),
  },
  (table) => ({
    playerQuestionIdx: index("player_answers_player_question_idx").on(table.playerId, table.questionId),
    playerIdIdx: index("player_answers_player_id_idx").on(table.playerId),
    questionIdIdx: index("player_answers_question_id_idx").on(table.questionId),
  })
);

export type Game = typeof games.$inferSelect;
export type NewGame = typeof games.$inferInsert;
export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;
export type Answer = typeof answers.$inferSelect;
export type NewAnswer = typeof answers.$inferInsert;
export type Player = typeof players.$inferSelect;
export type NewPlayer = typeof players.$inferInsert;
export type PlayerAnswer = typeof playerAnswers.$inferSelect;
export type NewPlayerAnswer = typeof playerAnswers.$inferInsert;
