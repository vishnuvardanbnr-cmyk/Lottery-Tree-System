import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  boolean,
  integer,
  decimal,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userStatusEnum = pgEnum("user_status", [
  "pending",
  "active",
  "suspended",
]);
export const lotteryStatusEnum = pgEnum("lottery_status", [
  "draft",
  "active",
  "drawing",
  "completed",
  "cancelled",
]);
export const lotteryTypeEnum = pgEnum("lottery_type", ["random", "custom"]);
export const ticketStatusEnum = pgEnum("ticket_status", [
  "purchased",
  "winning",
  "losing",
]);
export const transactionTypeEnum = pgEnum("transaction_type", [
  "credit",
  "debit",
  "prize",
  "purchase",
  "commission",
]);
export const supportStatusEnum = pgEnum("support_status", [
  "open",
  "in_progress",
  "closed",
]);

export const users = pgTable("users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 10 }).notNull().unique(),
  walletAddress: varchar("wallet_address", { length: 100 }).unique(),
  depositAddress: varchar("deposit_address", { length: 100 }).unique(),
  depositPrivateKey: varchar("deposit_private_key", { length: 200 }),
  email: varchar("email", { length: 255 }).unique(),
  name: varchar("name", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  countryCode: varchar("country_code", { length: 10 }),
  status: userStatusEnum("status").default("pending").notNull(),
  referralCode: varchar("referral_code", { length: 20 }).notNull().unique(),
  referredBy: varchar("referred_by"),
  walletBalance: decimal("wallet_balance", { precision: 18, scale: 8 })
    .default("0")
    .notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  isBot: boolean("is_bot").default(false).notNull(),
  profileComplete: boolean("profile_complete").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const referrals = pgTable("referrals", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  referredUserId: varchar("referred_user_id").notNull(),
  level: integer("level").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lotteries = pgTable("lotteries", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: varchar("subtitle", { length: 500 }),
  description: text("description"),
  type: lotteryTypeEnum("type").notNull(),
  showOnDashboard: boolean("show_on_dashboard").default(false).notNull(),
  status: lotteryStatusEnum("status").default("draft").notNull(),
  ticketPrice: decimal("ticket_price", { precision: 18, scale: 8 })
    .default("0")
    .notNull(),
  maxTickets: integer("max_tickets").notNull(),
  soldTickets: integer("sold_tickets").default(0).notNull(),
  prizePool: decimal("prize_pool", { precision: 18, scale: 8 })
    .default("0")
    .notNull(),
  numberOfWinners: integer("number_of_winners").default(1).notNull(),
  drawDate: timestamp("draw_date"),
  presetWinnerId: varchar("preset_winner_id"),
  winnerId: varchar("winner_id"),
  winnerTicket: varchar("winner_ticket"),
  winners: text("winners"),
  currency: varchar("currency", { length: 20 }).default("USDT").notNull(),
  adminId: varchar("admin_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lotteryTickets = pgTable("lottery_tickets", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  lotteryId: varchar("lottery_id").notNull(),
  userId: varchar("user_id").notNull(),
  ticketNumber: varchar("ticket_number", { length: 20 }).notNull(),
  status: ticketStatusEnum("status").default("purchased").notNull(),
  isBot: boolean("is_bot").default(false).notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
});

export const otpCodes = pgTable("otp_codes", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: varchar("email", { length: 255 }).notNull(),
  code: varchar("code", { length: 10 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const smtpSettings = pgTable("smtp_settings", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  host: varchar("host", { length: 255 }).notNull(),
  port: integer("port").default(587).notNull(),
  username: varchar("username", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  fromEmail: varchar("from_email", { length: 255 }).notNull(),
  fromName: varchar("from_name", { length: 255 }).default("LottoChain").notNull(),
  secure: boolean("secure").default(false).notNull(),
  enabled: boolean("enabled").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const supportTickets = pgTable("support_tickets", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  status: supportStatusEnum("status").default("open").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const supportMessages = pgTable("support_messages", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  ticketId: varchar("ticket_id").notNull(),
  userId: varchar("user_id").notNull(),
  message: text("message").notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const walletTransactions = pgTable("wallet_transactions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  type: transactionTypeEnum("type").notNull(),
  description: varchar("description", { length: 500 }),
  reference: varchar("reference", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const walletSettings = pgTable("wallet_settings", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  adminWalletAddress: varchar("admin_wallet_address", { length: 100 }),
  gasWalletPrivateKey: varchar("gas_wallet_private_key", { length: 200 }),
  withdrawalWalletPrivateKey: varchar("withdrawal_wallet_private_key", { length: 200 }),
  minDepositAmount: decimal("min_deposit_amount", { precision: 18, scale: 8 }).default("1").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const levelCommissions = pgTable("level_commissions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  level: integer("level").notNull().unique(),
  percentage: decimal("percentage", { precision: 5, scale: 2 }).default("0").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertLotterySchema = createInsertSchema(lotteries).omit({
  id: true,
  createdAt: true,
  soldTickets: true,
});

export const insertTicketSchema = createInsertSchema(lotteryTickets).omit({
  id: true,
  purchasedAt: true,
});

export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSupportMessageSchema = createInsertSchema(supportMessages).omit({
  id: true,
  createdAt: true,
});

export const insertSmtpSchema = createInsertSchema(smtpSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type Lottery = typeof lotteries.$inferSelect;
export type LotteryTicket = typeof lotteryTickets.$inferSelect;
export type OtpCode = typeof otpCodes.$inferSelect;
export type SmtpSettings = typeof smtpSettings.$inferSelect;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type SupportMessage = typeof supportMessages.$inferSelect;
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type LevelCommission = typeof levelCommissions.$inferSelect;
export type WalletSettings = typeof walletSettings.$inferSelect;
export type InsertLottery = z.infer<typeof insertLotterySchema>;
export type InsertSmtp = z.infer<typeof insertSmtpSchema>;
