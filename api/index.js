"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc3) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc3 = __getOwnPropDesc(from, key)) || desc3.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// server/vercel-entry.ts
var vercel_entry_exports = {};
__export(vercel_entry_exports, {
  default: () => handler
});
module.exports = __toCommonJS(vercel_entry_exports);

// server/_core/app.ts
var import_config = require("dotenv/config");
var import_express = __toESM(require("express"), 1);
var import_express2 = require("@trpc/server/adapters/express");

// server/_core/google-oauth.ts
var import_node_crypto6 = require("node:crypto");
var import_cookie = require("cookie");

// shared/const.ts
var ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1e3;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
var GOOGLE_OAUTH_STATE_COOKIE = "studyverse_google_oauth_state";
var GOOGLE_SESSION_COOKIE = "studyverse_google_session";
var encodeOAuthState = (state) => btoa(JSON.stringify(state));
var decodeOAuthState = (state) => {
  try {
    const parsed = JSON.parse(atob(state));
    return parsed && typeof parsed.redirectUri === "string" ? parsed : { redirectUri: "" };
  } catch {
    return { redirectUri: "" };
  }
};

// server/db.ts
var import_drizzle_orm = require("drizzle-orm");
var import_node_crypto4 = require("node:crypto");
var import_mysql2 = require("drizzle-orm/mysql2");
var import_web_push = __toESM(require("web-push"), 1);

// drizzle/schema.ts
var import_mysql_core = require("drizzle-orm/mysql-core");
var users = (0, import_mysql_core.mysqlTable)("users", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  openId: (0, import_mysql_core.varchar)("openId", { length: 64 }).notNull().unique(),
  name: (0, import_mysql_core.text)("name"),
  email: (0, import_mysql_core.varchar)("email", { length: 320 }),
  loginMethod: (0, import_mysql_core.varchar)("loginMethod", { length: 64 }),
  role: (0, import_mysql_core.mysqlEnum)("role", ["user", "admin"]).default("user").notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
  updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: (0, import_mysql_core.timestamp)("lastSignedIn").defaultNow().notNull(),
  marketCoins: (0, import_mysql_core.int)("marketCoins").default(0).notNull()
});
var siteSettings = (0, import_mysql_core.mysqlTable)("siteSettings", {
  key: (0, import_mysql_core.varchar)("key", { length: 120 }).primaryKey(),
  value: (0, import_mysql_core.mediumtext)("value").notNull(),
  updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
});
var inviteCodes = (0, import_mysql_core.mysqlTable)("inviteCodes", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  code: (0, import_mysql_core.varchar)("code", { length: 32 }).notNull().unique(),
  inviterUserId: (0, import_mysql_core.int)("inviterUserId").notNull(),
  expiresAt: (0, import_mysql_core.timestamp)("expiresAt").notNull(),
  maxUses: (0, import_mysql_core.int)("maxUses").default(3).notNull(),
  useCount: (0, import_mysql_core.int)("useCount").default(0).notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var inviteRedemptions = (0, import_mysql_core.mysqlTable)("inviteRedemptions", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  inviteCodeId: (0, import_mysql_core.int)("inviteCodeId").notNull(),
  inviterUserId: (0, import_mysql_core.int)("inviterUserId").notNull(),
  inviteeUserId: (0, import_mysql_core.int)("inviteeUserId").notNull(),
  redeemedAt: (0, import_mysql_core.timestamp)("redeemedAt").defaultNow().notNull()
}, (table) => [
  (0, import_mysql_core.uniqueIndex)("invite_redemptions_code_invitee_unique").on(table.inviteCodeId, table.inviteeUserId)
]);
var premiumEntitlements = (0, import_mysql_core.mysqlTable)("premiumEntitlements", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull().unique(),
  premiumUntil: (0, import_mysql_core.timestamp)("premiumUntil"),
  cancellationRequestedAt: (0, import_mysql_core.timestamp)("cancellationRequestedAt"),
  aiScanUntil: (0, import_mysql_core.timestamp)("aiScanUntil"),
  extraDeckSlots: (0, import_mysql_core.int)("extraDeckSlots").default(0).notNull(),
  updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
});
var todayTopicUsage = (0, import_mysql_core.mysqlTable)("todayTopicUsage", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  monthKey: (0, import_mysql_core.varchar)("monthKey", { length: 7 }).notNull(),
  dayKey: (0, import_mysql_core.varchar)("dayKey", { length: 10 }).notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
}, (table) => [(0, import_mysql_core.uniqueIndex)("today_topic_usage_user_day_unique").on(table.userId, table.dayKey)]);
var shopProducts = (0, import_mysql_core.mysqlTable)("shopProducts", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  code: (0, import_mysql_core.varchar)("code", { length: 64 }).notNull().unique(),
  name: (0, import_mysql_core.varchar)("name", { length: 120 }).notNull(),
  description: (0, import_mysql_core.text)("description").notNull(),
  price: (0, import_mysql_core.int)("price").notNull(),
  salePrice: (0, import_mysql_core.int)("salePrice"),
  saleLabel: (0, import_mysql_core.varchar)("saleLabel", { length: 80 }),
  durationDays: (0, import_mysql_core.int)("durationDays"),
  deckSlots: (0, import_mysql_core.int)("deckSlots").default(0).notNull(),
  bonusCoins: (0, import_mysql_core.int)("bonusCoins").default(0).notNull(),
  includesPremium: (0, import_mysql_core.boolean)("includesPremium").default(false).notNull(),
  includesAiScan: (0, import_mysql_core.boolean)("includesAiScan").default(false).notNull(),
  active: (0, import_mysql_core.boolean)("active").default(true).notNull(),
  updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
});
var shopPurchases = (0, import_mysql_core.mysqlTable)("shopPurchases", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  productId: (0, import_mysql_core.int)("productId").notNull(),
  pricePaid: (0, import_mysql_core.int)("pricePaid").notNull(),
  purchaseKey: (0, import_mysql_core.varchar)("purchaseKey", { length: 180 }),
  purchasedAt: (0, import_mysql_core.timestamp)("purchasedAt").defaultNow().notNull()
}, (table) => [
  (0, import_mysql_core.uniqueIndex)("shop_purchases_purchase_key_unique").on(table.purchaseKey)
]);
var classrooms = (0, import_mysql_core.mysqlTable)(
  "classrooms",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    code: (0, import_mysql_core.varchar)("code", { length: 32 }).notNull().unique(),
    name: (0, import_mysql_core.varchar)("name", { length: 120 }).notNull(),
    teacherUserId: (0, import_mysql_core.int)("teacherUserId"),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
    updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("classrooms_teacher_user_id_unique").on(table.teacherUserId)
  ]
);
var studentProfiles = (0, import_mysql_core.mysqlTable)(
  "studentProfiles",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
    pinHash: (0, import_mysql_core.varchar)("pinHash", { length: 128 }).notNull(),
    pinLookupHash: (0, import_mysql_core.varchar)("pinLookupHash", { length: 64 }).notNull(),
    classroomRole: (0, import_mysql_core.mysqlEnum)("classroomRole", ["student", "teacher", "owner"]).default("student").notNull(),
    displayName: (0, import_mysql_core.varchar)("displayName", { length: 80 }),
    avatarUrl: (0, import_mysql_core.varchar)("avatarUrl", { length: 2048 }),
    revivalTickets: (0, import_mysql_core.int)("revivalTickets").default(5).notNull(),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
    updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("studentProfiles_classroom_pin_lookup_unique").on(
      table.classroomId,
      table.pinLookupHash
    )
  ]
);
var oauthClassroomApplications = (0, import_mysql_core.mysqlTable)(
  "oauthClassroomApplications",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
    status: (0, import_mysql_core.mysqlEnum)("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
    requestedAt: (0, import_mysql_core.timestamp)("requestedAt").defaultNow().notNull(),
    reviewedAt: (0, import_mysql_core.timestamp)("reviewedAt"),
    reviewedBy: (0, import_mysql_core.int)("reviewedBy")
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("oauth_classroom_applications_user_classroom_unique").on(
      table.userId,
      table.classroomId
    )
  ]
);
var pinSessions = (0, import_mysql_core.mysqlTable)("pinSessions", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  tokenHash: (0, import_mysql_core.varchar)("tokenHash", { length: 64 }).notNull().unique(),
  profileId: (0, import_mysql_core.int)("profileId").notNull(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
  expiresAt: (0, import_mysql_core.timestamp)("expiresAt").notNull(),
  lastSeenAt: (0, import_mysql_core.timestamp)("lastSeenAt").defaultNow().notNull(),
  revokedAt: (0, import_mysql_core.timestamp)("revokedAt"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var siteAdminSessions = (0, import_mysql_core.mysqlTable)("siteAdminSessions", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  tokenHash: (0, import_mysql_core.varchar)("tokenHash", { length: 64 }).notNull().unique(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  expiresAt: (0, import_mysql_core.timestamp)("expiresAt").notNull(),
  lastSeenAt: (0, import_mysql_core.timestamp)("lastSeenAt").defaultNow().notNull(),
  revokedAt: (0, import_mysql_core.timestamp)("revokedAt"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var teacherAdminSessions = (0, import_mysql_core.mysqlTable)("teacherAdminSessions", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  tokenHash: (0, import_mysql_core.varchar)("tokenHash", { length: 64 }).notNull().unique(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
  teacherId: (0, import_mysql_core.int)("teacherId").notNull(),
  expiresAt: (0, import_mysql_core.timestamp)("expiresAt").notNull(),
  lastSeenAt: (0, import_mysql_core.timestamp)("lastSeenAt").defaultNow().notNull(),
  revokedAt: (0, import_mysql_core.timestamp)("revokedAt"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var googleSessions = (0, import_mysql_core.mysqlTable)("googleSessions", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  tokenHash: (0, import_mysql_core.varchar)("tokenHash", { length: 64 }).notNull().unique(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  expiresAt: (0, import_mysql_core.timestamp)("expiresAt").notNull(),
  revokedAt: (0, import_mysql_core.timestamp)("revokedAt"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var pinLoginAttempts = (0, import_mysql_core.mysqlTable)("pinLoginAttempts", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  attemptKeyHash: (0, import_mysql_core.varchar)("attemptKeyHash", { length: 64 }).notNull(),
  succeeded: (0, import_mysql_core.boolean)("succeeded").notNull(),
  attemptedAt: (0, import_mysql_core.timestamp)("attemptedAt").defaultNow().notNull()
});
var journalEntries = (0, import_mysql_core.mysqlTable)("journalEntries", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
  subject: (0, import_mysql_core.mysqlEnum)("subject", ["english", "kanji"]).notNull(),
  difficulty: (0, import_mysql_core.varchar)("difficulty", { length: 40 }).notNull(),
  sourceType: (0, import_mysql_core.mysqlEnum)("sourceType", ["ai", "news"]).notNull(),
  sourceTitle: (0, import_mysql_core.varchar)("sourceTitle", { length: 500 }),
  sourceUrl: (0, import_mysql_core.varchar)("sourceUrl", { length: 2048 }),
  articleTitle: (0, import_mysql_core.varchar)("articleTitle", { length: 240 }).notNull(),
  articleBody: (0, import_mysql_core.text)("articleBody").notNull(),
  questionsJson: (0, import_mysql_core.text)("questionsJson").notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var newsArticles = (0, import_mysql_core.mysqlTable)(
  "newsArticles",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    publishDay: (0, import_mysql_core.varchar)("publishDay", { length: 10 }).notNull(),
    sourceName: (0, import_mysql_core.varchar)("sourceName", { length: 80 }).notNull(),
    sourceUrl: (0, import_mysql_core.varchar)("sourceUrl", { length: 2048 }).notNull(),
    title: (0, import_mysql_core.varchar)("title", { length: 500 }).notNull(),
    summary: (0, import_mysql_core.text)("summary").notNull(),
    topicKey: (0, import_mysql_core.varchar)("topicKey", { length: 240 }).notNull(),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
  },
  (table) => [(0, import_mysql_core.uniqueIndex)("newsArticles_source_url_unique").on(table.sourceUrl)]
);
var newsLessons = (0, import_mysql_core.mysqlTable)(
  "newsLessons",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    articleId: (0, import_mysql_core.int)("articleId").notNull(),
    level: (0, import_mysql_core.mysqlEnum)("level", ["basic", "standard", "advanced"]).notNull(),
    body: (0, import_mysql_core.mediumtext)("body").notNull(),
    translation: (0, import_mysql_core.mediumtext)("translation").notNull(),
    quizJson: (0, import_mysql_core.mediumtext)("quizJson").notNull(),
    wordCount: (0, import_mysql_core.int)("wordCount").notNull(),
    generatedAt: (0, import_mysql_core.timestamp)("generatedAt").defaultNow().notNull()
  },
  (table) => [(0, import_mysql_core.uniqueIndex)("newsLessons_article_level_unique").on(table.articleId, table.level)]
);
var newsRssHistory = (0, import_mysql_core.mysqlTable)("newsRssHistory", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  sourceUrl: (0, import_mysql_core.varchar)("sourceUrl", { length: 2048 }).notNull().unique(),
  title: (0, import_mysql_core.varchar)("title", { length: 500 }).notNull(),
  topicKey: (0, import_mysql_core.varchar)("topicKey", { length: 240 }).notNull(),
  usedAt: (0, import_mysql_core.timestamp)("usedAt").defaultNow().notNull()
});
var newsDictionaryCache = (0, import_mysql_core.mysqlTable)(
  "newsDictionaryCache",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    lemma: (0, import_mysql_core.varchar)("lemma", { length: 120 }).notNull(),
    meaning: (0, import_mysql_core.varchar)("meaning", { length: 500 }).notNull(),
    source: (0, import_mysql_core.varchar)("source", { length: 40 }).notNull().default("free-dictionary"),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
  },
  (table) => [(0, import_mysql_core.uniqueIndex)("newsDictionaryCache_lemma_unique").on(table.lemma)]
);
var newsStudyRecords = (0, import_mysql_core.mysqlTable)("newsStudyRecords", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  articleId: (0, import_mysql_core.int)("articleId").notNull(),
  level: (0, import_mysql_core.mysqlEnum)("level", ["basic", "standard", "advanced"]).notNull(),
  elapsedSeconds: (0, import_mysql_core.int)("elapsedSeconds").notNull(),
  wordCount: (0, import_mysql_core.int)("wordCount").notNull(),
  wpm: (0, import_mysql_core.int)("wpm").notNull(),
  correctCount: (0, import_mysql_core.int)("correctCount").notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var wordbooks = (0, import_mysql_core.mysqlTable)("wordbooks", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  title: (0, import_mysql_core.varchar)("title", { length: 160 }).notNull(),
  subject: (0, import_mysql_core.mysqlEnum)("subject", ["english", "kanji"]).notNull(),
  visibility: (0, import_mysql_core.mysqlEnum)("visibility", ["private", "classroom", "global"]).default("private").notNull(),
  ownerUserId: (0, import_mysql_core.int)("ownerUserId"),
  classroomId: (0, import_mysql_core.int)("classroomId"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
  updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
});
var vocabularyWords = (0, import_mysql_core.mysqlTable)("vocabularyWords", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  wordbookId: (0, import_mysql_core.int)("wordbookId").notNull(),
  front: (0, import_mysql_core.varchar)("front", { length: 500 }).notNull(),
  back: (0, import_mysql_core.varchar)("back", { length: 500 }).notNull(),
  reading: (0, import_mysql_core.varchar)("reading", { length: 500 }),
  imageUrl: (0, import_mysql_core.varchar)("imageUrl", { length: 2048 }),
  exampleSentence: (0, import_mysql_core.varchar)("exampleSentence", { length: 1200 }),
  exampleTranslation: (0, import_mysql_core.varchar)("exampleTranslation", { length: 1200 }),
  source: (0, import_mysql_core.mysqlEnum)("source", ["manual", "csv", "admin"]).default("manual").notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var vocabularyWordNotes = (0, import_mysql_core.mysqlTable)(
  "vocabularyWordNotes",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    wordId: (0, import_mysql_core.int)("wordId").notNull(),
    note: (0, import_mysql_core.varchar)("note", { length: 500 }).notNull(),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
    updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("vocabulary_word_notes_user_word_unique").on(
      table.userId,
      table.wordId
    )
  ]
);
var smartNotificationSettings = (0, import_mysql_core.mysqlTable)(
  "smartNotificationSettings",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull().unique(),
    wordbookId: (0, import_mysql_core.int)("wordbookId").notNull(),
    direction: (0, import_mysql_core.mysqlEnum)("direction", ["question", "answer"]).default("question").notNull(),
    startTime: (0, import_mysql_core.varchar)("startTime", { length: 5 }).default("08:00").notNull(),
    endTime: (0, import_mysql_core.varchar)("endTime", { length: 5 }).default("21:00").notNull(),
    enabled: (0, import_mysql_core.boolean)("enabled").default(false).notNull(),
    nextNotifyAt: (0, import_mysql_core.timestamp)("nextNotifyAt"),
    scheduleCronTaskUid: (0, import_mysql_core.varchar)("scheduleCronTaskUid", { length: 65 }),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
    updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
  }
);
var smartNotificationSubscriptions = (0, import_mysql_core.mysqlTable)(
  "smartNotificationSubscriptions",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    endpoint: (0, import_mysql_core.varchar)("endpoint", { length: 2048 }).notNull().unique(),
    subscriptionJson: (0, import_mysql_core.text)("subscriptionJson").notNull(),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
    updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
  }
);
var studyRecords = (0, import_mysql_core.mysqlTable)("studyRecords", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
  wordId: (0, import_mysql_core.int)("wordId"),
  mode: (0, import_mysql_core.mysqlEnum)("mode", [
    "practice",
    "test",
    "journal",
    "ai_select"
  ]).notNull(),
  isCorrect: (0, import_mysql_core.boolean)("isCorrect").notNull(),
  practiceRating: (0, import_mysql_core.mysqlEnum)("practiceRating", [
    "known",
    "review",
    "instant",
    "slow"
  ]).default("known").notNull(),
  recommendedTestId: (0, import_mysql_core.int)("recommendedTestId"),
  answeredAt: (0, import_mysql_core.timestamp)("answeredAt").defaultNow().notNull()
});
var focusSessions = (0, import_mysql_core.mysqlTable)(
  "focusSessions",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
    clientSessionId: (0, import_mysql_core.varchar)("clientSessionId", { length: 96 }),
    source: (0, import_mysql_core.mysqlEnum)("source", ["timer", "cards", "ai_select"]).default("timer").notNull(),
    startedAt: (0, import_mysql_core.timestamp)("startedAt").notNull(),
    completedAt: (0, import_mysql_core.timestamp)("completedAt").notNull(),
    focusSeconds: (0, import_mysql_core.int)("focusSeconds").notNull(),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("focus_sessions_client_session_id_unique").on(
      table.clientSessionId
    )
  ]
);
var studyQuestGroups = (0, import_mysql_core.mysqlTable)("studyQuestGroups", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  periodKey: (0, import_mysql_core.varchar)("periodKey", { length: 16 }).notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
}, (table) => [(0, import_mysql_core.uniqueIndex)("study_quest_groups_period_id_unique").on(table.periodKey, table.id)]);
var studyQuestParticipants = (0, import_mysql_core.mysqlTable)("studyQuestParticipants", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  groupId: (0, import_mysql_core.int)("groupId").notNull(),
  periodKey: (0, import_mysql_core.varchar)("periodKey", { length: 16 }).notNull(),
  userId: (0, import_mysql_core.int)("userId"),
  slot: (0, import_mysql_core.int)("slot").notNull(),
  isBot: (0, import_mysql_core.boolean)("isBot").default(false).notNull(),
  joinedAt: (0, import_mysql_core.timestamp)("joinedAt").defaultNow().notNull()
}, (table) => [
  (0, import_mysql_core.uniqueIndex)("study_quest_participants_period_user_unique").on(table.periodKey, table.userId),
  (0, import_mysql_core.uniqueIndex)("study_quest_participants_group_slot_unique").on(table.groupId, table.slot)
]);
var announcements = (0, import_mysql_core.mysqlTable)("announcements", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  classroomId: (0, import_mysql_core.int)("classroomId"),
  targetUserId: (0, import_mysql_core.int)("targetUserId"),
  authorUserId: (0, import_mysql_core.int)("authorUserId").notNull(),
  visibility: (0, import_mysql_core.mysqlEnum)("visibility", ["classroom", "global"]).default("classroom").notNull(),
  title: (0, import_mysql_core.varchar)("title", { length: 160 }).notNull(),
  body: (0, import_mysql_core.text)("body").notNull(),
  grantCoins: (0, import_mysql_core.int)("grantCoins").default(0).notNull(),
  publishedAt: (0, import_mysql_core.timestamp)("publishedAt").defaultNow().notNull(),
  scheduledAt: (0, import_mysql_core.timestamp)("scheduledAt"),
  expiresAt: (0, import_mysql_core.timestamp)("expiresAt")
});
var announcementCoinClaims = (0, import_mysql_core.mysqlTable)(
  "announcementCoinClaims",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    announcementId: (0, import_mysql_core.int)("announcementId").notNull(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    amount: (0, import_mysql_core.int)("amount").notNull(),
    claimedAt: (0, import_mysql_core.timestamp)("claimedAt").defaultNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("announcement_coin_claims_announcement_user_unique").on(
      table.announcementId,
      table.userId
    )
  ]
);
var calendarEvents = (0, import_mysql_core.mysqlTable)("calendarEvents", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  classroomId: (0, import_mysql_core.int)("classroomId"),
  targetUserId: (0, import_mysql_core.int)("targetUserId"),
  authorUserId: (0, import_mysql_core.int)("authorUserId").notNull(),
  visibility: (0, import_mysql_core.mysqlEnum)("visibility", ["personal", "classroom", "global"]).default("classroom").notNull(),
  title: (0, import_mysql_core.varchar)("title", { length: 160 }).notNull(),
  startsAt: (0, import_mysql_core.timestamp)("startsAt").notNull(),
  endsAt: (0, import_mysql_core.timestamp)("endsAt"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var recommendedTests = (0, import_mysql_core.mysqlTable)("recommendedTests", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  classroomId: (0, import_mysql_core.int)("classroomId").notNull(),
  authorUserId: (0, import_mysql_core.int)("authorUserId").notNull(),
  wordbookId: (0, import_mysql_core.int)("wordbookId").notNull(),
  rangeStart: (0, import_mysql_core.int)("rangeStart").notNull(),
  rangeEnd: (0, import_mysql_core.int)("rangeEnd").notNull(),
  questionCount: (0, import_mysql_core.int)("questionCount").notNull(),
  deliveryMode: (0, import_mysql_core.mysqlEnum)("deliveryMode", ["normal", "announcement"]).default("normal").notNull(),
  deliveryType: (0, import_mysql_core.mysqlEnum)("deliveryType", ["test", "wordbook"]).default("test").notNull(),
  availableFrom: (0, import_mysql_core.timestamp)("availableFrom").defaultNow().notNull(),
  availableUntil: (0, import_mysql_core.timestamp)("availableUntil"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var recommendedTestClaims = (0, import_mysql_core.mysqlTable)(
  "recommendedTestClaims",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    recommendedTestId: (0, import_mysql_core.int)("recommendedTestId").notNull(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    receivedWordbookId: (0, import_mysql_core.int)("receivedWordbookId").notNull(),
    claimedAt: (0, import_mysql_core.timestamp)("claimedAt").defaultNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("recommended_test_claims_test_user_unique").on(
      table.recommendedTestId,
      table.userId
    )
  ]
);
var savedStudySets = (0, import_mysql_core.mysqlTable)("savedStudySets", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  wordbookId: (0, import_mysql_core.int)("wordbookId").notNull(),
  rangeStart: (0, import_mysql_core.int)("rangeStart").notNull(),
  rangeEnd: (0, import_mysql_core.int)("rangeEnd").notNull(),
  extraWordIds: (0, import_mysql_core.text)("extraWordIds"),
  label: (0, import_mysql_core.varchar)("label", { length: 160 }).notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
  updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
});
var marketItems = (0, import_mysql_core.mysqlTable)("marketItems", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  ownerUserId: (0, import_mysql_core.int)("ownerUserId").notNull(),
  wordbookId: (0, import_mysql_core.int)("wordbookId").notNull(),
  name: (0, import_mysql_core.varchar)("name", { length: 160 }).notNull(),
  imageUrl: (0, import_mysql_core.varchar)("imageUrl", { length: 2048 }).notNull(),
  price: (0, import_mysql_core.int)("price").default(0).notNull(),
  salePrice: (0, import_mysql_core.int)("salePrice"),
  freeFrom: (0, import_mysql_core.timestamp)("freeFrom"),
  freeUntil: (0, import_mysql_core.timestamp)("freeUntil"),
  isOfficial: (0, import_mysql_core.boolean)("isOfficial").default(false).notNull(),
  status: (0, import_mysql_core.mysqlEnum)("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  reviewNote: (0, import_mysql_core.varchar)("reviewNote", { length: 500 }),
  targetGrade: (0, import_mysql_core.varchar)("targetGrade", { length: 120 }),
  difficulty: (0, import_mysql_core.varchar)("difficulty", { length: 80 }),
  catalogWordCount: (0, import_mysql_core.int)("catalogWordCount"),
  description: (0, import_mysql_core.varchar)("description", { length: 100 }),
  reviewedAt: (0, import_mysql_core.timestamp)("reviewedAt"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
  updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
});
var marketTerms = (0, import_mysql_core.mysqlTable)("marketTerms", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  title: (0, import_mysql_core.varchar)("title", { length: 160 }).notNull(),
  content: (0, import_mysql_core.mediumtext)("content"),
  fileName: (0, import_mysql_core.varchar)("fileName", { length: 255 }).notNull(),
  fileUrl: (0, import_mysql_core.varchar)("fileUrl", { length: 2048 }).notNull(),
  storageKey: (0, import_mysql_core.varchar)("storageKey", { length: 512 }).notNull(),
  mimeType: (0, import_mysql_core.varchar)("mimeType", { length: 120 }).notNull(),
  uploadedBy: (0, import_mysql_core.int)("uploadedBy").notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var marketTermConsents = (0, import_mysql_core.mysqlTable)(
  "marketTermConsents",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    termId: (0, import_mysql_core.int)("termId").notNull(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    acceptedAt: (0, import_mysql_core.timestamp)("acceptedAt").defaultNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("market_term_consents_term_user_unique").on(
      table.termId,
      table.userId
    )
  ]
);
var marketDownloads = (0, import_mysql_core.mysqlTable)(
  "marketDownloads",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    marketItemId: (0, import_mysql_core.int)("marketItemId").notNull(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    sellerUserId: (0, import_mysql_core.int)("sellerUserId"),
    pricePaid: (0, import_mysql_core.int)("pricePaid").default(0).notNull(),
    downloadedWordbookId: (0, import_mysql_core.int)("downloadedWordbookId").notNull(),
    downloadedAt: (0, import_mysql_core.timestamp)("downloadedAt").defaultNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("market_downloads_item_user_unique").on(
      table.marketItemId,
      table.userId
    )
  ]
);
var marketReports = (0, import_mysql_core.mysqlTable)("marketReports", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  marketItemId: (0, import_mysql_core.int)("marketItemId").notNull(),
  reporterUserId: (0, import_mysql_core.int)("reporterUserId").notNull(),
  ownerUserId: (0, import_mysql_core.int)("ownerUserId").notNull(),
  message: (0, import_mysql_core.varchar)("message", { length: 2e3 }).notNull(),
  status: (0, import_mysql_core.mysqlEnum)("status", ["open", "resolved"]).default("open").notNull(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
  resolvedAt: (0, import_mysql_core.timestamp)("resolvedAt")
});
var marketReviews = (0, import_mysql_core.mysqlTable)(
  "marketReviews",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    marketItemId: (0, import_mysql_core.int)("marketItemId").notNull(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    stars: (0, import_mysql_core.int)("stars").notNull(),
    createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull(),
    updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("market_reviews_item_user_unique").on(
      table.marketItemId,
      table.userId
    )
  ]
);
var marketCoinTransactions = (0, import_mysql_core.mysqlTable)("marketCoinTransactions", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  counterpartyUserId: (0, import_mysql_core.int)("counterpartyUserId"),
  marketItemId: (0, import_mysql_core.int)("marketItemId"),
  amount: (0, import_mysql_core.int)("amount").notNull(),
  type: (0, import_mysql_core.mysqlEnum)("type", [
    "welcome",
    "market_purchase",
    "market_sale",
    "coin_transfer_send",
    "coin_transfer_receive",
    "admin_grant",
    "announcement_grant"
  ]).notNull(),
  referenceKey: (0, import_mysql_core.varchar)("referenceKey", { length: 160 }).notNull().unique(),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var marketCoinTransfers = (0, import_mysql_core.mysqlTable)("marketCoinTransfers", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  token: (0, import_mysql_core.varchar)("token", { length: 80 }).notNull().unique(),
  senderUserId: (0, import_mysql_core.int)("senderUserId").notNull(),
  recipientUserId: (0, import_mysql_core.int)("recipientUserId"),
  status: (0, import_mysql_core.mysqlEnum)("status", [
    "pending",
    "recipient_confirmed",
    "completed",
    "cancelled",
    "expired"
  ]).default("pending").notNull(),
  expiresAt: (0, import_mysql_core.timestamp)("expiresAt").notNull(),
  completedAt: (0, import_mysql_core.timestamp)("completedAt"),
  // The stage unlocked by the learner; null keeps legacy profiles compatible.
  evolutionStage: (0, import_mysql_core.int)("evolutionStage"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var revivalDays = (0, import_mysql_core.mysqlTable)(
  "revivalDays",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    dateKey: (0, import_mysql_core.varchar)("dateKey", { length: 10 }).notNull(),
    usedAt: (0, import_mysql_core.timestamp)("usedAt").defaultNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("revival_days_user_date_unique").on(
      table.userId,
      table.dateKey
    )
  ]
);
var activityLogs = (0, import_mysql_core.mysqlTable)("activityLogs", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  actorUserId: (0, import_mysql_core.int)("actorUserId").notNull(),
  classroomId: (0, import_mysql_core.int)("classroomId"),
  category: (0, import_mysql_core.mysqlEnum)("category", [
    "classroom",
    "member",
    "learning",
    "journal"
  ]).notNull(),
  action: (0, import_mysql_core.varchar)("action", { length: 80 }).notNull(),
  details: (0, import_mysql_core.text)("details"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var monsterImageSettings = (0, import_mysql_core.mysqlTable)(
  "monsterImageSettings",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    slotKey: (0, import_mysql_core.varchar)("slotKey", { length: 32 }).notNull(),
    imageType: (0, import_mysql_core.mysqlEnum)("imageType", ["egg", "evolution"]).notNull(),
    eggNumber: (0, import_mysql_core.int)("eggNumber"),
    evolutionStage: (0, import_mysql_core.int)("evolutionStage"),
    imageUrl: (0, import_mysql_core.varchar)("imageUrl", { length: 2048 }).notNull(),
    updatedByUserId: (0, import_mysql_core.int)("updatedByUserId").notNull(),
    updatedAt: (0, import_mysql_core.timestamp)("updatedAt").defaultNow().onUpdateNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("monster_image_settings_slot_key_unique").on(table.slotKey)
  ]
);
var monsterProfiles = (0, import_mysql_core.mysqlTable)("monsterProfiles", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  eggNumber: (0, import_mysql_core.mysqlEnum)("eggNumber", ["1", "2", "3"]).notNull(),
  active: (0, import_mysql_core.boolean)("active").default(true).notNull(),
  startedAt: (0, import_mysql_core.timestamp)("startedAt").defaultNow().notNull(),
  completedAt: (0, import_mysql_core.timestamp)("completedAt"),
  evolutionStage: (0, import_mysql_core.int)("evolutionStage"),
  createdAt: (0, import_mysql_core.timestamp)("createdAt").defaultNow().notNull()
});
var monsterEggs = (0, import_mysql_core.mysqlTable)("monsterEggs", {
  id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
  userId: (0, import_mysql_core.int)("userId").notNull(),
  eggNumber: (0, import_mysql_core.mysqlEnum)("eggNumber", ["1", "2", "3"]).notNull(),
  source: (0, import_mysql_core.mysqlEnum)("source", [
    "starter",
    "focus_260",
    "focus_520",
    "completion"
  ]).notNull(),
  acquiredAt: (0, import_mysql_core.timestamp)("acquiredAt").defaultNow().notNull(),
  consumedAt: (0, import_mysql_core.timestamp)("consumedAt"),
  monsterProfileId: (0, import_mysql_core.int)("monsterProfileId")
});
var monsterMissionClaims = (0, import_mysql_core.mysqlTable)(
  "monsterMissionClaims",
  {
    id: (0, import_mysql_core.int)("id").autoincrement().primaryKey(),
    userId: (0, import_mysql_core.int)("userId").notNull(),
    missionKey: (0, import_mysql_core.varchar)("missionKey", { length: 96 }).notNull(),
    periodKey: (0, import_mysql_core.varchar)("periodKey", { length: 16 }).notNull(),
    points: (0, import_mysql_core.int)("points").notNull(),
    coins: (0, import_mysql_core.int)("coins").default(0).notNull(),
    claimedAt: (0, import_mysql_core.timestamp)("claimedAt").defaultNow().notNull()
  },
  (table) => [
    (0, import_mysql_core.uniqueIndex)("monster_mission_claims_user_mission_period_unique").on(
      table.userId,
      table.missionKey,
      table.periodKey
    )
  ]
);

// server/_core/env.ts
var ENV = {
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  blobReadWriteToken: process.env.BLOB_READ_WRITE_TOKEN ?? "",
  blobStoreId: process.env.BLOB_STORE_ID ?? "",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  cronSecret: process.env.CRON_SECRET ?? "",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  publicAppOrigin: process.env.PUBLIC_APP_ORIGIN ?? "",
  vapidPublicKey: process.env.VAPID_PUBLIC_KEY ?? "",
  vapidPrivateKey: process.env.VAPID_PRIVATE_KEY ?? "",
  vapidSubject: process.env.VAPID_SUBJECT ?? "mailto:admin@studyverse.local"
};

// server/pin-auth.ts
var import_node_crypto = require("node:crypto");
var import_node_util = require("node:util");
var scrypt = (0, import_node_util.promisify)(import_node_crypto.scrypt);
var KEY_LENGTH = 32;
function digest(value) {
  return (0, import_node_crypto.createHash)("sha256").update(value).digest("hex");
}
async function hashPin(pin) {
  const salt = (0, import_node_crypto.randomBytes)(16).toString("hex");
  const derived = await scrypt(pin, salt, KEY_LENGTH);
  return `${salt}:${derived.toString("hex")}`;
}
async function verifyPin(pin, storedHash) {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const actual = await scrypt(pin, salt, KEY_LENGTH);
  const expected = Buffer.from(expectedHex, "hex");
  return expected.length === actual.length && (0, import_node_crypto.timingSafeEqual)(expected, actual);
}
function getPinLookupHash(classroomId, pin, pepper) {
  return digest(`studyverse:pin-lookup:v1:${classroomId}:${pin}:${pepper}`);
}
function getAttemptKeyHash(classroomCode, clientFingerprint, pepper) {
  return digest(`studyverse:login-attempt:v1:${classroomCode}:${clientFingerprint}:${pepper}`);
}
function createSessionToken() {
  return (0, import_node_crypto.randomBytes)(32).toString("base64url");
}
function getSessionTokenHash(token, pepper) {
  return digest(`studyverse:pin-session:v1:${token}:${pepper}`);
}

// server/classroom-permissions.ts
function canManageClassroom(input) {
  if (input.siteRole === "admin" || input.classroomRole === "owner") return true;
  return input.classroomRole === "teacher" && input.actorClassroomId === input.targetClassroomId;
}
function canPublishGlobally(input) {
  return input.siteRole === "admin" || input.classroomRole === "owner";
}

// server/site-admin-auth.ts
var import_node_crypto2 = require("node:crypto");
function verifySiteAdminPassword(candidate) {
  const expected = process.env.ADMIN_PASSWORD?.trim() ?? "";
  const submitted = candidate.trim();
  if (!expected || !submitted) return false;
  const expectedBuffer = Buffer.from(expected, "utf8");
  const candidateBuffer = Buffer.from(submitted, "utf8");
  return expectedBuffer.length === candidateBuffer.length && (0, import_node_crypto2.timingSafeEqual)(expectedBuffer, candidateBuffer);
}
function createSiteAdminSessionToken() {
  return (0, import_node_crypto2.randomBytes)(32).toString("base64url");
}
function getSiteAdminSessionTokenHash(token) {
  return (0, import_node_crypto2.createHash)("sha256").update(`studyverse:site-admin-session:v1:${token}:${process.env.JWT_SECRET ?? ""}`).digest("hex");
}

// server/teacher-admin-auth.ts
var import_node_crypto3 = require("node:crypto");
function createTeacherAdminSessionToken() {
  return (0, import_node_crypto3.randomBytes)(32).toString("base64url");
}
function getTeacherAdminSessionTokenHash(token) {
  return (0, import_node_crypto3.createHash)("sha256").update(`studyverse:teacher-admin-session:v1:${token}:${process.env.JWT_SECRET ?? ""}`).digest("hex");
}

// server/studyverse.utils.ts
function isVocabularyHeader(front, back) {
  const normalizedFront = front.trim().toLocaleLowerCase();
  const normalizedBack = back.trim().toLocaleLowerCase();
  return ["\u5358\u8A9E", "\u82F1\u5358\u8A9E", "word", "words", "term", "\u8868\u9762", "front"].includes(normalizedFront) && ["\u610F\u5473", "\u8A33", "\u65E5\u672C\u8A9E", "meaning", "definition", "\u88CF\u9762", "back"].includes(normalizedBack);
}
function previewVocabularyRows(text2, maxRows = 3e3) {
  const normalized = text2.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n").map((line, index) => ({ line, lineNumber: index + 1 })).filter((item) => item.line.trim().length > 0);
  if (lines.length > maxRows) throw new Error("CSV_LIMIT_EXCEEDED");
  return lines.reduce((rows, { line, lineNumber }) => {
    const [front = "", back = ""] = line.split(line.includes("	") ? "	" : ",").map((cell) => cell.trim());
    if (isVocabularyHeader(front, back)) return rows;
    if (!front || !back) return rows;
    if (front.length > 500 || back.length > 500) {
      rows.push({ line: lineNumber, front, back, valid: false, reason: "1\u9805\u76EE\u306F500\u6587\u5B57\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002" });
      return rows;
    }
    rows.push({ line: lineNumber, front, back, valid: true });
    return rows;
  }, []);
}

// server/monster.ts
var TOKYO = "Asia/Tokyo";
var DAILY_MISSIONS = [
  { key: "login", label: "\u30ED\u30B0\u30A4\u30F3\u3059\u308B" },
  { key: "ai-select", label: "AI\u30BB\u30EC\u30AF\u30C810\u3092\u89E3\u304F" },
  { key: "test", label: "\u30C6\u30B9\u30C8\u30E2\u30FC\u30C9\u3067\u30C6\u30B9\u30C8\u3092\u53D7\u3051\u308B" },
  { key: "practice", label: "\u5358\u8A9E\u30AB\u30FC\u30C9\u3067\u7DF4\u7FD2\u3092\u3059\u308B" }
];
var MONTHLY_MISSIONS = [
  { key: "login-10", label: "\u6708\u306B10\u65E5\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 10, metric: "loginDays" },
  { key: "login-15", label: "\u6708\u306B15\u65E5\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 15, metric: "loginDays" },
  { key: "login-20", label: "\u6708\u306B20\u65E5\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 20, metric: "loginDays" },
  { key: "login-25", label: "\u6708\u306B25\u65E5\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 25, metric: "loginDays" },
  { key: "login-30", label: "\u6708\u306B30\u65E5\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 30, metric: "loginDays" },
  { key: "streak-3", label: "3\u65E5\u9023\u7D9A\u3067\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 3, metric: "streak" },
  { key: "streak-5", label: "5\u65E5\u9023\u7D9A\u3067\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 5, metric: "streak" },
  { key: "streak-7", label: "7\u65E5\u9023\u7D9A\u3067\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 7, metric: "streak" },
  { key: "streak-10", label: "10\u65E5\u9023\u7D9A\u3067\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 10, metric: "streak" },
  { key: "streak-15", label: "15\u65E5\u9023\u7D9A\u3067\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 15, metric: "streak" },
  { key: "saturday-3", label: "\u571F\u66DC\u65E5\u306B3\u56DE\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 3, metric: "saturdays" },
  { key: "sunday-3", label: "\u65E5\u66DC\u65E5\u306B3\u56DE\u30ED\u30B0\u30A4\u30F3\u3059\u308B", threshold: 3, metric: "sundays" },
  { key: "answers-50", label: "\u4ECA\u6708\u5408\u8A0850\u554F\u89E3\u304F", threshold: 50, metric: "answers" },
  { key: "answers-100", label: "\u4ECA\u6708\u5408\u8A08100\u554F\u89E3\u304F", threshold: 100, metric: "answers" },
  { key: "answers-200", label: "\u4ECA\u6708\u5408\u8A08200\u554F\u89E3\u304F", threshold: 200, metric: "answers" },
  { key: "answers-300", label: "\u4ECA\u6708\u5408\u8A08300\u554F\u89E3\u304F", threshold: 300, metric: "answers" },
  { key: "answers-500", label: "\u4ECA\u6708\u5408\u8A08500\u554F\u89E3\u304F", threshold: 500, metric: "answers" },
  { key: "ai-3", label: "AI\u30BB\u30EC\u30AF\u30C810\u30923\u56DE\u30AF\u30EA\u30A2\u3059\u308B", threshold: 3, metric: "aiSelects" },
  { key: "ai-5", label: "AI\u30BB\u30EC\u30AF\u30C810\u30925\u56DE\u30AF\u30EA\u30A2\u3059\u308B", threshold: 5, metric: "aiSelects" },
  { key: "ai-10", label: "AI\u30BB\u30EC\u30AF\u30C810\u309210\u56DE\u30AF\u30EA\u30A2\u3059\u308B", threshold: 10, metric: "aiSelects" },
  { key: "ai-15", label: "AI\u30BB\u30EC\u30AF\u30C810\u309215\u56DE\u30AF\u30EA\u30A2\u3059\u308B", threshold: 15, metric: "aiSelects" },
  { key: "ai-20", label: "AI\u30BB\u30EC\u30AF\u30C810\u309220\u56DE\u30AF\u30EA\u30A2\u3059\u308B", threshold: 20, metric: "aiSelects" },
  { key: "ai-25", label: "AI\u30BB\u30EC\u30AF\u30C810\u309225\u56DE\u30AF\u30EA\u30A2\u3059\u308B", threshold: 25, metric: "aiSelects" },
  { key: "ai-30", label: "AI\u30BB\u30EC\u30AF\u30C810\u309230\u56DE\u30AF\u30EA\u30A2\u3059\u308B", threshold: 30, metric: "aiSelects" },
  { key: "daily-all-1", label: "\u30C7\u30A4\u30EA\u30FC\u30DF\u30C3\u30B7\u30E7\u30F3\u30921\u56DE\u5168\u30AF\u30EA\u30A2\u3059\u308B", threshold: 1, metric: "dailyCompletions" },
  { key: "daily-all-5", label: "\u30C7\u30A4\u30EA\u30FC\u30DF\u30C3\u30B7\u30E7\u30F3\u30925\u56DE\u5168\u30AF\u30EA\u30A2\u3059\u308B", threshold: 5, metric: "dailyCompletions" },
  { key: "daily-all-10", label: "\u30C7\u30A4\u30EA\u30FC\u30DF\u30C3\u30B7\u30E7\u30F3\u309210\u56DE\u5168\u30AF\u30EA\u30A2\u3059\u308B", threshold: 10, metric: "dailyCompletions" },
  { key: "daily-all-15", label: "\u30C7\u30A4\u30EA\u30FC\u30DF\u30C3\u30B7\u30E7\u30F3\u309215\u56DE\u5168\u30AF\u30EA\u30A2\u3059\u308B", threshold: 15, metric: "dailyCompletions" },
  { key: "daily-all-20", label: "\u30C7\u30A4\u30EA\u30FC\u30DF\u30C3\u30B7\u30E7\u30F3\u309220\u56DE\u5168\u30AF\u30EA\u30A2\u3059\u308B", threshold: 20, metric: "dailyCompletions" },
  { key: "daily-all-25", label: "\u30C7\u30A4\u30EA\u30FC\u30DF\u30C3\u30B7\u30E7\u30F3\u309225\u56DE\u5168\u30AF\u30EA\u30A2\u3059\u308B", threshold: 25, metric: "dailyCompletions" },
  { key: "daily-all-30", label: "\u30C7\u30A4\u30EA\u30FC\u30DF\u30C3\u30B7\u30E7\u30F3\u309230\u56DE\u5168\u30AF\u30EA\u30A2\u3059\u308B", threshold: 30, metric: "dailyCompletions" }
];
var dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TOKYO, year: "numeric", month: "2-digit", day: "2-digit" });
function tokyoDay(date) {
  const parts = dateFormat.formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function tokyoMonth(date) {
  return tokyoDay(date).slice(0, 7);
}
function addTokyoDays(day, offset) {
  const value = /* @__PURE__ */ new Date(`${day}T00:00:00+09:00`);
  value.setUTCDate(value.getUTCDate() + offset);
  return tokyoDay(value);
}
function weekday(day) {
  return (/* @__PURE__ */ new Date(`${day}T12:00:00+09:00`)).getUTCDay();
}
function calculateMonsterStage(focusSeconds, missionPoints) {
  const progressMinutes = Math.floor(focusSeconds / 60) + missionPoints;
  const stage = Math.min(13, Math.floor(progressMinutes / (20 * 60)) + 1);
  const withinStage = progressMinutes % (20 * 60);
  return { stage, progressMinutes, minutesToNext: stage === 13 ? 0 : 20 * 60 - withinStage, stageProgress: stage === 13 ? 100 : Math.round(withinStage / (20 * 60) * 100) };
}
function buildMissionState(input) {
  const now = input.now ?? /* @__PURE__ */ new Date();
  const today = tokyoDay(now);
  const month = tokyoMonth(now);
  const firstDay = tokyoDay(input.startedAt);
  const flagsByDay = /* @__PURE__ */ new Map();
  const ensure = (day) => {
    const current = flagsByDay.get(day) ?? { login: false, "ai-select": false, test: false, practice: false };
    flagsByDay.set(day, current);
    return current;
  };
  for (const activity of input.activities) {
    const day = tokyoDay(activity.createdAt);
    if (day < firstDay) continue;
    const flags = ensure(day);
    if (activity.action === "login.success") flags.login = true;
    if (activity.action === "ai_select.completed") flags["ai-select"] = true;
  }
  for (const record of input.records) {
    const day = tokyoDay(record.answeredAt);
    if (day < firstDay) continue;
    const flags = ensure(day);
    if (record.mode === "test") flags.test = true;
    if (record.mode === "practice") flags.practice = true;
  }
  const dailyRows = [];
  for (let day = firstDay; day <= today; day = addTokyoDays(day, 1)) {
    const flags = ensure(day);
    dailyRows.push({ day, flags, complete: DAILY_MISSIONS.every((mission) => flags[mission.key]) });
  }
  const todayRow = dailyRows.at(-1);
  const dailyRewards = dailyRows.flatMap((row) => [
    ...DAILY_MISSIONS.filter((mission) => row.flags[mission.key]).map((mission) => ({ missionKey: `daily.${mission.key}`, periodKey: row.day, points: 1, label: `${row.day}\uFF5C${mission.label}` })),
    ...row.complete ? [{ missionKey: "daily.bonus", periodKey: row.day, points: 5, label: `${row.day}\uFF5C\u30C7\u30A4\u30EA\u30FC\u5168\u9054\u6210\u30DC\u30FC\u30CA\u30B9` }] : []
  ]);
  const monthLogins = new Set(input.activities.filter((activity) => activity.action === "login.success" && tokyoMonth(activity.createdAt) === month && tokyoDay(activity.createdAt) >= firstDay).map((activity) => tokyoDay(activity.createdAt)));
  const monthRecords = input.records.filter((record) => tokyoMonth(record.answeredAt) === month && tokyoDay(record.answeredAt) >= firstDay);
  const monthAiSelects = input.activities.filter((activity) => activity.action === "ai_select.completed" && tokyoMonth(activity.createdAt) === month && tokyoDay(activity.createdAt) >= firstDay).length;
  let longestStreak = 0;
  let currentStreak = 0;
  for (let day = firstDay; day <= today; day = addTokyoDays(day, 1)) {
    if (monthLogins.has(day)) {
      currentStreak += 1;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else currentStreak = 0;
  }
  const loginDays = Array.from(monthLogins);
  const metrics = { loginDays: monthLogins.size, streak: longestStreak, saturdays: loginDays.filter((day) => weekday(day) === 6).length, sundays: loginDays.filter((day) => weekday(day) === 0).length, answers: monthRecords.length, aiSelects: monthAiSelects, dailyCompletions: dailyRows.filter((row) => tokyoMonth(/* @__PURE__ */ new Date(`${row.day}T00:00:00+09:00`)) === month && row.complete).length };
  const monthly = MONTHLY_MISSIONS.map((mission) => ({ ...mission, value: metrics[mission.metric], complete: metrics[mission.metric] >= mission.threshold }));
  const monthlyRewards = [
    ...monthly.filter((mission) => mission.complete).map((mission) => ({ missionKey: `monthly.${mission.key}`, periodKey: month, points: 1, label: mission.label })),
    ...monthly.every((mission) => mission.complete) ? [{ missionKey: "monthly.bonus", periodKey: month, points: 30, label: "\u30DE\u30F3\u30B9\u30EA\u30FC\u5168\u9054\u6210\u30DC\u30FC\u30CA\u30B9" }] : []
  ];
  const firstLoginComplete = input.activities.some((activity) => activity.action === "login.success");
  const normalMissions = [{ key: "first-login", label: "\u521D\u3081\u3066\u30ED\u30B0\u30A4\u30F3\u3059\u308B", complete: firstLoginComplete, coins: 200 }];
  const normalRewards = firstLoginComplete ? [{ missionKey: "normal.first-login", periodKey: "lifetime", points: 0, coins: 200, label: "\u521D\u3081\u3066\u30ED\u30B0\u30A4\u30F3\u3059\u308B" }] : [];
  return { today, month, daily: { missions: DAILY_MISSIONS.map((mission) => ({ ...mission, complete: todayRow.flags[mission.key] })), complete: todayRow.complete, progress: DAILY_MISSIONS.filter((mission) => todayRow.flags[mission.key]).length, rewards: dailyRewards }, monthly: { missions: monthly, metrics, complete: monthly.every((mission) => mission.complete), progress: monthly.filter((mission) => mission.complete).length, rewards: monthlyRewards }, normal: { missions: normalMissions, rewards: normalRewards }, rewards: [...dailyRewards, ...monthlyRewards, ...normalRewards] };
}

// server/storage.ts
var import_blob = require("@vercel/blob");
function useVercelBlob() {
  return Boolean(ENV.blobReadWriteToken || ENV.blobStoreId);
}
function getForgeConfig() {
  const forgeUrl = ENV.forgeApiUrl;
  const forgeKey = ENV.forgeApiKey;
  if (!forgeUrl || !forgeKey) {
    throw new Error(
      "Storage config missing: set BUILT_IN_FORGE_API_URL and BUILT_IN_FORGE_API_KEY"
    );
  }
  return { forgeUrl: forgeUrl.replace(/\/+$/, ""), forgeKey };
}
function normalizeKey(relKey) {
  return relKey.replace(/^\/+/, "");
}
function appendHashSuffix(relKey) {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}
async function storagePut(relKey, data, contentType = "application/octet-stream") {
  const key = appendHashSuffix(normalizeKey(relKey));
  if (useVercelBlob()) {
    const body = typeof data === "string" ? data : Buffer.isBuffer(data) ? data : Buffer.from(data);
    const blob2 = await (0, import_blob.put)(key, body, {
      access: "public",
      addRandomSuffix: false,
      contentType,
      ...ENV.blobReadWriteToken ? { token: ENV.blobReadWriteToken } : {}
    });
    return { key: blob2.pathname, url: blob2.url };
  }
  const { forgeUrl, forgeKey } = getForgeConfig();
  const presignUrl = new URL("v1/storage/presign/put", forgeUrl + "/");
  presignUrl.searchParams.set("path", key);
  const presignResp = await fetch(presignUrl, {
    headers: { Authorization: `Bearer ${forgeKey}` }
  });
  if (!presignResp.ok) {
    const msg = await presignResp.text().catch(() => presignResp.statusText);
    throw new Error(`Storage presign failed (${presignResp.status}): ${msg}`);
  }
  const { url: s3Url } = await presignResp.json();
  if (!s3Url) throw new Error("Forge returned empty presign URL");
  const blob = typeof data === "string" ? new Blob([data], { type: contentType }) : new Blob([data], { type: contentType });
  const uploadResp = await fetch(s3Url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: blob
  });
  if (!uploadResp.ok) {
    throw new Error(`Storage upload to S3 failed (${uploadResp.status})`);
  }
  return { key, url: `/manus-storage/${key}` };
}

// server/active-membership.ts
var import_node_async_hooks = require("node:async_hooks");
var memberships = new import_node_async_hooks.AsyncLocalStorage();
function withActiveMembership(membership, operation) {
  return memberships.run(membership, operation);
}
function getActiveMembership(userId) {
  const membership = memberships.getStore();
  return membership?.userId === userId ? membership : void 0;
}

// server/db.ts
var MONSTER_BACKGROUND_SETTING_KEY = "monster_background_image";
var MONSTER_PAGE_BACKGROUND_SETTING_KEY = "monster_page_background_image";
var MISSION_BACKGROUND_SETTING_KEY = "mission_background_image";
var INVITE_SITE_URL_SETTING_KEY = "invite_site_url";
var _db = null;
async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = (0, import_mysql2.drizzle)(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}
async function upsertUser(user) {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values = {
    openId: user.openId,
    lastSignedIn: user.lastSignedIn ?? /* @__PURE__ */ new Date()
  };
  const updateSet = {
    lastSignedIn: values.lastSignedIn
  };
  for (const field of ["name", "email", "loginMethod"]) {
    if (user[field] !== void 0) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  values.role = user.role ?? (user.openId === ENV.ownerOpenId ? "admin" : "user");
  updateSet.role = values.role;
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where((0, import_drizzle_orm.eq)(users.openId, openId)).limit(1);
  return result[0];
}
async function getUserById(userId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  return result[0];
}
var SITE_ADMIN_OPEN_ID = "site-admin";
var SITE_ADMIN_SESSION_TTL_MS = 1e3 * 60 * 60 * 8;
var TEACHER_ADMIN_SESSION_TTL_MS = 1e3 * 60 * 60 * 8;
async function getOrCreateSiteAdmin() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.insert(users).values({
    openId: SITE_ADMIN_OPEN_ID,
    name: "\u5168\u4F53\u7BA1\u7406\u8005",
    loginMethod: "site-password",
    role: "admin",
    lastSignedIn: /* @__PURE__ */ new Date()
  }).onDuplicateKeyUpdate({ set: { role: "admin", lastSignedIn: /* @__PURE__ */ new Date() } });
  const user = await getUserByOpenId(SITE_ADMIN_OPEN_ID);
  if (!user) throw new Error("SITE_ADMIN_UNAVAILABLE");
  return user;
}
async function createSiteAdminSession() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const user = await getOrCreateSiteAdmin();
  const token = createSiteAdminSessionToken();
  const expiresAt = new Date(Date.now() + SITE_ADMIN_SESSION_TTL_MS);
  await db.insert(siteAdminSessions).values({
    tokenHash: getSiteAdminSessionTokenHash(token),
    userId: user.id,
    expiresAt
  });
  return { token, expiresAt, user };
}
async function getSiteAdminSession(token) {
  const db = await getDb();
  if (!db) return void 0;
  const rows = await db.select({ session: siteAdminSessions, user: users }).from(siteAdminSessions).innerJoin(users, (0, import_drizzle_orm.eq)(siteAdminSessions.userId, users.id)).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(siteAdminSessions.tokenHash, getSiteAdminSessionTokenHash(token)),
      (0, import_drizzle_orm.isNull)(siteAdminSessions.revokedAt),
      (0, import_drizzle_orm.gt)(siteAdminSessions.expiresAt, /* @__PURE__ */ new Date())
    )
  ).limit(1);
  if (rows[0])
    await db.update(siteAdminSessions).set({ lastSeenAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm.eq)(siteAdminSessions.id, rows[0].session.id));
  return rows[0];
}
async function revokeSiteAdminSession(token) {
  const db = await getDb();
  if (!db) return;
  await db.update(siteAdminSessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where(
    (0, import_drizzle_orm.eq)(siteAdminSessions.tokenHash, getSiteAdminSessionTokenHash(token))
  );
}
async function createTeacherAdminSession(teacherId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const classroom = (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.teacherUserId, teacherId)).limit(1))[0];
  if (!classroom) throw new Error("TEACHER_ID_NOT_FOUND");
  const teacherOpenId = `teacher-admin:${teacherId}`;
  await db.insert(users).values({
    openId: teacherOpenId,
    name: "\u5148\u751F",
    loginMethod: "teacher-id",
    role: "user",
    lastSignedIn: /* @__PURE__ */ new Date()
  }).onDuplicateKeyUpdate({ set: { name: "\u5148\u751F", lastSignedIn: /* @__PURE__ */ new Date() } });
  const user = await getUserByOpenId(teacherOpenId);
  if (!user) throw new Error("TEACHER_SESSION_UNAVAILABLE");
  const profile = (await db.select().from(studentProfiles).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(studentProfiles.userId, user.id),
      (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroom.id)
    )
  ).limit(1))[0];
  if (!profile) {
    const internalPin = `teacher:${teacherId}:${(0, import_node_crypto4.randomUUID)()}`;
    await db.insert(studentProfiles).values({
      userId: user.id,
      classroomId: classroom.id,
      pinHash: await hashPin(internalPin),
      pinLookupHash: `teacher-session:${teacherId}`,
      displayName: "\u5148\u751F",
      classroomRole: "teacher"
    });
  }
  const token = createTeacherAdminSessionToken();
  const expiresAt = new Date(Date.now() + TEACHER_ADMIN_SESSION_TTL_MS);
  await db.insert(teacherAdminSessions).values({
    tokenHash: getTeacherAdminSessionTokenHash(token),
    userId: user.id,
    classroomId: classroom.id,
    teacherId,
    expiresAt
  });
  return { token, expiresAt, user, classroom };
}
async function getTeacherAdminSession(token) {
  const db = await getDb();
  if (!db) return void 0;
  const rows = await db.select({
    session: teacherAdminSessions,
    user: users,
    classroom: classrooms
  }).from(teacherAdminSessions).innerJoin(users, (0, import_drizzle_orm.eq)(teacherAdminSessions.userId, users.id)).innerJoin(
    classrooms,
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(classrooms.id, teacherAdminSessions.classroomId),
      (0, import_drizzle_orm.eq)(classrooms.teacherUserId, teacherAdminSessions.teacherId)
    )
  ).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(
        teacherAdminSessions.tokenHash,
        getTeacherAdminSessionTokenHash(token)
      ),
      (0, import_drizzle_orm.isNull)(teacherAdminSessions.revokedAt),
      (0, import_drizzle_orm.gt)(teacherAdminSessions.expiresAt, /* @__PURE__ */ new Date())
    )
  ).limit(1);
  if (rows[0])
    await db.update(teacherAdminSessions).set({ lastSeenAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm.eq)(teacherAdminSessions.id, rows[0].session.id));
  return rows[0];
}
async function revokeTeacherAdminSession(token) {
  const db = await getDb();
  if (!db) return;
  await db.update(teacherAdminSessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where(
    (0, import_drizzle_orm.eq)(teacherAdminSessions.tokenHash, getTeacherAdminSessionTokenHash(token))
  );
}
async function getProfile(userId) {
  const db = await getDb();
  if (!db) return void 0;
  const active = getActiveMembership(userId);
  const rows = await db.select({ profile: studentProfiles, classroom: classrooms }).from(studentProfiles).innerJoin(classrooms, (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classrooms.id)).where(
    active ? (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(studentProfiles.userId, userId),
      (0, import_drizzle_orm.eq)(studentProfiles.id, active.profileId),
      (0, import_drizzle_orm.eq)(studentProfiles.classroomId, active.classroomId)
    ) : (0, import_drizzle_orm.eq)(studentProfiles.userId, userId)
  ).limit(1);
  return rows[0];
}
var PIN_SESSION_TTL_MS = 1e3 * 60 * 60 * 24 * 30;
var PIN_ATTEMPT_WINDOW_MS = 1e3 * 60 * 15;
var MAX_PIN_ATTEMPTS = 5;
function getPinPepper() {
  return ENV.cookieSecret;
}
async function writeActivity(input) {
  const db = await getDb();
  if (!db) return;
  await db.insert(activityLogs).values({
    actorUserId: input.actorUserId,
    classroomId: input.classroomId ?? null,
    category: input.category,
    action: input.action,
    details: input.details ?? null
  });
}
async function createPinAccount(actorUserId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, actorUserId)).limit(1);
  const membership = await getProfile(actorUserId);
  const permissionInput = {
    siteRole: account[0]?.role,
    classroomRole: membership?.profile.classroomRole,
    actorClassroomId: membership?.profile.classroomId,
    targetClassroomId: input.classroomId
  };
  if (!membership && account[0]?.role !== "admin")
    throw new Error("CLASSROOM_REQUIRED");
  if (!canManageClassroom(permissionInput))
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  if (!canPublishGlobally(permissionInput) && input.classroomRole && input.classroomRole !== "student")
    throw new Error("GLOBAL_MANAGER_REQUIRED");
  const classroom = await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, input.classroomId)).limit(1);
  if (!classroom[0]) throw new Error("CLASSROOM_NOT_FOUND");
  const pinHash = await hashPin(input.pin);
  const pinLookupHash = getPinLookupHash(
    input.classroomId,
    input.pin,
    getPinPepper()
  );
  const createdUser = await db.insert(users).values({
    openId: `pin:${input.classroomId}:${(0, import_node_crypto4.randomUUID)()}`,
    name: input.displayName,
    loginMethod: "pin",
    role: "user"
  }).$returningId();
  const userId = createdUser[0]?.id;
  if (!userId) throw new Error("ACCOUNT_CREATE_FAILED");
  try {
    const created = await db.insert(studentProfiles).values({
      userId,
      classroomId: input.classroomId,
      pinHash,
      pinLookupHash,
      displayName: input.displayName,
      classroomRole: input.classroomRole ?? "student"
    }).$returningId();
    return { profileId: created[0]?.id, userId };
  } catch (error) {
    await db.delete(users).where((0, import_drizzle_orm.eq)(users.id, userId));
    throw error;
  }
}
async function resetPinForProfile(actorUserId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const target = await db.select().from(studentProfiles).where((0, import_drizzle_orm.eq)(studentProfiles.id, input.profileId)).limit(1);
  if (!target[0]) throw new Error("PROFILE_NOT_FOUND");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, actorUserId)).limit(1);
  const membership = await getProfile(actorUserId);
  const permissionInput = {
    siteRole: account[0]?.role,
    classroomRole: membership?.profile.classroomRole,
    actorClassroomId: membership?.profile.classroomId,
    targetClassroomId: target[0].classroomId
  };
  if (!membership && account[0]?.role !== "admin")
    throw new Error("CLASSROOM_REQUIRED");
  if (!canManageClassroom(permissionInput))
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  const pinHash = await hashPin(input.pin);
  const pinLookupHash = getPinLookupHash(
    target[0].classroomId,
    input.pin,
    getPinPepper()
  );
  await db.update(studentProfiles).set({ pinHash, pinLookupHash }).where((0, import_drizzle_orm.eq)(studentProfiles.id, input.profileId));
  await db.update(pinSessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(pinSessions.profileId, input.profileId),
      (0, import_drizzle_orm.isNull)(pinSessions.revokedAt)
    )
  );
  await writeActivity({
    actorUserId,
    classroomId: target[0].classroomId,
    category: "member",
    action: "pin.reset",
    details: `profile:${input.profileId}`
  });
}
async function authenticateWithPin(input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const normalizedCode = input.classroomCode.trim().toUpperCase();
  const personalCodes = await getPersonalClassroomCodes(db);
  const isPersonalCode = personalCodes.includes(normalizedCode);
  const personalIdentity = `${input.personalClientId?.trim() || input.clientFingerprint}:${input.pin}`;
  const isolatedCode = isPersonalCode ? `P-${getAttemptKeyHash(normalizedCode, personalIdentity, getPinPepper()).slice(0, 16)}` : normalizedCode;
  const attemptKeyHash = getAttemptKeyHash(
    isolatedCode,
    input.clientFingerprint,
    getPinPepper()
  );
  const after = new Date(Date.now() - PIN_ATTEMPT_WINDOW_MS);
  const recent = await db.select().from(pinLoginAttempts).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(pinLoginAttempts.attemptKeyHash, attemptKeyHash),
      (0, import_drizzle_orm.gte)(pinLoginAttempts.attemptedAt, after)
    )
  );
  if (recent.filter((attempt) => !attempt.succeeded).length >= MAX_PIN_ATTEMPTS)
    throw new Error("PIN_RATE_LIMITED");
  let classroom = await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.code, isolatedCode)).limit(1);
  if (!classroom[0] && isPersonalCode) {
    const created = await db.insert(classrooms).values({ code: isolatedCode, name: "\u500B\u4EBA\u5229\u7528", teacherUserId: null }).$returningId();
    if (created[0]?.id)
      classroom = await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, created[0].id)).limit(1);
  }
  const lookupHash = classroom[0] ? getPinLookupHash(classroom[0].id, input.pin, getPinPepper()) : "";
  let profile = classroom[0] ? await db.select().from(studentProfiles).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroom[0].id),
      (0, import_drizzle_orm.eq)(studentProfiles.pinLookupHash, lookupHash)
    )
  ).limit(1) : [];
  let valid = !!profile[0] && await verifyPin(input.pin, profile[0].pinHash);
  if (!profile[0] && classroom[0]) {
    const pinHash = await hashPin(input.pin);
    const createdUser = await db.insert(users).values({
      openId: `pin:${classroom[0].code}:${(0, import_node_crypto4.randomUUID)()}`,
      name: "\u5B66\u7FD2\u8005",
      loginMethod: "pin-auto",
      role: "user"
    }).$returningId();
    const userId = createdUser[0]?.id;
    if (!userId) throw new Error("ACCOUNT_CREATE_FAILED");
    try {
      const createdProfile = await db.insert(studentProfiles).values({
        userId,
        classroomId: classroom[0].id,
        pinHash,
        pinLookupHash: lookupHash,
        displayName: `\u5B66\u7FD2\u8005 ${userId}`,
        classroomRole: "student"
      }).$returningId();
      const profileId = createdProfile[0]?.id;
      profile = profileId ? await db.select().from(studentProfiles).where((0, import_drizzle_orm.eq)(studentProfiles.id, profileId)).limit(1) : [];
      valid = !!profile[0];
      if (profile[0])
        await writeActivity({
          actorUserId: userId,
          classroomId: classroom[0].id,
          category: "member",
          action: "member.auto_joined",
          details: `profile:${profile[0].id}`
        });
    } catch (error) {
      await db.delete(users).where((0, import_drizzle_orm.eq)(users.id, userId));
      profile = await db.select().from(studentProfiles).where(
        (0, import_drizzle_orm.and)(
          (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroom[0].id),
          (0, import_drizzle_orm.eq)(studentProfiles.pinLookupHash, lookupHash)
        )
      ).limit(1);
      valid = !!profile[0] && await verifyPin(input.pin, profile[0].pinHash);
    }
  }
  await db.insert(pinLoginAttempts).values({ attemptKeyHash, succeeded: valid });
  if (!valid || !classroom[0] || !profile[0])
    throw new Error("INVALID_PIN_LOGIN");
  const token = createSessionToken();
  const tokenHash = getSessionTokenHash(token, getPinPepper());
  const expiresAt = new Date(Date.now() + PIN_SESSION_TTL_MS);
  await db.insert(pinSessions).values({
    tokenHash,
    profileId: profile[0].id,
    userId: profile[0].userId,
    classroomId: classroom[0].id,
    expiresAt
  });
  await writeActivity({
    actorUserId: profile[0].userId,
    classroomId: classroom[0].id,
    category: "learning",
    action: "login.success",
    details: "pin"
  });
  return {
    token,
    expiresAt,
    profile: {
      id: profile[0].id,
      userId: profile[0].userId,
      displayName: profile[0].displayName,
      avatarUrl: profile[0].avatarUrl,
      classroomRole: profile[0].classroomRole
    },
    classroom: {
      id: classroom[0].id,
      code: classroom[0].code,
      name: classroom[0].name
    }
  };
}
async function getPinSession(token) {
  const db = await getDb();
  if (!db) return void 0;
  const tokenHash = getSessionTokenHash(token, getPinPepper());
  const rows = await db.select({
    session: pinSessions,
    profile: studentProfiles,
    classroom: classrooms
  }).from(pinSessions).innerJoin(studentProfiles, (0, import_drizzle_orm.eq)(pinSessions.profileId, studentProfiles.id)).innerJoin(classrooms, (0, import_drizzle_orm.eq)(pinSessions.classroomId, classrooms.id)).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(pinSessions.tokenHash, tokenHash),
      (0, import_drizzle_orm.isNull)(pinSessions.revokedAt),
      (0, import_drizzle_orm.gt)(pinSessions.expiresAt, /* @__PURE__ */ new Date())
    )
  ).limit(1);
  if (rows[0]) {
    const now = /* @__PURE__ */ new Date();
    await db.update(pinSessions).set({ lastSeenAt: now }).where((0, import_drizzle_orm.eq)(pinSessions.id, rows[0].session.id));
    const dayStart = /* @__PURE__ */ new Date(`${tokyoDay(now)}T00:00:00+09:00`);
    const todayLogin = await db.select({ id: activityLogs.id }).from(activityLogs).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(activityLogs.actorUserId, rows[0].session.userId),
        (0, import_drizzle_orm.eq)(activityLogs.action, "login.success"),
        (0, import_drizzle_orm.gte)(activityLogs.createdAt, dayStart)
      )
    ).limit(1);
    if (!todayLogin[0])
      await writeActivity({
        actorUserId: rows[0].session.userId,
        classroomId: rows[0].session.classroomId,
        category: "learning",
        action: "login.success",
        details: "session-open"
      });
  }
  return rows[0];
}
async function revokePinSession(token) {
  const db = await getDb();
  if (!db) return;
  await db.update(pinSessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where(
    (0, import_drizzle_orm.eq)(pinSessions.tokenHash, getSessionTokenHash(token, getPinPepper()))
  );
}
async function requireClassroomManager(userId) {
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  if (profile.profile.classroomRole !== "teacher" && profile.profile.classroomRole !== "owner")
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  return profile;
}
async function listClassroomMembers(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const fields = {
    id: studentProfiles.id,
    userId: studentProfiles.userId,
    classroomId: studentProfiles.classroomId,
    classroomName: classrooms.name,
    displayName: studentProfiles.displayName,
    avatarUrl: studentProfiles.avatarUrl,
    classroomRole: studentProfiles.classroomRole,
    createdAt: studentProfiles.createdAt
  };
  if (account[0]?.role === "admin")
    return db.select(fields).from(studentProfiles).innerJoin(classrooms, (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classrooms.id)).where((0, import_drizzle_orm.eq)(studentProfiles.classroomRole, "student"));
  const manager = await requireClassroomManager(userId);
  return db.select(fields).from(studentProfiles).innerJoin(classrooms, (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classrooms.id)).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(studentProfiles.classroomId, manager.profile.classroomId),
      (0, import_drizzle_orm.eq)(studentProfiles.classroomRole, "student")
    )
  );
}
async function getClassroomMemberDetail(actorUserId, profileId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const target = (await db.select({ profile: studentProfiles, classroom: classrooms }).from(studentProfiles).innerJoin(classrooms, (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classrooms.id)).where((0, import_drizzle_orm.eq)(studentProfiles.id, profileId)).limit(1))[0];
  if (!target || target.profile.classroomRole !== "student")
    throw new Error("MEMBER_NOT_FOUND");
  const account = (await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, actorUserId)).limit(1))[0];
  if (account?.role !== "admin") {
    const manager = await requireClassroomManager(actorUserId);
    if (manager.profile.classroomId !== target.profile.classroomId)
      throw new Error("MEMBER_DETAIL_FORBIDDEN");
  }
  const [
    summary,
    dashboard,
    monster,
    sets,
    recentAnswers,
    recentFocusSessions,
    revivalHistory
  ] = await Promise.all([
    getLearningSummary(target.profile.userId),
    getLearningDashboard(target.profile.userId),
    getMonsterDashboard(target.profile.userId),
    listSavedStudySets(target.profile.userId),
    db.select({
      id: studyRecords.id,
      mode: studyRecords.mode,
      isCorrect: studyRecords.isCorrect,
      answeredAt: studyRecords.answeredAt
    }).from(studyRecords).where((0, import_drizzle_orm.eq)(studyRecords.userId, target.profile.userId)).orderBy((0, import_drizzle_orm.desc)(studyRecords.answeredAt), (0, import_drizzle_orm.desc)(studyRecords.id)).limit(8),
    db.select({
      completedAt: focusSessions.completedAt,
      focusSeconds: focusSessions.focusSeconds
    }).from(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.userId, target.profile.userId)).orderBy((0, import_drizzle_orm.desc)(focusSessions.completedAt)).limit(5),
    db.select({ dateKey: revivalDays.dateKey, usedAt: revivalDays.usedAt }).from(revivalDays).where((0, import_drizzle_orm.eq)(revivalDays.userId, target.profile.userId)).orderBy((0, import_drizzle_orm.desc)(revivalDays.usedAt)).limit(10)
  ]);
  return {
    profile: {
      id: target.profile.id,
      displayName: target.profile.displayName,
      classroomName: target.classroom.name,
      classroomCode: target.classroom.code,
      joinedAt: target.profile.createdAt,
      revivalTickets: target.profile.revivalTickets
    },
    learning: summary,
    wordbooks: dashboard.wordbooks,
    savedSets: sets.map((set) => ({
      id: set.id,
      label: set.label,
      wordbookTitle: set.wordbookTitle,
      subject: set.subject,
      wordCount: set.words.length,
      updatedAt: set.updatedAt
    })),
    reviewWordCount: dashboard.reviewWords.length,
    recentAnswers,
    recentFocusSessions,
    revivalHistory,
    monster: {
      stage: monster.active.progression.stage,
      eggNumber: monster.active.eggNumber,
      totalFocusSeconds: monster.totalFocusSeconds,
      eggCount: monster.eggs.length,
      historyCount: monster.history.length
    }
  };
}
async function requireGlobalAdmin(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const profile = await getProfile(userId);
  if (account[0]?.role !== "admin" && profile?.profile.classroomRole !== "owner")
    throw new Error("GLOBAL_MANAGER_REQUIRED");
}
var WORD_BOOK_CREATION_SETTING_KEY = "wordbookCreationDisabled";
var PERSONAL_CLASSROOM_CODES_SETTING_KEY = "personalClassroomCodes";
var OAUTH_APPLICATION_BYPASS_SETTING_KEY = "oauthApplicationBypass";
function parsePersonalClassroomCodes(value) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? Array.from(
      new Set(
        parsed.filter((code) => typeof code === "string").map((code) => code.trim().toUpperCase()).filter((code) => /^[A-Z0-9-]{3,32}$/.test(code))
      )
    ) : [];
  } catch {
    return [];
  }
}
async function getPersonalClassroomCodes(db) {
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, PERSONAL_CLASSROOM_CODES_SETTING_KEY)).limit(1);
  return parsePersonalClassroomCodes(row[0]?.value);
}
async function listPersonalClassroomCodes(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await requireGlobalAdmin(userId);
  return getPersonalClassroomCodes(db);
}
async function addPersonalClassroomCode(userId, code) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await requireGlobalAdmin(userId);
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z0-9-]{3,32}$/.test(normalized))
    throw new Error("INVALID_CLASSROOM_CODE");
  const existingClassroom = await db.select({ id: classrooms.id }).from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.code, normalized)).limit(1);
  if (existingClassroom[0]) throw new Error("CLASSROOM_CODE_ALREADY_USED");
  const codes = await getPersonalClassroomCodes(db);
  if (codes.includes(normalized)) return { code: normalized, codes };
  const nextCodes = [...codes, normalized];
  const row = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, PERSONAL_CLASSROOM_CODES_SETTING_KEY)).limit(1);
  if (row[0])
    await db.update(siteSettings).set({ value: JSON.stringify(nextCodes) }).where((0, import_drizzle_orm.eq)(siteSettings.key, PERSONAL_CLASSROOM_CODES_SETTING_KEY));
  else
    await db.insert(siteSettings).values({
      key: PERSONAL_CLASSROOM_CODES_SETTING_KEY,
      value: JSON.stringify(nextCodes)
    });
  return { code: normalized, codes: nextCodes };
}
async function removePersonalClassroomCode(userId, code) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await requireGlobalAdmin(userId);
  const normalized = code.trim().toUpperCase();
  const nextCodes = (await getPersonalClassroomCodes(db)).filter(
    (item) => item !== normalized
  );
  const row = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, PERSONAL_CLASSROOM_CODES_SETTING_KEY)).limit(1);
  if (row[0])
    await db.update(siteSettings).set({ value: JSON.stringify(nextCodes) }).where((0, import_drizzle_orm.eq)(siteSettings.key, PERSONAL_CLASSROOM_CODES_SETTING_KEY));
  return { codes: nextCodes };
}
async function getWordbookCreationPolicy() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, WORD_BOOK_CREATION_SETTING_KEY)).limit(1);
  return { disabled: row[0]?.value === "true" };
}
async function setWordbookCreationDisabled(userId, disabled) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await requireGlobalAdmin(userId);
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, WORD_BOOK_CREATION_SETTING_KEY)).limit(1);
  if (existing[0])
    await db.update(siteSettings).set({ value: disabled ? "true" : "false" }).where((0, import_drizzle_orm.eq)(siteSettings.key, WORD_BOOK_CREATION_SETTING_KEY));
  else
    await db.insert(siteSettings).values({
      key: WORD_BOOK_CREATION_SETTING_KEY,
      value: disabled ? "true" : "false"
    });
  return { disabled };
}
async function listClassroomsForUser(userId, query) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const profile = await getProfile(userId);
  const broadAccess = account[0]?.role === "admin" || profile?.profile.classroomRole === "owner";
  const base = broadAccess ? db.select().from(classrooms).orderBy((0, import_drizzle_orm.desc)(classrooms.createdAt)) : profile ? db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, profile.profile.classroomId)) : [];
  const rows = await base;
  const normalized = query?.trim().toLocaleLowerCase();
  return normalized ? rows.filter(
    (classroom) => `${classroom.code} ${classroom.name}`.toLocaleLowerCase().includes(normalized)
  ) : rows;
}
async function createClassroom(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await requireGlobalAdmin(userId);
  const result = await db.insert(classrooms).values({
    code: input.code.toUpperCase(),
    name: input.name,
    teacherUserId: input.teacherUserId ?? null
  }).$returningId();
  const room = result[0];
  if (!room) throw new Error("CLASSROOM_CREATE_FAILED");
  await writeActivity({
    actorUserId: userId,
    classroomId: room.id,
    category: "classroom",
    action: "classroom.created",
    details: `${input.name}\uFF5C${input.code.toUpperCase()}`
  });
  return room;
}
async function updateClassroom(userId, classroomId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await requireGlobalAdmin(userId);
  await db.update(classrooms).set(input).where((0, import_drizzle_orm.eq)(classrooms.id, classroomId));
  await writeActivity({
    actorUserId: userId,
    classroomId,
    category: "classroom",
    action: "classroom.updated",
    details: input.name ?? "\u62C5\u5F53\u5148\u751F\u3092\u66F4\u65B0"
  });
}
async function deleteClassroom(userId, classroomId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const actor = (await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1))[0];
  if (actor?.role !== "admin") throw new Error("GLOBAL_MANAGER_REQUIRED");
  const classroom = (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, classroomId)).limit(1))[0];
  if (!classroom) throw new Error("CLASSROOM_NOT_FOUND");
  const profiles = await db.select({ userId: studentProfiles.userId }).from(studentProfiles).where((0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroomId));
  const memberUserIds = profiles.map((profile) => profile.userId);
  const books = await db.select({ id: wordbooks.id }).from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.classroomId, classroomId));
  const wordbookIds = books.map((book) => book.id);
  await db.transaction(async (tx) => {
    if (wordbookIds.length) {
      await tx.delete(savedStudySets).where((0, import_drizzle_orm.inArray)(savedStudySets.wordbookId, wordbookIds));
      await tx.delete(vocabularyWords).where((0, import_drizzle_orm.inArray)(vocabularyWords.wordbookId, wordbookIds));
      await tx.delete(wordbooks).where((0, import_drizzle_orm.inArray)(wordbooks.id, wordbookIds));
    }
    await tx.delete(recommendedTests).where((0, import_drizzle_orm.eq)(recommendedTests.classroomId, classroomId));
    await tx.delete(announcements).where((0, import_drizzle_orm.eq)(announcements.classroomId, classroomId));
    await tx.delete(calendarEvents).where((0, import_drizzle_orm.eq)(calendarEvents.classroomId, classroomId));
    await tx.delete(studyRecords).where((0, import_drizzle_orm.eq)(studyRecords.classroomId, classroomId));
    await tx.delete(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.classroomId, classroomId));
    await tx.delete(journalEntries).where((0, import_drizzle_orm.eq)(journalEntries.classroomId, classroomId));
    await tx.delete(teacherAdminSessions).where((0, import_drizzle_orm.eq)(teacherAdminSessions.classroomId, classroomId));
    await tx.delete(pinSessions).where((0, import_drizzle_orm.eq)(pinSessions.classroomId, classroomId));
    await tx.delete(activityLogs).where((0, import_drizzle_orm.eq)(activityLogs.classroomId, classroomId));
    if (memberUserIds.length) {
      await tx.delete(savedStudySets).where((0, import_drizzle_orm.inArray)(savedStudySets.userId, memberUserIds));
      await tx.delete(revivalDays).where((0, import_drizzle_orm.inArray)(revivalDays.userId, memberUserIds));
      await tx.delete(vocabularyWordNotes).where((0, import_drizzle_orm.inArray)(vocabularyWordNotes.userId, memberUserIds));
      await tx.delete(smartNotificationSubscriptions).where((0, import_drizzle_orm.inArray)(smartNotificationSubscriptions.userId, memberUserIds));
      await tx.delete(smartNotificationSettings).where((0, import_drizzle_orm.inArray)(smartNotificationSettings.userId, memberUserIds));
      await tx.delete(monsterMissionClaims).where((0, import_drizzle_orm.inArray)(monsterMissionClaims.userId, memberUserIds));
      await tx.delete(monsterEggs).where((0, import_drizzle_orm.inArray)(monsterEggs.userId, memberUserIds));
      await tx.delete(monsterProfiles).where((0, import_drizzle_orm.inArray)(monsterProfiles.userId, memberUserIds));
      await tx.delete(calendarEvents).where((0, import_drizzle_orm.inArray)(calendarEvents.authorUserId, memberUserIds));
      await tx.delete(journalEntries).where((0, import_drizzle_orm.inArray)(journalEntries.userId, memberUserIds));
      await tx.delete(activityLogs).where((0, import_drizzle_orm.inArray)(activityLogs.actorUserId, memberUserIds));
      await tx.delete(studentProfiles).where((0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroomId));
      await tx.delete(users).where((0, import_drizzle_orm.inArray)(users.id, memberUserIds));
    }
    await tx.delete(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, classroomId));
  });
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "classroom.deleted",
    details: `${classroom.name}\uFF5C${classroom.code}\uFF5C\u5229\u7528\u8005${memberUserIds.length}\u4EBA\u30FB\u6559\u6750${wordbookIds.length}\u4EF6`
  });
  return {
    deletedClassroomId: classroomId,
    deletedMemberCount: memberUserIds.length,
    deletedWordbookCount: wordbookIds.length
  };
}
async function listVisibleAnnouncements(userId) {
  const db = await getDb();
  if (!db) return [];
  const profile = await getProfile(userId);
  const targetedToUser = (0, import_drizzle_orm.or)(
    (0, import_drizzle_orm.isNull)(announcements.targetUserId),
    (0, import_drizzle_orm.eq)(announcements.targetUserId, userId)
  );
  const visible = profile ? (0, import_drizzle_orm.and)(
    targetedToUser,
    (0, import_drizzle_orm.or)(
      (0, import_drizzle_orm.eq)(announcements.visibility, "global"),
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(announcements.visibility, "classroom"),
        (0, import_drizzle_orm.eq)(announcements.classroomId, profile.profile.classroomId)
      )
    )
  ) : (0, import_drizzle_orm.and)(targetedToUser, (0, import_drizzle_orm.eq)(announcements.visibility, "global"));
  const availableNow = (0, import_drizzle_orm.or)(
    (0, import_drizzle_orm.isNull)(announcements.scheduledAt),
    (0, import_drizzle_orm.lte)(announcements.scheduledAt, /* @__PURE__ */ new Date())
  );
  const notExpired = (0, import_drizzle_orm.or)(
    (0, import_drizzle_orm.isNull)(announcements.expiresAt),
    (0, import_drizzle_orm.gte)(announcements.expiresAt, /* @__PURE__ */ new Date())
  );
  const rows = await db.select().from(announcements).where((0, import_drizzle_orm.and)(visible, availableNow, notExpired)).orderBy((0, import_drizzle_orm.desc)(announcements.publishedAt));
  const claims = await db.select({ announcementId: announcementCoinClaims.announcementId }).from(announcementCoinClaims).where((0, import_drizzle_orm.eq)(announcementCoinClaims.userId, userId));
  const claimed = new Set(claims.map((item) => item.announcementId));
  return rows.map((item) => ({
    ...item,
    claimedCoins: item.grantCoins > 0 && claimed.has(item.id)
  }));
}
async function getAnnouncementManagementScope(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const profile = await getProfile(userId);
  const isAdmin = account[0]?.role === "admin";
  const isManager = profile?.profile.classroomRole === "teacher" || profile?.profile.classroomRole === "owner";
  if (!isAdmin && !isManager)
    throw new Error(
      profile ? "CLASSROOM_MANAGER_REQUIRED" : "CLASSROOM_REQUIRED"
    );
  return { isAdmin, profile };
}
async function resolveAnnouncementClassroomId(scope, visibility, requestedClassroomId) {
  if (visibility === "global") {
    if (!scope.isAdmin && scope.profile?.profile.classroomRole !== "owner")
      throw new Error("GLOBAL_MANAGER_REQUIRED");
    return null;
  }
  if (scope.isAdmin) {
    if (requestedClassroomId) return requestedClassroomId;
    const db = await getDb();
    const latestClassroom = db ? (await db.select({ id: classrooms.id }).from(classrooms).orderBy((0, import_drizzle_orm.desc)(classrooms.createdAt)).limit(1))[0] : void 0;
    if (!latestClassroom) throw new Error("CLASSROOM_REQUIRED");
    return latestClassroom.id;
  }
  return scope.profile?.profile.classroomId;
}
async function listManageableAnnouncements(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const scope = await getAnnouncementManagementScope(userId);
  const where = scope.isAdmin ? void 0 : (0, import_drizzle_orm.or)(
    (0, import_drizzle_orm.eq)(announcements.classroomId, scope.profile.profile.classroomId),
    (0, import_drizzle_orm.eq)(announcements.authorUserId, userId)
  );
  const query = db.select().from(announcements).orderBy((0, import_drizzle_orm.desc)(announcements.publishedAt));
  return where ? query.where(where) : query;
}
async function listAnnouncementHistory(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const scope = await getAnnouncementManagementScope(userId);
  const rows = await db.select({
    log: activityLogs,
    actorName: users.name,
    classroomName: classrooms.name
  }).from(activityLogs).leftJoin(users, (0, import_drizzle_orm.eq)(activityLogs.actorUserId, users.id)).leftJoin(classrooms, (0, import_drizzle_orm.eq)(activityLogs.classroomId, classrooms.id)).orderBy((0, import_drizzle_orm.desc)(activityLogs.createdAt)).limit(120);
  return rows.filter(
    (row) => row.log.category === "classroom" && row.log.action.startsWith("announcement.") && (scope.isAdmin || row.log.classroomId === scope.profile?.profile.classroomId)
  ).slice(0, 30).map((row) => ({
    id: row.log.id,
    action: row.log.action,
    details: row.log.details,
    createdAt: row.log.createdAt,
    actorName: row.actorName ?? "\u7BA1\u7406\u8005",
    classroomName: row.classroomName ?? "\u5168\u4F53"
  }));
}
async function requireAnnouncementEditor(userId, announcementId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const row = await db.select().from(announcements).where((0, import_drizzle_orm.eq)(announcements.id, announcementId)).limit(1);
  if (!row[0]) throw new Error("ANNOUNCEMENT_NOT_FOUND");
  const scope = await getAnnouncementManagementScope(userId);
  if (!scope.isAdmin && row[0].classroomId !== scope.profile?.profile.classroomId && row[0].authorUserId !== userId)
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  return { db, announcement: row[0], scope };
}
async function createAnnouncement(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const scope = await getAnnouncementManagementScope(userId);
  const requestedCoins = Math.floor(input.grantCoins ?? 0);
  if (!scope.isAdmin && requestedCoins > 0)
    throw new Error("SITE_ADMIN_REQUIRED");
  const classroomId = await resolveAnnouncementClassroomId(
    scope,
    input.visibility,
    input.classroomId
  );
  const grantCoins = Math.max(0, Math.min(1e5, requestedCoins));
  const result = await db.insert(announcements).values({
    classroomId,
    authorUserId: userId,
    title: input.title,
    body: input.body,
    visibility: input.visibility,
    grantCoins,
    scheduledAt: input.scheduledAt ?? null,
    expiresAt: input.expiresAt ?? null
  }).$returningId();
  await writeActivity({
    actorUserId: userId,
    classroomId: classroomId ?? void 0,
    category: "classroom",
    action: "announcement.created",
    details: input.title
  });
  return result[0];
}
async function claimAnnouncementCoins(userId, announcementId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  const now = /* @__PURE__ */ new Date();
  const targetedToUser = (0, import_drizzle_orm.or)(
    (0, import_drizzle_orm.isNull)(announcements.targetUserId),
    (0, import_drizzle_orm.eq)(announcements.targetUserId, userId)
  );
  const visible = profile ? (0, import_drizzle_orm.and)(
    targetedToUser,
    (0, import_drizzle_orm.or)(
      (0, import_drizzle_orm.eq)(announcements.visibility, "global"),
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(announcements.visibility, "classroom"),
        (0, import_drizzle_orm.eq)(announcements.classroomId, profile.profile.classroomId)
      )
    )
  ) : (0, import_drizzle_orm.and)(targetedToUser, (0, import_drizzle_orm.eq)(announcements.visibility, "global"));
  const item = (await db.select().from(announcements).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(announcements.id, announcementId),
      visible,
      (0, import_drizzle_orm.lte)(announcements.publishedAt, now),
      (0, import_drizzle_orm.or)(
        (0, import_drizzle_orm.isNull)(announcements.scheduledAt),
        (0, import_drizzle_orm.lte)(announcements.scheduledAt, now)
      ),
      (0, import_drizzle_orm.or)((0, import_drizzle_orm.isNull)(announcements.expiresAt), (0, import_drizzle_orm.gte)(announcements.expiresAt, now))
    )
  ).limit(1))[0];
  if (!item || item.grantCoins <= 0)
    throw new Error("ANNOUNCEMENT_COINS_NOT_AVAILABLE");
  const existing = (await db.select().from(announcementCoinClaims).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(announcementCoinClaims.announcementId, announcementId),
      (0, import_drizzle_orm.eq)(announcementCoinClaims.userId, userId)
    )
  ).limit(1))[0];
  if (existing)
    return {
      alreadyClaimed: true,
      amount: existing.amount,
      balance: (await getMarketCoinWallet(userId)).balance
    };
  await db.transaction(async (tx) => {
    await tx.insert(announcementCoinClaims).values({ announcementId, userId, amount: item.grantCoins });
    await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + ${item.grantCoins}` }).where((0, import_drizzle_orm.eq)(users.id, userId));
    await tx.insert(marketCoinTransactions).values({
      userId,
      counterpartyUserId: item.authorUserId,
      marketItemId: null,
      amount: item.grantCoins,
      type: "announcement_grant",
      referenceKey: `announcement:${announcementId}:${userId}`
    });
  });
  return {
    alreadyClaimed: false,
    amount: item.grantCoins,
    balance: (await getMarketCoinWallet(userId)).balance
  };
}
async function grantCoinsToMember(actorUserId, profileId, amount) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const value = Math.floor(amount);
  if (!Number.isInteger(value) || value < 1 || value > 1e5)
    throw new Error("COIN_AMOUNT_INVALID");
  const target = (await db.select({ profile: studentProfiles, classroom: classrooms }).from(studentProfiles).innerJoin(classrooms, (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classrooms.id)).where((0, import_drizzle_orm.eq)(studentProfiles.id, profileId)).limit(1))[0];
  if (!target || target.profile.classroomRole !== "student")
    throw new Error("MEMBER_NOT_FOUND");
  const account = (await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, actorUserId)).limit(1))[0];
  if (account?.role !== "admin") throw new Error("SITE_ADMIN_REQUIRED");
  await db.transaction(async (tx) => {
    await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + ${value}` }).where((0, import_drizzle_orm.eq)(users.id, target.profile.userId));
    await tx.insert(marketCoinTransactions).values({
      userId: target.profile.userId,
      counterpartyUserId: actorUserId,
      marketItemId: null,
      amount: value,
      type: "admin_grant",
      referenceKey: `admin-grant:${actorUserId}:${target.profile.userId}:${(0, import_node_crypto4.randomUUID)()}`
    });
  });
  return {
    success: true,
    amount: value,
    balance: (await getMarketCoinWallet(target.profile.userId)).balance
  };
}
async function updateAnnouncement(userId, announcementId, input) {
  const { db, announcement, scope } = await requireAnnouncementEditor(
    userId,
    announcementId
  );
  const visibility = input.visibility ?? announcement.visibility;
  const classroomId = input.visibility || input.classroomId !== void 0 ? await resolveAnnouncementClassroomId(
    scope,
    visibility,
    input.classroomId
  ) : announcement.classroomId;
  await db.update(announcements).set({
    title: input.title,
    body: input.body,
    visibility,
    classroomId,
    scheduledAt: input.scheduledAt,
    expiresAt: input.expiresAt
  }).where((0, import_drizzle_orm.eq)(announcements.id, announcementId));
  await writeActivity({
    actorUserId: userId,
    classroomId: classroomId ?? void 0,
    category: "classroom",
    action: "announcement.updated",
    details: input.title ?? announcement.title
  });
}
async function deleteAnnouncement(userId, announcementId) {
  const { db, announcement } = await requireAnnouncementEditor(
    userId,
    announcementId
  );
  await db.delete(announcements).where((0, import_drizzle_orm.eq)(announcements.id, announcementId));
  await writeActivity({
    actorUserId: userId,
    classroomId: announcement.classroomId ?? void 0,
    category: "classroom",
    action: "announcement.deleted",
    details: announcement.title
  });
}
async function listVisibleCalendarEvents(userId) {
  const db = await getDb();
  if (!db) return [];
  const profile = await getProfile(userId);
  const personal = (0, import_drizzle_orm.and)(
    (0, import_drizzle_orm.eq)(calendarEvents.visibility, "personal"),
    (0, import_drizzle_orm.eq)(calendarEvents.authorUserId, userId)
  );
  const visible = profile ? (0, import_drizzle_orm.or)(
    personal,
    (0, import_drizzle_orm.eq)(calendarEvents.visibility, "global"),
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(calendarEvents.visibility, "classroom"),
      (0, import_drizzle_orm.eq)(calendarEvents.classroomId, profile.profile.classroomId)
    )
  ) : (0, import_drizzle_orm.or)(personal, (0, import_drizzle_orm.eq)(calendarEvents.visibility, "global"));
  return db.select().from(calendarEvents).where(visible).orderBy((0, import_drizzle_orm.desc)(calendarEvents.startsAt));
}
async function createCalendarEvent(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  if (input.visibility === "personal") {
    const result2 = await db.insert(calendarEvents).values({
      classroomId: null,
      authorUserId: userId,
      ...input,
      endsAt: input.endsAt ?? null
    }).$returningId();
    return result2[0];
  }
  const profile = await requireClassroomManager(userId);
  if (input.visibility === "global" && profile.profile.classroomRole !== "owner")
    throw new Error("GLOBAL_MANAGER_REQUIRED");
  const result = await db.insert(calendarEvents).values({
    classroomId: input.visibility === "classroom" ? profile.profile.classroomId : null,
    authorUserId: userId,
    ...input,
    endsAt: input.endsAt ?? null
  }).$returningId();
  return result[0];
}
async function updatePersonalCalendarEvent(userId, calendarEventId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const event = (await db.select().from(calendarEvents).where((0, import_drizzle_orm.eq)(calendarEvents.id, calendarEventId)).limit(1))[0];
  if (!event) throw new Error("CALENDAR_EVENT_NOT_FOUND");
  if (event.visibility !== "personal" || event.authorUserId !== userId)
    throw new Error("CALENDAR_EVENT_FORBIDDEN");
  const startsAt = input.startsAt ?? event.startsAt;
  if (input.endsAt && input.endsAt < startsAt)
    throw new Error("CALENDAR_EVENT_TIME_INVALID");
  await db.update(calendarEvents).set({
    title: input.title ?? event.title,
    startsAt,
    endsAt: input.endsAt === void 0 ? event.endsAt : input.endsAt
  }).where((0, import_drizzle_orm.eq)(calendarEvents.id, calendarEventId));
}
async function deletePersonalCalendarEvent(userId, calendarEventId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const event = (await db.select().from(calendarEvents).where((0, import_drizzle_orm.eq)(calendarEvents.id, calendarEventId)).limit(1))[0];
  if (!event) throw new Error("CALENDAR_EVENT_NOT_FOUND");
  if (event.visibility !== "personal" || event.authorUserId !== userId)
    throw new Error("CALENDAR_EVENT_FORBIDDEN");
  await db.delete(calendarEvents).where((0, import_drizzle_orm.eq)(calendarEvents.id, calendarEventId));
}
async function getRecommendedTestClassroomIds(userId, requestedClassroomId, allClassrooms = false) {
  const scope = await getAnnouncementManagementScope(userId);
  if (!scope.isAdmin) return [scope.profile.profile.classroomId];
  if (allClassrooms) {
    const db2 = await getDb();
    const targets = db2 ? await db2.select({ id: classrooms.id }).from(classrooms).orderBy((0, import_drizzle_orm.desc)(classrooms.createdAt)) : [];
    if (!targets.length) throw new Error("CLASSROOM_REQUIRED");
    return targets.map((target) => target.id);
  }
  if (requestedClassroomId) return [requestedClassroomId];
  const db = await getDb();
  const latest = db ? (await db.select({ id: classrooms.id }).from(classrooms).orderBy((0, import_drizzle_orm.desc)(classrooms.createdAt)).limit(1))[0] : void 0;
  if (!latest) throw new Error("CLASSROOM_REQUIRED");
  return [latest.id];
}
async function createRecommendedTest(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const classroomIds = await getRecommendedTestClassroomIds(
    userId,
    input.classroomId,
    input.allClassrooms
  );
  const scope = await getAnnouncementManagementScope(userId);
  const book = (await db.select().from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.id, input.wordbookId)).limit(1))[0];
  if (!book) throw new Error("WORD_BOOK_NOT_FOUND");
  if (!scope.isAdmin && book.classroomId !== classroomIds[0] && book.ownerUserId !== userId)
    throw new Error("WORD_BOOK_FORBIDDEN");
  if (classroomIds.length > 1 && book.visibility !== "global")
    throw new Error("WORD_BOOK_FORBIDDEN");
  const words2 = await db.select({ id: vocabularyWords.id }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, book.id)).orderBy(vocabularyWords.id);
  if (input.rangeStart < 1 || input.rangeEnd < input.rangeStart || input.rangeEnd > words2.length)
    throw new Error("TEST_RANGE_INVALID");
  const rangeLength = input.rangeEnd - input.rangeStart + 1;
  if (input.questionCount < 1 || input.questionCount > rangeLength)
    throw new Error("TEST_QUESTION_COUNT_INVALID");
  const deliveryMode = input.deliveryMode ?? "normal";
  const deliveryType = input.deliveryType ?? "test";
  if (deliveryType === "wordbook" && (input.rangeStart !== 1 || input.rangeEnd !== words2.length || input.questionCount !== words2.length))
    throw new Error("WORD_BOOK_DELIVERY_RANGE_INVALID");
  if (deliveryMode === "announcement" && !input.availableUntil)
    throw new Error("TEST_PERIOD_REQUIRED");
  if (input.availableUntil && input.availableFrom && input.availableUntil < input.availableFrom)
    throw new Error("TEST_PERIOD_INVALID");
  const values = classroomIds.map((classroomId) => ({
    classroomId,
    authorUserId: userId,
    wordbookId: book.id,
    rangeStart: input.rangeStart,
    rangeEnd: input.rangeEnd,
    questionCount: input.questionCount,
    deliveryMode,
    deliveryType,
    availableFrom: input.availableFrom ?? new Date(Date.now() - 1e3),
    availableUntil: input.availableUntil ?? null
  }));
  const createdIds = classroomIds.length === 1 ? (await db.insert(recommendedTests).values(values[0]).$returningId()).map((item) => item.id) : (await db.insert(recommendedTests).values(values), []);
  await Promise.all(
    classroomIds.map(
      (classroomId) => writeActivity({
        actorUserId: userId,
        classroomId,
        category: "classroom",
        action: "recommendedTest.created",
        details: `${book.title}\uFF5C\u7B2C${input.rangeStart}\u301C${input.rangeEnd}\u8A9E`
      })
    )
  );
  return { id: createdIds[0], createdIds, targetCount: classroomIds.length };
}
async function decorateRecommendedTests(rows) {
  const db = await getDb();
  if (!db) return [];
  return Promise.all(
    rows.map(async (item) => {
      const book = (await db.select().from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.id, item.wordbookId)).limit(1))[0];
      if (!book) return null;
      const words2 = await db.select().from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, item.wordbookId)).orderBy(vocabularyWords.id);
      const ranged = words2.slice(item.rangeStart - 1, item.rangeEnd);
      const shuffled = [...ranged];
      let seed = item.id * 1103515245 + 12345 >>> 0;
      for (let i = shuffled.length - 1; i > 0; i -= 1) {
        seed = seed * 1664525 + 1013904223 >>> 0;
        const j = seed % (i + 1);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const selectedWords = item.questionCount < ranged.length ? shuffled.slice(0, item.questionCount) : ranged;
      const records = await db.select({
        userId: studyRecords.userId,
        userName: users.name,
        isCorrect: studyRecords.isCorrect
      }).from(studyRecords).leftJoin(users, (0, import_drizzle_orm.eq)(users.id, studyRecords.userId)).where(
        (0, import_drizzle_orm.and)(
          (0, import_drizzle_orm.eq)(studyRecords.recommendedTestId, item.id),
          (0, import_drizzle_orm.eq)(studyRecords.mode, "test")
        )
      );
      const attemptMap = /* @__PURE__ */ new Map();
      for (const record of records) {
        const current = attemptMap.get(record.userId) ?? {
          userId: record.userId,
          userName: record.userName,
          correct: 0,
          total: 0
        };
        current.total += 1;
        if (record.isCorrect) current.correct += 1;
        attemptMap.set(record.userId, current);
      }
      const attempts = Array.from(attemptMap.values()).map((attempt) => ({
        ...attempt,
        accuracy: attempt.total ? Math.round(attempt.correct / attempt.total * 100) : 0
      }));
      return {
        ...item,
        wordbookTitle: book.title,
        subject: book.subject,
        words: selectedWords,
        randomized: item.questionCount < ranged.length,
        attempts
      };
    })
  ).then(
    (items) => items.filter((item) => Boolean(item))
  );
}
async function listRecommendedTestsForLearner(userId) {
  const db = await getDb();
  if (!db) return [];
  const profile = await getProfile(userId);
  if (!profile) return [];
  const now = /* @__PURE__ */ new Date();
  const rows = await db.select().from(recommendedTests).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(recommendedTests.classroomId, profile.profile.classroomId),
      (0, import_drizzle_orm.eq)(recommendedTests.deliveryMode, "normal"),
      (0, import_drizzle_orm.lte)(recommendedTests.availableFrom, now),
      (0, import_drizzle_orm.or)(
        (0, import_drizzle_orm.isNull)(recommendedTests.availableUntil),
        (0, import_drizzle_orm.gte)(recommendedTests.availableUntil, now)
      )
    )
  ).orderBy((0, import_drizzle_orm.desc)(recommendedTests.createdAt));
  const decorated = await decorateRecommendedTests(rows);
  const claims = await db.select({
    recommendedTestId: recommendedTestClaims.recommendedTestId,
    receivedWordbookId: recommendedTestClaims.receivedWordbookId
  }).from(recommendedTestClaims).where((0, import_drizzle_orm.eq)(recommendedTestClaims.userId, userId));
  const claimByTest = new Map(
    claims.map((claim) => [claim.recommendedTestId, claim.receivedWordbookId])
  );
  return decorated.map((item) => ({
    ...item,
    claimed: item.deliveryType === "wordbook" ? claimByTest.has(item.id) : false,
    receivedWordbookId: item.deliveryType === "wordbook" ? claimByTest.get(item.id) ?? null : null
  }));
}
async function listAnnouncementRecommendedTests(userId) {
  const db = await getDb();
  if (!db) return [];
  const profile = await getProfile(userId);
  if (!profile) return [];
  const now = /* @__PURE__ */ new Date();
  const rows = await db.select().from(recommendedTests).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(recommendedTests.classroomId, profile.profile.classroomId),
      (0, import_drizzle_orm.eq)(recommendedTests.deliveryMode, "announcement"),
      (0, import_drizzle_orm.lte)(recommendedTests.availableFrom, now),
      (0, import_drizzle_orm.or)(
        (0, import_drizzle_orm.isNull)(recommendedTests.availableUntil),
        (0, import_drizzle_orm.gte)(recommendedTests.availableUntil, now)
      )
    )
  ).orderBy((0, import_drizzle_orm.desc)(recommendedTests.createdAt));
  const decorated = await decorateRecommendedTests(rows);
  const claims = await db.select({
    recommendedTestId: recommendedTestClaims.recommendedTestId,
    receivedWordbookId: recommendedTestClaims.receivedWordbookId
  }).from(recommendedTestClaims).where((0, import_drizzle_orm.eq)(recommendedTestClaims.userId, userId));
  const claimByTest = new Map(
    claims.map((claim) => [claim.recommendedTestId, claim.receivedWordbookId])
  );
  return decorated.map((item) => ({
    ...item,
    claimed: claimByTest.has(item.id),
    receivedWordbookId: claimByTest.get(item.id) ?? null
  }));
}
async function claimAnnouncementRecommendedTest(userId, recommendedTestId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const existing = (await db.select().from(recommendedTestClaims).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(recommendedTestClaims.recommendedTestId, recommendedTestId),
      (0, import_drizzle_orm.eq)(recommendedTestClaims.userId, userId)
    )
  ).limit(1))[0];
  if (existing)
    return {
      receivedWordbookId: existing.receivedWordbookId,
      alreadyClaimed: true
    };
  const now = /* @__PURE__ */ new Date();
  const item = (await db.select().from(recommendedTests).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(recommendedTests.id, recommendedTestId),
      (0, import_drizzle_orm.eq)(recommendedTests.classroomId, profile.profile.classroomId),
      (0, import_drizzle_orm.eq)(recommendedTests.deliveryMode, "announcement"),
      (0, import_drizzle_orm.lte)(recommendedTests.availableFrom, now),
      (0, import_drizzle_orm.or)(
        (0, import_drizzle_orm.isNull)(recommendedTests.availableUntil),
        (0, import_drizzle_orm.gte)(recommendedTests.availableUntil, now)
      )
    )
  ).limit(1))[0];
  if (!item) throw new Error("RECOMMENDED_TEST_NOT_AVAILABLE");
  const sourceBook = (await db.select().from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.id, item.wordbookId)).limit(1))[0];
  if (!sourceBook) throw new Error("WORD_BOOK_NOT_FOUND");
  const sourceWords = await db.select().from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, item.wordbookId)).orderBy(vocabularyWords.id);
  const selectedWords = sourceWords.slice(item.rangeStart - 1, item.rangeEnd);
  if (!selectedWords.length) throw new Error("TEST_RANGE_INVALID");
  const insertedBook = await db.insert(wordbooks).values({
    title: `${sourceBook.title}\uFF08\u53D7\u53D6\uFF09`,
    subject: sourceBook.subject,
    visibility: "private",
    ownerUserId: userId,
    classroomId: profile.profile.classroomId
  }).$returningId();
  const receivedWordbookId = insertedBook[0].id;
  await db.insert(vocabularyWords).values(
    selectedWords.map((word) => ({
      wordbookId: receivedWordbookId,
      front: word.front,
      back: word.back,
      reading: word.reading,
      imageUrl: word.imageUrl,
      exampleSentence: word.exampleSentence,
      exampleTranslation: word.exampleTranslation,
      source: "admin"
    }))
  );
  await db.insert(recommendedTestClaims).values({ recommendedTestId, userId, receivedWordbookId });
  await writeActivity({
    actorUserId: userId,
    classroomId: profile.profile.classroomId,
    category: "learning",
    action: "recommendedTest.claimed",
    details: `${sourceBook.title}\uFF5C\u7B2C${item.rangeStart}\u301C${item.rangeEnd}\u8A9E`
  });
  return { receivedWordbookId, alreadyClaimed: false };
}
async function claimRecommendedWordbook(userId, recommendedTestId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const existing = (await db.select().from(recommendedTestClaims).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(recommendedTestClaims.recommendedTestId, recommendedTestId),
      (0, import_drizzle_orm.eq)(recommendedTestClaims.userId, userId)
    )
  ).limit(1))[0];
  if (existing)
    return {
      receivedWordbookId: existing.receivedWordbookId,
      alreadyClaimed: true
    };
  const now = /* @__PURE__ */ new Date();
  const item = (await db.select().from(recommendedTests).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(recommendedTests.id, recommendedTestId),
      (0, import_drizzle_orm.eq)(recommendedTests.classroomId, profile.profile.classroomId),
      (0, import_drizzle_orm.eq)(recommendedTests.deliveryType, "wordbook"),
      (0, import_drizzle_orm.lte)(recommendedTests.availableFrom, now),
      (0, import_drizzle_orm.or)(
        (0, import_drizzle_orm.isNull)(recommendedTests.availableUntil),
        (0, import_drizzle_orm.gte)(recommendedTests.availableUntil, now)
      )
    )
  ).limit(1))[0];
  if (!item) throw new Error("RECOMMENDED_WORD_BOOK_NOT_AVAILABLE");
  const sourceBook = (await db.select().from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.id, item.wordbookId)).limit(1))[0];
  if (!sourceBook) throw new Error("WORD_BOOK_NOT_FOUND");
  const sourceWords = await db.select().from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, item.wordbookId)).orderBy(vocabularyWords.id);
  const selectedWords = sourceWords.slice(item.rangeStart - 1, item.rangeEnd);
  if (!selectedWords.length) throw new Error("TEST_RANGE_INVALID");
  const insertedBook = await db.insert(wordbooks).values({
    title: `${sourceBook.title}\uFF08\u914D\u5E03\uFF09`,
    subject: sourceBook.subject,
    visibility: "private",
    ownerUserId: userId,
    classroomId: profile.profile.classroomId
  }).$returningId();
  const receivedWordbookId = insertedBook[0].id;
  await db.insert(vocabularyWords).values(
    selectedWords.map((word) => ({
      wordbookId: receivedWordbookId,
      front: word.front,
      back: word.back,
      reading: word.reading,
      imageUrl: word.imageUrl,
      exampleSentence: word.exampleSentence,
      exampleTranslation: word.exampleTranslation,
      source: "admin"
    }))
  );
  await db.insert(recommendedTestClaims).values({ recommendedTestId, userId, receivedWordbookId });
  await writeActivity({
    actorUserId: userId,
    classroomId: profile.profile.classroomId,
    category: "learning",
    action: "recommendedTest.wordbookClaimed",
    details: sourceBook.title
  });
  return { receivedWordbookId, alreadyClaimed: false };
}
async function listManageableRecommendedTests(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const scope = await getAnnouncementManagementScope(userId);
  const query = db.select().from(recommendedTests).orderBy((0, import_drizzle_orm.desc)(recommendedTests.createdAt));
  const rows = scope.isAdmin ? await query : await query.where(
    (0, import_drizzle_orm.eq)(recommendedTests.classroomId, scope.profile.profile.classroomId)
  );
  return decorateRecommendedTests(rows);
}
async function deleteRecommendedTest(userId, recommendedTestId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const item = (await db.select().from(recommendedTests).where((0, import_drizzle_orm.eq)(recommendedTests.id, recommendedTestId)).limit(1))[0];
  if (!item) throw new Error("RECOMMENDED_TEST_NOT_FOUND");
  const scope = await getAnnouncementManagementScope(userId);
  if (!scope.isAdmin && item.classroomId !== scope.profile?.profile.classroomId)
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  await db.delete(recommendedTests).where((0, import_drizzle_orm.eq)(recommendedTests.id, recommendedTestId));
  await writeActivity({
    actorUserId: userId,
    classroomId: item.classroomId,
    category: "classroom",
    action: "recommendedTest.deleted",
    details: `\u914D\u4FE1 #${item.id}`
  });
}
async function listVisibleWordbooks(userId, subject) {
  const db = await getDb();
  if (!db) return [];
  const membership = await getProfile(userId);
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const isAdmin = account[0]?.role === "admin";
  const visibility = membership ? (0, import_drizzle_orm.or)(
    (0, import_drizzle_orm.eq)(wordbooks.visibility, "global"),
    (0, import_drizzle_orm.eq)(wordbooks.ownerUserId, userId),
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(wordbooks.visibility, "classroom"),
      (0, import_drizzle_orm.eq)(wordbooks.classroomId, membership.profile.classroomId)
    )
  ) : (0, import_drizzle_orm.or)((0, import_drizzle_orm.eq)(wordbooks.visibility, "global"), (0, import_drizzle_orm.eq)(wordbooks.ownerUserId, userId));
  const rows = await db.select().from(wordbooks).where(
    subject ? (0, import_drizzle_orm.and)(visibility, (0, import_drizzle_orm.eq)(wordbooks.subject, subject)) : visibility
  ).orderBy((0, import_drizzle_orm.desc)(wordbooks.updatedAt));
  return Promise.all(
    rows.map(async (book) => {
      const words2 = await db.select().from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, book.id));
      const canManageClassroomMaterial = (membership?.profile.classroomRole === "teacher" || membership?.profile.classroomRole === "owner") && book.classroomId === membership.profile.classroomId;
      const canEdit = isAdmin || (book.visibility === "private" ? book.ownerUserId === userId : canManageClassroomMaterial);
      return { ...book, wordCount: words2.length, words: words2, canEdit };
    })
  );
}
async function getWordbookEditor(userId, wordbookId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const book = await db.select().from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.id, wordbookId)).limit(1);
  if (!book[0]) throw new Error("WORD_BOOK_NOT_FOUND");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const profile = await getProfile(userId);
  const isClassroomMaterial = book[0].visibility === "classroom" || book[0].visibility === "global";
  const canManageClassroomMaterial = (profile?.profile.classroomRole === "teacher" || profile?.profile.classroomRole === "owner") && book[0].classroomId === profile.profile.classroomId;
  const canEdit = account[0]?.role === "admin" || (isClassroomMaterial ? canManageClassroomMaterial : book[0].ownerUserId === userId);
  if (!canEdit) throw new Error("WORD_BOOK_FORBIDDEN");
  return { db, book: book[0], isAdmin: account[0]?.role === "admin", profile };
}
function normalizeVocabularyPair(front, back) {
  return `${front.normalize("NFKC").trim().toLocaleLowerCase()}\0${back.normalize("NFKC").trim().toLocaleLowerCase()}`;
}
async function createWordbook(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const isAdmin = account[0]?.role === "admin";
  const isManager = profile?.profile.classroomRole === "teacher" || profile?.profile.classroomRole === "owner";
  if (!isAdmin && !isManager) {
    const ownedCount = (await db.select({ total: (0, import_drizzle_orm.count)(wordbooks.id) }).from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.ownerUserId, userId)))[0]?.total ?? 0;
    const entitlement = (await db.select({ extraDeckSlots: premiumEntitlements.extraDeckSlots }).from(premiumEntitlements).where((0, import_drizzle_orm.eq)(premiumEntitlements.userId, userId)).limit(1))[0];
    if (ownedCount >= 3 + (entitlement?.extraDeckSlots ?? 0)) throw new Error("WORDBOOK_LIMIT_REACHED");
  }
  const creationPolicy = await getWordbookCreationPolicy();
  if (creationPolicy.disabled && !isAdmin && !isManager)
    throw new Error("WORDBOOK_CREATION_DISABLED");
  if ((input.visibility === "classroom" || input.visibility === "global") && !isAdmin && !isManager)
    throw new Error(
      profile ? "CLASSROOM_MANAGER_REQUIRED" : "CLASSROOM_REQUIRED"
    );
  if (input.visibility === "global" && !isAdmin)
    throw new Error("GLOBAL_MANAGER_REQUIRED");
  const classroomId = input.visibility === "global" ? null : input.visibility === "classroom" ? isAdmin ? input.classroomId : profile?.profile.classroomId : profile?.profile.classroomId ?? null;
  if (input.visibility === "classroom" && !classroomId)
    throw new Error("CLASSROOM_REQUIRED");
  const inserted = await db.insert(wordbooks).values({
    title: input.title,
    subject: input.subject,
    visibility: input.visibility,
    ownerUserId: userId,
    classroomId
  }).$returningId();
  await writeActivity({
    actorUserId: userId,
    classroomId: classroomId ?? void 0,
    category: "classroom",
    action: "wordbook.created",
    details: input.title
  });
  return inserted[0];
}
async function addWordToWordbook(userId, input) {
  const { db, book } = await getWordbookEditor(userId, input.wordbookId);
  const inserted = await db.insert(vocabularyWords).values({
    wordbookId: input.wordbookId,
    front: input.front,
    back: input.back,
    reading: input.reading ?? null,
    source: input.source ?? "manual"
  }).$returningId();
  await writeActivity({
    actorUserId: userId,
    classroomId: book.classroomId ?? void 0,
    category: "classroom",
    action: "wordbook.word_added",
    details: input.front
  });
  return inserted[0];
}
async function getVocabularyWordEditor(userId, vocabularyWordId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const row = await db.select().from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.id, vocabularyWordId)).limit(1);
  if (!row[0]) throw new Error("WORD_BOOK_NOT_FOUND");
  const editor = await getWordbookEditor(userId, row[0].wordbookId);
  return { ...editor, vocabularyWord: row[0] };
}
async function updateVocabularyWord(userId, vocabularyWordId, input) {
  const { db, book, vocabularyWord } = await getVocabularyWordEditor(
    userId,
    vocabularyWordId
  );
  await db.update(vocabularyWords).set(input).where((0, import_drizzle_orm.eq)(vocabularyWords.id, vocabularyWordId));
  await writeActivity({
    actorUserId: userId,
    classroomId: book.classroomId ?? void 0,
    category: "classroom",
    action: "wordbook.word_updated",
    details: input.front ?? vocabularyWord.front
  });
}
async function uploadVocabularyWordImage(userId, vocabularyWordId, dataUrl) {
  const { db, book } = await getVocabularyWordEditor(userId, vocabularyWordId);
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("VOCABULARY_IMAGE_INVALID");
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 5e6)
    throw new Error("VOCABULARY_IMAGE_INVALID");
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const uploaded = await storagePut(
    `vocabulary/${book.id}/${vocabularyWordId}.${extension}`,
    buffer,
    contentType
  );
  await db.update(vocabularyWords).set({ imageUrl: uploaded.url }).where((0, import_drizzle_orm.eq)(vocabularyWords.id, vocabularyWordId));
  await writeActivity({
    actorUserId: userId,
    classroomId: book.classroomId ?? void 0,
    category: "classroom",
    action: "wordbook.word_image_updated",
    details: vocabularyWordId.toString()
  });
  return { imageUrl: uploaded.url };
}
async function deleteVocabularyWord(userId, vocabularyWordId) {
  const { db, book, vocabularyWord } = await getVocabularyWordEditor(
    userId,
    vocabularyWordId
  );
  await db.delete(vocabularyWordNotes).where((0, import_drizzle_orm.eq)(vocabularyWordNotes.wordId, vocabularyWordId));
  await db.delete(studyRecords).where((0, import_drizzle_orm.eq)(studyRecords.wordId, vocabularyWordId));
  await db.delete(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.id, vocabularyWordId));
  await writeActivity({
    actorUserId: userId,
    classroomId: book.classroomId ?? void 0,
    category: "classroom",
    action: "wordbook.word_deleted",
    details: vocabularyWord.front
  });
}
async function previewWordbookCsv(userId, input) {
  const { db } = await getWordbookEditor(userId, input.wordbookId);
  const [existing, parsed] = await Promise.all([
    db.select({ front: vocabularyWords.front, back: vocabularyWords.back }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, input.wordbookId)),
    Promise.resolve(previewVocabularyRows(input.csvText))
  ]);
  const knownPairs = new Set(
    existing.map((word) => normalizeVocabularyPair(word.front, word.back))
  );
  const previewPairs = /* @__PURE__ */ new Set();
  const rows = parsed.map((row) => {
    if (!row.valid) return { ...row, duplicate: false };
    const pair = normalizeVocabularyPair(row.front, row.back);
    const duplicate = knownPairs.has(pair) || previewPairs.has(pair);
    previewPairs.add(pair);
    return { ...row, duplicate };
  });
  return {
    rows,
    validCount: rows.filter((row) => row.valid && !row.duplicate).length,
    duplicateCount: rows.filter((row) => row.duplicate).length,
    invalidCount: rows.filter((row) => !row.valid).length
  };
}
async function importWordbookCsv(userId, input) {
  const { db, book } = await getWordbookEditor(userId, input.wordbookId);
  const preview = await previewWordbookCsv(userId, input);
  if (preview.invalidCount) throw new Error("CSV_INVALID_ROWS");
  const accepted = preview.rows.filter((row) => row.valid && !row.duplicate).map((row) => ({
    wordbookId: input.wordbookId,
    front: row.front,
    back: row.back,
    source: "csv"
  }));
  if (accepted.length) await db.insert(vocabularyWords).values(accepted);
  if (accepted.length)
    await writeActivity({
      actorUserId: userId,
      classroomId: book.classroomId ?? void 0,
      category: "classroom",
      action: "wordbook.csv_imported",
      details: `${accepted.length}\u8A9E`
    });
  return {
    importedCount: accepted.length,
    skippedCount: preview.duplicateCount
  };
}
async function exportWordbookCsv(userId, wordbookId) {
  const { db, book } = await getWordbookEditor(userId, wordbookId);
  const words2 = await db.select({
    front: vocabularyWords.front,
    back: vocabularyWords.back,
    reading: vocabularyWords.reading
  }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, wordbookId)).orderBy(vocabularyWords.id);
  return { title: book.title, words: words2 };
}
async function downloadVisibleWordbookCsv(userId, wordbookId) {
  const book = (await listVisibleWordbooks(userId)).find(
    (item) => item.id === wordbookId
  );
  if (!book) throw new Error("WORD_BOOK_NOT_FOUND");
  return {
    title: book.title,
    words: book.words.map((word) => ({
      front: word.front,
      back: word.back,
      reading: word.reading
    }))
  };
}
async function listManageableWordbooks(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const profile = await getProfile(userId);
  const canManage = account[0]?.role === "admin" || profile?.profile.classroomRole === "teacher" || profile?.profile.classroomRole === "owner";
  if (!canManage)
    throw new Error(
      profile ? "CLASSROOM_MANAGER_REQUIRED" : "CLASSROOM_REQUIRED"
    );
  const where = account[0]?.role === "admin" ? (0, import_drizzle_orm.or)(
    (0, import_drizzle_orm.eq)(wordbooks.visibility, "classroom"),
    (0, import_drizzle_orm.eq)(wordbooks.visibility, "global"),
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(wordbooks.visibility, "private"),
      (0, import_drizzle_orm.eq)(wordbooks.ownerUserId, userId)
    )
  ) : (0, import_drizzle_orm.and)(
    (0, import_drizzle_orm.or)(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(wordbooks.visibility, "classroom"),
        (0, import_drizzle_orm.eq)(wordbooks.classroomId, profile.profile.classroomId)
      ),
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(wordbooks.visibility, "global"),
        (0, import_drizzle_orm.eq)(wordbooks.classroomId, profile.profile.classroomId)
      ),
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(wordbooks.visibility, "private"),
        (0, import_drizzle_orm.eq)(wordbooks.ownerUserId, userId)
      )
    )
  );
  const query = db.select().from(wordbooks).orderBy((0, import_drizzle_orm.desc)(wordbooks.updatedAt));
  const rows = where ? await query.where(where) : await query;
  return Promise.all(
    rows.map(async (book) => {
      const words2 = await db.select({
        id: vocabularyWords.id,
        front: vocabularyWords.front,
        back: vocabularyWords.back,
        reading: vocabularyWords.reading,
        imageUrl: vocabularyWords.imageUrl,
        exampleSentence: vocabularyWords.exampleSentence,
        exampleTranslation: vocabularyWords.exampleTranslation
      }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, book.id)).orderBy(vocabularyWords.id);
      return { ...book, wordCount: words2.length, words: words2 };
    })
  );
}
async function updateWordbook(userId, wordbookId, input) {
  const { db, book, isAdmin, profile } = await getWordbookEditor(
    userId,
    wordbookId
  );
  if (input.visibility === "classroom" && !isAdmin && profile?.profile.classroomRole !== "teacher" && profile?.profile.classroomRole !== "owner")
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  await db.update(wordbooks).set({ title: input.title, visibility: input.visibility }).where((0, import_drizzle_orm.eq)(wordbooks.id, wordbookId));
  await writeActivity({
    actorUserId: userId,
    classroomId: book.classroomId ?? void 0,
    category: "classroom",
    action: "wordbook.updated",
    details: input.title ?? book.title
  });
}
async function deleteWordbook(userId, wordbookId) {
  const { db, book } = await getWordbookEditor(userId, wordbookId);
  const wordIds = await db.select({ id: vocabularyWords.id }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, wordbookId));
  if (wordIds.length) {
    const ids = wordIds.map((word) => word.id);
    await db.delete(vocabularyWordNotes).where((0, import_drizzle_orm.inArray)(vocabularyWordNotes.wordId, ids));
    await db.delete(studyRecords).where((0, import_drizzle_orm.inArray)(studyRecords.wordId, ids));
  }
  await db.delete(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, wordbookId));
  await db.delete(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.id, wordbookId));
  await writeActivity({
    actorUserId: userId,
    classroomId: book.classroomId ?? void 0,
    category: "classroom",
    action: "wordbook.deleted",
    details: book.title
  });
}
async function recordLearningResult(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const practiceRating = input.practiceRating ?? (input.isCorrect ? "known" : "review");
  await db.insert(studyRecords).values({
    userId,
    classroomId: profile.profile.classroomId,
    wordId: input.wordId ?? null,
    mode: input.mode,
    isCorrect: input.isCorrect,
    practiceRating,
    recommendedTestId: input.recommendedTestId ?? null
  });
  await writeActivity({
    actorUserId: userId,
    classroomId: profile.profile.classroomId,
    category: "learning",
    action: `answer.${input.mode}`,
    details: input.isCorrect ? "correct" : "review"
  });
}
async function listReviewWords(userId) {
  const db = await getDb();
  if (!db) return [];
  const records = await db.select({
    id: studyRecords.id,
    wordId: studyRecords.wordId,
    isCorrect: studyRecords.isCorrect,
    practiceRating: studyRecords.practiceRating,
    answeredAt: studyRecords.answeredAt
  }).from(studyRecords).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(studyRecords.userId, userId), (0, import_drizzle_orm.isNotNull)(studyRecords.wordId))).orderBy((0, import_drizzle_orm.desc)(studyRecords.answeredAt), (0, import_drizzle_orm.desc)(studyRecords.id)).limit(300);
  const latestByWord = /* @__PURE__ */ new Map();
  for (const record of records)
    if (record.wordId !== null && !latestByWord.has(record.wordId))
      latestByWord.set(record.wordId, {
        isCorrect: record.isCorrect,
        practiceRating: record.practiceRating,
        answeredAt: record.answeredAt
      });
  const reviewIds = Array.from(latestByWord.entries()).filter(
    ([, latest]) => !latest.isCorrect || latest.practiceRating === "review" || latest.practiceRating === "slow"
  ).map(([wordId]) => wordId);
  if (!reviewIds.length) return [];
  const visibleBooks = await listVisibleWordbooks(userId);
  const wordsById = new Map(
    visibleBooks.flatMap(
      (book) => book.words.map(
        (word) => [
          word.id,
          {
            ...word,
            wordbookId: book.id,
            wordbookTitle: book.title,
            subject: book.subject
          }
        ]
      )
    )
  );
  return reviewIds.map((wordId) => {
    const word = wordsById.get(wordId);
    if (!word) return null;
    return {
      ...word,
      practiceRating: latestByWord.get(wordId)?.practiceRating ?? "review",
      missedAt: latestByWord.get(wordId)?.answeredAt ?? /* @__PURE__ */ new Date(0)
    };
  }).filter((word) => Boolean(word));
}
async function getLearningDashboard(userId) {
  const db = await getDb();
  if (!db)
    return {
      wordbooks: [],
      reviewWords: [],
      unstartedSets: [],
      mistakeCounts: [],
      practiceRatings: []
    };
  const [books, sets, records] = await Promise.all([
    listVisibleWordbooks(userId),
    listSavedStudySets(userId),
    db.select({
      id: studyRecords.id,
      wordId: studyRecords.wordId,
      mode: studyRecords.mode,
      isCorrect: studyRecords.isCorrect,
      practiceRating: studyRecords.practiceRating,
      answeredAt: studyRecords.answeredAt
    }).from(studyRecords).where(
      (0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(studyRecords.userId, userId), (0, import_drizzle_orm.isNotNull)(studyRecords.wordId))
    ).orderBy((0, import_drizzle_orm.desc)(studyRecords.answeredAt), (0, import_drizzle_orm.desc)(studyRecords.id)).limit(1e3)
  ]);
  const latestByWord = /* @__PURE__ */ new Map();
  const latestPracticeRatingByWord = /* @__PURE__ */ new Map();
  const attemptsByWord = /* @__PURE__ */ new Map();
  for (const record of records) {
    if (record.wordId === null) continue;
    if (!latestByWord.has(record.wordId))
      latestByWord.set(record.wordId, {
        isCorrect: record.isCorrect,
        practiceRating: record.practiceRating,
        answeredAt: record.answeredAt
      });
    if (record.mode === "practice" && !latestPracticeRatingByWord.has(record.wordId))
      latestPracticeRatingByWord.set(record.wordId, record.practiceRating);
    const attempts = attemptsByWord.get(record.wordId) ?? [];
    attempts.push({
      isCorrect: record.isCorrect,
      practiceRating: record.practiceRating
    });
    attemptsByWord.set(record.wordId, attempts);
  }
  const wordsById = new Map(
    books.flatMap(
      (book) => book.words.map(
        (word) => [
          word.id,
          { ...word, wordbookId: book.id, wordbookTitle: book.title }
        ]
      )
    )
  );
  const wordbooks2 = books.map((book) => {
    const wordIds = book.words.map((word) => word.id);
    const studiedWordCount = wordIds.filter(
      (wordId) => latestByWord.has(wordId)
    ).length;
    const masteredWordCount = wordIds.filter(
      (wordId) => latestByWord.get(wordId)?.isCorrect
    ).length;
    const attempts = wordIds.flatMap(
      (wordId) => attemptsByWord.get(wordId) ?? []
    );
    const correctAttempts = attempts.filter(
      (attempt) => attempt.isCorrect
    ).length;
    return {
      id: book.id,
      title: book.title,
      subject: book.subject,
      visibility: book.visibility,
      wordCount: wordIds.length,
      studiedWordCount,
      masteredWordCount,
      progressPercent: wordIds.length ? Math.round(masteredWordCount / wordIds.length * 100) : 0,
      accuracyPercent: attempts.length ? Math.round(correctAttempts / attempts.length * 100) : 0
    };
  });
  const reviewWords = Array.from(latestByWord.entries()).filter(
    ([, latest]) => !latest.isCorrect || latest.practiceRating === "review" || latest.practiceRating === "slow"
  ).map(([wordId, latest]) => {
    const word = wordsById.get(wordId);
    return word ? {
      ...word,
      practiceRating: latest.practiceRating,
      missedAt: latest.answeredAt
    } : null;
  }).filter((word) => Boolean(word)).slice(0, 5);
  const unstartedSets = sets.filter(
    (set) => set.words.length > 0 && set.words.every((word) => !latestByWord.has(word.id))
  ).slice(0, 3).map((set) => ({
    id: set.id,
    label: set.label,
    wordbookId: set.wordbookId,
    wordbookTitle: set.wordbookTitle,
    wordCount: set.words.length
  }));
  const mistakeCounts = Array.from(attemptsByWord.entries()).map(([wordId, attempts]) => ({
    wordId,
    mistakeCount: attempts.filter(
      (attempt) => !attempt.isCorrect || attempt.practiceRating === "review" || attempt.practiceRating === "slow"
    ).length
  })).filter((item) => item.mistakeCount > 0);
  const practiceRatings = Array.from(latestPracticeRatingByWord.entries()).map(
    ([wordId, rating]) => ({ wordId, rating })
  );
  return {
    wordbooks: wordbooks2,
    reviewWords,
    unstartedSets,
    mistakeCounts,
    practiceRatings
  };
}
async function recordFocusSession(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const existing = await db.select({ userId: focusSessions.userId }).from(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.clientSessionId, input.clientSessionId)).limit(1);
  if (existing[0]) {
    if (existing[0].userId !== userId)
      throw new Error("FOCUS_SESSION_CONFLICT");
    return { saved: false };
  }
  await db.insert(focusSessions).values({
    userId,
    classroomId: profile.profile.classroomId,
    source: "timer",
    ...input
  });
  await writeActivity({
    actorUserId: userId,
    classroomId: profile.profile.classroomId,
    category: "learning",
    action: "focus.completed",
    details: `${input.focusSeconds}s`
  });
  return { saved: true };
}
async function recordLearningSession(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const existing = await db.select({ userId: focusSessions.userId }).from(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.clientSessionId, input.clientSessionId)).limit(1);
  if (existing[0]) {
    if (existing[0].userId !== userId)
      throw new Error("FOCUS_SESSION_CONFLICT");
    return { saved: false };
  }
  await db.insert(focusSessions).values({ userId, classroomId: profile.profile.classroomId, ...input });
  await writeActivity({
    actorUserId: userId,
    classroomId: profile.profile.classroomId,
    category: "learning",
    action: "learning.session_completed",
    details: `${input.source}:${input.focusSeconds}s`
  });
  return { saved: true };
}
async function getLearningSummary(userId) {
  const db = await getDb();
  if (!db)
    return {
      totalFocusSeconds: 0,
      retention: 0,
      streak: 0,
      highestStreak: 0,
      records: 0
    };
  const [sessions, records, restored] = await Promise.all([
    db.select().from(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.userId, userId)),
    db.select().from(studyRecords).where((0, import_drizzle_orm.eq)(studyRecords.userId, userId)).orderBy((0, import_drizzle_orm.desc)(studyRecords.answeredAt)).limit(120),
    db.select({ dateKey: revivalDays.dateKey }).from(revivalDays).where((0, import_drizzle_orm.eq)(revivalDays.userId, userId))
  ]);
  const totalFocusSeconds = sessions.filter((session) => session.source !== "timer").reduce((sum, session) => sum + session.focusSeconds, 0);
  const retention = records.length ? Math.round(
    records.filter((record) => record.isCorrect).length / records.length * 100
  ) : 0;
  const activeDays = /* @__PURE__ */ new Set([
    ...records.map((record) => japanDateKey(record.answeredAt)),
    ...restored.map((day) => day.dateKey)
  ]);
  let streak = 0;
  const today = /* @__PURE__ */ new Date(`${japanDateKey(/* @__PURE__ */ new Date())}T00:00:00Z`);
  for (let offset = 0; offset < 365; offset += 1) {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() - offset);
    if (activeDays.has(date.toISOString().slice(0, 10))) streak += 1;
    else if (offset > 0) break;
  }
  const orderedDays = Array.from(activeDays).sort();
  let highestStreak = 0;
  let run = 0;
  let previous = null;
  for (const dayKey of orderedDays) {
    const day = /* @__PURE__ */ new Date(`${dayKey}T00:00:00Z`);
    run = previous && Math.round((day.getTime() - previous.getTime()) / 864e5) === 1 ? run + 1 : 1;
    highestStreak = Math.max(highestStreak, run);
    previous = day;
  }
  return {
    totalFocusSeconds,
    retention,
    streak,
    highestStreak,
    records: records.length
  };
}
async function createInitialMonsterProfile(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const egg = await db.insert(monsterEggs).values({
    userId,
    eggNumber: "1",
    source: "starter",
    consumedAt: /* @__PURE__ */ new Date()
  }).$returningId();
  const profile = await db.insert(monsterProfiles).values({ userId, eggNumber: "1", active: true }).$returningId();
  const profileId = profile[0]?.id;
  if (!profileId) throw new Error("MONSTER_PROFILE_CREATE_FAILED");
  if (egg[0]?.id)
    await db.update(monsterEggs).set({ monsterProfileId: profileId }).where((0, import_drizzle_orm.eq)(monsterEggs.id, egg[0].id));
  return (await db.select().from(monsterProfiles).where((0, import_drizzle_orm.eq)(monsterProfiles.id, profileId)).limit(1))[0];
}
async function ensureMonsterEgg(userId, eggNumber, source) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const existing = await db.select().from(monsterEggs).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(monsterEggs.userId, userId), (0, import_drizzle_orm.eq)(monsterEggs.source, source))).limit(1);
  if (!existing[0])
    await db.insert(monsterEggs).values({ userId, eggNumber, source });
}
async function getMonsterDashboard(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const [sessions, records, activities, claims, profiles] = await Promise.all([
    db.select().from(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.userId, userId)),
    db.select().from(studyRecords).where((0, import_drizzle_orm.eq)(studyRecords.userId, userId)).orderBy((0, import_drizzle_orm.desc)(studyRecords.answeredAt)),
    db.select({
      action: activityLogs.action,
      details: activityLogs.details,
      createdAt: activityLogs.createdAt
    }).from(activityLogs).where((0, import_drizzle_orm.eq)(activityLogs.actorUserId, userId)).orderBy((0, import_drizzle_orm.desc)(activityLogs.createdAt)),
    db.select().from(monsterMissionClaims).where((0, import_drizzle_orm.eq)(monsterMissionClaims.userId, userId)),
    db.select().from(monsterProfiles).where((0, import_drizzle_orm.eq)(monsterProfiles.userId, userId)).orderBy((0, import_drizzle_orm.desc)(monsterProfiles.createdAt))
  ]);
  const totalFocusSeconds = sessions.filter((session) => session.source !== "timer").reduce((sum, session) => sum + session.focusSeconds, 0);
  if (totalFocusSeconds >= 260 * 60 * 60)
    await ensureMonsterEgg(userId, "2", "focus_260");
  if (totalFocusSeconds >= 520 * 60 * 60)
    await ensureMonsterEgg(userId, "3", "focus_520");
  let active = profiles.find((profile) => profile.active);
  if (!active) active = await createInitialMonsterProfile(userId);
  if (!active) throw new Error("MONSTER_PROFILE_NOT_FOUND");
  const allProfiles = profiles.some((profile) => profile.id === active.id) ? profiles : [active, ...profiles];
  const mission = buildMissionState({
    startedAt: active.startedAt,
    records,
    activities
  });
  const claimedKeys = new Set(
    claims.map((claim) => `${claim.missionKey}:${claim.periodKey}`)
  );
  const claimedPointsSinceStart = claims.filter((claim) => claim.claimedAt >= active.startedAt).reduce((sum, claim) => sum + claim.points, 0);
  const focusSessionsSinceStart = sessions.filter(
    (session) => session.source !== "timer" && session.completedAt >= active.startedAt
  );
  const focusSecondsSinceStart = focusSessionsSinceStart.reduce(
    (sum, session) => sum + session.focusSeconds,
    0
  );
  const activeProgress = calculateMonsterStage(
    focusSecondsSinceStart,
    claimedPointsSinceStart
  );
  const activeEvolutionStage = active.evolutionStage ?? 1;
  const canEvolve = activeProgress.stage > activeEvolutionStage;
  let activeCompletedAt = active.completedAt;
  if (activeProgress.stage === 13 && !active.completedAt) {
    const now = /* @__PURE__ */ new Date();
    const latestFocusCompletedAt = focusSessionsSinceStart.reduce(
      (latest, session) => !latest || session.completedAt > latest ? session.completedAt : latest,
      null
    );
    activeCompletedAt = latestFocusCompletedAt && latestFocusCompletedAt > now ? latestFocusCompletedAt : now;
    await db.update(monsterProfiles).set({ completedAt: activeCompletedAt }).where((0, import_drizzle_orm.eq)(monsterProfiles.id, active.id));
  }
  const eggs = await db.select().from(monsterEggs).where((0, import_drizzle_orm.eq)(monsterEggs.userId, userId)).orderBy((0, import_drizzle_orm.desc)(monsterEggs.acquiredAt));
  const images = await db.select().from(monsterImageSettings).orderBy(monsterImageSettings.slotKey);
  const background = await getMonsterBackground();
  const missionBackground = await getMissionBackground();
  const history = allProfiles.map((profile) => {
    const profileFocus = sessions.filter(
      (session) => session.source !== "timer" && session.completedAt >= profile.startedAt && (!profile.completedAt || session.completedAt <= profile.completedAt)
    ).reduce((sum, session) => sum + session.focusSeconds, 0);
    const profilePoints = claims.filter(
      (claim) => claim.claimedAt >= profile.startedAt && (!profile.completedAt || claim.claimedAt <= profile.completedAt)
    ).reduce((sum, claim) => sum + claim.points, 0);
    return {
      ...profile,
      progression: calculateMonsterStage(profileFocus, profilePoints)
    };
  });
  const eggNumbers = ["1", "2", "3"];
  const completedEggNumbers = new Set(
    history.filter((profile) => profile.progression.stage === 13).map((profile) => profile.eggNumber)
  );
  const allThreeCompleted = eggNumbers.every(
    (eggNumber) => completedEggNumbers.has(eggNumber)
  );
  const completionCounts = new Map(
    eggNumbers.map((eggNumber) => [
      eggNumber,
      history.filter(
        (profile) => profile.eggNumber === eggNumber && profile.progression.stage === 13
      ).length
    ])
  );
  const nextCycleEggNumber = allThreeCompleted ? [...eggNumbers].sort(
    (left, right) => (completionCounts.get(left) ?? 0) - (completionCounts.get(right) ?? 0) || Number(left) - Number(right)
  )[0] : null;
  return {
    active: {
      ...active,
      completedAt: activeCompletedAt,
      evolutionStage: activeEvolutionStage,
      canEvolve,
      progression: activeProgress
    },
    totalFocusSeconds,
    claimedPoints: claimedPointsSinceStart,
    eggs,
    history,
    images,
    background,
    missionBackground,
    completedEggNumbers: Array.from(completedEggNumbers),
    allThreeCompleted,
    nextCycleEggNumber,
    mission: {
      daily: { ...mission.daily, periodKey: mission.today },
      monthly: { ...mission.monthly, periodKey: mission.month },
      normal: mission.normal,
      claimable: mission.rewards.filter(
        (reward) => !claimedKeys.has(`${reward.missionKey}:${reward.periodKey}`)
      ),
      claimedKeys: Array.from(claimedKeys)
    }
  };
}
async function claimMonsterMission(userId, missionKey, periodKey) {
  const dashboard = await getMonsterDashboard(userId);
  const reward = [
    ...dashboard.mission.daily.rewards,
    ...dashboard.mission.monthly.rewards,
    ...dashboard.mission.normal.rewards
  ].find(
    (item) => item.missionKey === missionKey && item.periodKey === periodKey
  );
  if (!reward) throw new Error("MONSTER_MISSION_NOT_READY");
  if (dashboard.mission.claimedKeys.includes(`${missionKey}:${periodKey}`))
    throw new Error("MONSTER_MISSION_ALREADY_CLAIMED");
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  try {
    await db.transaction(async (tx) => {
      await tx.insert(monsterMissionClaims).values({
        userId,
        missionKey,
        periodKey,
        points: reward.points,
        coins: reward.coins ?? 0
      });
      if (reward.coins) {
        await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + ${reward.coins}` }).where((0, import_drizzle_orm.eq)(users.id, userId));
        await tx.insert(marketCoinTransactions).values({
          userId,
          counterpartyUserId: null,
          marketItemId: null,
          amount: reward.coins,
          type: "welcome",
          referenceKey: `mission:${userId}:${missionKey}:${periodKey}`
        });
      }
    });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ER_DUP_ENTRY")
      throw new Error("MONSTER_MISSION_ALREADY_CLAIMED");
    throw error;
  }
  const profile = await getProfile(userId);
  await writeActivity({
    actorUserId: userId,
    classroomId: profile?.profile.classroomId,
    category: "learning",
    action: "monster.mission_claimed",
    details: reward.label
  });
  return {
    points: reward.points,
    coins: reward.coins ?? 0,
    label: reward.label
  };
}
async function claimAvailableMonsterMissions(userId) {
  const dashboard = await getMonsterDashboard(userId);
  const rewards = dashboard.mission.claimable;
  if (!rewards.length)
    return { claims: [], totalPoints: 0, totalCoins: 0 };
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.transaction(async (tx) => {
    for (const reward of rewards) {
      await tx.insert(monsterMissionClaims).values({
        userId,
        missionKey: reward.missionKey,
        periodKey: reward.periodKey,
        points: reward.points,
        coins: reward.coins ?? 0
      });
      if (reward.coins) {
        await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + ${reward.coins}` }).where((0, import_drizzle_orm.eq)(users.id, userId));
        await tx.insert(marketCoinTransactions).values({
          userId,
          counterpartyUserId: null,
          marketItemId: null,
          amount: reward.coins,
          type: "welcome",
          referenceKey: `mission:${userId}:${reward.missionKey}:${reward.periodKey}`
        });
      }
    }
  });
  const profile = await getProfile(userId);
  await writeActivity({
    actorUserId: userId,
    classroomId: profile?.profile.classroomId,
    category: "learning",
    action: "monster.missions_claimed",
    details: `${rewards.length}\u4EF6`
  });
  return {
    claims: rewards,
    totalPoints: rewards.reduce((sum, reward) => sum + reward.points, 0),
    totalCoins: rewards.reduce((sum, reward) => sum + (reward.coins ?? 0), 0)
  };
}
async function recordAiSelectCompletion(userId, subject) {
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  await writeActivity({
    actorUserId: userId,
    classroomId: profile.profile.classroomId,
    category: "learning",
    action: "ai_select.completed",
    details: subject
  });
}
async function evolveMonster(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const dashboard = await getMonsterDashboard(userId);
  const currentStage = dashboard.active.evolutionStage ?? 1;
  if (!dashboard.active.canEvolve || currentStage >= 13)
    throw new Error("MONSTER_EVOLUTION_NOT_READY");
  const nextStage = currentStage + 1;
  await db.update(monsterProfiles).set({ evolutionStage: nextStage }).where((0, import_drizzle_orm.eq)(monsterProfiles.id, dashboard.active.id));
  return { stage: nextStage };
}
async function startNewMonster(userId, eggNumber) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const dashboard = await getMonsterDashboard(userId);
  if (dashboard.active.progression.stage !== 13)
    throw new Error("MONSTER_NOT_COMPLETE");
  let egg = dashboard.eggs.find(
    (item) => item.eggNumber === eggNumber && !item.consumedAt
  );
  if (dashboard.allThreeCompleted) {
    if (dashboard.nextCycleEggNumber !== eggNumber)
      throw new Error("MONSTER_CYCLE_ORDER_REQUIRED");
    const createdEgg = await db.insert(monsterEggs).values({ userId, eggNumber, source: "completion" }).$returningId();
    const createdEggId = createdEgg[0]?.id;
    if (!createdEggId) throw new Error("MONSTER_EGG_CREATE_FAILED");
    egg = (await db.select().from(monsterEggs).where((0, import_drizzle_orm.eq)(monsterEggs.id, createdEggId)).limit(1))[0];
  }
  if (!egg) throw new Error("MONSTER_EGG_UNAVAILABLE");
  await db.update(monsterProfiles).set({
    active: false,
    completedAt: dashboard.active.completedAt ?? /* @__PURE__ */ new Date()
  }).where((0, import_drizzle_orm.eq)(monsterProfiles.id, dashboard.active.id));
  const created = await db.insert(monsterProfiles).values({
    userId,
    eggNumber,
    active: true,
    startedAt: new Date(Date.now() + 1e3)
  }).$returningId();
  const profileId = created[0]?.id;
  if (!profileId) throw new Error("MONSTER_PROFILE_CREATE_FAILED");
  await db.update(monsterEggs).set({ consumedAt: /* @__PURE__ */ new Date(), monsterProfileId: profileId }).where((0, import_drizzle_orm.eq)(monsterEggs.id, egg.id));
  return { profileId };
}
async function getMonsterBackground() {
  const db = await getDb();
  if (!db) return { imageUrl: null };
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MONSTER_BACKGROUND_SETTING_KEY)).limit(1);
  return { imageUrl: row[0]?.value ?? null };
}
async function getMonsterPageBackground() {
  const db = await getDb();
  if (!db) return { imageUrl: null };
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MONSTER_PAGE_BACKGROUND_SETTING_KEY)).limit(1);
  return { imageUrl: row[0]?.value ?? null };
}
async function getMissionBackground() {
  const db = await getDb();
  if (!db) return { imageUrl: null };
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MISSION_BACKGROUND_SETTING_KEY)).limit(1);
  return { imageUrl: row[0]?.value ?? null };
}
async function saveSettingImage(userId, dataUrl, key, pathPrefix) {
  await requireGlobalAdmin(userId);
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("MONSTER_BACKGROUND_INVALID");
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 5e6) throw new Error("MONSTER_BACKGROUND_INVALID");
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const uploaded = await storagePut(`settings/${pathPrefix}-${(0, import_node_crypto4.randomUUID)()}.${extension}`, buffer, contentType);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, key)).limit(1);
  if (existing[0]) await db.update(siteSettings).set({ value: uploaded.url }).where((0, import_drizzle_orm.eq)(siteSettings.key, key));
  else await db.insert(siteSettings).values({ key, value: uploaded.url });
  return { imageUrl: uploaded.url };
}
async function saveMissionBackground(userId, dataUrl) {
  return saveSettingImage(userId, dataUrl, MISSION_BACKGROUND_SETTING_KEY, "mission-background");
}
async function clearMissionBackground(userId) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.delete(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MISSION_BACKGROUND_SETTING_KEY));
  return { success: true };
}
async function saveMonsterBackground(userId, dataUrl) {
  await requireGlobalAdmin(userId);
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("MONSTER_BACKGROUND_INVALID");
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 5e6)
    throw new Error("MONSTER_BACKGROUND_INVALID");
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const uploaded = await storagePut(
    `settings/monster-background-${(0, import_node_crypto4.randomUUID)()}.${extension}`,
    buffer,
    contentType
  );
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MONSTER_BACKGROUND_SETTING_KEY)).limit(1);
  if (existing[0])
    await db.update(siteSettings).set({ value: uploaded.url }).where((0, import_drizzle_orm.eq)(siteSettings.key, MONSTER_BACKGROUND_SETTING_KEY));
  else
    await db.insert(siteSettings).values({ key: MONSTER_BACKGROUND_SETTING_KEY, value: uploaded.url });
  return { imageUrl: uploaded.url };
}
async function saveMonsterPageBackground(userId, dataUrl) {
  return saveSettingImage(
    userId,
    dataUrl,
    MONSTER_PAGE_BACKGROUND_SETTING_KEY,
    "monster-page-background"
  );
}
async function clearMonsterPageBackground(userId) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.delete(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MONSTER_PAGE_BACKGROUND_SETTING_KEY));
  return { success: true };
}
async function clearMonsterBackground(userId) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.delete(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MONSTER_BACKGROUND_SETTING_KEY));
  return { success: true };
}
async function uploadMonsterImage(userId, input) {
  await requireGlobalAdmin(userId);
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(
    input.dataUrl
  );
  if (!match) throw new Error("MONSTER_IMAGE_INVALID");
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 5e6)
    throw new Error("MONSTER_IMAGE_INVALID");
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const uploaded = await storagePut(
    `monsters/${input.slotKey}.${extension}`,
    buffer,
    contentType
  );
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.insert(monsterImageSettings).values({
    slotKey: input.slotKey,
    imageType: input.imageType,
    eggNumber: input.eggNumber ?? null,
    evolutionStage: input.evolutionStage ?? null,
    imageUrl: uploaded.url,
    updatedByUserId: userId
  }).onDuplicateKeyUpdate({
    set: {
      imageType: input.imageType,
      eggNumber: input.eggNumber ?? null,
      evolutionStage: input.evolutionStage ?? null,
      imageUrl: uploaded.url,
      updatedByUserId: userId,
      updatedAt: /* @__PURE__ */ new Date()
    }
  });
  return { url: uploaded.url };
}
async function listMonsterImageSettings(userId) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  return db.select().from(monsterImageSettings).orderBy(monsterImageSettings.slotKey);
}
function startOfUtcDay(date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
}
function startOfUtcWeek(date) {
  const start = startOfUtcDay(date);
  start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  return start;
}
function startOfUtcMonth(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}
function getTrendKey(date, period) {
  const start = period === "day" ? startOfUtcDay(date) : period === "week" ? startOfUtcWeek(date) : startOfUtcMonth(date);
  return start.toISOString().slice(0, 10);
}
function createTrendBuckets(period) {
  const count2 = period === "day" ? 7 : period === "week" ? 8 : 12;
  const now = /* @__PURE__ */ new Date();
  const start = period === "day" ? startOfUtcDay(now) : period === "week" ? startOfUtcWeek(now) : startOfUtcMonth(now);
  return Array.from({ length: count2 }, (_, offset) => {
    const date = new Date(start);
    if (period === "day")
      date.setUTCDate(date.getUTCDate() - (count2 - 1 - offset));
    else if (period === "week")
      date.setUTCDate(date.getUTCDate() - 7 * (count2 - 1 - offset));
    else date.setUTCMonth(date.getUTCMonth() - (count2 - 1 - offset));
    const label = period === "month" ? `${date.getUTCFullYear()}/${date.getUTCMonth() + 1}` : `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
    return {
      key: date.toISOString().slice(0, 10),
      label,
      focusMinutes: 0,
      answers: 0,
      correct: 0,
      accuracy: 0
    };
  });
}
async function getLearningTrend(userId, period) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const [sessions, records] = await Promise.all([
    db.select().from(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.userId, userId)),
    db.select().from(studyRecords).where((0, import_drizzle_orm.eq)(studyRecords.userId, userId))
  ]);
  const points = createTrendBuckets(period);
  const byKey = new Map(points.map((point) => [point.key, point]));
  for (const session of sessions.filter(
    (session2) => session2.source !== "timer"
  )) {
    const point = byKey.get(getTrendKey(session.completedAt, period));
    if (point) point.focusMinutes += session.focusSeconds / 60;
  }
  for (const record of records) {
    const point = byKey.get(getTrendKey(record.answeredAt, period));
    if (point) {
      point.answers += 1;
      if (record.isCorrect) point.correct += 1;
    }
  }
  return points.map(({ correct, ...point }) => ({
    ...point,
    focusMinutes: Math.round(point.focusMinutes * 10) / 10,
    accuracy: point.answers ? Math.round(correct / point.answers * 100) : 0
  }));
}
async function getManagementInsights(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  const profile = await getProfile(userId);
  if (account[0]?.role !== "admin" && profile?.profile.classroomRole !== "owner" && profile?.profile.classroomRole !== "teacher")
    throw new Error("GLOBAL_MANAGER_REQUIRED");
  const classroomFilter = account[0]?.role === "admin" ? void 0 : profile?.profile.classroomId;
  const [members, sessions, records, logs] = await Promise.all([
    db.select().from(studentProfiles),
    db.select().from(focusSessions),
    db.select().from(studyRecords),
    db.select({
      log: activityLogs,
      actorName: users.name,
      classroomName: classrooms.name
    }).from(activityLogs).leftJoin(users, (0, import_drizzle_orm.eq)(activityLogs.actorUserId, users.id)).leftJoin(classrooms, (0, import_drizzle_orm.eq)(activityLogs.classroomId, classrooms.id)).orderBy((0, import_drizzle_orm.desc)(activityLogs.createdAt)).limit(40)
  ]);
  const include = (classroomId) => classroomFilter === void 0 || classroomId === classroomFilter;
  const scopedMembers = members.filter(
    (member) => member.classroomRole === "student" && include(member.classroomId)
  );
  const scopedSessions = sessions.filter(
    (session) => include(session.classroomId)
  );
  const scopedRecords = records.filter((record) => include(record.classroomId));
  const totalFocusSeconds = scopedSessions.filter((session) => session.source !== "timer").reduce((sum, session) => sum + session.focusSeconds, 0);
  const correct = scopedRecords.filter((record) => record.isCorrect).length;
  return {
    memberCount: scopedMembers.length,
    totalFocusSeconds,
    answers: scopedRecords.length,
    retention: scopedRecords.length ? Math.round(correct / scopedRecords.length * 100) : 0,
    recentActivities: logs.filter(
      (row) => classroomFilter === void 0 ? true : row.log.classroomId !== null && include(row.log.classroomId)
    ).map((row) => ({
      id: row.log.id,
      category: row.log.category,
      action: row.log.action,
      details: row.log.details,
      createdAt: row.log.createdAt,
      actorName: row.actorName ?? "\u7BA1\u7406\u8005",
      classroomName: row.classroomName ?? "\u5168\u4F53"
    }))
  };
}
var japanDateKey = (value) => new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
}).format(value);
async function listSavedStudySets(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const [sets, books] = await Promise.all([
    db.select().from(savedStudySets).where((0, import_drizzle_orm.eq)(savedStudySets.userId, userId)).orderBy((0, import_drizzle_orm.desc)(savedStudySets.updatedAt)),
    listVisibleWordbooks(userId)
  ]);
  return sets.map((set) => {
    const book = books.find((item) => item.id === set.wordbookId);
    let extraWordIds = [];
    try {
      const parsed = set.extraWordIds ? JSON.parse(set.extraWordIds) : [];
      extraWordIds = Array.isArray(parsed) ? parsed.filter((id) => Number.isInteger(id) && id > 0) : [];
    } catch {
      extraWordIds = [];
    }
    return book ? {
      ...set,
      wordbookTitle: book.title,
      subject: book.subject,
      words: [
        ...book.words.slice(set.rangeStart - 1, set.rangeEnd),
        ...extraWordIds.map((id) => book.words.find((word) => word.id === id)).filter((word) => Boolean(word)).filter((word) => !book.words.slice(set.rangeStart - 1, set.rangeEnd).some((base) => base.id === word.id))
      ]
    } : null;
  }).filter((item) => Boolean(item));
}
async function saveStudySet(userId, input) {
  const books = await listVisibleWordbooks(userId);
  const book = books.find((item) => item.id === input.wordbookId);
  if (!book) throw new Error("WORD_BOOK_FORBIDDEN");
  if (input.rangeStart < 1 || input.rangeEnd < input.rangeStart || input.rangeEnd > book.words.length)
    throw new Error("STUDY_SET_RANGE_INVALID");
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  if (account[0]?.role !== "admin") {
    const ownedCount = (await db.select({ total: (0, import_drizzle_orm.count)(savedStudySets.id) }).from(savedStudySets).where((0, import_drizzle_orm.eq)(savedStudySets.userId, userId)))[0]?.total ?? 0;
    const entitlement = (await db.select({ extraDeckSlots: premiumEntitlements.extraDeckSlots }).from(premiumEntitlements).where((0, import_drizzle_orm.eq)(premiumEntitlements.userId, userId)).limit(1))[0];
    if (ownedCount >= 3 + (entitlement?.extraDeckSlots ?? 0)) throw new Error("STUDY_SET_LIMIT_REACHED");
  }
  const created = await db.insert(savedStudySets).values({
    userId,
    ...input,
    label: input.label.trim() || `${book.title} \u7B2C${input.rangeStart}\u301C${input.rangeEnd}\u8A9E`
  }).$returningId();
  return created[0];
}
async function sendNewsWordToStudySet(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const set = (await db.select().from(savedStudySets).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(savedStudySets.id, input.savedStudySetId), (0, import_drizzle_orm.eq)(savedStudySets.userId, userId))).limit(1))[0];
  if (!set) throw new Error("STUDY_SET_FORBIDDEN");
  const inserted = await addWordToWordbook(userId, { wordbookId: set.wordbookId, front: input.front, back: input.back, source: "manual" });
  let extraWordIds = [];
  try {
    const parsed = set.extraWordIds ? JSON.parse(set.extraWordIds) : [];
    extraWordIds = Array.isArray(parsed) ? parsed.filter((id) => Number.isInteger(id) && id > 0) : [];
  } catch {
    extraWordIds = [];
  }
  if (inserted.id) {
    extraWordIds = Array.from(/* @__PURE__ */ new Set([...extraWordIds, inserted.id]));
    await db.update(savedStudySets).set({ extraWordIds: JSON.stringify(extraWordIds) }).where((0, import_drizzle_orm.eq)(savedStudySets.id, set.id));
  }
  return { ...inserted, savedStudySetId: set.id };
}
async function deleteSavedStudySet(userId, savedStudySetId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.delete(savedStudySets).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(savedStudySets.id, savedStudySetId),
      (0, import_drizzle_orm.eq)(savedStudySets.userId, userId)
    )
  );
}
async function updateOwnDisplayName(userId, displayName) {
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const normalized = displayName.trim();
  if (!normalized || normalized.length > 80)
    throw new Error("DISPLAY_NAME_INVALID");
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.update(studentProfiles).set({ displayName: normalized }).where((0, import_drizzle_orm.eq)(studentProfiles.id, profile.profile.id));
  return { displayName: normalized };
}
async function uploadOwnAvatar(userId, dataUrl) {
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("PROFILE_IMAGE_INVALID");
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 3e6)
    throw new Error("PROFILE_IMAGE_INVALID");
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const uploaded = await storagePut(
    `profiles/${profile.profile.id}/avatar.${extension}`,
    buffer,
    contentType
  );
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.update(studentProfiles).set({ avatarUrl: uploaded.url }).where((0, import_drizzle_orm.eq)(studentProfiles.id, profile.profile.id));
  return { avatarUrl: uploaded.url };
}
async function listVocabularyWordNotes(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  return db.select({
    wordId: vocabularyWordNotes.wordId,
    note: vocabularyWordNotes.note,
    updatedAt: vocabularyWordNotes.updatedAt
  }).from(vocabularyWordNotes).where((0, import_drizzle_orm.eq)(vocabularyWordNotes.userId, userId));
}
async function saveVocabularyWordNote(userId, wordId, note) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const visibleBooks = await listVisibleWordbooks(userId);
  if (!visibleBooks.some((book) => book.words.some((word) => word.id === wordId)))
    throw new Error("WORD_BOOK_FORBIDDEN");
  const normalized = note.trim();
  if (!normalized) {
    await db.delete(vocabularyWordNotes).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(vocabularyWordNotes.userId, userId),
        (0, import_drizzle_orm.eq)(vocabularyWordNotes.wordId, wordId)
      )
    );
    return { wordId, note: "" };
  }
  await db.insert(vocabularyWordNotes).values({ userId, wordId, note: normalized }).onDuplicateKeyUpdate({ set: { note: normalized, updatedAt: /* @__PURE__ */ new Date() } });
  return { wordId, note: normalized };
}
async function listClassroomOnlineStatus(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const viewer = await getProfile(userId);
  if (!viewer) throw new Error("CLASSROOM_REQUIRED");
  const now = /* @__PURE__ */ new Date();
  const todayKey = japanDateKey(now);
  const todayStart = /* @__PURE__ */ new Date(`${todayKey}T00:00:00+09:00`);
  const [members, sessions, focusRows, answerRows] = await Promise.all([
    db.select({
      id: studentProfiles.id,
      userId: studentProfiles.userId,
      displayName: studentProfiles.displayName,
      avatarUrl: studentProfiles.avatarUrl,
      classroomRole: studentProfiles.classroomRole
    }).from(studentProfiles).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(studentProfiles.classroomId, viewer.profile.classroomId),
        (0, import_drizzle_orm.ne)(studentProfiles.classroomRole, "teacher"),
        (0, import_drizzle_orm.ne)(studentProfiles.classroomRole, "owner")
      )
    ),
    db.select({
      userId: pinSessions.userId,
      lastSeenAt: pinSessions.lastSeenAt
    }).from(pinSessions).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(pinSessions.classroomId, viewer.profile.classroomId),
        (0, import_drizzle_orm.isNull)(pinSessions.revokedAt),
        (0, import_drizzle_orm.gt)(pinSessions.expiresAt, now)
      )
    ),
    db.select({
      userId: focusSessions.userId,
      focusSeconds: focusSessions.focusSeconds,
      source: focusSessions.source
    }).from(focusSessions).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(focusSessions.classroomId, viewer.profile.classroomId),
        (0, import_drizzle_orm.gte)(focusSessions.completedAt, todayStart)
      )
    ),
    db.select({
      userId: studyRecords.userId,
      wordId: studyRecords.wordId,
      practiceRating: studyRecords.practiceRating
    }).from(studyRecords).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(studyRecords.classroomId, viewer.profile.classroomId),
        (0, import_drizzle_orm.gte)(studyRecords.answeredAt, todayStart),
        (0, import_drizzle_orm.isNotNull)(studyRecords.wordId)
      )
    )
  ]);
  const lastSeenByUser = /* @__PURE__ */ new Map();
  for (const session of sessions) {
    const previous = lastSeenByUser.get(session.userId);
    if (!previous || session.lastSeenAt > previous)
      lastSeenByUser.set(session.userId, session.lastSeenAt);
  }
  const focusByUser = /* @__PURE__ */ new Map();
  for (const session of focusRows.filter((session2) => session2.source !== "timer"))
    focusByUser.set(
      session.userId,
      (focusByUser.get(session.userId) ?? 0) + session.focusSeconds
    );
  const masteredByUser = /* @__PURE__ */ new Map();
  for (const record of answerRows)
    if (record.wordId !== null && (record.practiceRating === "known" || record.practiceRating === "instant")) {
      const ids = masteredByUser.get(record.userId) ?? /* @__PURE__ */ new Set();
      ids.add(record.wordId);
      masteredByUser.set(record.userId, ids);
    }
  const rows = await Promise.all(
    members.map(async (member) => {
      const lastSeenAt = lastSeenByUser.get(member.userId) ?? null;
      const monster = await getMonsterDashboard(member.userId);
      return {
        profileId: member.id,
        userId: member.userId,
        displayName: member.displayName,
        avatarUrl: member.avatarUrl,
        classroomRole: member.classroomRole,
        isSelf: member.userId === userId,
        online: Boolean(
          lastSeenAt && now.getTime() - lastSeenAt.getTime() <= 9e4
        ),
        lastSeenAt,
        todayFocusSeconds: focusByUser.get(member.userId) ?? 0,
        todayMasteredWords: masteredByUser.get(member.userId)?.size ?? 0,
        monster: {
          eggNumber: monster.active.eggNumber,
          stage: monster.active.progression.stage
        }
      };
    })
  );
  return {
    classroom: { id: viewer.classroom.id, name: viewer.classroom.name },
    members: rows.sort(
      (left, right) => Number(right.online) - Number(left.online) || (right.lastSeenAt?.getTime() ?? 0) - (left.lastSeenAt?.getTime() ?? 0)
    )
  };
}
async function getCalendarDashboard(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  const [sessions, records, events, restored] = await Promise.all([
    db.select().from(focusSessions).where((0, import_drizzle_orm.eq)(focusSessions.userId, userId)),
    db.select().from(studyRecords).where((0, import_drizzle_orm.eq)(studyRecords.userId, userId)),
    listVisibleCalendarEvents(userId),
    db.select().from(revivalDays).where((0, import_drizzle_orm.eq)(revivalDays.userId, userId))
  ]);
  const monthKey = japanDateKey(/* @__PURE__ */ new Date()).slice(0, 7);
  const latestTicketMonth = profile.profile.updatedAt ? japanDateKey(profile.profile.updatedAt).slice(0, 7) : monthKey;
  if (latestTicketMonth !== monthKey) {
    await db.update(studentProfiles).set({ revivalTickets: 5 }).where((0, import_drizzle_orm.eq)(studentProfiles.id, profile.profile.id));
    profile.profile.revivalTickets = 5;
  }
  const days = /* @__PURE__ */ new Map();
  for (const session of sessions.filter(
    (session2) => session2.source !== "timer"
  )) {
    const key = japanDateKey(session.completedAt);
    const day = days.get(key) ?? { focusSeconds: 0, answers: 0, events: [] };
    day.focusSeconds += session.focusSeconds;
    days.set(key, day);
  }
  for (const record of records) {
    const key = japanDateKey(record.answeredAt);
    const day = days.get(key) ?? { focusSeconds: 0, answers: 0, events: [] };
    day.answers += 1;
    days.set(key, day);
  }
  for (const event of events) {
    const key = japanDateKey(event.startsAt);
    const day = days.get(key) ?? { focusSeconds: 0, answers: 0, events: [] };
    day.events.push({
      id: event.id,
      title: event.title,
      startsAt: event.startsAt,
      endsAt: event.endsAt
    });
    days.set(key, day);
  }
  for (const restoredDay of restored) {
    if (!days.has(restoredDay.dateKey))
      days.set(restoredDay.dateKey, {
        focusSeconds: 0,
        answers: 0,
        events: []
      });
  }
  const restoredKeys = new Set(
    restored.map((item) => item.dateKey)
  );
  return {
    days: Array.from(days, ([dateKey, value]) => ({
      dateKey,
      ...value,
      revived: restoredKeys.has(dateKey)
    })),
    revivalTickets: profile.profile.revivalTickets,
    futureEvents: events.filter((event) => event.startsAt >= /* @__PURE__ */ new Date()).sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
  };
}
async function useRevivalTicket(userId, dateKey) {
  const profile = await getProfile(userId);
  if (!profile) throw new Error("CLASSROOM_REQUIRED");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey))
    throw new Error("REVIVAL_DATE_INVALID");
  if (profile.profile.revivalTickets < 1)
    throw new Error("REVIVAL_TICKET_EMPTY");
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.insert(revivalDays).values({ userId, dateKey });
  await db.update(studentProfiles).set({ revivalTickets: profile.profile.revivalTickets - 1 }).where((0, import_drizzle_orm.eq)(studentProfiles.id, profile.profile.id));
}
async function resetRevivalTickets(actorUserId, profileId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const target = await db.select().from(studentProfiles).where((0, import_drizzle_orm.eq)(studentProfiles.id, profileId)).limit(1);
  if (!target[0]) throw new Error("PROFILE_NOT_FOUND");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, actorUserId)).limit(1);
  const membership = await getProfile(actorUserId);
  const permissionInput = {
    siteRole: account[0]?.role,
    classroomRole: membership?.profile.classroomRole,
    actorClassroomId: membership?.profile.classroomId,
    targetClassroomId: target[0].classroomId
  };
  if (!membership && account[0]?.role !== "admin")
    throw new Error("CLASSROOM_REQUIRED");
  if (!canManageClassroom(permissionInput))
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  await db.update(studentProfiles).set({ revivalTickets: 5 }).where((0, import_drizzle_orm.eq)(studentProfiles.id, profileId));
  await writeActivity({
    actorUserId,
    classroomId: target[0].classroomId,
    category: "member",
    action: "revival_tickets.reset",
    details: `profile:${profileId}`
  });
  return { revivalTickets: 5 };
}
var NOTIFICATION_TIME_ZONE = "Asia/Tokyo";
var NOTIFICATION_TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
function isWithinSmartNotificationWindow(date, startTime, endTime, timeZone = NOTIFICATION_TIME_ZONE) {
  if (!NOTIFICATION_TIME_PATTERN.test(startTime) || !NOTIFICATION_TIME_PATTERN.test(endTime))
    return false;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(date);
  const rawHour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const current = hour * 60 + minute;
  const parse = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  const start = parse(startTime);
  const end = parse(endTime);
  if (start === end) return true;
  return start < end ? current >= start && current < end : current >= start || current < end;
}
async function getSmartNotificationSettings(userId) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(smartNotificationSettings).where((0, import_drizzle_orm.eq)(smartNotificationSettings.userId, userId)).limit(1);
  return rows[0] ?? null;
}
async function saveSmartNotificationSettings(userId, input) {
  if (input.startTime !== void 0 && !NOTIFICATION_TIME_PATTERN.test(input.startTime))
    throw new Error("SMART_NOTIFICATION_TIME_INVALID");
  if (input.endTime !== void 0 && !NOTIFICATION_TIME_PATTERN.test(input.endTime))
    throw new Error("SMART_NOTIFICATION_TIME_INVALID");
  const visibleBooks = await listVisibleWordbooks(userId);
  if (!visibleBooks.some((book) => book.id === input.wordbookId))
    throw new Error("SMART_NOTIFICATION_WORDBOOK_FORBIDDEN");
  const existing = await getSmartNotificationSettings(userId);
  const startTime = input.startTime ?? existing?.startTime ?? "08:00";
  const endTime = input.endTime ?? existing?.endTime ?? "21:00";
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const nextNotifyAt = input.enabled ? existing?.enabled && existing.nextNotifyAt ? existing.nextNotifyAt : new Date(Date.now() + 60 * 60 * 1e3) : null;
  const values = {
    userId,
    wordbookId: input.wordbookId,
    direction: input.direction,
    startTime,
    endTime,
    enabled: input.enabled,
    nextNotifyAt
  };
  await db.insert(smartNotificationSettings).values(values).onDuplicateKeyUpdate({
    set: {
      wordbookId: input.wordbookId,
      direction: input.direction,
      startTime,
      endTime,
      enabled: input.enabled,
      nextNotifyAt,
      updatedAt: /* @__PURE__ */ new Date()
    }
  });
  return getSmartNotificationSettings(userId);
}
async function saveSmartNotificationSubscription(userId, subscription) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.insert(smartNotificationSubscriptions).values({
    userId,
    endpoint: subscription.endpoint,
    subscriptionJson: JSON.stringify(subscription)
  }).onDuplicateKeyUpdate({
    set: {
      userId,
      subscriptionJson: JSON.stringify(subscription),
      updatedAt: /* @__PURE__ */ new Date()
    }
  });
  return { success: true };
}
async function setSmartNotificationTaskUid(userId, taskUid) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.update(smartNotificationSettings).set({ scheduleCronTaskUid: taskUid, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm.eq)(smartNotificationSettings.userId, userId));
}
async function sendSmartNotificationForSettings(settings, options = {}) {
  const db = await getDb();
  if (!db) return { sent: 0, skipped: "database" };
  if (!settings.enabled) return { sent: 0, skipped: "disabled" };
  if (!options.ignoreTimeWindow && !isWithinSmartNotificationWindow(
    /* @__PURE__ */ new Date(),
    settings.startTime,
    settings.endTime
  ))
    return { sent: 0, skipped: "outside_hours" };
  const books = await listVisibleWordbooks(settings.userId);
  const book = books.find((item) => item.id === settings.wordbookId);
  if (!book || !book.words.length)
    return { sent: 0, skipped: "empty" };
  const subscriptions = await db.select().from(smartNotificationSubscriptions).where((0, import_drizzle_orm.eq)(smartNotificationSubscriptions.userId, settings.userId));
  if (!subscriptions.length)
    return {
      sent: 0,
      skipped: "no_subscription",
      wordId: book.words[0]?.id
    };
  const word = book.words[Math.floor(Math.random() * book.words.length)];
  try {
    import_web_push.default.setVapidDetails(
      ENV.vapidSubject,
      ENV.vapidPublicKey,
      ENV.vapidPrivateKey
    );
  } catch (error) {
    console.error("[SmartNotification] VAPID configuration failed", error);
    return { sent: 0, skipped: "configuration", wordId: word.id };
  }
  const payload = JSON.stringify({
    title: `Worbit\uFF5C${book.title}`,
    body: settings.direction === "question" ? word.front : word.back,
    answer: settings.direction === "question" ? word.back : word.front,
    direction: settings.direction,
    wordId: word.id,
    tag: `smart-${word.id}`
  });
  let sent = 0;
  let failed = 0;
  for (const subscription of subscriptions) {
    try {
      await import_web_push.default.sendNotification(
        JSON.parse(subscription.subscriptionJson),
        payload
      );
      sent += 1;
    } catch (error) {
      failed += 1;
      const statusCode = error.statusCode;
      if (statusCode === 404 || statusCode === 410)
        await db.delete(smartNotificationSubscriptions).where((0, import_drizzle_orm.eq)(smartNotificationSubscriptions.id, subscription.id));
      else
        console.warn("[SmartNotification] send failed", { statusCode, error });
    }
  }
  console.info("[SmartNotification] delivery", {
    userId: settings.userId,
    wordId: word.id,
    sent,
    failed,
    subscriptions: subscriptions.length
  });
  if (!sent)
    return { sent: 0, skipped: "delivery_failed", wordId: word.id };
  return { sent, wordId: word.id };
}
async function sendSmartNotificationNow(userId) {
  const settings = await getSmartNotificationSettings(userId);
  if (!settings) return { sent: 0, skipped: "not_found" };
  return sendSmartNotificationForSettings(settings, { ignoreTimeWindow: true });
}
function tokyoParts(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: NOTIFICATION_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(date);
  const value = (type) => parts.find((part) => part.type === type)?.value ?? "0";
  return {
    dateKey: `${value("year")}-${value("month")}-${value("day")}`,
    hour: Number(value("hour")) % 24,
    minute: Number(value("minute"))
  };
}
function tokyoDateTimeToUtc(dateKey, time) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour - 9, minute));
}
function nextSmartNotificationWindowStart(now, startTime) {
  const current = tokyoParts(now);
  const today = tokyoDateTimeToUtc(current.dateKey, startTime);
  return today.getTime() > now.getTime() ? today : new Date(today.getTime() + 24 * 60 * 60 * 1e3);
}
async function processSmartNotificationsCron(now = /* @__PURE__ */ new Date()) {
  const db = await getDb();
  if (!db)
    return { processed: 0, sent: 0, skipped: 0, error: "database" };
  const due = await db.select().from(smartNotificationSettings).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(smartNotificationSettings.enabled, true),
      (0, import_drizzle_orm.isNotNull)(smartNotificationSettings.nextNotifyAt),
      (0, import_drizzle_orm.lte)(smartNotificationSettings.nextNotifyAt, now)
    )
  );
  let sent = 0;
  let skipped = 0;
  for (const settings of due) {
    const withinWindow = isWithinSmartNotificationWindow(
      now,
      settings.startTime,
      settings.endTime
    );
    const nextNotifyAt = withinWindow ? new Date(now.getTime() + 60 * 60 * 1e3) : nextSmartNotificationWindowStart(now, settings.startTime);
    await db.update(smartNotificationSettings).set({ nextNotifyAt, updatedAt: /* @__PURE__ */ new Date() }).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(smartNotificationSettings.id, settings.id),
        (0, import_drizzle_orm.eq)(smartNotificationSettings.enabled, true),
        (0, import_drizzle_orm.lte)(smartNotificationSettings.nextNotifyAt, now)
      )
    );
    if (!withinWindow) {
      skipped += 1;
      continue;
    }
    const result = await sendSmartNotificationForSettings(settings);
    sent += result.sent;
    if (!result.sent) skipped += 1;
  }
  return { processed: due.length, sent, skipped };
}
async function getMarketCoinWallet(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = (await db.select({ marketCoins: users.marketCoins }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1))[0];
  if (!account) throw new Error("PROFILE_NOT_FOUND");
  return { balance: account.marketCoins };
}
async function getInviteSiteUrl() {
  const db = await getDb();
  if (!db) return null;
  const row = (await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, INVITE_SITE_URL_SETTING_KEY)).limit(1))[0];
  return row?.value?.trim() || null;
}
async function setInviteSiteUrl(userId, value) {
  const db = await assertSiteAdmin(userId);
  const url = value.trim();
  if (!/^https?:\/\/[^\s]+$/i.test(url)) throw new Error("INVITE_SITE_URL_INVALID");
  const existing = (await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, INVITE_SITE_URL_SETTING_KEY)).limit(1))[0];
  if (existing) await db.update(siteSettings).set({ value: url }).where((0, import_drizzle_orm.eq)(siteSettings.key, INVITE_SITE_URL_SETTING_KEY));
  else await db.insert(siteSettings).values({ key: INVITE_SITE_URL_SETTING_KEY, value: url });
  return { url };
}
function makeInviteCode() {
  return `SV-${(0, import_node_crypto4.randomUUID)().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
}
async function createInviteCode(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const now = /* @__PURE__ */ new Date();
  const existing = (await db.select({ code: inviteCodes.code, expiresAt: inviteCodes.expiresAt, maxUses: inviteCodes.maxUses }).from(inviteCodes).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(inviteCodes.inviterUserId, userId), (0, import_drizzle_orm.gt)(inviteCodes.expiresAt, now), (0, import_drizzle_orm.lt)(inviteCodes.useCount, inviteCodes.maxUses))).orderBy((0, import_drizzle_orm.desc)(inviteCodes.createdAt)).limit(1))[0];
  if (existing) return existing;
  const code = makeInviteCode();
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1e3);
  await db.insert(inviteCodes).values({ code, inviterUserId: userId, expiresAt, maxUses: 3, useCount: 0 });
  return { code, expiresAt, maxUses: 3 };
}
async function getCurrentInviteCode(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const now = /* @__PURE__ */ new Date();
  return (await db.select({ code: inviteCodes.code, expiresAt: inviteCodes.expiresAt, maxUses: inviteCodes.maxUses }).from(inviteCodes).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(inviteCodes.inviterUserId, userId), (0, import_drizzle_orm.gt)(inviteCodes.expiresAt, now), (0, import_drizzle_orm.lt)(inviteCodes.useCount, inviteCodes.maxUses))).orderBy((0, import_drizzle_orm.desc)(inviteCodes.createdAt)).limit(1))[0] ?? null;
}
async function redeemInviteCode(inviteeUserId, rawCode) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const code = rawCode.trim().toUpperCase();
  if (!/^SV-[A-Z0-9]{10}$/.test(code)) throw new Error("INVITE_CODE_INVALID");
  const now = /* @__PURE__ */ new Date();
  let inviterUserId = 0;
  await db.transaction(async (tx) => {
    const invite = (await tx.select().from(inviteCodes).where((0, import_drizzle_orm.eq)(inviteCodes.code, code)).limit(1))[0];
    if (!invite || invite.expiresAt <= now || invite.useCount >= invite.maxUses) throw new Error("INVITE_CODE_EXPIRED_OR_FULL");
    if (invite.inviterUserId === inviteeUserId) throw new Error("INVITE_SELF_REDEEM");
    const already = (await tx.select({ id: inviteRedemptions.id }).from(inviteRedemptions).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(inviteRedemptions.inviteCodeId, invite.id), (0, import_drizzle_orm.eq)(inviteRedemptions.inviteeUserId, inviteeUserId))).limit(1))[0];
    if (already) throw new Error("INVITE_ALREADY_REDEEMED");
    const updated = await tx.update(inviteCodes).set({ useCount: import_drizzle_orm.sql`${inviteCodes.useCount} + 1` }).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(inviteCodes.id, invite.id), (0, import_drizzle_orm.lt)(inviteCodes.useCount, invite.maxUses), (0, import_drizzle_orm.gt)(inviteCodes.expiresAt, now)));
    if (Number(updated.affectedRows ?? 1) === 0) throw new Error("INVITE_CODE_EXPIRED_OR_FULL");
    await tx.insert(inviteRedemptions).values({ inviteCodeId: invite.id, inviterUserId: invite.inviterUserId, inviteeUserId });
    inviterUserId = invite.inviterUserId;
    const inviterUntil = (await tx.select({ premiumUntil: premiumEntitlements.premiumUntil }).from(premiumEntitlements).where((0, import_drizzle_orm.eq)(premiumEntitlements.userId, inviterUserId)).limit(1))[0]?.premiumUntil;
    const inviteeUntil = (await tx.select({ premiumUntil: premiumEntitlements.premiumUntil }).from(premiumEntitlements).where((0, import_drizzle_orm.eq)(premiumEntitlements.userId, inviteeUserId)).limit(1))[0]?.premiumUntil;
    const inviterStart = inviterUntil && inviterUntil > now ? inviterUntil : now;
    const inviteeStart = inviteeUntil && inviteeUntil > now ? inviteeUntil : now;
    const inviterPremiumUntil = new Date(inviterStart.getTime() + 3 * 864e5);
    const inviteePremiumUntil = new Date(inviteeStart.getTime() + 3 * 864e5);
    for (const [targetUserId, premiumUntil] of [[inviterUserId, inviterPremiumUntil], [inviteeUserId, inviteePremiumUntil]]) {
      const current = (await tx.select({ userId: premiumEntitlements.userId }).from(premiumEntitlements).where((0, import_drizzle_orm.eq)(premiumEntitlements.userId, targetUserId)).limit(1))[0];
      if (current) await tx.update(premiumEntitlements).set({ premiumUntil, aiScanUntil: premiumUntil, cancellationRequestedAt: null }).where((0, import_drizzle_orm.eq)(premiumEntitlements.userId, targetUserId));
      else await tx.insert(premiumEntitlements).values({ userId: targetUserId, premiumUntil, aiScanUntil: premiumUntil, extraDeckSlots: 0, cancellationRequestedAt: null });
      await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + 200` }).where((0, import_drizzle_orm.eq)(users.id, targetUserId));
      await tx.insert(marketCoinTransactions).values({ userId: targetUserId, counterpartyUserId: targetUserId === inviterUserId ? inviteeUserId : inviterUserId, marketItemId: null, amount: 200, type: "admin_grant", referenceKey: `invite:${invite.id}:${targetUserId}` });
      await tx.insert(announcements).values({ classroomId: null, targetUserId, authorUserId: inviterUserId, visibility: "global", title: "\u62DB\u5F85\u304C\u6210\u7ACB\u3057\u307E\u3057\u305F", body: "\u53CB\u9054\u62DB\u5F85\u304C\u6210\u7ACB\u3057\u307E\u3057\u305F\u3002200\u30B3\u30A4\u30F3\u3068\u30D7\u30EC\u30DF\u30A2\u30E03\u65E5\u9593\u3092\u53D7\u3051\u53D6\u308A\u307E\u3057\u305F\u3002", grantCoins: 0 });
    }
  });
  return { success: true, inviterUserId };
}
function studyQuestPeriod(now = /* @__PURE__ */ new Date()) {
  const tokyo = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
  const day = tokyo.getDay();
  const hour = tokyo.getHours();
  const monday = new Date(tokyo);
  monday.setDate(tokyo.getDate() - (day + 6) % 7);
  if (day === 0 && hour >= 18) monday.setDate(monday.getDate() + 7);
  const periodKey = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;
  const start = /* @__PURE__ */ new Date(`${periodKey}T18:00:00+09:00`);
  const end = new Date(start.getTime() + 6 * 864e5);
  const waiting = now < start;
  return { periodKey, start, end, waiting };
}
function createStudyQuestBatches(members, random = Math.random) {
  const shuffled = [...members];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  const batches = [];
  for (let offset = 0; offset < shuffled.length; offset += 4) {
    batches.push(shuffled.slice(offset, offset + 4));
  }
  return batches;
}
async function finalizeStudyQuestWaiting(tx, periodKey) {
  const waiting = await tx.select({ id: studyQuestParticipants.id }).from(studyQuestParticipants).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(studyQuestParticipants.periodKey, periodKey),
      (0, import_drizzle_orm.eq)(studyQuestParticipants.groupId, 0)
    )
  );
  if (!waiting.length) return;
  for (const members of createStudyQuestBatches(waiting)) {
    const created = await tx.insert(studyQuestGroups).values({ periodKey }).$returningId();
    const groupId = created[0]?.id;
    if (!groupId) throw new Error("STUDY_QUEST_GROUP_CREATE_FAILED");
    for (let index = 0; index < 4; index += 1) {
      const member = members[index];
      if (member) {
        await tx.update(studyQuestParticipants).set({ groupId, slot: index, isBot: false }).where((0, import_drizzle_orm.eq)(studyQuestParticipants.id, member.id));
      } else {
        await tx.insert(studyQuestParticipants).values({ groupId, periodKey, userId: null, slot: index, isBot: true });
      }
    }
  }
}
async function joinStudyQuest(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const period = studyQuestPeriod();
  if (!period.waiting) throw new Error("STUDY_QUEST_JOIN_CLOSED");
  await db.transaction(async (tx) => {
    const existing = await tx.select().from(studyQuestParticipants).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(studyQuestParticipants.periodKey, period.periodKey), (0, import_drizzle_orm.eq)(studyQuestParticipants.userId, userId))).limit(1);
    if (existing[0]) return;
    await tx.insert(studyQuestParticipants).values({ groupId: 0, periodKey: period.periodKey, userId, slot: userId, isBot: false });
  });
  return getStudyQuestStatus(userId);
}
async function getStudyQuestStatus(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const period = studyQuestPeriod();
  if (!period.waiting) await db.transaction(async (tx) => finalizeStudyQuestWaiting(tx, period.periodKey));
  const own = await db.select().from(studyQuestParticipants).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(studyQuestParticipants.periodKey, period.periodKey), (0, import_drizzle_orm.eq)(studyQuestParticipants.userId, userId))).limit(1);
  if (period.waiting || !own[0] || own[0].groupId === 0) return { periodKey: period.periodKey, phase: "waiting", joined: Boolean(own[0]), participants: [] };
  const rows = await db.select().from(studyQuestParticipants).where((0, import_drizzle_orm.eq)(studyQuestParticipants.groupId, own[0].groupId));
  const userIds = rows.flatMap((row) => row.userId ? [row.userId] : []);
  const accounts = userIds.length ? await db.select({ id: users.id, name: users.name }).from(users).where((0, import_drizzle_orm.inArray)(users.id, userIds)) : [];
  const names = new Map(accounts.map((account) => [account.id, account.name || "\u5B66\u7FD2\u8005"]));
  const participants = await Promise.all(rows.map(async (row) => {
    let seconds = 0;
    if (!row.isBot && row.userId) {
      const totals = await db.select({
        seconds: import_drizzle_orm.sql`coalesce(sum(${focusSessions.focusSeconds}), 0)`
      }).from(focusSessions).where(
        (0, import_drizzle_orm.and)(
          (0, import_drizzle_orm.eq)(focusSessions.userId, row.userId),
          // StudyQuestへの参加前に行った学習は、このグループの記録に含めない。
          // joinedAtを0分の起点にすることで、参加直後から集計を開始する。
          (0, import_drizzle_orm.gte)(focusSessions.completedAt, row.joinedAt),
          (0, import_drizzle_orm.lt)(focusSessions.completedAt, period.end)
        )
      );
      seconds = Number(totals[0]?.seconds ?? 0);
    }
    const minutes = row.isBot ? Math.max(15, Math.min(90, Math.floor((Date.now() - period.start.getTime()) / 864e5 + 1) * 15)) : Math.floor(seconds / 60);
    return { userId: row.userId, name: row.isBot ? `\u30E1\u30F3\u30D0\u30FC${String.fromCharCode(65 + row.slot)}` : names.get(row.userId) ?? "\u5B66\u7FD2\u8005", minutes, isBot: row.isBot, slot: row.slot };
  }));
  return { periodKey: period.periodKey, phase: "active", joined: true, participants };
}
async function claimGroupReward(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const rewardByRank = { 1: 50, 2: 30, 3: 10 };
  const amount = rewardByRank[input.rank];
  if (!amount) throw new Error("GROUP_REWARD_NOT_AVAILABLE");
  const periodKey = input.periodKey.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(periodKey))
    throw new Error("GROUP_PERIOD_INVALID");
  const referenceKey = `group-reward:${userId}:${periodKey}`;
  const existing = (await db.select().from(marketCoinTransactions).where((0, import_drizzle_orm.eq)(marketCoinTransactions.referenceKey, referenceKey)).limit(1))[0];
  if (existing)
    return {
      alreadyClaimed: true,
      amount: existing.amount,
      balance: (await getMarketCoinWallet(userId)).balance
    };
  await db.transaction(async (tx) => {
    await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + ${amount}` }).where((0, import_drizzle_orm.eq)(users.id, userId));
    await tx.insert(marketCoinTransactions).values({
      userId,
      counterpartyUserId: null,
      marketItemId: null,
      amount,
      type: "welcome",
      referenceKey
    });
  });
  return {
    alreadyClaimed: false,
    amount,
    balance: (await getMarketCoinWallet(userId)).balance
  };
}
async function listMarketCoinTransactions(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const rows = await db.select({
    transaction: marketCoinTransactions,
    itemName: marketItems.name,
    counterpartyName: users.name
  }).from(marketCoinTransactions).leftJoin(
    marketItems,
    (0, import_drizzle_orm.eq)(marketCoinTransactions.marketItemId, marketItems.id)
  ).leftJoin(users, (0, import_drizzle_orm.eq)(marketCoinTransactions.counterpartyUserId, users.id)).where((0, import_drizzle_orm.eq)(marketCoinTransactions.userId, userId)).orderBy(
    (0, import_drizzle_orm.desc)(marketCoinTransactions.createdAt),
    (0, import_drizzle_orm.desc)(marketCoinTransactions.id)
  ).limit(200);
  return rows.map(({ transaction, itemName, counterpartyName }) => ({
    ...transaction,
    itemName: itemName ?? null,
    counterpartyName: counterpartyName ?? null,
    direction: transaction.amount >= 0 ? "earned" : "spent",
    label: transaction.type === "welcome" ? transaction.referenceKey.startsWith("group-reward:") ? "StudyQuest\u9806\u4F4D\u5831\u916C" : "\u521D\u56DE\u30ED\u30B0\u30A4\u30F3\u5831\u916C" : transaction.type === "market_sale" ? `\u6559\u6750\u306E\u8CA9\u58F2\uFF1A${itemName ?? "\u30DE\u30FC\u30B1\u30C3\u30C8\u6559\u6750"}` : transaction.type === "market_purchase" ? `\u6559\u6750\u306E\u8CFC\u5165\uFF1A${itemName ?? "\u30DE\u30FC\u30B1\u30C3\u30C8\u6559\u6750"}` : transaction.type === "coin_transfer_send" ? `${counterpartyName ?? "\u76F8\u624B"}\u3078\u9001\u91D1` : `${counterpartyName ?? "\u76F8\u624B"}\u304B\u3089\u53D7\u53D6`
  }));
}
var COIN_TRANSFER_TTL_MS = 1e3 * 60 * 10;
function coinTransferToken() {
  return (0, import_node_crypto4.randomUUID)().replace(/-/g, "");
}
async function readCoinTransfer(db, token) {
  return (await db.select({ transfer: marketCoinTransfers, senderName: users.name }).from(marketCoinTransfers).innerJoin(users, (0, import_drizzle_orm.eq)(marketCoinTransfers.senderUserId, users.id)).where((0, import_drizzle_orm.eq)(marketCoinTransfers.token, token)).limit(1))[0];
}
function normalizeCoinTransfer(record) {
  if (!record) throw new Error("COIN_TRANSFER_NOT_FOUND");
  return {
    ...record.transfer,
    senderName: record.senderName ?? "Worbit\u5229\u7528\u8005",
    isExpired: record.transfer.expiresAt.getTime() <= Date.now()
  };
}
async function createCoinTransferRequest(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const token = coinTransferToken();
  const expiresAt = new Date(Date.now() + COIN_TRANSFER_TTL_MS);
  await db.insert(marketCoinTransfers).values({ token, senderUserId: userId, expiresAt, status: "pending" });
  return { token, expiresAt };
}
async function getCoinTransferRequest(userId, token) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const transfer = normalizeCoinTransfer(await readCoinTransfer(db, token));
  if (transfer.status === "pending" && transfer.isExpired) {
    await db.update(marketCoinTransfers).set({ status: "expired" }).where((0, import_drizzle_orm.eq)(marketCoinTransfers.id, transfer.id));
    return { ...transfer, status: "expired" };
  }
  if (transfer.senderUserId !== userId && transfer.recipientUserId !== null && transfer.recipientUserId !== userId)
    throw new Error("COIN_TRANSFER_FORBIDDEN");
  const recipient = transfer.recipientUserId ? await db.select({ name: users.name }).from(users).where((0, import_drizzle_orm.eq)(users.id, transfer.recipientUserId)).limit(1) : [];
  return { ...transfer, recipientName: recipient[0]?.name ?? null };
}
async function confirmCoinTransferRecipient(userId, token) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const transfer = normalizeCoinTransfer(await readCoinTransfer(db, token));
  if (transfer.isExpired || transfer.status === "expired") {
    await db.update(marketCoinTransfers).set({ status: "expired" }).where((0, import_drizzle_orm.eq)(marketCoinTransfers.id, transfer.id));
    throw new Error("COIN_TRANSFER_EXPIRED");
  }
  if (transfer.senderUserId === userId)
    throw new Error("COIN_TRANSFER_SELF_FORBIDDEN");
  if (transfer.status !== "pending" && transfer.recipientUserId !== userId)
    throw new Error("COIN_TRANSFER_ALREADY_CLAIMED");
  if (transfer.status === "completed")
    throw new Error("COIN_TRANSFER_COMPLETED");
  if (transfer.status === "pending")
    await db.update(marketCoinTransfers).set({ recipientUserId: userId, status: "recipient_confirmed" }).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(marketCoinTransfers.id, transfer.id),
        (0, import_drizzle_orm.eq)(marketCoinTransfers.status, "pending")
      )
    );
  const confirmed = normalizeCoinTransfer(await readCoinTransfer(db, token));
  if (confirmed.recipientUserId !== userId)
    throw new Error("COIN_TRANSFER_ALREADY_CLAIMED");
  return {
    ...confirmed,
    recipientName: (await db.select({ name: users.name }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1))[0]?.name ?? null
  };
}
async function completeCoinTransfer(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const result = await db.transaction(async (tx) => {
    const record = normalizeCoinTransfer(
      await readCoinTransfer(tx, input.token)
    );
    if (record.senderUserId !== userId)
      throw new Error("COIN_TRANSFER_FORBIDDEN");
    if (record.isExpired || record.status === "expired") {
      await tx.update(marketCoinTransfers).set({ status: "expired" }).where((0, import_drizzle_orm.eq)(marketCoinTransfers.id, record.id));
      throw new Error("COIN_TRANSFER_EXPIRED");
    }
    if (record.status === "completed")
      throw new Error("COIN_TRANSFER_COMPLETED");
    if (record.status !== "recipient_confirmed" || !record.recipientUserId)
      throw new Error("COIN_TRANSFER_RECIPIENT_REQUIRED");
    const debit = await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} - ${input.amount}` }).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(users.id, userId), (0, import_drizzle_orm.gte)(users.marketCoins, input.amount)));
    const affectedRows = Array.isArray(debit) ? Number(
      debit[0]?.affectedRows ?? 0
    ) : 0;
    if (affectedRows !== 1) throw new Error("MARKET_INSUFFICIENT_COINS");
    await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + ${input.amount}` }).where((0, import_drizzle_orm.eq)(users.id, record.recipientUserId));
    await tx.insert(marketCoinTransactions).values([
      {
        userId,
        counterpartyUserId: record.recipientUserId,
        marketItemId: null,
        amount: -input.amount,
        type: "coin_transfer_send",
        referenceKey: `coin-transfer:${record.id}:send`
      },
      {
        userId: record.recipientUserId,
        counterpartyUserId: userId,
        marketItemId: null,
        amount: input.amount,
        type: "coin_transfer_receive",
        referenceKey: `coin-transfer:${record.id}:receive`
      }
    ]);
    await tx.update(marketCoinTransfers).set({ status: "completed", completedAt: /* @__PURE__ */ new Date() }).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(marketCoinTransfers.id, record.id),
        (0, import_drizzle_orm.eq)(marketCoinTransfers.status, "recipient_confirmed")
      )
    );
    return { recipientUserId: record.recipientUserId };
  });
  const [sender, recipient] = await Promise.all([
    getMarketCoinWallet(userId),
    getMarketCoinWallet(result.recipientUserId)
  ]);
  return {
    ...result,
    senderBalance: sender.balance,
    recipientBalance: recipient.balance
  };
}
async function assertSiteAdmin(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  if (account[0]?.role !== "admin") throw new Error("GLOBAL_MANAGER_REQUIRED");
  return db;
}
var allowedMarketTermTypes = /* @__PURE__ */ new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "image/png",
  "image/jpeg",
  "image/webp"
]);
async function listMarketTerms(userId) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(marketTerms).orderBy((0, import_drizzle_orm.desc)(marketTerms.createdAt));
  const consents = await db.select({ termId: marketTermConsents.termId }).from(marketTermConsents).where((0, import_drizzle_orm.eq)(marketTermConsents.userId, userId));
  const accepted = new Set(consents.map((item) => item.termId));
  return rows.map((item) => ({ ...item, accepted: accepted.has(item.id) }));
}
async function uploadMarketTerm(userId, input) {
  const db = await assertSiteAdmin(userId);
  const match = /^data:([^;]+);base64,([a-zA-Z0-9+/=]+)$/.exec(input.dataUrl);
  if (!match || !allowedMarketTermTypes.has(match[1]))
    throw new Error("MARKET_TERM_FILE_INVALID");
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 1e7)
    throw new Error("MARKET_TERM_FILE_INVALID");
  const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "terms-file";
  const uploaded = await storagePut(
    `market-terms/${userId}/${(0, import_node_crypto4.randomUUID)()}-${safeName}`,
    buffer,
    match[1]
  );
  const inserted = await db.insert(marketTerms).values({
    title: input.title.trim(),
    fileName: input.fileName.trim(),
    fileUrl: uploaded.url,
    storageKey: uploaded.key,
    mimeType: match[1],
    uploadedBy: userId
  }).$returningId();
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "marketTerms.uploaded",
    details: input.title.trim()
  });
  return { id: inserted[0]?.id, url: uploaded.url };
}
async function createMarketTermText(userId, input) {
  const db = await assertSiteAdmin(userId);
  const title = input.title.trim();
  const content = input.content.trim();
  if (!title || !content) throw new Error("MARKET_TERM_TEXT_INVALID");
  const inserted = await db.insert(marketTerms).values({
    title,
    content,
    fileName: "\u672C\u6587\u5165\u529B",
    fileUrl: "",
    storageKey: "",
    mimeType: "text/plain",
    uploadedBy: userId
  }).$returningId();
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "marketTerms.created",
    details: title
  });
  return { id: inserted[0]?.id };
}
async function deleteMarketTerm(userId, termId) {
  const db = await assertSiteAdmin(userId);
  await db.delete(marketTermConsents).where((0, import_drizzle_orm.eq)(marketTermConsents.termId, termId));
  await db.delete(marketTerms).where((0, import_drizzle_orm.eq)(marketTerms.id, termId));
  return { success: true };
}
async function acceptMarketTerm(userId, termId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const term = await db.select({ id: marketTerms.id }).from(marketTerms).where((0, import_drizzle_orm.eq)(marketTerms.id, termId)).limit(1);
  if (!term[0]) throw new Error("MARKET_TERM_NOT_FOUND");
  const existing = await db.select({ id: marketTermConsents.id }).from(marketTermConsents).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(marketTermConsents.termId, termId),
      (0, import_drizzle_orm.eq)(marketTermConsents.userId, userId)
    )
  ).limit(1);
  if (existing[0]) return { accepted: true, alreadyAccepted: true };
  await db.insert(marketTermConsents).values({ termId, userId });
  return { accepted: true, alreadyAccepted: false };
}
async function decorateMarketItem(userId, item, db) {
  const [source, reviews, download, downloadTotal, previewWords] = await Promise.all([
    db.select({ title: wordbooks.title, subject: wordbooks.subject }).from(wordbooks).where((0, import_drizzle_orm.eq)(wordbooks.id, item.wordbookId)).limit(1),
    db.select({ stars: marketReviews.stars, userId: marketReviews.userId }).from(marketReviews).where((0, import_drizzle_orm.eq)(marketReviews.marketItemId, item.id)),
    db.select({ id: marketDownloads.id }).from(marketDownloads).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(marketDownloads.marketItemId, item.id),
        (0, import_drizzle_orm.eq)(marketDownloads.userId, userId)
      )
    ).limit(1),
    db.select({ count: (0, import_drizzle_orm.count)() }).from(marketDownloads).where((0, import_drizzle_orm.eq)(marketDownloads.marketItemId, item.id)),
    db.select({
      id: vocabularyWords.id,
      front: vocabularyWords.front,
      back: vocabularyWords.back,
      exampleSentence: vocabularyWords.exampleSentence,
      exampleTranslation: vocabularyWords.exampleTranslation
    }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, item.wordbookId)).orderBy(vocabularyWords.id).limit(5)
  ]);
  const averageStars = reviews.length ? Math.round(
    reviews.reduce((sum, review) => sum + review.stars, 0) / reviews.length * 10
  ) / 10 : 0;
  const ownReview = reviews.find((review) => review.userId === userId)?.stars ?? null;
  const now = /* @__PURE__ */ new Date();
  const isFreeNow = Boolean(
    item.freeFrom && item.freeUntil && now >= item.freeFrom && now <= item.freeUntil
  );
  const isSaleNow = item.salePrice !== null && item.salePrice >= 0 && item.salePrice < item.price;
  const currentPrice = isFreeNow ? 0 : isSaleNow ? item.salePrice : item.price;
  return {
    ...item,
    previewWords,
    sourceTitle: source[0]?.title ?? item.name,
    subject: source[0]?.subject ?? "english",
    reviewCount: reviews.length,
    averageStars,
    downloadCount: Number(downloadTotal[0]?.count ?? 0),
    downloaded: Boolean(download[0]),
    ownReview,
    isOwner: item.ownerUserId === userId,
    isFreeNow,
    isSaleNow,
    currentPrice,
    publishedAt: item.reviewedAt
  };
}
async function listMarketItems(userId) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(marketItems).where((0, import_drizzle_orm.eq)(marketItems.status, "approved")).orderBy((0, import_drizzle_orm.desc)(marketItems.createdAt));
  return Promise.all(rows.map((item) => decorateMarketItem(userId, item, db)));
}
async function listMarketRankingItems(userId) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({ item: marketItems, downloadCount: (0, import_drizzle_orm.count)(marketDownloads.id) }).from(marketItems).leftJoin(marketDownloads, (0, import_drizzle_orm.eq)(marketDownloads.marketItemId, marketItems.id)).where((0, import_drizzle_orm.eq)(marketItems.status, "approved")).groupBy(marketItems.id);
  const decorated = await Promise.all(
    rows.filter((row) => Number(row.downloadCount) > 0).map(async (row) => ({
      ...await decorateMarketItem(userId, row.item, db),
      downloadCount: Number(row.downloadCount)
    }))
  );
  decorated.sort(
    (a, b) => b.downloadCount - a.downloadCount || b.averageStars - a.averageStars || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return decorated.slice(0, 3).map((item, index, list) => {
    const previous = list[index - 1];
    const sameAsPrevious = previous && previous.downloadCount === item.downloadCount && previous.averageStars === item.averageStars;
    return { ...item, rank: sameAsPrevious ? index : index + 1 };
  });
}
async function submitMarketItem(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const source = await db.select().from(wordbooks).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(wordbooks.id, input.wordbookId),
      (0, import_drizzle_orm.eq)(wordbooks.ownerUserId, userId),
      (0, import_drizzle_orm.eq)(wordbooks.visibility, "private")
    )
  ).limit(1);
  if (!source[0]) throw new Error("MARKET_WORDBOOK_FORBIDDEN");
  const words2 = await db.select({ id: vocabularyWords.id }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, input.wordbookId)).limit(1);
  if (!words2[0]) throw new Error("MARKET_WORDBOOK_EMPTY");
  const copied = await db.select({ id: marketDownloads.id }).from(marketDownloads).where((0, import_drizzle_orm.eq)(marketDownloads.downloadedWordbookId, input.wordbookId)).limit(1);
  if (copied[0]) throw new Error("MARKET_WORDBOOK_FORBIDDEN");
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(
    input.dataUrl
  );
  if (!match) throw new Error("MARKET_IMAGE_INVALID");
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 5e6)
    throw new Error("MARKET_IMAGE_INVALID");
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const uploaded = await storagePut(
    `market/${userId}/${(0, import_node_crypto4.randomUUID)()}.${extension}`,
    buffer,
    contentType
  );
  const inserted = await db.insert(marketItems).values({
    ownerUserId: userId,
    wordbookId: input.wordbookId,
    name: input.name.trim(),
    imageUrl: uploaded.url,
    price: input.price,
    status: "pending",
    targetGrade: input.targetGrade?.trim() || null,
    difficulty: input.difficulty?.trim() || null,
    catalogWordCount: input.catalogWordCount ?? null,
    description: input.description?.trim() || null
  }).$returningId();
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "market.submitted",
    details: input.name.trim()
  });
  return { id: inserted[0]?.id, status: "pending" };
}
async function listMarketModerationItems(userId) {
  const db = await assertSiteAdmin(userId);
  const rows = await db.select({ item: marketItems, ownerName: users.name }).from(marketItems).innerJoin(users, (0, import_drizzle_orm.eq)(marketItems.ownerUserId, users.id)).orderBy((0, import_drizzle_orm.desc)(marketItems.createdAt));
  return Promise.all(
    rows.map(async (row) => {
      const previewWords = await db.select({
        id: vocabularyWords.id,
        front: vocabularyWords.front,
        back: vocabularyWords.back,
        reading: vocabularyWords.reading,
        imageUrl: vocabularyWords.imageUrl,
        exampleSentence: vocabularyWords.exampleSentence,
        exampleTranslation: vocabularyWords.exampleTranslation
      }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, row.item.wordbookId)).orderBy(vocabularyWords.id).limit(30);
      return {
        ...await decorateMarketItem(userId, row.item, db),
        ownerName: row.ownerName,
        previewWords
      };
    })
  );
}
async function moderateMarketItem(userId, input) {
  const db = await assertSiteAdmin(userId);
  const item = await db.select().from(marketItems).where((0, import_drizzle_orm.eq)(marketItems.id, input.marketItemId)).limit(1);
  if (!item[0]) throw new Error("MARKET_ITEM_NOT_FOUND");
  await db.update(marketItems).set({
    status: input.status,
    reviewNote: input.reviewNote?.trim() || null,
    reviewedAt: /* @__PURE__ */ new Date()
  }).where((0, import_drizzle_orm.eq)(marketItems.id, input.marketItemId));
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: `market.${input.status}`,
    details: item[0].name
  });
  return { success: true };
}
async function updateMarketItemSettings(userId, input) {
  const db = await assertSiteAdmin(userId);
  if (input.freeFrom && !input.freeUntil || !input.freeFrom && input.freeUntil || input.freeFrom && input.freeUntil && input.freeUntil <= input.freeFrom)
    throw new Error("MARKET_FREE_PERIOD_INVALID");
  const item = await db.select({ id: marketItems.id, price: marketItems.price }).from(marketItems).where((0, import_drizzle_orm.eq)(marketItems.id, input.marketItemId)).limit(1);
  if (!item[0]) throw new Error("MARKET_ITEM_NOT_FOUND");
  if (input.salePrice !== null && (input.salePrice < 0 || input.salePrice >= item[0].price))
    throw new Error("MARKET_SALE_PRICE_INVALID");
  await db.update(marketItems).set({
    isOfficial: input.isOfficial,
    freeFrom: input.freeFrom,
    freeUntil: input.freeUntil,
    salePrice: input.salePrice
  }).where((0, import_drizzle_orm.eq)(marketItems.id, input.marketItemId));
  return { success: true };
}
async function submitMarketReport(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const item = (await db.select({ item: marketItems, downloadId: marketDownloads.id }).from(marketItems).innerJoin(
    marketDownloads,
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(marketDownloads.marketItemId, marketItems.id),
      (0, import_drizzle_orm.eq)(marketDownloads.userId, userId)
    )
  ).where((0, import_drizzle_orm.eq)(marketItems.id, input.marketItemId)).limit(1))[0];
  if (!item) throw new Error("MARKET_REPORT_PURCHASE_REQUIRED");
  const message = input.message.trim();
  if (!message) throw new Error("MARKET_REPORT_MESSAGE_REQUIRED");
  await db.transaction(async (tx) => {
    await tx.insert(marketReports).values({
      marketItemId: input.marketItemId,
      reporterUserId: userId,
      ownerUserId: item.item.ownerUserId,
      message
    });
    const ownerProfile = (await tx.select({ classroomId: studentProfiles.classroomId }).from(studentProfiles).where((0, import_drizzle_orm.eq)(studentProfiles.userId, item.item.ownerUserId)).limit(1))[0];
    if (ownerProfile) {
      await tx.insert(announcements).values({
        classroomId: ownerProfile.classroomId,
        authorUserId: userId,
        visibility: "classroom",
        title: `\u8AA4\u5B57\u5831\u544A\uFF1A${item.item.name}`,
        body: `\u8CFC\u5165\u8005\u304B\u3089\u8AA4\u5B57\u5831\u544A\u304C\u5C4A\u304D\u307E\u3057\u305F\u3002

${message}`,
        grantCoins: 0
      });
    }
  });
  return { success: true };
}
async function listMarketReports(userId) {
  const db = await assertSiteAdmin(userId);
  const rows = await db.select({
    report: marketReports,
    marketName: marketItems.name,
    reporterName: users.name,
    reporterEmail: users.email
  }).from(marketReports).innerJoin(marketItems, (0, import_drizzle_orm.eq)(marketReports.marketItemId, marketItems.id)).innerJoin(users, (0, import_drizzle_orm.eq)(marketReports.reporterUserId, users.id)).orderBy((0, import_drizzle_orm.desc)(marketReports.createdAt));
  const owners = await db.select({ id: users.id, name: users.name, email: users.email }).from(users);
  const ownerMap = new Map(owners.map((owner) => [owner.id, owner]));
  const reportUserIds = Array.from(
    new Set(
      rows.flatMap((row) => [row.report.reporterUserId, row.report.ownerUserId])
    )
  );
  const reportLearning = /* @__PURE__ */ new Map();
  await Promise.all(
    reportUserIds.map(async (id) => {
      reportLearning.set(id, await getLearningSummary(id));
    })
  );
  return rows.map((row) => ({
    ...row.report,
    marketName: row.marketName,
    reporter: {
      id: row.report.reporterUserId,
      name: row.reporterName,
      email: row.reporterEmail,
      learning: reportLearning.get(row.report.reporterUserId) ?? {
        totalFocusSeconds: 0,
        retention: 0,
        streak: 0,
        records: 0
      }
    },
    owner: {
      ...ownerMap.get(row.report.ownerUserId) ?? {
        id: row.report.ownerUserId,
        name: null,
        email: null
      },
      learning: reportLearning.get(row.report.ownerUserId) ?? {
        totalFocusSeconds: 0,
        retention: 0,
        streak: 0,
        records: 0
      }
    }
  }));
}
async function deleteMarketItem(userId, marketItemId) {
  const db = await assertSiteAdmin(userId);
  const item = await db.select().from(marketItems).where((0, import_drizzle_orm.eq)(marketItems.id, marketItemId)).limit(1);
  if (!item[0]) throw new Error("MARKET_ITEM_NOT_FOUND");
  await db.transaction(async (tx) => {
    await tx.delete(marketCoinTransactions).where((0, import_drizzle_orm.eq)(marketCoinTransactions.marketItemId, marketItemId));
    await tx.delete(marketReviews).where((0, import_drizzle_orm.eq)(marketReviews.marketItemId, marketItemId));
    await tx.delete(marketDownloads).where((0, import_drizzle_orm.eq)(marketDownloads.marketItemId, marketItemId));
    await tx.delete(marketItems).where((0, import_drizzle_orm.eq)(marketItems.id, marketItemId));
  });
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "market.deleted",
    details: item[0].name
  });
  return { success: true };
}
async function downloadMarketItem(userId, marketItemId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const existing = (await db.select().from(marketDownloads).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(marketDownloads.marketItemId, marketItemId),
      (0, import_drizzle_orm.eq)(marketDownloads.userId, userId)
    )
  ).limit(1))[0];
  if (existing)
    return {
      downloadedWordbookId: existing.downloadedWordbookId,
      alreadyDownloaded: true,
      pricePaid: existing.pricePaid,
      sellerReward: 0,
      balance: (await getMarketCoinWallet(userId)).balance
    };
  const profile = await getProfile(userId);
  const result = await db.transaction(async (tx) => {
    const alreadyDownloaded = (await tx.select().from(marketDownloads).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(marketDownloads.marketItemId, marketItemId),
        (0, import_drizzle_orm.eq)(marketDownloads.userId, userId)
      )
    ).limit(1))[0];
    if (alreadyDownloaded)
      return {
        downloadedWordbookId: alreadyDownloaded.downloadedWordbookId,
        alreadyDownloaded: true,
        pricePaid: alreadyDownloaded.pricePaid,
        sellerReward: 0
      };
    const item = (await tx.select().from(marketItems).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(marketItems.id, marketItemId),
        (0, import_drizzle_orm.eq)(marketItems.status, "approved")
      )
    ).limit(1))[0];
    if (!item) throw new Error("MARKET_ITEM_NOT_FOUND");
    if (item.ownerUserId === userId)
      throw new Error("MARKET_SELF_PURCHASE_FORBIDDEN");
    const source = (await tx.select().from(wordbooks).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(wordbooks.id, item.wordbookId),
        (0, import_drizzle_orm.eq)(wordbooks.ownerUserId, item.ownerUserId),
        (0, import_drizzle_orm.eq)(wordbooks.visibility, "private")
      )
    ).limit(1))[0];
    if (!source) throw new Error("MARKET_SOURCE_UNAVAILABLE");
    const now = /* @__PURE__ */ new Date();
    const isFreeNow = Boolean(
      item.freeFrom && item.freeUntil && now >= item.freeFrom && now <= item.freeUntil
    );
    const listedPrice = item.price ?? 0;
    const isSaleNow = item.salePrice !== null && item.salePrice >= 0 && item.salePrice < listedPrice;
    const buyerPrice = isFreeNow ? 0 : isSaleNow ? item.salePrice ?? listedPrice : listedPrice;
    if (buyerPrice > 0) {
      const debit = await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} - ${buyerPrice}` }).where((0, import_drizzle_orm.and)((0, import_drizzle_orm.eq)(users.id, userId), (0, import_drizzle_orm.gte)(users.marketCoins, buyerPrice)));
      const affectedRows = Array.isArray(debit) ? Number(
        debit[0]?.affectedRows ?? 0
      ) : 0;
      if (affectedRows !== 1) throw new Error("MARKET_INSUFFICIENT_COINS");
    }
    if (item.price > 0) {
      await tx.update(users).set({ marketCoins: import_drizzle_orm.sql`${users.marketCoins} + ${item.price}` }).where((0, import_drizzle_orm.eq)(users.id, item.ownerUserId));
      await tx.insert(marketCoinTransactions).values([
        ...buyerPrice > 0 ? [
          {
            userId,
            counterpartyUserId: item.ownerUserId,
            marketItemId: item.id,
            amount: -buyerPrice,
            type: "market_purchase",
            referenceKey: `market:${item.id}:${userId}:purchase`
          }
        ] : [],
        {
          userId: item.ownerUserId,
          counterpartyUserId: userId,
          marketItemId: item.id,
          amount: item.price,
          type: "market_sale",
          referenceKey: `market:${item.id}:${userId}:sale`
        }
      ]);
    }
    const cloned = await tx.insert(wordbooks).values({
      title: item.name,
      subject: source.subject,
      visibility: "private",
      ownerUserId: userId,
      classroomId: profile?.profile.classroomId ?? null
    }).$returningId();
    const clonedWordbookId = cloned[0]?.id;
    if (!clonedWordbookId) throw new Error("MARKET_ITEM_NOT_FOUND");
    const words2 = await tx.select({
      front: vocabularyWords.front,
      back: vocabularyWords.back,
      reading: vocabularyWords.reading,
      imageUrl: vocabularyWords.imageUrl,
      exampleSentence: vocabularyWords.exampleSentence,
      exampleTranslation: vocabularyWords.exampleTranslation
    }).from(vocabularyWords).where((0, import_drizzle_orm.eq)(vocabularyWords.wordbookId, source.id)).orderBy(vocabularyWords.id);
    if (words2.length)
      await tx.insert(vocabularyWords).values(
        words2.map((word) => ({
          ...word,
          wordbookId: clonedWordbookId,
          source: "admin"
        }))
      );
    await tx.insert(marketDownloads).values({
      marketItemId,
      userId,
      sellerUserId: item.ownerUserId,
      pricePaid: buyerPrice,
      downloadedWordbookId: clonedWordbookId
    });
    return {
      downloadedWordbookId: clonedWordbookId,
      alreadyDownloaded: false,
      pricePaid: buyerPrice,
      sellerReward: item.price,
      itemName: item.name
    };
  });
  const balance = (await getMarketCoinWallet(userId)).balance;
  if (!result.alreadyDownloaded && "itemName" in result)
    await writeActivity({
      actorUserId: userId,
      classroomId: profile?.profile.classroomId,
      category: "classroom",
      action: "market.downloaded",
      details: result.itemName
    });
  return { ...result, balance };
}
async function saveMarketReview(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const downloaded = await db.select({ id: marketDownloads.id }).from(marketDownloads).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(marketDownloads.marketItemId, input.marketItemId),
      (0, import_drizzle_orm.eq)(marketDownloads.userId, userId)
    )
  ).limit(1);
  if (!downloaded[0]) throw new Error("MARKET_REVIEW_DOWNLOAD_REQUIRED");
  await db.insert(marketReviews).values({ marketItemId: input.marketItemId, userId, stars: input.stars }).onDuplicateKeyUpdate({
    set: { stars: input.stars, updatedAt: /* @__PURE__ */ new Date() }
  });
  return { success: true };
}
var STUDY_FACTS_SETTING_KEY = "studyverseStudyFacts";
var WORDBOOK_SCAN_MODE_SETTING_KEY = "wordbookScanModeEnabled";
var DEFAULT_STUDY_FACTS = [
  {
    title: "\u7D99\u7D9A\u306E\u30B3\u30C4",
    content: "\u77ED\u3044\u6642\u9593\u3067\u3082\u3001\u6BCE\u65E5\u7D9A\u3051\u308B\u3068\u8A18\u61B6\u304C\u5B9A\u7740\u3057\u3084\u3059\u304F\u306A\u308A\u307E\u3059\u3002"
  },
  {
    title: "\u5FA9\u7FD2\u306E\u30D2\u30F3\u30C8",
    content: "\u601D\u3044\u51FA\u305B\u306A\u304B\u3063\u305F\u30AB\u30FC\u30C9\u307B\u3069\u3001\u6B21\u306E\u5FA9\u7FD2\u3067\u5927\u304D\u306A\u4F38\u3073\u3057\u308D\u306B\u306A\u308A\u307E\u3059\u3002"
  },
  {
    title: "\u601D\u3044\u51FA\u3059\u6642\u9593",
    content: "\u7B54\u3048\u3092\u898B\u308B\u524D\u306B\u3001\u307E\u305A\u6570\u79D2\u3060\u3051\u601D\u3044\u51FA\u3059\u6642\u9593\u3092\u4F5C\u3063\u3066\u307F\u307E\u3057\u3087\u3046\u3002"
  },
  {
    title: "\u4F11\u61A9\u3082\u5B66\u7FD2",
    content: "\u5B66\u7FD2\u306E\u5408\u9593\u306B\u5C11\u3057\u4F11\u3080\u3068\u3001\u96C6\u4E2D\u529B\u3092\u4FDD\u3061\u3084\u3059\u304F\u306A\u308A\u307E\u3059\u3002"
  },
  {
    title: "\u4F8B\u6587\u3067\u899A\u3048\u308B",
    content: "\u899A\u3048\u305F\u5358\u8A9E\u3092\u4F8B\u6587\u306E\u4E2D\u3067\u4F7F\u3046\u3068\u3001\u610F\u5473\u3092\u601D\u3044\u51FA\u3059\u624B\u304C\u304B\u308A\u304C\u5897\u3048\u307E\u3059\u3002"
  }
];
async function getStudyFacts() {
  const db = await getDb();
  if (!db) return DEFAULT_STUDY_FACTS;
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, STUDY_FACTS_SETTING_KEY)).limit(1);
  if (!row[0]) return DEFAULT_STUDY_FACTS;
  try {
    const parsed = JSON.parse(row[0].value);
    if (Array.isArray(parsed)) {
      const facts = parsed.map((item) => {
        if (typeof item === "string" && item.trim())
          return { title: "\u8C46\u77E5\u8B58", content: item.trim() };
        if (item && typeof item === "object" && typeof item.title === "string" && typeof item.content === "string" && item.content.trim())
          return {
            title: item.title.trim() || "\u8C46\u77E5\u8B58",
            content: item.content.trim()
          };
        return null;
      }).filter((item) => Boolean(item)).slice(0, 500);
      return facts.length ? facts : DEFAULT_STUDY_FACTS;
    }
  } catch {
  }
  return DEFAULT_STUDY_FACTS;
}
async function saveStudyFacts(userId, facts) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const next = facts.map((item) => ({
    title: item.title.trim() || "\u8C46\u77E5\u8B58",
    content: item.content.trim()
  })).filter((item) => item.content).slice(0, 500);
  if (!next.length) throw new Error("STUDY_FACT_REQUIRED");
  const value = JSON.stringify(next);
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, STUDY_FACTS_SETTING_KEY)).limit(1);
  if (existing[0])
    await db.update(siteSettings).set({ value }).where((0, import_drizzle_orm.eq)(siteSettings.key, STUDY_FACTS_SETTING_KEY));
  else
    await db.insert(siteSettings).values({ key: STUDY_FACTS_SETTING_KEY, value });
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "site.study_facts_updated",
    details: `${next.length}\u4EF6`
  });
  return next;
}
async function getWordbookScanMode() {
  const db = await getDb();
  if (!db) return true;
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, WORDBOOK_SCAN_MODE_SETTING_KEY)).limit(1);
  return row[0]?.value !== "false";
}
async function setWordbookScanMode(userId, enabled) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const value = enabled ? "true" : "false";
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, WORDBOOK_SCAN_MODE_SETTING_KEY)).limit(1);
  if (existing[0])
    await db.update(siteSettings).set({ value }).where((0, import_drizzle_orm.eq)(siteSettings.key, WORDBOOK_SCAN_MODE_SETTING_KEY));
  else
    await db.insert(siteSettings).values({ key: WORDBOOK_SCAN_MODE_SETTING_KEY, value });
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "site.wordbook_scan_mode_updated",
    details: enabled ? "\u30AA\u30F3" : "\u30AA\u30D5"
  });
  return { enabled };
}
var LOGIN_BACKGROUND_SETTING_KEY = "loginBackgroundUrl";
var MAINTENANCE_SETTING_KEY = "studyverseMaintenance";
var defaultMaintenanceConfig = () => ({
  enabled: false,
  target: "all",
  targetUserId: null,
  imageUrl: null
});
async function getMaintenanceConfig() {
  const db = await getDb();
  if (!db) return defaultMaintenanceConfig();
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MAINTENANCE_SETTING_KEY)).limit(1);
  if (!row[0]) return defaultMaintenanceConfig();
  try {
    const parsed = JSON.parse(row[0].value);
    return {
      ...defaultMaintenanceConfig(),
      ...parsed,
      target: parsed.target === "account" ? "account" : "all"
    };
  } catch {
    return defaultMaintenanceConfig();
  }
}
async function saveMaintenanceConfig(userId, input) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  let imageUrl = (await getMaintenanceConfig()).imageUrl;
  if (input.dataUrl) {
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(
      input.dataUrl
    );
    if (!match) throw new Error("MAINTENANCE_IMAGE_INVALID");
    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > 5e6)
      throw new Error("MAINTENANCE_IMAGE_INVALID");
    const contentType = match[1];
    const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
    imageUrl = (await storagePut(
      `settings/maintenance-${(0, import_node_crypto4.randomUUID)()}.${extension}`,
      buffer,
      contentType
    )).url;
  }
  const value = JSON.stringify({
    enabled: input.enabled,
    target: input.target,
    targetUserId: input.target === "account" ? input.targetUserId : null,
    imageUrl
  });
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, MAINTENANCE_SETTING_KEY)).limit(1);
  if (existing[0])
    await db.update(siteSettings).set({ value }).where((0, import_drizzle_orm.eq)(siteSettings.key, MAINTENANCE_SETTING_KEY));
  else
    await db.insert(siteSettings).values({ key: MAINTENANCE_SETTING_KEY, value });
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "site.maintenance_updated",
    details: `${input.enabled ? "on" : "off"}:${input.target}`
  });
  return {
    enabled: input.enabled,
    target: input.target,
    targetUserId: input.target === "account" ? input.targetUserId : null,
    imageUrl
  };
}
async function getLoginBackground() {
  const db = await getDb();
  if (!db) return { imageUrl: null };
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, LOGIN_BACKGROUND_SETTING_KEY)).limit(1);
  return { imageUrl: row[0]?.value || null };
}
async function uploadLoginBackground(userId, dataUrl) {
  await requireGlobalAdmin(userId);
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("LOGIN_BACKGROUND_INVALID");
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 5e6)
    throw new Error("LOGIN_BACKGROUND_INVALID");
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const uploaded = await storagePut(
    `settings/login-background-${(0, import_node_crypto4.randomUUID)()}.${extension}`,
    buffer,
    contentType
  );
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, LOGIN_BACKGROUND_SETTING_KEY)).limit(1);
  if (existing[0])
    await db.update(siteSettings).set({ value: uploaded.url }).where((0, import_drizzle_orm.eq)(siteSettings.key, LOGIN_BACKGROUND_SETTING_KEY));
  else
    await db.insert(siteSettings).values({ key: LOGIN_BACKGROUND_SETTING_KEY, value: uploaded.url });
  await writeActivity({
    actorUserId: userId,
    category: "classroom",
    action: "site.login_background_updated"
  });
  return { imageUrl: uploaded.url };
}
async function clearLoginBackground(userId) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.delete(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, LOGIN_BACKGROUND_SETTING_KEY));
  return { imageUrl: null };
}
async function getOAuthApplicationBypassPolicy(userId) {
  const db = await getDb();
  if (!db) return { enabled: false, editable: false };
  const row = await db.select({ value: siteSettings.value }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, OAUTH_APPLICATION_BYPASS_SETTING_KEY)).limit(1);
  let editable = false;
  if (userId) {
    const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
    const profile = await getProfile(userId);
    editable = account[0]?.role === "admin" || profile?.profile.classroomRole === "owner";
  }
  return { enabled: row[0]?.value === "true", editable };
}
async function setOAuthApplicationBypass(userId, enabled) {
  await requireGlobalAdmin(userId);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const existing = await db.select({ key: siteSettings.key }).from(siteSettings).where((0, import_drizzle_orm.eq)(siteSettings.key, OAUTH_APPLICATION_BYPASS_SETTING_KEY)).limit(1);
  if (existing[0])
    await db.update(siteSettings).set({ value: enabled ? "true" : "false" }).where((0, import_drizzle_orm.eq)(siteSettings.key, OAUTH_APPLICATION_BYPASS_SETTING_KEY));
  else
    await db.insert(siteSettings).values({
      key: OAUTH_APPLICATION_BYPASS_SETTING_KEY,
      value: enabled ? "true" : "false"
    });
  return { enabled };
}
async function requestOAuthClassroomApplication(userId, classroomCode) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const normalizedCode = classroomCode?.trim().toUpperCase();
  let classroom = normalizedCode ? (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.code, normalizedCode)).limit(1))[0] : void 0;
  if (!classroom) {
    if (normalizedCode) throw new Error("CLASSROOM_NOT_FOUND");
    const personalCode = `OAUTH-${userId}`;
    classroom = (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.code, personalCode)).limit(1))[0];
    if (!classroom) {
      const created = await db.insert(classrooms).values({ code: personalCode, name: "\u500B\u4EBA\u5B66\u7FD2", teacherUserId: null }).$returningId();
      classroom = created[0]?.id ? (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, created[0].id)).limit(1))[0] : void 0;
    }
  }
  if (!classroom) throw new Error("CLASSROOM_NOT_FOUND");
  const existingProfile = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(studentProfiles.userId, userId),
      (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroom.id)
    )
  ).limit(1))[0];
  if (existingProfile)
    return {
      status: "approved",
      applicationId: null,
      classroom: {
        id: classroom.id,
        code: classroom.code,
        name: classroom.name
      }
    };
  if (!normalizedCode && (await getOAuthApplicationBypassPolicy()).enabled)
    return {
      status: "approved",
      applicationId: null,
      classroom: {
        id: classroom.id,
        code: classroom.code,
        name: classroom.name
      }
    };
  const existing = (await db.select().from(oauthClassroomApplications).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(oauthClassroomApplications.userId, userId),
      (0, import_drizzle_orm.eq)(oauthClassroomApplications.classroomId, classroom.id)
    )
  ).limit(1))[0];
  if (existing) {
    if (existing.status !== "pending")
      await db.update(oauthClassroomApplications).set({
        status: "pending",
        requestedAt: /* @__PURE__ */ new Date(),
        reviewedAt: null,
        reviewedBy: null
      }).where((0, import_drizzle_orm.eq)(oauthClassroomApplications.id, existing.id));
    return {
      status: "pending",
      applicationId: existing.id,
      classroom: {
        id: classroom.id,
        code: classroom.code,
        name: classroom.name
      }
    };
  }
  const inserted = await db.insert(oauthClassroomApplications).values({ userId, classroomId: classroom.id }).$returningId();
  return {
    status: "pending",
    applicationId: inserted[0]?.id ?? null,
    classroom: { id: classroom.id, code: classroom.code, name: classroom.name }
  };
}
async function getOAuthClassroomApplication(userId, classroomCode) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const normalizedCode = classroomCode.trim().toUpperCase();
  const classroom = (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.code, normalizedCode)).limit(1))[0];
  if (!classroom) throw new Error("CLASSROOM_NOT_FOUND");
  const application = (await db.select().from(oauthClassroomApplications).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(oauthClassroomApplications.userId, userId),
      (0, import_drizzle_orm.eq)(oauthClassroomApplications.classroomId, classroom.id)
    )
  ).limit(1))[0];
  return application ? {
    id: application.id,
    status: application.status,
    requestedAt: application.requestedAt,
    reviewedAt: application.reviewedAt,
    classroom: {
      id: classroom.id,
      code: classroom.code,
      name: classroom.name
    }
  } : null;
}
async function listOAuthClassroomApplications(actorUserId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, actorUserId)).limit(1);
  const membership = await getProfile(actorUserId);
  const rows = await db.select().from(oauthClassroomApplications).where((0, import_drizzle_orm.eq)(oauthClassroomApplications.status, "pending"));
  const visible = rows.filter(
    (row) => canManageClassroom({
      siteRole: account[0]?.role,
      classroomRole: membership?.profile.classroomRole,
      actorClassroomId: membership?.profile.classroomId,
      targetClassroomId: row.classroomId
    })
  );
  return Promise.all(
    visible.map(async (row) => {
      const applicant = (await db.select({ name: users.name, email: users.email }).from(users).where((0, import_drizzle_orm.eq)(users.id, row.userId)).limit(1))[0];
      const classroom = (await db.select({
        id: classrooms.id,
        name: classrooms.name,
        code: classrooms.code
      }).from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, row.classroomId)).limit(1))[0];
      return {
        id: row.id,
        userId: row.userId,
        applicantName: applicant?.name ?? "\u672A\u8A2D\u5B9A",
        applicantEmail: applicant?.email ?? null,
        classroom,
        requestedAt: row.requestedAt
      };
    })
  );
}
async function reviewOAuthClassroomApplication(actorUserId, applicationId, decision) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const application = (await db.select().from(oauthClassroomApplications).where((0, import_drizzle_orm.eq)(oauthClassroomApplications.id, applicationId)).limit(1))[0];
  if (!application) throw new Error("APPLICATION_NOT_FOUND");
  const account = await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm.eq)(users.id, actorUserId)).limit(1);
  const membership = await getProfile(actorUserId);
  if (!canManageClassroom({
    siteRole: account[0]?.role,
    classroomRole: membership?.profile.classroomRole,
    actorClassroomId: membership?.profile.classroomId,
    targetClassroomId: application.classroomId
  }))
    throw new Error("CLASSROOM_MANAGER_REQUIRED");
  if (decision === "approved") {
    const existing = (await db.select().from(studentProfiles).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(studentProfiles.userId, application.userId),
        (0, import_drizzle_orm.eq)(studentProfiles.classroomId, application.classroomId)
      )
    ).limit(1))[0];
    if (!existing) {
      const accountInfo = (await db.select({ name: users.name }).from(users).where((0, import_drizzle_orm.eq)(users.id, application.userId)).limit(1))[0];
      const internalSecret = `oauth-${(0, import_node_crypto4.randomUUID)()}`;
      await db.insert(studentProfiles).values({
        userId: application.userId,
        classroomId: application.classroomId,
        pinHash: await hashPin(internalSecret),
        pinLookupHash: getPinLookupHash(
          application.classroomId,
          internalSecret,
          getPinPepper()
        ),
        displayName: accountInfo?.name ?? "\u5B66\u7FD2\u8005",
        classroomRole: "student"
      });
    }
  }
  await db.update(oauthClassroomApplications).set({ status: decision, reviewedAt: /* @__PURE__ */ new Date(), reviewedBy: actorUserId }).where((0, import_drizzle_orm.eq)(oauthClassroomApplications.id, applicationId));
  await writeActivity({
    actorUserId,
    classroomId: application.classroomId,
    category: "member",
    action: `oauth_application.${decision}`,
    details: `application:${applicationId}`
  });
  return { success: true, status: decision };
}
async function authenticateWithOAuth(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const account = await db.select().from(users).where((0, import_drizzle_orm.eq)(users.id, userId)).limit(1);
  if (!account[0]) throw new Error("PROFILE_NOT_FOUND");
  let classroom;
  const normalizedCode = input.classroomCode?.trim().toUpperCase();
  if (normalizedCode) {
    classroom = (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.code, normalizedCode)).limit(1))[0];
    if (!classroom) throw new Error("CLASSROOM_NOT_FOUND");
  } else {
    const personalCode = `OAUTH-${userId}`;
    classroom = (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.code, personalCode)).limit(1))[0];
    if (!classroom) {
      const created = await db.insert(classrooms).values({ code: personalCode, name: "\u500B\u4EBA\u5B66\u7FD2", teacherUserId: null }).$returningId();
      classroom = created[0]?.id ? (await db.select().from(classrooms).where((0, import_drizzle_orm.eq)(classrooms.id, created[0].id)).limit(1))[0] : void 0;
    }
  }
  if (!classroom) throw new Error("CLASSROOM_NOT_FOUND");
  if (!normalizedCode && !(await getOAuthApplicationBypassPolicy()).enabled) {
    const existingProfile = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(
      (0, import_drizzle_orm.and)(
        (0, import_drizzle_orm.eq)(studentProfiles.userId, userId),
        (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroom.id)
      )
    ).limit(1))[0];
    if (!existingProfile) {
      const application = (await db.select({ status: oauthClassroomApplications.status }).from(oauthClassroomApplications).where(
        (0, import_drizzle_orm.and)(
          (0, import_drizzle_orm.eq)(oauthClassroomApplications.userId, userId),
          (0, import_drizzle_orm.eq)(oauthClassroomApplications.classroomId, classroom.id)
        )
      ).limit(1))[0];
      if (!application) throw new Error("APPLICATION_REQUIRED");
      if (application.status === "pending")
        throw new Error("APPLICATION_PENDING");
      if (application.status !== "approved")
        throw new Error("APPLICATION_REJECTED");
    }
  }
  let profile = (await db.select().from(studentProfiles).where(
    (0, import_drizzle_orm.and)(
      (0, import_drizzle_orm.eq)(studentProfiles.userId, userId),
      (0, import_drizzle_orm.eq)(studentProfiles.classroomId, classroom.id)
    )
  ).limit(1))[0];
  if (!profile) {
    const internalSecret = `oauth-${(0, import_node_crypto4.randomUUID)()}`;
    const pinHash = await hashPin(internalSecret);
    const pinLookupHash = getPinLookupHash(
      classroom.id,
      internalSecret,
      getPinPepper()
    );
    const created = await db.insert(studentProfiles).values({
      userId,
      classroomId: classroom.id,
      pinHash,
      pinLookupHash,
      displayName: account[0].name ?? "\u5B66\u7FD2\u8005",
      classroomRole: "student"
    }).$returningId();
    if (created[0]?.id)
      profile = (await db.select().from(studentProfiles).where((0, import_drizzle_orm.eq)(studentProfiles.id, created[0].id)).limit(1))[0] ?? profile;
  }
  if (!profile) throw new Error("ACCOUNT_CREATE_FAILED");
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + PIN_SESSION_TTL_MS);
  await db.insert(pinSessions).values({
    tokenHash: getSessionTokenHash(token, getPinPepper()),
    profileId: profile.id,
    userId,
    classroomId: classroom.id,
    expiresAt
  });
  await writeActivity({
    actorUserId: userId,
    classroomId: classroom.id,
    category: "learning",
    action: "login.success",
    details: normalizedCode ? "oauth-school" : "oauth-personal"
  });
  return {
    token,
    expiresAt,
    profile: {
      id: profile.id,
      userId: profile.userId,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      classroomRole: profile.classroomRole
    },
    classroom: { id: classroom.id, code: classroom.code, name: classroom.name }
  };
}

// server/google-auth.ts
var import_node_crypto5 = require("node:crypto");
var import_drizzle_orm2 = require("drizzle-orm");
var GOOGLE_SESSION_TTL_MS = 1e3 * 60 * 60 * 24 * 30;
var sessionPepper = () => process.env.JWT_SECRET ?? process.env.GOOGLE_OAUTH_CLIENT_SECRET ?? "studyverse-google-session";
async function upsertGoogleUser(input) {
  const openId = `google:${input.subject}`;
  await upsertUser({ openId, name: input.name ?? null, email: input.email ?? null, loginMethod: "google", lastSignedIn: /* @__PURE__ */ new Date() });
  const user = await getUserByOpenId(openId);
  if (!user) throw new Error("GOOGLE_USER_UNAVAILABLE");
  return user;
}
async function createGoogleSession(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const token = (0, import_node_crypto5.randomBytes)(32).toString("base64url");
  const expiresAt = new Date(Date.now() + GOOGLE_SESSION_TTL_MS);
  await db.insert(googleSessions).values({ tokenHash: getSessionTokenHash(token, sessionPepper()), userId, expiresAt });
  return { token, expiresAt };
}
async function getGoogleSession(token) {
  const db = await getDb();
  if (!db) return null;
  const tokenHash = getSessionTokenHash(token, sessionPepper());
  const rows = await db.select({ session: googleSessions, user: users }).from(googleSessions).innerJoin(users, (0, import_drizzle_orm2.eq)(googleSessions.userId, users.id)).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(googleSessions.tokenHash, tokenHash), (0, import_drizzle_orm2.isNull)(googleSessions.revokedAt), (0, import_drizzle_orm2.gt)(googleSessions.expiresAt, /* @__PURE__ */ new Date()))).limit(1);
  return rows[0] ?? null;
}
async function revokeGoogleSession(token) {
  const db = await getDb();
  if (!db) return;
  await db.update(googleSessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm2.eq)(googleSessions.tokenHash, getSessionTokenHash(token, sessionPepper())));
}

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// server/_core/google-oauth.ts
var PUBLIC_APP_ORIGIN = process.env.PUBLIC_APP_ORIGIN ?? "";
function allowedOrigins() {
  const configured = [
    PUBLIC_APP_ORIGIN,
    process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
    process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`
  ];
  return new Set(configured.filter((value) => Boolean(value)));
}
function getOrigin(raw, requestOrigin = "") {
  if (typeof raw !== "string") return null;
  try {
    const url = new URL(raw);
    if (url.pathname !== "/" || url.search || url.hash) return null;
    if (allowedOrigins().has(url.origin) || !PUBLIC_APP_ORIGIN && url.origin === requestOrigin) return url.origin;
    if (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)) return url.origin;
    return null;
  } catch {
    return null;
  }
}
function errorPage(message) {
  return `<!doctype html><html lang="ja"><meta charset="utf-8"><title>\u30ED\u30B0\u30A4\u30F3</title><meta name="viewport" content="width=device-width,initial-scale=1"><p>${message}</p><a href="/">\u30ED\u30B0\u30A4\u30F3\u753B\u9762\u3078\u623B\u308B</a>`;
}
function registerGoogleOAuthRoutes(app2) {
  app2.get("/api/google/oauth/start", (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID ?? process.env.GOOGLE_OAUTH_CLIENT_ID;
    const requestOrigin = `${req.protocol}://${req.get("host")}`;
    const origin = getOrigin(req.query.origin, requestOrigin) ?? (PUBLIC_APP_ORIGIN || requestOrigin);
    if (!clientId || !origin) return res.status(400).type("html").send(errorPage("Google\u30ED\u30B0\u30A4\u30F3\u306E\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u516C\u958B\u30B5\u30A4\u30C8\u304B\u3089\u6700\u521D\u304B\u3089\u3084\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"));
    const redirectUri = `${origin}/api/google/oauth/callback`;
    const nonce = (0, import_node_crypto6.randomUUID)();
    const state = encodeOAuthState({ redirectUri, nonce });
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("state", state);
    url.searchParams.set("prompt", "select_account");
    const options = getSessionCookieOptions(req);
    res.cookie(GOOGLE_OAUTH_STATE_COOKIE, nonce, { ...options, maxAge: 10 * 60 * 1e3 });
    return res.redirect(url.toString());
  });
  app2.get("/api/google/oauth/callback", async (req, res) => {
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const rawState = typeof req.query.state === "string" ? req.query.state : "";
    const { nonce, redirectUri } = decodeOAuthState(rawState);
    const cookies = (0, import_cookie.parse)(req.headers.cookie ?? "");
    const options = getSessionCookieOptions(req);
    const requestOrigin = `${req.protocol}://${req.get("host")}`;
    let origin = null;
    try {
      origin = redirectUri ? new URL(redirectUri).origin : null;
    } catch {
      origin = null;
    }
    if (!code || !nonce || cookies[GOOGLE_OAUTH_STATE_COOKIE] !== nonce || !origin || redirectUri !== `${origin}/api/google/oauth/callback` || !allowedOrigins().has(origin) && (!PUBLIC_APP_ORIGIN ? origin !== requestOrigin : true) && !["http://localhost", "http://127.0.0.1"].some((local) => origin === local || origin.startsWith(`${local}:`))) {
      return res.status(403).type("html").send(errorPage("Google\u8A8D\u8A3C\u306E\u78BA\u8A8D\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u6700\u521D\u304B\u3089\u30ED\u30B0\u30A4\u30F3\u3057\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"));
    }
    res.clearCookie(GOOGLE_OAUTH_STATE_COOKIE, { ...options, maxAge: -1 });
    try {
      const clientId = process.env.GOOGLE_CLIENT_ID ?? process.env.GOOGLE_OAUTH_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? process.env.GOOGLE_OAUTH_CLIENT_SECRET;
      if (!clientId || !clientSecret) throw new Error("GOOGLE_OAUTH_NOT_CONFIGURED");
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }) });
      if (!tokenResponse.ok) throw new Error("GOOGLE_TOKEN_EXCHANGE_FAILED");
      const token = await tokenResponse.json();
      if (!token.access_token) throw new Error("GOOGLE_ACCESS_TOKEN_MISSING");
      const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token.access_token}` } });
      if (!profileResponse.ok) throw new Error("GOOGLE_USERINFO_FAILED");
      const profile = await profileResponse.json();
      if (!profile.sub) throw new Error("GOOGLE_SUBJECT_MISSING");
      const user = await upsertGoogleUser({ subject: profile.sub, name: profile.name, email: profile.email });
      const session = await createGoogleSession(user.id);
      if (cookies.studyverse_pin) await revokePinSession(cookies.studyverse_pin);
      if (cookies.studyverse_admin) await revokeSiteAdminSession(cookies.studyverse_admin);
      if (cookies.studyverse_teacher) await revokeTeacherAdminSession(cookies.studyverse_teacher);
      for (const name of ["studyverse_pin", "studyverse_admin", "studyverse_teacher"]) res.clearCookie(name, { ...options, maxAge: -1 });
      res.cookie(GOOGLE_SESSION_COOKIE, session.token, { ...options, maxAge: 30 * 24 * 60 * 60 * 1e3 });
      return res.redirect(`${origin}/?oauth=complete`);
    } catch (error) {
      console.error("[Google OAuth] callback failed", error);
      return res.status(502).type("html").send(errorPage("Google\u30ED\u30B0\u30A4\u30F3\u3092\u5B8C\u4E86\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002"));
    }
  });
}

// server/_core/storageProxy.ts
var signedUrlCache = /* @__PURE__ */ new Map();
var SIGNED_URL_CACHE_MS = 20 * 1e3;
function registerStorageProxy(app2) {
  app2.get("/manus-storage/*", async (req, res) => {
    const key = req.params[0];
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }
    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }
    try {
      const cached = signedUrlCache.get(key);
      if (cached && cached.expiresAt > Date.now()) {
        res.set("Cache-Control", "private, max-age=20, must-revalidate");
        res.redirect(307, cached.url);
        return;
      }
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/"
      );
      forgeUrl.searchParams.set("path", key);
      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` }
      });
      if (!forgeResp.ok) {
        const body = await forgeResp.text().catch(() => "");
        console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
        res.status(502).send("Storage backend error");
        return;
      }
      const { url } = await forgeResp.json();
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }
      signedUrlCache.set(key, { url, expiresAt: Date.now() + SIGNED_URL_CACHE_MS });
      res.set("Cache-Control", "private, max-age=20, must-revalidate");
      res.redirect(307, url);
    } catch (err) {
      console.error("[StorageProxy] failed:", err);
      res.status(502).send("Storage proxy error");
    }
  });
}

// server/routers.ts
var import_server4 = require("@trpc/server");
var import_zod2 = require("zod");

// server/_core/heartbeat.ts
var import_server = require("@trpc/server");
var SERVICE = "webdevtoken.v1.WebDevService";
var buildEndpoint = (rpc) => {
  if (!ENV.forgeApiUrl) {
    throw new import_server.TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Heartbeat service URL is not configured (BUILT_IN_FORGE_API_URL)."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new import_server.TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Heartbeat service API key is not configured (BUILT_IN_FORGE_API_KEY)."
    });
  }
  const baseUrl = ENV.forgeApiUrl;
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(`${SERVICE}/${rpc}`, normalizedBase).toString();
};
var callForge = async (rpc, body, userSession) => {
  const endpoint = buildEndpoint(rpc);
  const headers = {
    accept: "application/json",
    authorization: `Bearer ${ENV.forgeApiKey}`,
    "content-type": "application/json",
    "connect-protocol-version": "1"
  };
  if (userSession) {
    headers["x-manus-user-session"] = userSession;
  }
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });
  } catch (error) {
    throw new import_server.TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `Heartbeat ${rpc} network error: ${String(error)}`
    });
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw mapForgeError(response, detail, rpc);
  }
  return await response.json();
};
var mapForgeError = (response, detail, rpc) => {
  const status = response.status;
  let code = "INTERNAL_SERVER_ERROR";
  if (status === 401) code = "UNAUTHORIZED";
  else if (status === 403) code = "FORBIDDEN";
  else if (status === 404) code = "NOT_FOUND";
  else if (status === 400 || status === 422) code = "BAD_REQUEST";
  else if (status === 409) code = "CONFLICT";
  else if (status === 429) code = "TOO_MANY_REQUESTS";
  return new import_server.TRPCError({
    code,
    message: `Heartbeat ${rpc} failed (${status})${detail ? `: ${detail}` : ""}`
  });
};
var stringifyPayload = (payload) => {
  if (payload === void 0 || payload === null) return "{}";
  if (typeof payload === "string") return payload;
  return JSON.stringify(payload);
};
var validateCallbackPath = (path) => {
  if (!path || !path.startsWith("/api/scheduled/")) {
    throw new import_server.TRPCError({
      code: "BAD_REQUEST",
      message: "callback path must start with /api/scheduled/"
    });
  }
};
async function createHeartbeatJob(job, userSession) {
  validateCallbackPath(job.path);
  return callForge(
    "CreateHeartbeatJob",
    {
      name: job.name,
      cronExpression: job.cron,
      callbackPath: job.path,
      callbackMethod: job.method ?? "POST",
      callbackPayload: stringifyPayload(job.payload),
      description: job.description ?? ""
    },
    userSession
  );
}
async function updateHeartbeatJob(taskUid, patch, userSession) {
  if (patch.path !== void 0) validateCallbackPath(patch.path);
  const body = { taskUid };
  if (patch.cron !== void 0) body.cronExpression = patch.cron;
  if (patch.path !== void 0) body.callbackPath = patch.path;
  if (patch.method !== void 0) body.callbackMethod = patch.method;
  if (patch.payload !== void 0) {
    body.callbackPayload = stringifyPayload(patch.payload);
  }
  if (patch.description !== void 0) body.description = patch.description;
  if (patch.enable !== void 0) body.enable = patch.enable;
  return callForge(
    "UpdateHeartbeatJob",
    body,
    userSession
  );
}

// server/_core/systemRouter.ts
var import_zod = require("zod");

// server/_core/notification.ts
var import_server2 = require("@trpc/server");
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString(input.title)) {
    throw new import_server2.TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString(input.content)) {
    throw new import_server2.TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new import_server2.TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new import_server2.TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new import_server2.TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new import_server2.TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
var import_server3 = require("@trpc/server");
var import_superjson = __toESM(require("superjson"), 1);
var t = import_server3.initTRPC.context().create({
  transformer: import_superjson.default
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new import_server3.TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  const user = ctx.user;
  return withActiveMembership(ctx.activeMembership, () => next({
    ctx: {
      ...ctx,
      user
    }
  }));
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new import_server3.TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    import_zod.z.object({
      timestamp: import_zod.z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    import_zod.z.object({
      title: import_zod.z.string().min(1, "title is required"),
      content: import_zod.z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/news-training.ts
var import_drizzle_orm3 = require("drizzle-orm");
var FEEDS = [
  ["NPR", "https://feeds.npr.org/1001/rss.xml"],
  ["The Guardian", "https://www.theguardian.com/world/rss"],
  ["VOX", "https://www.vox.com/rss/index.xml"]
];
var GEMINI_MODEL = "gemini-3.5-flash-lite";
var levelSpec = {
  basic: { min: 150, max: 250, target: "150\u301C250\u8A9E\u7A0B\u5EA6\u3002\u77ED\u3044\u6BB5\u843D\u30923\u301C4\u6BB5\u843D", label: "\u57FA\u672C\uFF08\u4E2D\u5B66\u30FB\u82F1\u691C3\u7D1A\uFF09" },
  standard: { min: 250, max: 600, target: "450\u301C600\u8A9E\u7A0B\u5EA6\u3002\u5185\u5BB9\u3092\u8A73\u3057\u304F\u8AAC\u660E\u3059\u308B5\u301C7\u6BB5\u843D", label: "\u6A19\u6E96\uFF08\u5171\u901A\u30C6\u30B9\u30C8\u30FB\u82F1\u691C2\u7D1A\uFF09" },
  advanced: { min: 350, max: 800, target: "600\u301C800\u8A9E\u7A0B\u5EA6\u3002\u80CC\u666F\u30FB\u56E0\u679C\u95A2\u4FC2\u30FB\u8907\u6570\u306E\u8996\u70B9\u3092\u542B\u30807\u301C10\u6BB5\u843D", label: "\u5FDC\u7528\uFF08\u96E3\u95A2\u79C1\u5927\u30FB\u82F1\u691C\u6E961\u7D1A\uFF09" }
};
var todayJst = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(/* @__PURE__ */ new Date());
var cleanXml = (value) => value.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
var words = (text2) => text2.trim().split(/\s+/).filter(Boolean).length;
var topicKey = (title) => title.toLowerCase().replace(/[^a-z0-9ぁ-んァ-ヶ一-龠]+/g, " ").split(/\s+/).filter(Boolean).slice(0, 18).join(" ");
async function fetchFeed(name, url) {
  const response = await fetch(url, { headers: { "user-agent": "Worbit News Reader/1.0" } });
  if (!response.ok) throw new Error(`RSS\u53D6\u5F97\u5931\u6557: ${name}`);
  const xml = await response.text();
  return Array.from(xml.matchAll(/<item[\s\S]*?<\/item>/gi)).map((item) => {
    const raw = item[0];
    const title = cleanXml(raw.match(/<title[\s\S]*?>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const link = cleanXml(raw.match(/<link[\s\S]*?>([\s\S]*?)<\/link>/i)?.[1] ?? "");
    const description = cleanXml(raw.match(/<(?:description|content:encoded)[^>]*>([\s\S]*?)<\/(?:description|content:encoded)>/i)?.[1] ?? "");
    return { sourceName: name, sourceUrl: link, title, summary: description.slice(0, 1800), topicKey: topicKey(title) };
  }).filter((item) => item.title && item.sourceUrl);
}
async function chooseArticle() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const history = await db.select({ topicKey: newsRssHistory.topicKey, sourceUrl: newsRssHistory.sourceUrl }).from(newsRssHistory).orderBy((0, import_drizzle_orm3.desc)(newsRssHistory.usedAt)).limit(30);
  const seen = new Set(history.map((row) => row.sourceUrl));
  const recentTopics = history.map((row) => row.topicKey);
  const candidates = (await Promise.all(FEEDS.map(([name, url]) => fetchFeed(name, url).catch(() => [])))).flat();
  const candidate = candidates.find((item) => !seen.has(item.sourceUrl) && !recentTopics.some((old) => {
    const tokens = new Set(old.split(" "));
    const overlap = item.topicKey.split(" ").filter((token) => tokens.has(token)).length;
    return overlap >= 3;
  })) ?? candidates.find((item) => !seen.has(item.sourceUrl));
  if (!candidate) throw new Error("\u672A\u4F7F\u7528\u306ERSS\u8A18\u4E8B\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093");
  await db.insert(newsRssHistory).values(candidate).onDuplicateKeyUpdate({ set: { usedAt: /* @__PURE__ */ new Date() } });
  return candidate;
}
function parseGeminiJson(text2) {
  const stripped = text2.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(stripped);
}
async function generateLesson(source, level) {
  if (!ENV.geminiApiKey) throw new Error("GEMINI_API_KEY\u304C\u8A2D\u5B9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093");
  const spec = levelSpec[level];
  const prompt = `You are an English teaching editor. Based only on this RSS item, create a ${spec.label} reading lesson. Return JSON only with keys body, translation, quizzes. Aim for ${spec.target}. The minimum validation length is ${spec.min} words, so do not produce an extremely short summary. Organize the body into the requested number of paragraphs, with natural transitions and enough detail for the level. Retain important proper nouns and explain relevant background, causes, effects, and viewpoints when appropriate. translation is a complete natural Japanese translation. quizzes must be exactly 3 four-choice questions: main idea, detail, inference. Each quiz has question, choices (exactly 4 strings), answer (0-3), explanation in Japanese. Never invent facts beyond the source.
TITLE: ${source.title}
SOURCE SUMMARY: ${source.summary}`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(ENV.geminiApiKey)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.25, responseMimeType: "application/json" } })
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 800);
      throw new Error(`Gemini API error ${response.status}: ${detail}`);
    }
    const payload = await response.json();
    const text2 = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    try {
      const result = parseGeminiJson(text2);
      if (!result.body || !result.translation || result.quizzes?.length !== 3 || result.quizzes.some((q) => !q.question || q.choices?.length !== 4 || q.answer < 0 || q.answer > 3)) throw new Error("\u5FC5\u9808\u9805\u76EE\u4E0D\u8DB3");
      const count2 = words(result.body);
      if (count2 < spec.min || count2 > spec.max) throw new Error(`\u8A9E\u6570\u4E0D\u8DB3: ${count2}`);
      return { ...result, wordCount: count2 };
    } catch (error) {
      if (attempt === 3) throw new Error(`Gemini\u51FA\u529B\u691C\u8A3C\u5931\u6557: ${String(error)}`);
    }
  }
  throw new Error("\u751F\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F");
}
async function ensureTodayArticle() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const day = todayJst();
  const existing = await db.select().from(newsArticles).where((0, import_drizzle_orm3.eq)(newsArticles.publishDay, day)).orderBy((0, import_drizzle_orm3.desc)(newsArticles.createdAt)).limit(1);
  const article = existing[0] ?? await (async () => {
    const source = await chooseArticle();
    await db.insert(newsArticles).values({ publishDay: day, ...source });
    return (await db.select().from(newsArticles).where((0, import_drizzle_orm3.eq)(newsArticles.sourceUrl, source.sourceUrl)).limit(1))[0];
  })();
  return article;
}
async function ensureTodayLesson(level) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const article = await ensureTodayArticle();
  const existing = (await db.select().from(newsLessons).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(newsLessons.articleId, article.id), (0, import_drizzle_orm3.eq)(newsLessons.level, level))).limit(1))[0];
  if (!existing) {
    const generated = await generateLesson(article, level);
    await db.insert(newsLessons).values({ articleId: article.id, level, body: generated.body, translation: generated.translation, quizJson: JSON.stringify(generated.quizzes), wordCount: generated.wordCount });
  }
  return getNewsById(article.id);
}
async function ensureTodayNews() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const article = await ensureTodayArticle();
  const lessons = await db.select().from(newsLessons).where((0, import_drizzle_orm3.eq)(newsLessons.articleId, article.id));
  for (const level of ["basic", "standard", "advanced"]) {
    if (!lessons.some((lesson) => lesson.level === level)) {
      const generated = await generateLesson(article, level);
      await db.insert(newsLessons).values({ articleId: article.id, level, body: generated.body, translation: generated.translation, quizJson: JSON.stringify(generated.quizzes), wordCount: generated.wordCount });
    }
  }
  return await getNewsById(article.id);
}
function mapLesson(row) {
  return { id: row.id, level: row.level, body: row.body, translation: row.translation, quizzes: JSON.parse(row.quizJson), wordCount: row.wordCount };
}
async function getNewsById(articleId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const article = (await db.select().from(newsArticles).where((0, import_drizzle_orm3.eq)(newsArticles.id, articleId)).limit(1))[0];
  if (!article) return null;
  const lessons = await db.select().from(newsLessons).where((0, import_drizzle_orm3.eq)(newsLessons.articleId, articleId));
  return { ...article, lessons: lessons.map(mapLesson) };
}
async function listNewsArchive() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1e3);
  const rows = await db.select().from(newsArticles).where((0, import_drizzle_orm3.gte)(newsArticles.createdAt, cutoff)).orderBy((0, import_drizzle_orm3.desc)(newsArticles.publishDay));
  return Promise.all(rows.map((row) => getNewsById(row.id)));
}
async function saveNewsStudyRecord(userId, input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const wpm = Math.max(0, Math.round(input.wordCount / Math.max(input.elapsedSeconds / 60, 1 / 60)));
  await db.insert(newsStudyRecords).values({ userId, ...input, wpm });
  const previous = await db.select().from(newsStudyRecords).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(newsStudyRecords.userId, userId), import_drizzle_orm3.sql`${newsStudyRecords.id} < LAST_INSERT_ID()`)).orderBy((0, import_drizzle_orm3.desc)(newsStudyRecords.createdAt)).limit(1);
  return { wpm, previousWpm: previous[0]?.wpm ?? null };
}
async function lookupNewsWord(raw) {
  const lemma = raw.toLowerCase().replace(/[^a-z'-]/g, "").slice(0, 100);
  if (!lemma) return { lemma: raw, meaning: "\u56FA\u6709\u540D\u8A5E\u30FB\u8F9E\u66F8\u672A\u767B\u9332\u306E\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059" };
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const cached = (await db.select().from(newsDictionaryCache).where((0, import_drizzle_orm3.eq)(newsDictionaryCache.lemma, lemma)).limit(1))[0];
  if (cached) return cached;
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lemma)}`);
    if (!response.ok) throw new Error("not-found");
    const data = await response.json();
    const meaning = data[0]?.meanings?.[0]?.definitions?.[0]?.definition;
    if (!meaning) throw new Error("not-found");
    await db.insert(newsDictionaryCache).values({ lemma, meaning }).onDuplicateKeyUpdate({ set: { meaning } });
    return { lemma, meaning };
  } catch {
    return { lemma, meaning: "\u56FA\u6709\u540D\u8A5E\u30FB\u8F9E\u66F8\u672A\u767B\u9332\u306E\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059" };
  }
}
async function cleanupOldNews() {
  const db = await getDb();
  if (!db) return { deleted: 0 };
  const cutoff = new Date(Date.now() - 8 * 24 * 60 * 60 * 1e3);
  const old = await db.select({ id: newsArticles.id }).from(newsArticles).where(import_drizzle_orm3.sql`${newsArticles.createdAt} < ${cutoff}`);
  for (const row of old) {
    await db.delete(newsLessons).where((0, import_drizzle_orm3.eq)(newsLessons.articleId, row.id));
    await db.delete(newsArticles).where((0, import_drizzle_orm3.eq)(newsArticles.id, row.id));
  }
  return { deleted: old.length };
}

// server/wordbook-scan.ts
var GEMINI_MODEL2 = "gemini-3.5-flash-lite";
function cleanWord(value) {
  return value.replace(/^\s*(?:\d+|[.)\-])\s*/, "").replace(/\[[^\]]*\]|\([^)]*\)/g, "").replace(/[^A-Za-z][^A-Za-z' -]*$/g, "").replace(/\s+/g, " ").trim();
}
function cleanMeaning(value) {
  return value.replace(/^\s*(?:\d+|[.)\-])\s*/, "").replace(/\[[^\]]*\]/g, "").replace(/[|•·]+/g, " ").replace(/\s+/g, " ").trim();
}
function parseJson(text2) {
  const stripped = text2.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(stripped);
}
async function scanWordbookImages(images) {
  if (!ENV.geminiApiKey) throw new Error("GEMINI_API_KEY\u304C\u8A2D\u5B9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093");
  if (images.length < 1 || images.length > 10) throw new Error("\u753B\u50CF\u306F1\u301C10\u679A\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");
  const parts = [
    { text: 'You are an OCR editor for an English vocabulary book. Read every visible English headword and its Japanese meaning from all page images. Pair each English word with the closest correct Japanese meaning, preserve important spelling, and ignore page numbers, parts of speech marks, examples, headings, and unrelated text. Return JSON only in this exact shape: {"pairs":[{"word":"...","meaning":"..."}]}. Do not invent a pair when either side is unreadable. Remove duplicate pairs across pages.' },
    ...images.flatMap((image) => [
      { inline_data: { mime_type: image.mimeType, data: image.data } }
    ])
  ];
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL2}:generateContent?key=${encodeURIComponent(ENV.geminiApiKey)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.1, responseMimeType: "application/json" } })
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 800);
      throw new Error(`Gemini API error ${response.status}: ${detail}`);
    }
    const payload = await response.json();
    const text2 = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    try {
      const parsed = parseJson(text2);
      const pairs = [];
      for (const raw of parsed.pairs ?? []) {
        const word = typeof raw.word === "string" ? cleanWord(raw.word) : "";
        const meaning = typeof raw.meaning === "string" ? cleanMeaning(raw.meaning) : "";
        if (!/^[A-Za-z][A-Za-z' -]*$/.test(word) || !meaning || !/[\u3040-\u30ff\u3400-\u9fff]/.test(meaning)) continue;
        if (!pairs.some((pair) => pair.word.toLowerCase() === word.toLowerCase() && pair.meaning === meaning)) pairs.push({ word, meaning });
      }
      if (!pairs.length) throw new Error("\u5358\u8A9E\u30DA\u30A2\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F");
      return pairs;
    } catch (error) {
      if (attempt === 3) throw new Error(`Gemini\u51FA\u529B\u691C\u8A3C\u5931\u6557: ${String(error)}`);
    }
  }
  throw new Error("\u5358\u8A9E\u5E33\u306E\u8AAD\u307F\u53D6\u308A\u306B\u5931\u6557\u3057\u307E\u3057\u305F");
}

// server/premium.ts
var import_drizzle_orm4 = require("drizzle-orm");
var defaultProducts = [
  { code: "free_trial", name: "\u7121\u6599\u304A\u8A66\u3057\u30D1\u30C3\u30AF", description: "7\u65E5\u9593\uFF0BAI\u8AAD\u307F\u53D6\u308A\u89E3\u653E\uFF0B\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD", price: 0, durationDays: 7, deckSlots: 0, bonusCoins: 0, includesPremium: true, includesAiScan: true },
  { code: "trial", name: "\u304A\u8A66\u3057\u30D1\u30C3\u30AF", description: "7\u65E5\u9593\uFF0B\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\uFF08\u54045\u500B\uFF09\uFF0B\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD", price: 300, durationDays: 7, deckSlots: 5, bonusCoins: 0, includesPremium: true, includesAiScan: false },
  { code: "standard", name: "\u5B9A\u756A\u30D1\u30C3\u30AF", description: "30\u65E5\u9593\uFF0B\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\uFF08\u540410\u500B\uFF09\uFF0BAI\u8AAD\u307F\u53D6\u308A\uFF0B\u304A\u307E\u305150\u30B3\u30A4\u30F3\uFF0B\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD", price: 1e3, durationDays: 30, deckSlots: 10, bonusCoins: 50, includesPremium: true, includesAiScan: true },
  { code: "bundle", name: "\u307E\u3068\u3081\u30D1\u30C3\u30AF", description: "90\u65E5\u9593\uFF0B\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\uFF08\u540415\u500B\uFF09\uFF0BAI\u8AAD\u307F\u53D6\u308A\uFF0B\u304A\u307E\u3051250\u30B3\u30A4\u30F3\uFF0B\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD", price: 2500, durationDays: 90, deckSlots: 15, bonusCoins: 250, includesPremium: true, includesAiScan: true },
  { code: "slots_s", name: "\u8FFD\u52A0\u30D1\u30C3\u30AFS", description: "\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\uFF08\u54045\u500B\uFF09", price: 100, durationDays: null, deckSlots: 5, bonusCoins: 0, includesPremium: false, includesAiScan: false },
  { code: "slots_m", name: "\u8FFD\u52A0\u30D1\u30C3\u30AFM", description: "\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\uFF08\u540410\u500B\uFF09", price: 200, durationDays: null, deckSlots: 10, bonusCoins: 0, includesPremium: false, includesAiScan: false },
  { code: "slots_l", name: "\u8FFD\u52A0\u30D1\u30C3\u30AFL", description: "\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\uFF08\u540415\u500B\uFF09", price: 300, durationDays: null, deckSlots: 15, bonusCoins: 0, includesPremium: false, includesAiScan: false }
];
var tokyoParts2 = (date = /* @__PURE__ */ new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  return Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
};
var tokyoDay2 = (date = /* @__PURE__ */ new Date()) => {
  const p = tokyoParts2(date);
  return `${p.year}-${p.month}-${p.day}`;
};
var tokyoMonth2 = (date = /* @__PURE__ */ new Date()) => tokyoDay2(date).slice(0, 7);
var addDays = (date, days) => new Date(date.getTime() + days * 864e5);
async function ensureShopProducts() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  for (const product of defaultProducts) {
    await db.insert(shopProducts).values(product).onDuplicateKeyUpdate({ set: { updatedAt: /* @__PURE__ */ new Date() } });
  }
}
async function getFeatureAccess(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const user = (await db.select({ role: users.role }).from(users).where((0, import_drizzle_orm4.eq)(users.id, userId)).limit(1))[0];
  const entitlement = (await db.select().from(premiumEntitlements).where((0, import_drizzle_orm4.eq)(premiumEntitlements.userId, userId)).limit(1))[0];
  const now = /* @__PURE__ */ new Date();
  const premium = user?.role === "admin" || Boolean(entitlement?.premiumUntil && entitlement.premiumUntil > now);
  const aiScan = user?.role === "admin" || Boolean(entitlement?.aiScanUntil && entitlement.aiScanUntil > now);
  const usedThisMonth = (await db.select({ id: todayTopicUsage.id }).from(todayTopicUsage).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(todayTopicUsage.userId, userId), (0, import_drizzle_orm4.eq)(todayTopicUsage.monthKey, tokyoMonth2())))).length;
  const premiumUntil = entitlement?.premiumUntil ?? null;
  const premiumExpiryNoticeDays = premiumUntil && premiumUntil > now ? Math.ceil((premiumUntil.getTime() - now.getTime()) / 864e5) : null;
  return { premium, aiScan, usedTodayTopicDays: usedThisMonth, topicDaysRemaining: premium ? null : Math.max(0, 7 - usedThisMonth), extraDeckSlots: entitlement?.extraDeckSlots ?? 0, premiumUntil, aiScanUntil: entitlement?.aiScanUntil ?? null, cancellationRequestedAt: entitlement?.cancellationRequestedAt ?? null, premiumExpiryNoticeDays: [1, 3, 7].includes(premiumExpiryNoticeDays ?? 0) ? premiumExpiryNoticeDays : null };
}
async function requestPremiumCancellation(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const entitlement = (await db.select().from(premiumEntitlements).where((0, import_drizzle_orm4.eq)(premiumEntitlements.userId, userId)).limit(1))[0];
  if (!entitlement?.premiumUntil || entitlement.premiumUntil <= /* @__PURE__ */ new Date()) throw new Error("PREMIUM_NOT_ACTIVE");
  const now = /* @__PURE__ */ new Date();
  await db.update(premiumEntitlements).set({ premiumUntil: now, aiScanUntil: now, cancellationRequestedAt: now, updatedAt: now }).where((0, import_drizzle_orm4.eq)(premiumEntitlements.userId, userId));
  return getFeatureAccess(userId);
}
async function consumeTodayTopicDay(userId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const access = await getFeatureAccess(userId);
  if (!access.premium && access.usedTodayTopicDays >= 7) throw new Error("TODAY_TOPIC_LIMIT_REACHED");
  await db.insert(todayTopicUsage).values({ userId, monthKey: tokyoMonth2(), dayKey: tokyoDay2() }).onDuplicateKeyUpdate({ set: { monthKey: tokyoMonth2() } });
  return getFeatureAccess(userId);
}
async function listShopProducts() {
  await ensureShopProducts();
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  return db.select().from(shopProducts).where((0, import_drizzle_orm4.eq)(shopProducts.active, true));
}
async function listManageableShopProducts() {
  await ensureShopProducts();
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  return db.select().from(shopProducts);
}
async function updateShopProduct(input) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const product = (await db.select({ price: shopProducts.price }).from(shopProducts).where((0, import_drizzle_orm4.eq)(shopProducts.id, input.productId)).limit(1))[0];
  if (!product) throw new Error("SHOP_PRODUCT_NOT_FOUND");
  const nextPrice = input.price ?? product.price;
  if (input.salePrice !== void 0 && input.salePrice !== null && input.salePrice >= nextPrice) throw new Error("SHOP_SALE_PRICE_INVALID");
  const changes = { updatedAt: /* @__PURE__ */ new Date() };
  if (input.price !== void 0) changes.price = input.price;
  if (input.salePrice !== void 0) changes.salePrice = input.salePrice;
  if (input.saleLabel !== void 0) changes.saleLabel = input.saleLabel;
  if (input.active !== void 0) changes.active = input.active;
  await db.update(shopProducts).set(changes).where((0, import_drizzle_orm4.eq)(shopProducts.id, input.productId));
  return (await db.select().from(shopProducts).where((0, import_drizzle_orm4.eq)(shopProducts.id, input.productId)).limit(1))[0];
}
async function purchaseShopProduct(userId, productId) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  try {
    await db.transaction(async (tx) => {
      const product = (await tx.select().from(shopProducts).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(shopProducts.id, productId), (0, import_drizzle_orm4.eq)(shopProducts.active, true))).limit(1))[0];
      if (!product) throw new Error("SHOP_PRODUCT_NOT_FOUND");
      const currentEntitlement = (await tx.select().from(premiumEntitlements).where((0, import_drizzle_orm4.eq)(premiumEntitlements.userId, userId)).limit(1))[0];
      if (product.durationDays && currentEntitlement?.premiumUntil && currentEntitlement.premiumUntil > /* @__PURE__ */ new Date()) {
        throw new Error("PREMIUM_PACK_ACTIVE");
      }
      if (product.code === "free_trial") {
        const alreadyPurchased = (await tx.select({ id: shopPurchases.id }).from(shopPurchases).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(shopPurchases.userId, userId), (0, import_drizzle_orm4.eq)(shopPurchases.productId, productId))).limit(1))[0];
        if (alreadyPurchased) throw new Error("SHOP_ALREADY_PURCHASED");
      }
      const price = product.salePrice ?? product.price;
      if (price) {
        const debit = await tx.update(users).set({ marketCoins: import_drizzle_orm4.sql`${users.marketCoins} - ${price}` }).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(users.id, userId), import_drizzle_orm4.sql`${users.marketCoins} >= ${price}`));
        const affectedRows = Array.isArray(debit) ? Number(debit[0]?.affectedRows ?? 0) : 0;
        if (affectedRows !== 1) throw new Error("MARKET_COIN_INSUFFICIENT");
      }
      const current = currentEntitlement;
      const now = /* @__PURE__ */ new Date();
      const baseUntil = current?.premiumUntil && current.premiumUntil > now ? current.premiumUntil : now;
      const nextPremiumUntil = product.durationDays ? addDays(baseUntil, product.durationDays) : current?.premiumUntil ?? null;
      const baseAiUntil = current?.aiScanUntil && current.aiScanUntil > now ? current.aiScanUntil : now;
      const nextAiUntil = product.includesAiScan && product.durationDays ? addDays(baseAiUntil, product.durationDays) : current?.aiScanUntil ?? null;
      await tx.insert(premiumEntitlements).values({ userId, premiumUntil: product.includesPremium ? nextPremiumUntil : current?.premiumUntil ?? null, cancellationRequestedAt: product.includesPremium ? null : current?.cancellationRequestedAt ?? null, aiScanUntil: product.includesAiScan ? nextAiUntil : current?.aiScanUntil ?? null, extraDeckSlots: (current?.extraDeckSlots ?? 0) + product.deckSlots }).onDuplicateKeyUpdate({ set: { premiumUntil: product.includesPremium ? nextPremiumUntil : current?.premiumUntil ?? null, cancellationRequestedAt: product.includesPremium ? null : current?.cancellationRequestedAt ?? null, aiScanUntil: product.includesAiScan ? nextAiUntil : current?.aiScanUntil ?? null, extraDeckSlots: (current?.extraDeckSlots ?? 0) + product.deckSlots, updatedAt: /* @__PURE__ */ new Date() } });
      if (product.bonusCoins) await tx.update(users).set({ marketCoins: import_drizzle_orm4.sql`${users.marketCoins} + ${product.bonusCoins}` }).where((0, import_drizzle_orm4.eq)(users.id, userId));
      const purchase = await tx.insert(shopPurchases).values({ userId, productId, pricePaid: price, purchaseKey: product.code === "free_trial" ? `free_trial:${userId}:${productId}` : null });
      if (price) {
        const purchaseId = Number(purchase[0]?.insertId ?? Date.now());
        await tx.insert(marketCoinTransactions).values({ userId, amount: -price, type: "market_purchase", referenceKey: `shop:${productId}:${userId}:${purchaseId}` });
      }
    });
  } catch (error) {
    if (error?.code === "ER_DUP_ENTRY") throw new Error("SHOP_ALREADY_PURCHASED");
    throw error;
  }
  return getFeatureAccess(userId);
}
var premiumErrorMessage = (code) => code === "TODAY_TOPIC_LIMIT_REACHED" ? "Today's Topic\u306F\u901A\u5E38\u30E6\u30FC\u30B6\u30FC\u306E\u5834\u5408\u30011\u304B\u6708\u306B7\u65E5\u5206\u307E\u3067\u5229\u7528\u3067\u304D\u307E\u3059\u3002" : code === "MARKET_COIN_INSUFFICIENT" ? "\u30B3\u30A4\u30F3\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059\u3002" : code === "SHOP_PRODUCT_NOT_FOUND" ? "\u5546\u54C1\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002" : code === "SHOP_ALREADY_PURCHASED" ? "\u7121\u6599\u304A\u8A66\u3057\u30D1\u30C3\u30AF\u306F1\u56DE\u3060\u3051\u53D7\u3051\u53D6\u308C\u307E\u3059\u3002" : code === "PREMIUM_PACK_ACTIVE" ? "\u671F\u9650\u4ED8\u304D\u30D1\u30C3\u30AF\u306F\u3001\u73FE\u5728\u306E\u30D7\u30EC\u30DF\u30A2\u30E0\u671F\u9650\u304C\u7D42\u4E86\u3059\u308B\u307E\u3067\u8CFC\u5165\u3067\u304D\u307E\u305B\u3093\u3002" : code === "PREMIUM_NOT_ACTIVE" ? "\u73FE\u5728\u6709\u52B9\u306A\u30D7\u30EC\u30DF\u30A2\u30E0\u671F\u9650\u304C\u3042\u308A\u307E\u305B\u3093\u3002" : code === "SHOP_SALE_PRICE_INVALID" ? "\u30BB\u30FC\u30EB\u4FA1\u683C\u306F\u901A\u5E38\u4FA1\u683C\u3088\u308A\u5B89\u304F\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : code;

// server/routers.ts
function toUserMessage(error) {
  const code = error instanceof Error ? error.message : "";
  if (code === "CLASSROOM_REQUIRED")
    throw new import_server4.TRPCError({
      code: "PRECONDITION_FAILED",
      message: "\u6559\u5BA4\u3078\u306E\u53C2\u52A0\u3092\u5B8C\u4E86\u3057\u3066\u304B\u3089\u5229\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "CLASSROOM_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "NOT_FOUND",
      message: "\u5B66\u6821\u30B3\u30FC\u30C9\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u5165\u529B\u5185\u5BB9\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "APPLICATION_REQUIRED")
    throw new import_server4.TRPCError({
      code: "PRECONDITION_FAILED",
      message: "\u3053\u306E\u5B66\u6821\u3078\u306E\u53C2\u52A0\u7533\u8ACB\u304C\u5FC5\u8981\u3067\u3059\u3002\u7533\u8ACB\u3092\u9001\u4FE1\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "APPLICATION_PENDING")
    throw new import_server4.TRPCError({
      code: "PRECONDITION_FAILED",
      message: "\u5B66\u6821\u3078\u306E\u53C2\u52A0\u7533\u8ACB\u3092\u78BA\u8A8D\u4E2D\u3067\u3059\u3002\u627F\u8A8D\u3055\u308C\u308B\u307E\u3067\u304A\u5F85\u3061\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "APPLICATION_REJECTED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u5B66\u6821\u3078\u306E\u53C2\u52A0\u7533\u8ACB\u306F\u4E0D\u8A31\u53EF\u306B\u306A\u3063\u3066\u3044\u307E\u3059\u3002\u3082\u3046\u4E00\u5EA6\u7533\u8ACB\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "MONSTER_BACKGROUND_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u30E2\u30F3\u30B9\u30BF\u30FC\u80CC\u666F\u306F5MB\u4EE5\u4E0B\u306EPNG\u30FBJPEG\u30FBWebP\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "LOGIN_BACKGROUND_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u80CC\u666F\u753B\u50CF\u306F5MB\u4EE5\u4E0B\u306EPNG\u30FBJPEG\u30FBWebP\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "WORD_BOOK_FORBIDDEN")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u5358\u8A9E\u5E33\u3092\u7DE8\u96C6\u3059\u308B\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "INVALID_CLASSROOM_CODE")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u500B\u4EBA\u5229\u7528\u30B3\u30FC\u30C9\u306F\u82F1\u6570\u5B57\u3068\u30CF\u30A4\u30D5\u30F3\u306E3\u301C32\u6587\u5B57\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "CLASSROOM_CODE_ALREADY_USED")
    throw new import_server4.TRPCError({
      code: "CONFLICT",
      message: "\u305D\u306E\u30B3\u30FC\u30C9\u306F\u65E2\u5B58\u306E\u6559\u5BA4\u3067\u4F7F\u7528\u3055\u308C\u3066\u3044\u307E\u3059\u3002"
    });
  if (code === "WORD_BOOK_NOT_FOUND" || code === "ANNOUNCEMENT_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "NOT_FOUND",
      message: "\u6307\u5B9A\u3055\u308C\u305F\u60C5\u5831\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "SITE_ADMIN_REQUIRED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u30B3\u30A4\u30F3\u914D\u5E03\u306F\u5168\u4F53\u7BA1\u7406\u8005\u306E\u307F\u5B9F\u884C\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "GLOBAL_MANAGER_REQUIRED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u8A2D\u5B9A\u306F\u5168\u4F53\u7BA1\u7406\u8005\u306E\u307F\u5909\u66F4\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "CLASSROOM_MANAGER_REQUIRED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u64CD\u4F5C\u306F\u5148\u751F\u307E\u305F\u306F\u6559\u5BA4\u7BA1\u7406\u8005\u306E\u307F\u304C\u5B9F\u884C\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "MEMBER_DETAIL_FORBIDDEN")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u5229\u7528\u8005\u306E\u8A73\u7D30\u3092\u95B2\u89A7\u3059\u308B\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "MEMBER_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "NOT_FOUND",
      message: "\u5BFE\u8C61\u306E\u5229\u7528\u8005\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "GLOBAL_MANAGER_REQUIRED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u5168\u4F53\u516C\u958B\u306F\u5168\u4F53\u7BA1\u7406\u8005\u306E\u307F\u304C\u5B9F\u884C\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "RECOMMENDED_TEST_NOT_AVAILABLE")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u3053\u306E\u6559\u6750\u306E\u53D7\u53D6\u671F\u9593\u306F\u7D42\u4E86\u3057\u3066\u3044\u307E\u3059\u3002"
    });
  if (code === "TEST_PERIOD_REQUIRED")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u304A\u77E5\u3089\u305B\u914D\u5E03\u3067\u306F\u8868\u793A\u7D42\u4E86\u65E5\u6642\u3092\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "TEST_PERIOD_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u8868\u793A\u7D42\u4E86\u65E5\u6642\u306F\u8868\u793A\u958B\u59CB\u65E5\u6642\u3088\u308A\u5F8C\u306B\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "WORD_BOOK_DELIVERY_RANGE_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u5358\u8A9E\u5E33\u914D\u5E03\u3067\u306F\u5358\u8A9E\u5E33\u5168\u4F53\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "WORDBOOK_CREATION_DISABLED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u73FE\u5728\u3001\u5229\u7528\u8005\u306B\u3088\u308B\u65B0\u3057\u3044\u5358\u8A9E\u5E33\u306E\u4F5C\u6210\u306F\u505C\u6B62\u3055\u308C\u3066\u3044\u307E\u3059\u3002"
    });
  if (code === "PIN_RATE_LIMITED")
    throw new import_server4.TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "\u30ED\u30B0\u30A4\u30F3\u8A66\u884C\u304C\u591A\u3059\u304E\u307E\u3059\u300215\u5206\u307B\u3069\u5F85\u3063\u3066\u304B\u3089\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "INVALID_PIN_LOGIN")
    throw new import_server4.TRPCError({
      code: "UNAUTHORIZED",
      message: "PIN\u307E\u305F\u306F\u6559\u5BA4\u30B3\u30FC\u30C9\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "TEACHER_ID_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "UNAUTHORIZED",
      message: "\u5148\u751FID\u304C\u6B63\u3057\u304F\u306A\u3044\u304B\u3001\u62C5\u5F53\u6559\u5BA4\u304C\u8A2D\u5B9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002"
    });
  if (code === "PROFILE_NOT_FOUND" || code === "CLASSROOM_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "NOT_FOUND",
      message: "\u6307\u5B9A\u3055\u308C\u305F\u60C5\u5831\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "CALENDAR_EVENT_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "NOT_FOUND",
      message: "\u6307\u5B9A\u3055\u308C\u305F\u4E88\u5B9A\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "CALENDAR_EVENT_FORBIDDEN")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u4E88\u5B9A\u3092\u524A\u9664\u3059\u308B\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "MONSTER_MISSION_NOT_READY")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u3053\u306E\u30DF\u30C3\u30B7\u30E7\u30F3\u306F\u307E\u3060\u9054\u6210\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002"
    });
  if (code === "MONSTER_MISSION_ALREADY_CLAIMED")
    throw new import_server4.TRPCError({
      code: "CONFLICT",
      message: "\u3053\u306E\u5831\u916C\u306F\u3059\u3067\u306B\u53D7\u3051\u53D6\u3063\u3066\u3044\u307E\u3059\u3002"
    });
  if (code === "MONSTER_NOT_COMPLETE")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u6700\u7D42\u9032\u5316\u306B\u9054\u3057\u3066\u304B\u3089\u65B0\u3057\u3044\u30E2\u30F3\u30B9\u30BF\u30FC\u3092\u80B2\u6210\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "MONSTER_EGG_UNAVAILABLE")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u9078\u629E\u3057\u305F\u5375\u3092\u6301\u3063\u3066\u3044\u307E\u305B\u3093\u3002"
    });
  if (code === "MONSTER_CYCLE_ORDER_REQUIRED")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u5468\u56DE\u80B2\u6210\u306F\u53751\u3001\u53752\u3001\u53753\u306E\u9806\u3067\u59CB\u3081\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MONSTER_IMAGE_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u753B\u50CF\u306F5MB\u4EE5\u4E0B\u306EPNG\u30FBJPEG\u30FBWebP\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "PROFILE_IMAGE_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u753B\u50CF\u306F3MB\u4EE5\u4E0B\u306EPNG\u30FBJPEG\u30FBWebP\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "DATABASE_UNAVAILABLE")
    throw new import_server4.TRPCError({
      code: "SERVICE_UNAVAILABLE",
      message: "\u5B66\u7FD2\u30C7\u30FC\u30BF\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3002\u6642\u9593\u3092\u304A\u3044\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "WORDBOOK_LIMIT_REACHED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u901A\u5E38\u30E6\u30FC\u30B6\u30FC\u306F\u5358\u8A9E\u5E33\u30923\u518A\u307E\u3067\u4F5C\u6210\u3067\u304D\u307E\u3059\u3002\u30B7\u30E7\u30C3\u30D7\u3067\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\u3092\u89E3\u653E\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "STUDY_SET_LIMIT_REACHED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u901A\u5E38\u30E6\u30FC\u30B6\u30FC\u306F\u5358\u8A9E\u30AB\u30FC\u30C9\u30923\u3064\u307E\u3067\u4F5C\u6210\u3067\u304D\u307E\u3059\u3002\u30B7\u30E7\u30C3\u30D7\u3067\u8FFD\u52A0\u30C7\u30C3\u30AD\u67A0\u3092\u89E3\u653E\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "STUDY_SET_FORBIDDEN")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u5358\u8A9E\u30AB\u30FC\u30C9\u3078\u8FFD\u52A0\u3059\u308B\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093\u3002"
    });
  if (code === "SHOP_SALE_PRICE_INVALID")
    throw new import_server4.TRPCError({ code: "BAD_REQUEST", message: "\u30BB\u30FC\u30EB\u4FA1\u683C\u306F\u901A\u5E38\u4FA1\u683C\u3088\u308A\u5B89\u304F\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002" });
  if (code === "SHOP_PRODUCT_NOT_FOUND")
    throw new import_server4.TRPCError({ code: "NOT_FOUND", message: "\u30B7\u30E7\u30C3\u30D7\u5546\u54C1\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002" });
  if (code === "SHOP_ALREADY_PURCHASED")
    throw new import_server4.TRPCError({ code: "CONFLICT", message: "\u7121\u6599\u304A\u8A66\u3057\u30D1\u30C3\u30AF\u306F1\u56DE\u3060\u3051\u53D7\u3051\u53D6\u308C\u307E\u3059\u3002" });
  if (code === "CSV_INVALID_ROWS")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u5F62\u5F0F\u304C\u6B63\u3057\u304F\u306A\u3044\u884C\u304C\u3042\u308A\u307E\u3059\u3002\u30D7\u30EC\u30D3\u30E5\u30FC\u3092\u78BA\u8A8D\u3057\u3066\u4FEE\u6B63\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "CSV_LIMIT_EXCEEDED")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "CSV\u306F3,000\u884C\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MARKET_WORDBOOK_FORBIDDEN")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u30DE\u30FC\u30B1\u30C3\u30C8\u3078\u51FA\u54C1\u3067\u304D\u308B\u306E\u306F\u81EA\u5206\u3067\u4F5C\u6210\u3057\u305F\u975E\u516C\u958B\u5358\u8A9E\u5E33\u3060\u3051\u3067\u3059\u3002"
    });
  if (code === "MARKET_WORDBOOK_EMPTY")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u5358\u8A9E\u304C1\u4EF6\u4EE5\u4E0A\u5165\u3063\u305F\u5358\u8A9E\u5E33\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MARKET_IMAGE_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u753B\u50CF\u306F5MB\u4EE5\u4E0B\u306EPNG\u30FBJPEG\u30FBWebP\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MARKET_ITEM_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "NOT_FOUND",
      message: "\u30DE\u30FC\u30B1\u30C3\u30C8\u6559\u6750\u304C\u898B\u3064\u304B\u3089\u306A\u3044\u304B\u3001\u516C\u958B\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002"
    });
  if (code === "MARKET_REVIEW_DOWNLOAD_REQUIRED")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u305F\u6559\u6750\u3060\u3051\u30EC\u30D3\u30E5\u30FC\u3067\u304D\u307E\u3059\u3002"
    });
  if (code === "MARKET_INSUFFICIENT_COINS")
    throw new import_server4.TRPCError({
      code: "PRECONDITION_FAILED",
      message: "\u30DE\u30FC\u30B1\u30C3\u30C8\u30B3\u30A4\u30F3\u304C\u8DB3\u308A\u307E\u305B\u3093\u3002\u30CE\u30FC\u30DE\u30EB\u30DF\u30C3\u30B7\u30E7\u30F3\u306E\u521D\u56DE\u30ED\u30B0\u30A4\u30F3\u5831\u916C\u3092\u53D7\u3051\u53D6\u3063\u3066\u304B\u3089\u8CFC\u5165\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MARKET_SELF_PURCHASE_FORBIDDEN")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u81EA\u5206\u304C\u51FA\u54C1\u3057\u305F\u6559\u6750\u306F\u8CFC\u5165\u3067\u304D\u307E\u305B\u3093\u3002"
    });
  if (code === "COIN_TRANSFER_NOT_FOUND")
    throw new import_server4.TRPCError({
      code: "NOT_FOUND",
      message: "\u9001\u91D1QR\u30B3\u30FC\u30C9\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u65B0\u3057\u3044QR\u30B3\u30FC\u30C9\u3092\u767A\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "COIN_TRANSFER_EXPIRED")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u9001\u91D1QR\u30B3\u30FC\u30C9\u306E\u6709\u52B9\u671F\u9650\u304C\u5207\u308C\u3066\u3044\u307E\u3059\u3002"
    });
  if (code === "COIN_TRANSFER_FORBIDDEN" || code === "COIN_TRANSFER_SELF_FORBIDDEN")
    throw new import_server4.TRPCError({
      code: "FORBIDDEN",
      message: "\u3053\u306E\u9001\u91D1\u64CD\u4F5C\u306F\u5B9F\u884C\u3067\u304D\u307E\u305B\u3093\u3002"
    });
  if (code === "COIN_TRANSFER_ALREADY_CLAIMED")
    throw new import_server4.TRPCError({
      code: "CONFLICT",
      message: "\u3053\u306EQR\u30B3\u30FC\u30C9\u306F\u5225\u306E\u53D7\u53D6\u4EBA\u304C\u78BA\u8A8D\u6E08\u307F\u3067\u3059\u3002"
    });
  if (code === "COIN_TRANSFER_COMPLETED")
    throw new import_server4.TRPCError({
      code: "CONFLICT",
      message: "\u3053\u306E\u9001\u91D1\u306F\u3059\u3067\u306B\u5B8C\u4E86\u3057\u3066\u3044\u307E\u3059\u3002"
    });
  if (code === "COIN_TRANSFER_RECIPIENT_REQUIRED")
    throw new import_server4.TRPCError({
      code: "PRECONDITION_FAILED",
      message: "\u5148\u306B\u76F8\u624B\u304CQR\u30B3\u30FC\u30C9\u3092\u8AAD\u307F\u53D6\u308A\u3001\u53D7\u53D6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MARKET_SOURCE_UNAVAILABLE")
    throw new import_server4.TRPCError({
      code: "CONFLICT",
      message: "\u3053\u306E\u6559\u6750\u306F\u73FE\u5728\u8CFC\u5165\u3067\u304D\u307E\u305B\u3093\u3002"
    });
  if (code === "MARKET_FREE_PERIOD_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u7121\u6599\u671F\u9593\u306F\u958B\u59CB\u30FB\u7D42\u4E86\u306E\u4E21\u65B9\u3092\u8A2D\u5B9A\u3057\u3001\u7D42\u4E86\u3092\u958B\u59CB\u3088\u308A\u5F8C\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MARKET_SALE_PRICE_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u30BB\u30FC\u30EB\u4FA1\u683C\u306F\u901A\u5E38\u4FA1\u683C\u3088\u308A\u5B89\u3044\u91D1\u984D\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "STUDY_FACT_REQUIRED")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u8C46\u77E5\u8B58\u30921\u4EF6\u4EE5\u4E0A\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  if (code === "MAINTENANCE_IMAGE_INVALID")
    throw new import_server4.TRPCError({
      code: "BAD_REQUEST",
      message: "\u505C\u6B62\u753B\u9762\u306E\u80CC\u666F\u753B\u50CF\u306F5MB\u4EE5\u4E0B\u306EPNG\u30FBJPEG\u30FBWebP\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    });
  throw new import_server4.TRPCError({
    code: "INTERNAL_SERVER_ERROR",
    message: "\u51E6\u7406\u3092\u5B8C\u4E86\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002"
  });
}
function getRequestCookie(cookieHeader, name) {
  return (cookieHeader ?? "").split(";").map((item) => item.trim()).find((item) => item.startsWith(`${name}=`))?.slice(name.length + 1);
}
var appRouter = router({
  studySets: router({
    list: protectedProcedure.query(
      async ({ ctx }) => listSavedStudySets(ctx.user.id)
    ),
    create: protectedProcedure.input(
      import_zod2.z.object({
        wordbookId: import_zod2.z.number().int().positive(),
        rangeStart: import_zod2.z.number().int().positive(),
        rangeEnd: import_zod2.z.number().int().positive(),
        label: import_zod2.z.string().trim().max(160).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await saveStudySet(ctx.user.id, {
          ...input,
          label: input.label ?? ""
        });
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    delete: protectedProcedure.input(import_zod2.z.object({ savedStudySetId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      await deleteSavedStudySet(ctx.user.id, input.savedStudySetId);
      return { success: true };
    })
  }),
  profile: router({
    updateName: protectedProcedure.input(import_zod2.z.object({ displayName: import_zod2.z.string().trim().min(1).max(80) })).mutation(async ({ ctx, input }) => {
      try {
        return await updateOwnDisplayName(ctx.user.id, input.displayName);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    uploadAvatar: protectedProcedure.input(import_zod2.z.object({ dataUrl: import_zod2.z.string().max(45e5) })).mutation(async ({ ctx, input }) => {
      try {
        return await uploadOwnAvatar(ctx.user.id, input.dataUrl);
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  wordNotes: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await listVocabularyWordNotes(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    save: protectedProcedure.input(
      import_zod2.z.object({
        wordId: import_zod2.z.number().int().positive(),
        note: import_zod2.z.string().max(500)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await saveVocabularyWordNote(
          ctx.user.id,
          input.wordId,
          input.note
        );
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  calendar: router({
    dashboard: protectedProcedure.query(
      async ({ ctx }) => getCalendarDashboard(ctx.user.id)
    ),
    useRevivalTicket: protectedProcedure.input(import_zod2.z.object({ dateKey: import_zod2.z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })).mutation(async ({ ctx, input }) => {
      try {
        await useRevivalTicket(ctx.user.id, input.dateKey);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  smartNotifications: router({
    publicKey: protectedProcedure.query(() => ({
      publicKey: ENV.vapidPublicKey
    })),
    settings: protectedProcedure.query(
      async ({ ctx }) => getSmartNotificationSettings(ctx.user.id)
    ),
    subscribe: protectedProcedure.input(
      import_zod2.z.object({
        endpoint: import_zod2.z.string().url().max(2048),
        keys: import_zod2.z.record(import_zod2.z.string(), import_zod2.z.string()).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await saveSmartNotificationSubscription(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    save: protectedProcedure.input(
      import_zod2.z.object({
        wordbookId: import_zod2.z.number().int().positive(),
        direction: import_zod2.z.enum(["question", "answer"]),
        enabled: import_zod2.z.boolean(),
        startTime: import_zod2.z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
        endTime: import_zod2.z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        const current = await getSmartNotificationSettings(ctx.user.id);
        const saved = await saveSmartNotificationSettings(ctx.user.id, input);
        const sessionToken = getRequestCookie(ctx.req.headers.cookie, "app_session_id") ?? "";
        if (ENV.forgeApiUrl && ENV.forgeApiKey && input.enabled) {
          if (current?.scheduleCronTaskUid)
            await updateHeartbeatJob(
              current.scheduleCronTaskUid,
              {
                enable: true,
                cron: "0 0 * * * *",
                path: "/api/scheduled/smart-notifications"
              },
              sessionToken
            );
          else {
            const job = await createHeartbeatJob(
              {
                name: `smart-notifications-${ctx.user.id}`,
                cron: "0 0 * * * *",
                path: "/api/scheduled/smart-notifications",
                description: "Worbit smart notification learning"
              },
              sessionToken
            );
            await setSmartNotificationTaskUid(ctx.user.id, job.taskUid);
          }
        } else if (ENV.forgeApiUrl && ENV.forgeApiKey && current?.scheduleCronTaskUid)
          await updateHeartbeatJob(
            current.scheduleCronTaskUid,
            { enable: false },
            sessionToken
          );
        return getSmartNotificationSettings(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    sendTest: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await sendSmartNotificationNow(ctx.user.id);
      } catch (error) {
        console.error("[SmartNotification] immediate delivery failed", {
          userId: ctx.user.id,
          error
        });
        if (error instanceof Error && error.message === "DATABASE_UNAVAILABLE")
          return toUserMessage(error);
        throw new import_server4.TRPCError({
          code: "BAD_GATEWAY",
          message: "\u901A\u77E5\u3092\u9001\u4FE1\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u901A\u77E5\u8A2D\u5B9A\u3068\u7AEF\u672B\u306E\u901A\u77E5\u8A31\u53EF\u3092\u78BA\u8A8D\u3057\u3066\u3001\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002"
        });
      }
    })
  }),
  siteConfig: router({
    studyFacts: publicProcedure.query(() => getStudyFacts()),
    wordbookScanMode: publicProcedure.query(() => getWordbookScanMode()),
    setWordbookScanMode: protectedProcedure.input(import_zod2.z.object({ enabled: import_zod2.z.boolean() })).mutation(async ({ ctx, input }) => {
      try {
        return await setWordbookScanMode(ctx.user.id, input.enabled);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    saveStudyFacts: protectedProcedure.input(
      import_zod2.z.object({
        facts: import_zod2.z.array(
          import_zod2.z.object({
            title: import_zod2.z.string().trim().max(100),
            content: import_zod2.z.string().trim().min(1).max(500)
          })
        ).min(1).max(500)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await saveStudyFacts(ctx.user.id, input.facts);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    inviteSiteUrl: publicProcedure.query(() => getInviteSiteUrl()),
    saveInviteSiteUrl: protectedProcedure.input(import_zod2.z.object({ url: import_zod2.z.string().trim().min(8).max(2048) })).mutation(async ({ ctx, input }) => {
      try {
        return await setInviteSiteUrl(ctx.user.id, input.url);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    loginBackground: publicProcedure.query(() => getLoginBackground()),
    maintenance: publicProcedure.query(() => getMaintenanceConfig()),
    uploadLoginBackground: protectedProcedure.input(import_zod2.z.object({ dataUrl: import_zod2.z.string().max(7e6) })).mutation(async ({ ctx, input }) => {
      try {
        return await uploadLoginBackground(ctx.user.id, input.dataUrl);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    clearLoginBackground: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await clearLoginBackground(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    saveMaintenance: protectedProcedure.input(
      import_zod2.z.object({
        enabled: import_zod2.z.boolean(),
        target: import_zod2.z.enum(["all", "account"]),
        targetUserId: import_zod2.z.number().int().positive().nullable(),
        dataUrl: import_zod2.z.string().max(7e6).nullable().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await saveMaintenanceConfig(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  system: systemRouter,
  siteAdmin: router({
    check: publicProcedure.input(import_zod2.z.object({ password: import_zod2.z.string().min(1).max(256) })).query(({ input }) => ({
      valid: verifySiteAdminPassword(input.password)
    })),
    login: publicProcedure.input(import_zod2.z.object({ password: import_zod2.z.string().min(1).max(256) })).mutation(async ({ ctx, input }) => {
      if (!verifySiteAdminPassword(input.password))
        throw new import_server4.TRPCError({
          code: "UNAUTHORIZED",
          message: "\u5168\u4F53\u7BA1\u7406\u8005\u30D1\u30B9\u30EF\u30FC\u30C9\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093\u3002"
        });
      try {
        const session = await createSiteAdminSession();
        const options = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("studyverse_admin", session.token, {
          ...options,
          maxAge: 8 * 60 * 60 * 1e3
        });
        return {
          user: {
            id: session.user.id,
            name: session.user.name,
            role: session.user.role
          },
          expiresAt: session.expiresAt
        };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    me: publicProcedure.query(async ({ ctx }) => {
      const token = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_admin"
      );
      const session = token ? await getSiteAdminSession(token) : null;
      return session ? {
        id: session.user.id,
        name: session.user.name,
        role: session.user.role
      } : null;
    }),
    wordbookCreationPolicy: protectedProcedure.query(
      async () => getWordbookCreationPolicy()
    ),
    setWordbookCreationDisabled: protectedProcedure.input(import_zod2.z.object({ disabled: import_zod2.z.boolean() })).mutation(async ({ ctx, input }) => {
      try {
        return await setWordbookCreationDisabled(ctx.user.id, input.disabled);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    personalClassroomCodes: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listPersonalClassroomCodes(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      add: protectedProcedure.input(
        import_zod2.z.object({
          code: import_zod2.z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9-]+$/)
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await addPersonalClassroomCode(ctx.user.id, input.code);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      remove: protectedProcedure.input(import_zod2.z.object({ code: import_zod2.z.string().trim().min(3).max(32) })).mutation(async ({ ctx, input }) => {
        try {
          return await removePersonalClassroomCode(ctx.user.id, input.code);
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      const token = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_admin"
      );
      if (token) await revokeSiteAdminSession(token);
      const options = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie("studyverse_admin", { ...options, maxAge: -1 });
      return { success: true };
    })
  }),
  teacherAdmin: router({
    login: publicProcedure.input(import_zod2.z.object({ teacherId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        const session = await createTeacherAdminSession(input.teacherId);
        const options = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("studyverse_teacher", session.token, {
          ...options,
          maxAge: 8 * 60 * 60 * 1e3
        });
        return {
          teacher: {
            id: session.user.id,
            name: session.user.name,
            classroomId: session.classroom.id,
            classroomName: session.classroom.name,
            classroomCode: session.classroom.code
          },
          expiresAt: session.expiresAt
        };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    me: publicProcedure.query(async ({ ctx }) => {
      const token = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_teacher"
      );
      if (!token) return null;
      const session = await getTeacherAdminSession(token);
      return session ? {
        teacher: {
          id: session.user.id,
          name: session.user.name,
          classroomId: session.classroom.id,
          classroomName: session.classroom.name,
          classroomCode: session.classroom.code
        }
      } : null;
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      const token = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_teacher"
      );
      if (token) await revokeTeacherAdminSession(token);
      const options = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie("studyverse_teacher", { ...options, maxAge: -1 });
      return { success: true };
    })
  }),
  auth: router({
    me: publicProcedure.query(async ({ ctx }) => {
      return ctx.user;
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      const pinToken = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_pin"
      );
      const adminToken = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_admin"
      );
      const teacherToken = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_teacher"
      );
      const googleToken = getRequestCookie(
        ctx.req.headers.cookie,
        "studyverse_google_session"
      );
      if (pinToken) await revokePinSession(pinToken);
      if (adminToken) await revokeSiteAdminSession(adminToken);
      if (teacherToken) await revokeTeacherAdminSession(teacherToken);
      if (googleToken) await revokeGoogleSession(googleToken);
      ctx.res.clearCookie("studyverse_pin", { ...cookieOptions, maxAge: -1 });
      ctx.res.clearCookie("studyverse_admin", { ...cookieOptions, maxAge: -1 });
      ctx.res.clearCookie("studyverse_teacher", {
        ...cookieOptions,
        maxAge: -1
      });
      ctx.res.clearCookie("studyverse_google_session", {
        ...cookieOptions,
        maxAge: -1
      });
      return { success: true };
    }),
    pinLogin: publicProcedure.input(
      import_zod2.z.object({
        pin: import_zod2.z.string().regex(/^\d{4}$/),
        classroomCode: import_zod2.z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9-]+$/),
        personalClientId: import_zod2.z.string().trim().min(16).max(128).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        const fingerprint = ctx.req.ip ?? ctx.req.socket.remoteAddress ?? "unknown";
        const result = await authenticateWithPin({
          ...input,
          clientFingerprint: fingerprint
        });
        const options = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("studyverse_pin", result.token, {
          ...options,
          maxAge: 30 * 24 * 60 * 60 * 1e3
        });
        return {
          profile: result.profile,
          classroom: result.classroom,
          expiresAt: result.expiresAt
        };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    oauthClassroomLogin: publicProcedure.input(
      import_zod2.z.object({
        classroomCode: import_zod2.z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9-]+$/).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const account = ctx.user;
      if (!account)
        throw new import_server4.TRPCError({
          code: "UNAUTHORIZED",
          message: "\u30A2\u30AB\u30A6\u30F3\u30C8\u8A8D\u8A3C\u3092\u5B8C\u4E86\u3057\u3066\u304B\u3089\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
        });
      try {
        const result = await authenticateWithOAuth(account.id, input);
        const options = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("studyverse_pin", result.token, {
          ...options,
          maxAge: 30 * 24 * 60 * 60 * 1e3
        });
        return {
          profile: result.profile,
          classroom: result.classroom,
          expiresAt: result.expiresAt
        };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    classroomApplication: router({
      status: publicProcedure.input(
        import_zod2.z.object({
          classroomCode: import_zod2.z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9-]+$/)
        })
      ).query(async ({ ctx, input }) => {
        const account = ctx.user;
        if (!account) return null;
        try {
          return await getOAuthClassroomApplication(
            account.id,
            input.classroomCode
          );
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      request: publicProcedure.input(
        import_zod2.z.object({
          classroomCode: import_zod2.z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9-]+$/).optional()
        })
      ).mutation(async ({ ctx, input }) => {
        const account = ctx.user;
        if (!account)
          throw new import_server4.TRPCError({
            code: "UNAUTHORIZED",
            message: "\u30A2\u30AB\u30A6\u30F3\u30C8\u8A8D\u8A3C\u3092\u5B8C\u4E86\u3057\u3066\u304B\u3089\u7533\u8ACB\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
          });
        try {
          return await requestOAuthClassroomApplication(
            account.id,
            input.classroomCode
          );
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    pinMe: publicProcedure.query(async ({ ctx }) => {
      const token = getRequestCookie(ctx.req.headers.cookie, "studyverse_pin");
      if (!token) return null;
      const result = await getPinSession(token);
      if (!result) return null;
      return {
        profile: {
          id: result.profile.id,
          userId: result.profile.userId,
          displayName: result.profile.displayName,
          avatarUrl: result.profile.avatarUrl,
          classroomRole: result.profile.classroomRole
        },
        classroom: {
          id: result.classroom.id,
          code: result.classroom.code,
          name: result.classroom.name
        }
      };
    }),
    pinLogout: publicProcedure.mutation(async ({ ctx }) => {
      const token = getRequestCookie(ctx.req.headers.cookie, "studyverse_pin");
      if (token) await revokePinSession(token);
      const options = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie("studyverse_pin", { ...options, maxAge: -1 });
      return { success: true };
    })
  }),
  learning: router({
    summary: protectedProcedure.query(
      async ({ ctx }) => getLearningSummary(ctx.user.id)
    ),
    dashboard: protectedProcedure.query(
      async ({ ctx }) => getLearningDashboard(ctx.user.id)
    ),
    saveFocusSession: protectedProcedure.input(
      import_zod2.z.object({
        clientSessionId: import_zod2.z.string().trim().min(8).max(96),
        startedAt: import_zod2.z.date(),
        completedAt: import_zod2.z.date(),
        focusSeconds: import_zod2.z.number().int().min(1).max(4 * 60 * 60)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        const result = await recordFocusSession(ctx.user.id, input);
        return { success: true, ...result };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    saveLearningSession: protectedProcedure.input(
      import_zod2.z.object({
        clientSessionId: import_zod2.z.string().trim().min(8).max(96),
        startedAt: import_zod2.z.date(),
        completedAt: import_zod2.z.date(),
        focusSeconds: import_zod2.z.number().int().min(1).max(4 * 60 * 60),
        source: import_zod2.z.enum(["cards", "ai_select"])
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        const result = await recordLearningSession(ctx.user.id, input);
        return { success: true, ...result };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    recordAnswer: protectedProcedure.input(
      import_zod2.z.object({
        wordId: import_zod2.z.number().int().positive().optional(),
        mode: import_zod2.z.enum(["practice", "test", "journal", "ai_select"]),
        isCorrect: import_zod2.z.boolean(),
        practiceRating: import_zod2.z.enum(["known", "review", "instant", "slow"]).optional(),
        recommendedTestId: import_zod2.z.number().int().positive().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        await recordLearningResult(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    completeAiSelect: protectedProcedure.input(import_zod2.z.object({ subject: import_zod2.z.enum(["english", "kanji"]) })).mutation(async ({ ctx, input }) => {
      try {
        await recordAiSelectCompletion(ctx.user.id, input.subject);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    review: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await listReviewWords(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    trend: protectedProcedure.input(import_zod2.z.object({ period: import_zod2.z.enum(["day", "week", "month"]) })).query(async ({ ctx, input }) => {
      try {
        return await getLearningTrend(ctx.user.id, input.period);
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  management: router({
    insights: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await getManagementInsights(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  monster: router({
    background: protectedProcedure.query(async () => {
      try {
        return await getMonsterBackground();
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    pageBackground: protectedProcedure.query(async () => {
      try {
        return await getMonsterPageBackground();
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    missionBackground: protectedProcedure.query(async () => {
      try {
        return await getMissionBackground();
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    saveMissionBackground: protectedProcedure.input(import_zod2.z.object({ dataUrl: import_zod2.z.string().max(7e6) })).mutation(async ({ ctx, input }) => {
      try {
        return await saveMissionBackground(ctx.user.id, input.dataUrl);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    clearMissionBackground: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await clearMissionBackground(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    saveBackground: protectedProcedure.input(import_zod2.z.object({ dataUrl: import_zod2.z.string().max(7e6) })).mutation(async ({ ctx, input }) => {
      try {
        return await saveMonsterBackground(ctx.user.id, input.dataUrl);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    clearBackground: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await clearMonsterBackground(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    savePageBackground: protectedProcedure.input(import_zod2.z.object({ dataUrl: import_zod2.z.string().max(7e6) })).mutation(async ({ ctx, input }) => {
      try {
        return await saveMonsterPageBackground(ctx.user.id, input.dataUrl);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    clearPageBackground: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await clearMonsterPageBackground(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    images: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await listMonsterImageSettings(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    dashboard: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await getMonsterDashboard(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    claim: protectedProcedure.input(
      import_zod2.z.object({
        missionKey: import_zod2.z.string().min(1).max(96),
        periodKey: import_zod2.z.string().min(1).max(16)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await claimMonsterMission(
          ctx.user.id,
          input.missionKey,
          input.periodKey
        );
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    claimAll: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await claimAvailableMonsterMissions(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    evolve: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await evolveMonster(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    startNew: protectedProcedure.input(import_zod2.z.object({ eggNumber: import_zod2.z.enum(["1", "2", "3"]) })).mutation(async ({ ctx, input }) => {
      try {
        return await startNewMonster(ctx.user.id, input.eggNumber);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    uploadImage: protectedProcedure.input(
      import_zod2.z.object({
        slotKey: import_zod2.z.string().regex(
          /^(?:egg-[1-3]|evolution-(?:[1-9]|1[0-3])|monster-[1-3]-egg|monster-[1-3]-evolution-(?:[1-9]|1[0-3]))$/
        ),
        imageType: import_zod2.z.enum(["egg", "evolution"]),
        eggNumber: import_zod2.z.number().int().min(1).max(3).optional(),
        evolutionStage: import_zod2.z.number().int().min(1).max(13).optional(),
        dataUrl: import_zod2.z.string().max(7e6)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await uploadMonsterImage(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  market: router({
    wallet: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await getMarketCoinWallet(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    invite: router({
      siteUrl: publicProcedure.query(() => getInviteSiteUrl()),
      current: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await getCurrentInviteCode(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      create: protectedProcedure.mutation(async ({ ctx }) => {
        try {
          return await createInviteCode(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      redeem: protectedProcedure.input(import_zod2.z.object({ code: import_zod2.z.string().trim().min(3).max(32) })).mutation(async ({ ctx, input }) => {
        try {
          return await redeemInviteCode(ctx.user.id, input.code);
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    history: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await listMarketCoinTransactions(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    claimGroupReward: protectedProcedure.input(
      import_zod2.z.object({
        periodKey: import_zod2.z.string(),
        rank: import_zod2.z.number().int().min(1).max(3)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await claimGroupReward(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    studyQuest: router({
      status: protectedProcedure.query(({ ctx }) => getStudyQuestStatus(ctx.user.id)),
      join: protectedProcedure.mutation(({ ctx }) => joinStudyQuest(ctx.user.id))
    }),
    createTransfer: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await createCoinTransferRequest(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    transfer: protectedProcedure.input(import_zod2.z.object({ token: import_zod2.z.string().trim().min(16).max(80) })).query(async ({ ctx, input }) => {
      try {
        return await getCoinTransferRequest(ctx.user.id, input.token);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    confirmTransfer: protectedProcedure.input(import_zod2.z.object({ token: import_zod2.z.string().trim().min(16).max(80) })).mutation(async ({ ctx, input }) => {
      try {
        return await confirmCoinTransferRecipient(ctx.user.id, input.token);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    sendTransfer: protectedProcedure.input(
      import_zod2.z.object({
        token: import_zod2.z.string().trim().min(16).max(80),
        amount: import_zod2.z.number().int().positive().max(1e6)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await completeCoinTransfer(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    list: protectedProcedure.query(
      async ({ ctx }) => listMarketItems(ctx.user.id)
    ),
    ranking: protectedProcedure.query(
      async ({ ctx }) => listMarketRankingItems(ctx.user.id)
    ),
    submit: protectedProcedure.input(
      import_zod2.z.object({
        wordbookId: import_zod2.z.number().int().positive(),
        name: import_zod2.z.string().trim().min(1).max(160),
        price: import_zod2.z.number().int().min(0).max(1e6),
        dataUrl: import_zod2.z.string().max(7e6),
        targetGrade: import_zod2.z.enum([
          "\u5C0F\u5B666\u5E74",
          "\u4E2D\u5B661\u5E74",
          "\u4E2D\u5B662\u5E74",
          "\u4E2D\u5B663\u5E74",
          "\u9AD8\u68211\u5E74",
          "\u9AD8\u68212\u5E74",
          "\u9AD8\u68213\u5E74",
          "\u5927\u5B661\u5E74",
          "\u5927\u5B662\u5E74",
          "\u5927\u5B663\u5E74",
          "\u793E\u4F1A\u4EBA"
        ]).optional(),
        difficulty: import_zod2.z.enum(["\u57FA\u790E", "\u6A19\u6E96", "\u5FDC\u7528", "\u767A\u5C55", "\u7814\u7A76"]).optional(),
        catalogWordCount: import_zod2.z.number().int().positive().max(1e6).optional(),
        description: import_zod2.z.string().trim().max(100).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await submitMarketItem(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    download: protectedProcedure.input(import_zod2.z.object({ marketItemId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        return await downloadMarketItem(ctx.user.id, input.marketItemId);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    review: protectedProcedure.input(
      import_zod2.z.object({
        marketItemId: import_zod2.z.number().int().positive(),
        stars: import_zod2.z.number().int().min(1).max(5)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await saveMarketReview(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    report: protectedProcedure.input(
      import_zod2.z.object({
        marketItemId: import_zod2.z.number().int().positive(),
        message: import_zod2.z.string().trim().min(1).max(2e3)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await submitMarketReport(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    reports: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await listMarketReports(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    manage: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await listMarketModerationItems(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    moderate: protectedProcedure.input(
      import_zod2.z.object({
        marketItemId: import_zod2.z.number().int().positive(),
        status: import_zod2.z.enum(["approved", "rejected"]),
        reviewNote: import_zod2.z.string().trim().max(500).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await moderateMarketItem(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    updateSettings: protectedProcedure.input(
      import_zod2.z.object({
        marketItemId: import_zod2.z.number().int().positive(),
        isOfficial: import_zod2.z.boolean(),
        freeFrom: import_zod2.z.date().nullable(),
        freeUntil: import_zod2.z.date().nullable(),
        salePrice: import_zod2.z.number().int().min(0).nullable()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await updateMarketItemSettings(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    delete: protectedProcedure.input(import_zod2.z.object({ marketItemId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        await deleteMarketItem(ctx.user.id, input.marketItemId);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    grantAnnouncement: protectedProcedure.input(
      import_zod2.z.object({
        title: import_zod2.z.string().trim().min(1).max(160),
        body: import_zod2.z.string().trim().min(1).max(5e3),
        coins: import_zod2.z.number().int().positive().max(1e5),
        visibility: import_zod2.z.enum(["classroom", "global"]).default("global"),
        classroomId: import_zod2.z.number().int().positive().optional(),
        scheduledAt: import_zod2.z.date().optional(),
        expiresAt: import_zod2.z.date().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await createAnnouncement(ctx.user.id, {
          title: input.title,
          body: input.body,
          grantCoins: input.coins,
          visibility: input.visibility,
          classroomId: input.classroomId,
          scheduledAt: input.scheduledAt,
          expiresAt: input.expiresAt
        });
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    terms: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listMarketTerms(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      upload: protectedProcedure.input(
        import_zod2.z.object({
          title: import_zod2.z.string().trim().min(1).max(160),
          fileName: import_zod2.z.string().trim().min(1).max(255),
          dataUrl: import_zod2.z.string().max(15e6)
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await uploadMarketTerm(ctx.user.id, input);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      createText: protectedProcedure.input(
        import_zod2.z.object({
          title: import_zod2.z.string().trim().min(1).max(160),
          content: import_zod2.z.string().trim().min(1).max(1e5)
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await createMarketTermText(ctx.user.id, input);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      delete: protectedProcedure.input(import_zod2.z.object({ termId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          return await deleteMarketTerm(ctx.user.id, input.termId);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      accept: protectedProcedure.input(import_zod2.z.object({ termId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          return await acceptMarketTerm(ctx.user.id, input.termId);
        } catch (error) {
          return toUserMessage(error);
        }
      })
    })
  }),
  wordbooks: router({
    list: protectedProcedure.input(
      import_zod2.z.object({ subject: import_zod2.z.enum(["english", "kanji"]).optional() }).optional()
    ).query(
      async ({ ctx, input }) => listVisibleWordbooks(ctx.user.id, input?.subject)
    ),
    create: protectedProcedure.input(
      import_zod2.z.object({
        title: import_zod2.z.string().trim().min(1).max(160),
        subject: import_zod2.z.enum(["english", "kanji"]),
        visibility: import_zod2.z.enum(["private", "classroom", "global"]).default("private"),
        classroomId: import_zod2.z.number().int().positive().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await createWordbook(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    addWord: protectedProcedure.input(
      import_zod2.z.object({
        wordbookId: import_zod2.z.number().int().positive(),
        front: import_zod2.z.string().trim().min(1).max(500),
        back: import_zod2.z.string().trim().min(1).max(500),
        reading: import_zod2.z.string().trim().max(500).optional(),
        source: import_zod2.z.enum(["manual", "csv", "admin"]).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await addWordToWordbook(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    updateWord: protectedProcedure.input(
      import_zod2.z.object({
        vocabularyWordId: import_zod2.z.number().int().positive(),
        front: import_zod2.z.string().trim().min(1).max(500).optional(),
        back: import_zod2.z.string().trim().min(1).max(500).optional(),
        reading: import_zod2.z.string().trim().max(500).nullable().optional(),
        imageUrl: import_zod2.z.string().max(2048).refine(
          (value) => /^https?:\/\//i.test(value) || value.startsWith("/manus-storage/"),
          "Invalid URL"
        ).nullable().optional(),
        exampleSentence: import_zod2.z.string().trim().max(1200).nullable().optional(),
        exampleTranslation: import_zod2.z.string().trim().max(1200).nullable().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const { vocabularyWordId, ...update } = input;
      try {
        await updateVocabularyWord(ctx.user.id, vocabularyWordId, update);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    uploadImage: protectedProcedure.input(
      import_zod2.z.object({
        vocabularyWordId: import_zod2.z.number().int().positive(),
        dataUrl: import_zod2.z.string().max(7e6)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await uploadVocabularyWordImage(
          ctx.user.id,
          input.vocabularyWordId,
          input.dataUrl
        );
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    deleteWord: protectedProcedure.input(import_zod2.z.object({ vocabularyWordId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        await deleteVocabularyWord(ctx.user.id, input.vocabularyWordId);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    previewCsv: protectedProcedure.input(
      import_zod2.z.object({
        wordbookId: import_zod2.z.number().int().positive(),
        csvText: import_zod2.z.string().min(1).max(2e6)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await previewWordbookCsv(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    importCsv: protectedProcedure.input(
      import_zod2.z.object({
        wordbookId: import_zod2.z.number().int().positive(),
        csvText: import_zod2.z.string().min(1).max(2e6)
      })
    ).mutation(async ({ ctx, input }) => {
      try {
        return await importWordbookCsv(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    exportCsv: protectedProcedure.input(import_zod2.z.object({ wordbookId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        return await exportWordbookCsv(ctx.user.id, input.wordbookId);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    downloadCsv: protectedProcedure.input(import_zod2.z.object({ wordbookId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        return await downloadVisibleWordbookCsv(
          ctx.user.id,
          input.wordbookId
        );
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    managed: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await listManageableWordbooks(ctx.user.id);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    update: protectedProcedure.input(
      import_zod2.z.object({
        wordbookId: import_zod2.z.number().int().positive(),
        title: import_zod2.z.string().trim().min(1).max(160).optional(),
        visibility: import_zod2.z.enum(["private", "classroom"]).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const { wordbookId, ...update } = input;
      try {
        await updateWordbook(ctx.user.id, wordbookId, update);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    delete: protectedProcedure.input(import_zod2.z.object({ wordbookId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        await deleteWordbook(ctx.user.id, input.wordbookId);
        return { success: true };
      } catch (error) {
        return toUserMessage(error);
      }
    })
  }),
  classroom: router({
    applications: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listOAuthClassroomApplications(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      review: protectedProcedure.input(
        import_zod2.z.object({
          applicationId: import_zod2.z.number().int().positive(),
          decision: import_zod2.z.enum(["approved", "rejected"])
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await reviewOAuthClassroomApplication(
            ctx.user.id,
            input.applicationId,
            input.decision
          );
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      bypassPolicy: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await getOAuthApplicationBypassPolicy(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      setBypassPolicy: protectedProcedure.input(import_zod2.z.object({ enabled: import_zod2.z.boolean() })).mutation(async ({ ctx, input }) => {
        try {
          return await setOAuthApplicationBypass(ctx.user.id, input.enabled);
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    rooms: router({
      list: protectedProcedure.input(
        import_zod2.z.object({ query: import_zod2.z.string().trim().max(120).optional() }).optional()
      ).query(async ({ ctx, input }) => {
        try {
          return await listClassroomsForUser(ctx.user.id, input?.query);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      create: protectedProcedure.input(
        import_zod2.z.object({
          code: import_zod2.z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9-]+$/),
          name: import_zod2.z.string().trim().min(1).max(120),
          teacherUserId: import_zod2.z.number().int().positive().optional()
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await createClassroom(ctx.user.id, input);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      update: protectedProcedure.input(
        import_zod2.z.object({
          classroomId: import_zod2.z.number().int().positive(),
          name: import_zod2.z.string().trim().min(1).max(120).optional(),
          teacherUserId: import_zod2.z.number().int().positive().nullable().optional()
        })
      ).mutation(async ({ ctx, input }) => {
        const { classroomId, ...update } = input;
        try {
          await updateClassroom(ctx.user.id, classroomId, update);
          return { success: true };
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      delete: protectedProcedure.input(import_zod2.z.object({ classroomId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          return await deleteClassroom(ctx.user.id, input.classroomId);
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    members: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listClassroomMembers(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      detail: protectedProcedure.input(import_zod2.z.object({ profileId: import_zod2.z.number().int().positive() })).query(async ({ ctx, input }) => {
        try {
          return await getClassroomMemberDetail(ctx.user.id, input.profileId);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      createPinAccount: protectedProcedure.input(
        import_zod2.z.object({
          classroomId: import_zod2.z.number().int().positive(),
          displayName: import_zod2.z.string().trim().min(1).max(80),
          pin: import_zod2.z.string().regex(/^\d{4}$/),
          classroomRole: import_zod2.z.enum(["student", "teacher", "owner"]).optional()
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await createPinAccount(ctx.user.id, input);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      resetPin: protectedProcedure.input(
        import_zod2.z.object({
          profileId: import_zod2.z.number().int().positive(),
          pin: import_zod2.z.string().regex(/^\d{4}$/)
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          await resetPinForProfile(ctx.user.id, input);
          return { success: true };
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      resetRevivalTickets: protectedProcedure.input(import_zod2.z.object({ profileId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          return await resetRevivalTickets(ctx.user.id, input.profileId);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      grantCoins: protectedProcedure.input(
        import_zod2.z.object({
          profileId: import_zod2.z.number().int().positive(),
          amount: import_zod2.z.number().int().positive().max(1e5)
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await grantCoinsToMember(
            ctx.user.id,
            input.profileId,
            input.amount
          );
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    online: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listClassroomOnlineStatus(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      ping: protectedProcedure.mutation(() => ({
        online: true,
        at: /* @__PURE__ */ new Date()
      }))
    }),
    announcements: router({
      list: protectedProcedure.query(
        async ({ ctx }) => listVisibleAnnouncements(ctx.user.id)
      ),
      manage: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listManageableAnnouncements(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      history: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listAnnouncementHistory(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      create: protectedProcedure.input(
        import_zod2.z.object({
          title: import_zod2.z.string().trim().min(1).max(160),
          body: import_zod2.z.string().trim().min(1).max(5e3),
          grantCoins: import_zod2.z.number().int().min(0).max(1e5).optional(),
          visibility: import_zod2.z.enum(["classroom", "global"]).default("classroom"),
          classroomId: import_zod2.z.number().int().positive().optional(),
          scheduledAt: import_zod2.z.date().optional(),
          expiresAt: import_zod2.z.date().optional()
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await createAnnouncement(ctx.user.id, input);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      update: protectedProcedure.input(
        import_zod2.z.object({
          announcementId: import_zod2.z.number().int().positive(),
          title: import_zod2.z.string().trim().min(1).max(160).optional(),
          body: import_zod2.z.string().trim().min(1).max(5e3).optional(),
          visibility: import_zod2.z.enum(["classroom", "global"]).optional(),
          classroomId: import_zod2.z.number().int().positive().optional(),
          scheduledAt: import_zod2.z.date().nullable().optional(),
          expiresAt: import_zod2.z.date().nullable().optional()
        })
      ).mutation(async ({ ctx, input }) => {
        const { announcementId, ...update } = input;
        try {
          await updateAnnouncement(ctx.user.id, announcementId, update);
          return { success: true };
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      claimCoins: protectedProcedure.input(import_zod2.z.object({ announcementId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          return await claimAnnouncementCoins(
            ctx.user.id,
            input.announcementId
          );
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      delete: protectedProcedure.input(import_zod2.z.object({ announcementId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          await deleteAnnouncement(ctx.user.id, input.announcementId);
          return { success: true };
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    calendar: router({
      list: protectedProcedure.query(
        async ({ ctx }) => listVisibleCalendarEvents(ctx.user.id)
      ),
      create: protectedProcedure.input(
        import_zod2.z.object({
          title: import_zod2.z.string().trim().min(1).max(160),
          startsAt: import_zod2.z.date(),
          endsAt: import_zod2.z.date().optional(),
          visibility: import_zod2.z.enum(["personal", "classroom", "global"]).default("classroom")
        })
      ).mutation(async ({ ctx, input }) => {
        if (input.endsAt && input.endsAt < input.startsAt)
          throw new import_server4.TRPCError({
            code: "BAD_REQUEST",
            message: "\u7D42\u4E86\u6642\u523B\u306F\u958B\u59CB\u6642\u523B\u3088\u308A\u5F8C\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
          });
        try {
          return await createCalendarEvent(ctx.user.id, input);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      updatePersonal: protectedProcedure.input(
        import_zod2.z.object({
          calendarEventId: import_zod2.z.number().int().positive(),
          title: import_zod2.z.string().trim().min(1).max(160).optional(),
          startsAt: import_zod2.z.date().optional(),
          endsAt: import_zod2.z.date().nullable().optional()
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          await updatePersonalCalendarEvent(
            ctx.user.id,
            input.calendarEventId,
            {
              title: input.title,
              startsAt: input.startsAt,
              endsAt: input.endsAt
            }
          );
          return { success: true };
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      deletePersonal: protectedProcedure.input(import_zod2.z.object({ calendarEventId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          await deletePersonalCalendarEvent(
            ctx.user.id,
            input.calendarEventId
          );
          return { success: true };
        } catch (error) {
          return toUserMessage(error);
        }
      })
    }),
    recommendedTests: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listRecommendedTestsForLearner(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      announcements: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listAnnouncementRecommendedTests(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      manage: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listManageableRecommendedTests(ctx.user.id);
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      create: protectedProcedure.input(
        import_zod2.z.object({
          wordbookId: import_zod2.z.number().int().positive(),
          rangeStart: import_zod2.z.number().int().positive(),
          rangeEnd: import_zod2.z.number().int().positive(),
          questionCount: import_zod2.z.number().int().positive(),
          deliveryMode: import_zod2.z.enum(["normal", "announcement"]).default("normal"),
          deliveryType: import_zod2.z.enum(["test", "wordbook"]).default("test"),
          classroomId: import_zod2.z.number().int().positive().optional(),
          allClassrooms: import_zod2.z.boolean().optional(),
          availableFrom: import_zod2.z.date().optional(),
          availableUntil: import_zod2.z.date().nullable().optional()
        })
      ).mutation(async ({ ctx, input }) => {
        try {
          return await createRecommendedTest(ctx.user.id, {
            ...input,
            availableUntil: input.availableUntil ?? void 0
          });
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      claim: protectedProcedure.input(import_zod2.z.object({ recommendedTestId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          return await claimAnnouncementRecommendedTest(
            ctx.user.id,
            input.recommendedTestId
          );
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      claimWordbook: protectedProcedure.input(import_zod2.z.object({ recommendedTestId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          return await claimRecommendedWordbook(
            ctx.user.id,
            input.recommendedTestId
          );
        } catch (error) {
          return toUserMessage(error);
        }
      }),
      delete: protectedProcedure.input(import_zod2.z.object({ recommendedTestId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
        try {
          await deleteRecommendedTest(ctx.user.id, input.recommendedTestId);
          return { success: true };
        } catch (error) {
          return toUserMessage(error);
        }
      })
    })
  }),
  newsTraining: router({
    today: protectedProcedure.query(async ({ ctx }) => {
      await consumeTodayTopicDay(ctx.user.id);
      return ensureTodayNews();
    }),
    generateLevel: protectedProcedure.input(import_zod2.z.object({ level: import_zod2.z.enum(["basic", "standard", "advanced"]) })).mutation(async ({ ctx, input }) => {
      await consumeTodayTopicDay(ctx.user.id);
      return ensureTodayLesson(input.level);
    }),
    archive: protectedProcedure.query(async ({ ctx }) => {
      const access = await getFeatureAccess(ctx.user.id);
      if (!access.premium) throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u30A2\u30FC\u30AB\u30A4\u30D6\u306F\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD\u3067\u3059\u3002" });
      return listNewsArchive();
    }),
    article: protectedProcedure.input(import_zod2.z.object({ articleId: import_zod2.z.number().int().positive() })).query(async ({ input }) => getNewsById(input.articleId)),
    dictionary: protectedProcedure.input(import_zod2.z.object({ word: import_zod2.z.string().trim().min(1).max(120) })).query(async ({ ctx, input }) => {
      const access = await getFeatureAccess(ctx.user.id);
      if (!access.premium) throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u5358\u8A9E\u8F9E\u66F8\u306F\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD\u3067\u3059\u3002" });
      return lookupNewsWord(input.word);
    }),
    sendToStudySet: protectedProcedure.input(import_zod2.z.object({ savedStudySetId: import_zod2.z.number().int().positive(), front: import_zod2.z.string().trim().min(1).max(500), back: import_zod2.z.string().trim().min(1).max(500) })).mutation(async ({ ctx, input }) => {
      const access = await getFeatureAccess(ctx.user.id);
      if (!access.premium) throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u5358\u8A9E\u30AB\u30FC\u30C9\u9001\u4FE1\u306F\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD\u3067\u3059\u3002\u30B7\u30E7\u30C3\u30D7\u3067\u89E3\u653E\u3067\u304D\u307E\u3059\u3002" });
      try {
        return await sendNewsWordToStudySet(ctx.user.id, input);
      } catch (error) {
        return toUserMessage(error);
      }
    }),
    record: protectedProcedure.input(import_zod2.z.object({
      articleId: import_zod2.z.number().int().positive(),
      level: import_zod2.z.enum(["basic", "standard", "advanced"]),
      elapsedSeconds: import_zod2.z.number().int().min(1).max(86400),
      wordCount: import_zod2.z.number().int().positive(),
      correctCount: import_zod2.z.number().int().min(0).max(3)
    })).mutation(async ({ ctx, input }) => saveNewsStudyRecord(ctx.user.id, input)),
    generateNow: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u5168\u4F53\u7BA1\u7406\u8005\u306E\u307F\u5B9F\u884C\u3067\u304D\u307E\u3059\u3002" });
      return ensureTodayNews();
    }),
    cleanup: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u5168\u4F53\u7BA1\u7406\u8005\u306E\u307F\u5B9F\u884C\u3067\u304D\u307E\u3059\u3002" });
      return cleanupOldNews();
    })
  }),
  wordbookScan: router({
    extract: protectedProcedure.input(import_zod2.z.object({
      images: import_zod2.z.array(import_zod2.z.object({
        mimeType: import_zod2.z.enum(["image/jpeg", "image/png", "image/webp"]),
        data: import_zod2.z.string().min(100).max(12e6)
      })).min(1).max(10)
    })).mutation(async ({ ctx, input }) => {
      const access = await getFeatureAccess(ctx.user.id);
      if (!await getWordbookScanMode()) throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u73FE\u5728\u306FAI\u30B9\u30AD\u30E3\u30F3\u3092\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002\u7BA1\u7406\u8005\u304C\u505C\u6B62\u3057\u3066\u3044\u307E\u3059\u3002" });
      if (!access.aiScan) throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "AI\u8AAD\u307F\u53D6\u308A\u306F\u30D7\u30EC\u30DF\u30A2\u30E0\u6A5F\u80FD\u3067\u3059\u3002\u30B7\u30E7\u30C3\u30D7\u3067\u89E3\u653E\u3067\u304D\u307E\u3059\u3002" });
      try {
        return await scanWordbookImages(input.images);
      } catch (error) {
        throw new import_server4.TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "AI\u8AAD\u307F\u53D6\u308A\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002" });
      }
    })
  }),
  account: router({
    features: protectedProcedure.query(({ ctx }) => getFeatureAccess(ctx.user.id)),
    cancelPremium: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        return await requestPremiumCancellation(ctx.user.id);
      } catch (error) {
        throw new import_server4.TRPCError({ code: "BAD_REQUEST", message: premiumErrorMessage(error instanceof Error ? error.message : "\u89E3\u7D04\u4E88\u7D04\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002") });
      }
    })
  }),
  shop: router({
    products: protectedProcedure.query(() => listShopProducts()),
    buy: protectedProcedure.input(import_zod2.z.object({ productId: import_zod2.z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      try {
        return await purchaseShopProduct(ctx.user.id, input.productId);
      } catch (error) {
        throw new import_server4.TRPCError({ code: "BAD_REQUEST", message: premiumErrorMessage(error instanceof Error ? error.message : "\u30B7\u30E7\u30C3\u30D7\u8CFC\u5165\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002") });
      }
    }),
    manage: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u5168\u4F53\u7BA1\u7406\u8005\u306E\u307F\u5229\u7528\u3067\u304D\u307E\u3059\u3002" });
      return listManageableShopProducts();
    }),
    update: protectedProcedure.input(import_zod2.z.object({ productId: import_zod2.z.number().int().positive(), price: import_zod2.z.number().int().min(0).optional(), salePrice: import_zod2.z.number().int().min(0).nullable().optional(), saleLabel: import_zod2.z.string().max(80).nullable().optional(), active: import_zod2.z.boolean().optional() })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new import_server4.TRPCError({ code: "FORBIDDEN", message: "\u5168\u4F53\u7BA1\u7406\u8005\u306E\u307F\u5229\u7528\u3067\u304D\u307E\u3059\u3002" });
      try {
        return await updateShopProduct(input);
      } catch (error) {
        return toUserMessage(error);
      }
    })
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  let activeMembership;
  const cookieHeader = opts.req.headers.cookie ?? "";
  const getCookie = (name) => cookieHeader.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${name}=`))?.slice(name.length + 1);
  const googleToken = getCookie("studyverse_google_session");
  if (googleToken) {
    try {
      user = (await getGoogleSession(googleToken))?.user ?? null;
    } catch (error) {
      console.warn("[Google Auth] Session lookup failed", String(error));
    }
  }
  const adminToken = getCookie("studyverse_admin");
  if (!user && adminToken) {
    try {
      user = (await getSiteAdminSession(adminToken))?.user ?? null;
    } catch (error) {
      console.warn("[Site Admin Auth] Session lookup failed", String(error));
    }
  }
  if (!user) {
    const teacherToken = getCookie("studyverse_teacher");
    if (teacherToken) {
      try {
        user = (await getTeacherAdminSession(teacherToken))?.user ?? null;
      } catch (error) {
        console.warn("[Teacher Admin Auth] Session lookup failed", String(error));
      }
    }
  }
  if (!user) {
    const pinToken = getCookie("studyverse_pin");
    if (pinToken) {
      try {
        const session = await getPinSession(pinToken);
        if (session) {
          user = await getUserById(session.session.userId) ?? null;
          activeMembership = { userId: session.session.userId, profileId: session.session.profileId, classroomId: session.session.classroomId };
        }
      } catch (error) {
        console.warn("[PIN Auth] Session lookup failed", String(error));
      }
    }
  }
  return {
    req: opts.req,
    res: opts.res,
    user,
    activeMembership
  };
}

// server/_core/app.ts
function createApp() {
  const app2 = (0, import_express.default)();
  app2.use(import_express.default.json({ limit: "50mb" }));
  app2.use(import_express.default.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app2);
  registerGoogleOAuthRoutes(app2);
  const runSmartNotificationCron = async (req, res) => {
    const configuredSecret = ENV.cronSecret.trim();
    const authorization = req.header("authorization")?.replace(/^Bearer\s+/i, "");
    if (!configuredSecret || authorization !== configuredSecret) {
      return res.status(configuredSecret ? 403 : 401).json({ error: "unauthorized" });
    }
    try {
      return res.json({ ok: true, ...await processSmartNotificationsCron() });
    } catch (error) {
      console.error("[SmartNotification] external cron failed", error);
      return res.status(500).json({ error: String(error), timestamp: (/* @__PURE__ */ new Date()).toISOString() });
    }
  };
  app2.get("/api/cron/send-notifications", runSmartNotificationCron);
  app2.post("/api/cron/send-notifications", runSmartNotificationCron);
  app2.post("/api/scheduled/news-training", async (req, res) => {
    try {
      const authorization = req.header("authorization")?.replace(/^Bearer\s+/i, "");
      const cronSecret = ENV.cronSecret.trim();
      if (!cronSecret || authorization !== cronSecret) return res.status(403).json({ error: "unauthorized" });
      const article = await ensureTodayNews();
      const cleanup = await cleanupOldNews();
      return res.json({ ok: true, articleId: article?.id, cleanup });
    } catch (error) {
      return res.status(500).json({ error: String(error), timestamp: (/* @__PURE__ */ new Date()).toISOString() });
    }
  });
  app2.use(
    "/api/trpc",
    (0, import_express2.createExpressMiddleware)({
      router: appRouter,
      createContext
    })
  );
  return app2;
}

// server/vercel-entry.ts
var app = createApp();
function handler(req, res) {
  return app(req, res);
}
