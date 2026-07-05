import { pgTable, text, timestamp, boolean, uuid, bigint, integer, real } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("emailVerified").notNull(),
	image: text("image"),
	createdAt: timestamp("createdAt").notNull(),
	updatedAt: timestamp("updatedAt").notNull(),
	role: text("role").default("user").notNull(),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expiresAt").notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("createdAt").notNull(),
	updatedAt: timestamp("updatedAt").notNull(),
	ipAddress: text("ipAddress"),
	userAgent: text("userAgent"),
	userId: text("userId").notNull().references(() => user.id)
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("accountId").notNull(),
	providerId: text("providerId").notNull(),
	userId: text("userId").notNull().references(() => user.id),
	accessToken: text("accessToken"),
	refreshToken: text("refreshToken"),
	idToken: text("idToken"),
	accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
	refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("createdAt").notNull(),
	updatedAt: timestamp("updatedAt").notNull()
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expiresAt").notNull(),
	createdAt: timestamp("createdAt").notNull(),
	updatedAt: timestamp("updatedAt").notNull()
});

export const files = pgTable("files", {
    id: uuid("id").defaultRandom().primaryKey(),
    filename: text("filename").notNull(),
    uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
});

export const filePermissions = pgTable("file_permissions", {
    id: uuid("id").defaultRandom().primaryKey(),
    fileId: uuid("file_id").notNull().references(() => files.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    grantedAt: timestamp("grantedAt").defaultNow().notNull(),
});

export const calls = pgTable("calls", {
    id: uuid("id").defaultRandom().primaryKey(),
    fileId: uuid("file_id").references(() => files.id, { onDelete: "cascade" }),
    callId: text("call_id"),
    firstName: text("first_name"),
    lastName: text("last_name"),
    phoneNumber: bigint("phone_number", { mode: "number" }),
    city: text("city"),
    state: text("state"),
    date: text("date"),
    duration: integer("duration"),
    cost: real("cost"),
    revenue: real("revenue"),
    agentName: text("agent_name"),
    callOutcome: text("call_outcome"),
    transcript: text("transcript"),
    summary: text("summary"),
    affiliate: text("affiliate"),
    isPositiveIntent: boolean("is_positive_intent")
});
