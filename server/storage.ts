import {
  type User,
  type InsertUser,
  type Lottery,
  type InsertLottery,
  type LotteryTicket,
  type OtpCode,
  type SmtpSettings,
  type InsertSmtp,
  type SupportTicket,
  type SupportMessage,
  type WalletTransaction,
  type Referral,
  type LevelCommission,
  type WalletSettings,
  users,
  lotteries,
  lotteryTickets,
  otpCodes,
  smtpSettings,
  supportTickets,
  supportMessages,
  walletTransactions,
  referrals,
  levelCommissions,
  walletSettings,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, lt, gte } from "drizzle-orm";
import crypto from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUserId(userId: string): Promise<User | undefined>;
  getUserByReferralCode(code: string): Promise<User | undefined>;
  createUser(user: Partial<InsertUser>): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User>;
  getAllUsers(page?: number, limit?: number): Promise<{ users: User[]; total: number }>;
  searchUsers(query: string): Promise<User[]>;
  deleteUser(id: string): Promise<void>;

  getReferralTree(userId: string): Promise<{ user: User; level: number; referrals: any[] }[]>;
  createReferral(userId: string, referredUserId: string, level: number): Promise<void>;
  getUserReferrals(userId: string): Promise<(Referral & { referredUser: User })[]>;
  getReferralStats(userId: string): Promise<{ level: number; count: number; earnings: string }[]>;
  countUsersByLevel(userId: string): Promise<{ level: number; count: number }[]>;
  getDirectSponsors(userId: string): Promise<User[]>;

  getLottery(id: string): Promise<Lottery | undefined>;
  getAllLotteries(status?: string): Promise<Lottery[]>;
  createLottery(lottery: InsertLottery): Promise<Lottery>;
  updateLottery(id: string, data: Partial<Lottery>): Promise<Lottery>;
  deleteLottery(id: string): Promise<void>;

  getTicket(id: string): Promise<LotteryTicket | undefined>;
  getLotteryTickets(lotteryId: string): Promise<(LotteryTicket & { user?: User })[]>;
  getUserTickets(userId: string): Promise<(LotteryTicket & { lottery: Lottery })[]>;
  purchaseTicket(lotteryId: string, userId: string, ticketNumber: string, isBot?: boolean): Promise<LotteryTicket>;
  generateTicketNumber(lotteryId: string): Promise<string>;
  isTicketNumberTaken(lotteryId: string, ticketNumber: string): Promise<boolean>;
  drawLottery(lotteryId: string, presetWinnerId?: string): Promise<{ winners: { user: User; ticket: LotteryTicket }[] }>;
  addBotTickets(lotteryId: string, count: number): Promise<void>;

  createOtp(email: string): Promise<string>;
  verifyOtp(email: string, code: string): Promise<boolean>;
  cleanExpiredOtps(): Promise<void>;

  getSmtpSettings(): Promise<SmtpSettings | undefined>;
  saveSmtpSettings(settings: InsertSmtp): Promise<SmtpSettings>;

  getSupportTicket(id: string): Promise<SupportTicket | undefined>;
  getUserSupportTickets(userId: string): Promise<SupportTicket[]>;
  getAllSupportTickets(status?: string): Promise<(SupportTicket & { user: User; lastMessage?: string })[]>;
  createSupportTicket(userId: string, subject: string): Promise<SupportTicket>;
  updateSupportTicket(id: string, status: string): Promise<SupportTicket>;
  getSupportMessages(ticketId: string): Promise<(SupportMessage & { user: User })[]>;
  addSupportMessage(ticketId: string, userId: string, message: string, isAdmin?: boolean): Promise<SupportMessage>;

  getLevelCommissions(): Promise<LevelCommission[]>;
  updateLevelCommission(level: number, percentage: string): Promise<LevelCommission>;
  distributeLevelCommissions(buyerId: string, ticketPrice: string, lotteryTitle: string): Promise<number>;

  getWalletTransactions(userId: string): Promise<WalletTransaction[]>;
  addTransaction(userId: string, amount: string, type: string, description: string, reference?: string): Promise<WalletTransaction>;
  updateBalance(userId: string, amount: string, isCredit: boolean): Promise<void>;

  getWalletSettings(): Promise<WalletSettings | undefined>;
  saveWalletSettings(data: Partial<WalletSettings>): Promise<WalletSettings>;

  getAdminStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    totalLotteries: number;
    activeLotteries: number;
    totalTicketsSold: number;
    totalPrizePool: string;
  }>;
}

function generateUserId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "LC";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateReferralCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateDepositWallet(): { address: string; privateKey: string } {
  const { ethers } = require("ethers") as typeof import("ethers");
  const wallet = ethers.Wallet.createRandom();
  return { address: wallet.address.toLowerCase(), privateKey: wallet.privateKey };
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.walletAddress, walletAddress.toLowerCase()));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()));
    return user;
  }

  async getUserByUserId(userId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.userId, userId));
    return user;
  }

  async getUserByReferralCode(code: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.referralCode, code.toUpperCase()));
    return user;
  }

  async createUser(userData: Partial<InsertUser>): Promise<User> {
    let userId = generateUserId();
    let referralCode = generateReferralCode();
    const depositWallet = generateDepositWallet();

    while (await this.getUserByUserId(userId)) {
      userId = generateUserId();
    }
    while (await this.getUserByReferralCode(referralCode)) {
      referralCode = generateReferralCode();
    }

    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        userId,
        referralCode,
        depositAddress: depositWallet.address,
        depositPrivateKey: depositWallet.privateKey,
        walletAddress: userData.walletAddress?.toLowerCase(),
        email: userData.email?.toLowerCase(),
      } as any)
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getAllUsers(page = 1, limit = 20): Promise<{ users: User[]; total: number }> {
    const offset = (page - 1) * limit;
    const allUsers = await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);
    return { users: allUsers, total: Number(count) };
  }

  async searchUsers(query: string): Promise<User[]> {
    return db
      .select()
      .from(users)
      .where(
        sql`lower(${users.name}) like ${`%${query.toLowerCase()}%`} or lower(${users.email}) like ${`%${query.toLowerCase()}%`} or ${users.userId} like ${`%${query.toUpperCase()}%`}`
      )
      .limit(20);
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getReferralTree(userId: string): Promise<any[]> {
    const results = [];
    const visited = new Set<string>();

    const fetchLevel = async (uid: string, level: number, maxLevel: number) => {
      if (level > maxLevel || visited.has(uid)) return [];
      visited.add(uid);

      const levelRefs = await db
        .select()
        .from(referrals)
        .where(and(eq(referrals.userId, uid), eq(referrals.level, level)));

      const items = [];
      for (const ref of levelRefs) {
        const refUser = await this.getUser(ref.referredUserId);
        if (refUser) {
          items.push({ user: refUser, level, referral: ref });
        }
      }
      return items;
    };

    for (let level = 1; level <= 10; level++) {
      const levelItems = await fetchLevel(userId, level, 10);
      results.push(...levelItems);
    }

    return results;
  }

  async createReferral(userId: string, referredUserId: string, level: number): Promise<void> {
    await db.insert(referrals).values({ userId, referredUserId, level });
  }

  async getUserReferrals(userId: string): Promise<(Referral & { referredUser: User })[]> {
    const refs = await db
      .select()
      .from(referrals)
      .where(eq(referrals.userId, userId))
      .orderBy(referrals.level, desc(referrals.createdAt));

    const result = [];
    for (const ref of refs) {
      const refUser = await this.getUser(ref.referredUserId);
      if (refUser) {
        result.push({ ...ref, referredUser: refUser });
      }
    }
    return result;
  }

  async getReferralStats(userId: string): Promise<{ level: number; count: number; earnings: string }[]> {
    const stats = [];
    for (let level = 1; level <= 10; level++) {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(referrals)
        .where(and(eq(referrals.userId, userId), eq(referrals.level, level)));

      const [{ totalEarnings }] = await db
        .select({ totalEarnings: sql<string>`coalesce(sum(${walletTransactions.amount}), '0')` })
        .from(walletTransactions)
        .where(
          and(
            eq(walletTransactions.userId, userId),
            eq(walletTransactions.type, "commission"),
            sql`${walletTransactions.description} like ${"L" + level + " commission%"}`
          )
        );

      stats.push({ level, count: Number(count), earnings: totalEarnings || "0" });
    }
    return stats;
  }

  async countUsersByLevel(userId: string): Promise<{ level: number; count: number }[]> {
    return this.getReferralStats(userId);
  }

  async getDirectSponsors(userId: string): Promise<User[]> {
    const directRefs = await db
      .select()
      .from(referrals)
      .where(and(eq(referrals.userId, userId), eq(referrals.level, 1)));

    const result: User[] = [];
    for (const ref of directRefs) {
      const refUser = await this.getUser(ref.referredUserId);
      if (refUser) result.push(refUser);
    }
    return result;
  }

  async getLottery(id: string): Promise<Lottery | undefined> {
    const [lottery] = await db.select().from(lotteries).where(eq(lotteries.id, id));
    return lottery;
  }

  async getAllLotteries(status?: string): Promise<Lottery[]> {
    if (status) {
      return db
        .select()
        .from(lotteries)
        .where(eq(lotteries.status, status as any))
        .orderBy(desc(lotteries.createdAt));
    }
    return db.select().from(lotteries).orderBy(desc(lotteries.createdAt));
  }

  async createLottery(lottery: InsertLottery): Promise<Lottery> {
    const [result] = await db.insert(lotteries).values(lottery as any).returning();
    return result;
  }

  async updateLottery(id: string, data: Partial<Lottery>): Promise<Lottery> {
    const [result] = await db
      .update(lotteries)
      .set(data)
      .where(eq(lotteries.id, id))
      .returning();
    return result;
  }

  async deleteLottery(id: string): Promise<void> {
    await db.delete(lotteryTickets).where(eq(lotteryTickets.lotteryId, id));
    await db.delete(lotteries).where(eq(lotteries.id, id));
  }

  async getTicket(id: string): Promise<LotteryTicket | undefined> {
    const [ticket] = await db.select().from(lotteryTickets).where(eq(lotteryTickets.id, id));
    return ticket;
  }

  async getLotteryTickets(lotteryId: string): Promise<(LotteryTicket & { user?: User })[]> {
    const tickets = await db
      .select()
      .from(lotteryTickets)
      .where(eq(lotteryTickets.lotteryId, lotteryId))
      .orderBy(lotteryTickets.purchasedAt);

    const result = [];
    for (const ticket of tickets) {
      const user = await this.getUser(ticket.userId);
      result.push({ ...ticket, user });
    }
    return result;
  }

  async getUserTickets(userId: string): Promise<(LotteryTicket & { lottery: Lottery })[]> {
    const tickets = await db
      .select()
      .from(lotteryTickets)
      .where(eq(lotteryTickets.userId, userId))
      .orderBy(desc(lotteryTickets.purchasedAt));

    const result = [];
    for (const ticket of tickets) {
      const lottery = await this.getLottery(ticket.lotteryId);
      if (lottery) {
        result.push({ ...ticket, lottery });
      }
    }
    return result;
  }

  async generateTicketNumber(lotteryId: string): Promise<string> {
    const lottery = await this.getLottery(lotteryId);
    if (!lottery) throw new Error("Lottery not found");

    let ticketNumber: string;
    let attempts = 0;
    do {
      const num = Math.floor(Math.random() * 900) + 100;
      ticketNumber = num.toString();
      attempts++;
      if (attempts > 1000) throw new Error("Could not generate unique ticket number");
    } while (await this.isTicketNumberTaken(lotteryId, ticketNumber));

    return ticketNumber;
  }

  async isTicketNumberTaken(lotteryId: string, ticketNumber: string): Promise<boolean> {
    const [ticket] = await db
      .select()
      .from(lotteryTickets)
      .where(
        and(
          eq(lotteryTickets.lotteryId, lotteryId),
          eq(lotteryTickets.ticketNumber, ticketNumber)
        )
      );
    return !!ticket;
  }

  async purchaseTicket(
    lotteryId: string,
    userId: string,
    ticketNumber: string,
    isBot = false
  ): Promise<LotteryTicket> {
    const [ticket] = await db
      .insert(lotteryTickets)
      .values({ lotteryId, userId, ticketNumber, isBot })
      .returning();

    await db
      .update(lotteries)
      .set({ soldTickets: sql`${lotteries.soldTickets} + 1` })
      .where(eq(lotteries.id, lotteryId));

    return ticket;
  }

  async drawLottery(lotteryId: string, presetWinnerId?: string, presetWinnerIds?: string[]): Promise<{ winners: { user: User; ticket: LotteryTicket }[] }> {
    const lottery = await this.getLottery(lotteryId);
    if (!lottery) throw new Error("Lottery not found");

    const allTickets = await db
      .select()
      .from(lotteryTickets)
      .where(eq(lotteryTickets.lotteryId, lotteryId));

    if (allTickets.length === 0) throw new Error("No tickets sold");

    await db
      .update(lotteries)
      .set({ status: "drawing" })
      .where(eq(lotteries.id, lotteryId));

    const numberOfWinners = lottery.numberOfWinners || 1;
    const actualWinnerCount = Math.min(numberOfWinners, allTickets.length);
    const winnerResults: { user: User; ticket: LotteryTicket }[] = [];
    const usedTicketIds = new Set<string>();
    const prizePerWinner = (parseFloat(lottery.prizePool) / actualWinnerCount).toFixed(8);

    const presetIds = presetWinnerIds?.filter(id => id && id.trim()) || [];
    if (!presetIds.length && presetWinnerId) {
      presetIds.push(presetWinnerId);
    }

    for (const pid of presetIds) {
      if (winnerResults.length >= actualWinnerCount) break;
      const presetTickets = allTickets.filter(t => t.userId === pid && !usedTicketIds.has(t.id));
      if (presetTickets.length === 0) throw new Error(`Preset winner ${pid} has no ticket in this lottery`);
      const presetTicket = presetTickets[0];
      const winner = await this.getUser(presetTicket.userId);
      if (!winner) throw new Error("Winner user not found");

      await db.update(lotteryTickets).set({ status: "winning" }).where(eq(lotteryTickets.id, presetTicket.id));
      await this.updateBalance(winner.id, prizePerWinner, true);
      await this.addTransaction(winner.id, prizePerWinner, "prize", `Prize won from ${lottery.title}`, lotteryId);

      winnerResults.push({ user: winner, ticket: presetTicket });
      usedTicketIds.add(presetTicket.id);
    }

    const remaining = actualWinnerCount - winnerResults.length;
    const availableTickets = allTickets.filter(t => !usedTicketIds.has(t.id));

    for (let i = 0; i < remaining && availableTickets.length > 0; i++) {
      const randomIndex = Math.floor(Math.random() * availableTickets.length);
      const winnerTicket = availableTickets.splice(randomIndex, 1)[0];
      const winner = await this.getUser(winnerTicket.userId);
      if (!winner) continue;

      await db.update(lotteryTickets).set({ status: "winning" }).where(eq(lotteryTickets.id, winnerTicket.id));
      await this.updateBalance(winner.id, prizePerWinner, true);
      await this.addTransaction(winner.id, prizePerWinner, "prize", `Prize won from ${lottery.title}`, lotteryId);

      winnerResults.push({ user: winner, ticket: winnerTicket });
    }

    const winnersJson = JSON.stringify(winnerResults.map(w => ({
      userId: w.user.id,
      userName: w.user.name || w.user.userId,
      ticketNumber: w.ticket.ticketNumber,
      prize: prizePerWinner,
    })));

    await db
      .update(lotteries)
      .set({
        status: "completed",
        winnerId: winnerResults[0]?.user.id || null,
        winnerTicket: winnerResults[0]?.ticket.ticketNumber || null,
        winners: winnersJson,
      })
      .where(eq(lotteries.id, lotteryId));

    return { winners: winnerResults };
  }

  async addBotTickets(lotteryId: string, count: number): Promise<void> {
    const lottery = await this.getLottery(lotteryId);
    if (!lottery) throw new Error("Lottery not found");

    const remaining = lottery.maxTickets - lottery.soldTickets;
    if (remaining <= 0) throw new Error("Lottery is full");
    const actualCount = Math.min(count, remaining);

    let botUser = await db
      .select()
      .from(users)
      .where(eq(users.isBot, true))
      .limit(1)
      .then((r) => r[0]);

    if (!botUser) {
      botUser = await this.createUser({
        name: "Bot User",
        email: `bot_${Date.now()}@system.com`,
        status: "active",
        isBot: true,
        profileComplete: true,
      });
    }

    for (let i = 0; i < actualCount; i++) {
      const ticketNumber = await this.generateTicketNumber(lotteryId);
      await this.purchaseTicket(lotteryId, botUser.id, ticketNumber, true);
    }
  }

  async createOtp(email: string): Promise<string> {
    const smtpConfig = await this.getSmtpSettings();
    const code = smtpConfig?.enabled
      ? Math.floor(100000 + Math.random() * 900000).toString()
      : "000000";

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await db.insert(otpCodes).values({
      email: email.toLowerCase(),
      code,
      expiresAt,
    });

    return code;
  }

  async verifyOtp(email: string, code: string): Promise<boolean> {
    const now = new Date();
    const [otp] = await db
      .select()
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.email, email.toLowerCase()),
          eq(otpCodes.code, code),
          eq(otpCodes.used, false),
          gte(otpCodes.expiresAt, now)
        )
      )
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (!otp) return false;

    await db.update(otpCodes).set({ used: true }).where(eq(otpCodes.id, otp.id));
    return true;
  }

  async cleanExpiredOtps(): Promise<void> {
    await db.delete(otpCodes).where(lt(otpCodes.expiresAt, new Date()));
  }

  async getSmtpSettings(): Promise<SmtpSettings | undefined> {
    const [settings] = await db
      .select()
      .from(smtpSettings)
      .orderBy(desc(smtpSettings.updatedAt))
      .limit(1);
    return settings;
  }

  async saveSmtpSettings(settings: InsertSmtp): Promise<SmtpSettings> {
    const existing = await this.getSmtpSettings();
    if (existing) {
      const [result] = await db
        .update(smtpSettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(smtpSettings.id, existing.id))
        .returning();
      return result;
    }
    const [result] = await db.insert(smtpSettings).values(settings as any).returning();
    return result;
  }

  async getSupportTicket(id: string): Promise<SupportTicket | undefined> {
    const [ticket] = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.id, id));
    return ticket;
  }

  async getUserSupportTickets(userId: string): Promise<SupportTicket[]> {
    return db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.userId, userId))
      .orderBy(desc(supportTickets.createdAt));
  }

  async getAllSupportTickets(status?: string): Promise<(SupportTicket & { user: User; lastMessage?: string })[]> {
    let tickets: SupportTicket[];
    if (status) {
      tickets = await db
        .select()
        .from(supportTickets)
        .where(eq(supportTickets.status, status as any))
        .orderBy(desc(supportTickets.updatedAt));
    } else {
      tickets = await db
        .select()
        .from(supportTickets)
        .orderBy(desc(supportTickets.updatedAt));
    }

    const result = [];
    for (const ticket of tickets) {
      const user = await this.getUser(ticket.userId);
      if (user) {
        const messages = await db
          .select()
          .from(supportMessages)
          .where(eq(supportMessages.ticketId, ticket.id))
          .orderBy(desc(supportMessages.createdAt))
          .limit(1);
        result.push({
          ...ticket,
          user,
          lastMessage: messages[0]?.message,
        });
      }
    }
    return result;
  }

  async createSupportTicket(userId: string, subject: string): Promise<SupportTicket> {
    const [ticket] = await db
      .insert(supportTickets)
      .values({ userId, subject })
      .returning();
    return ticket;
  }

  async updateSupportTicket(id: string, status: string): Promise<SupportTicket> {
    const [ticket] = await db
      .update(supportTickets)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(supportTickets.id, id))
      .returning();
    return ticket;
  }

  async getSupportMessages(ticketId: string): Promise<(SupportMessage & { user: User })[]> {
    const messages = await db
      .select()
      .from(supportMessages)
      .where(eq(supportMessages.ticketId, ticketId))
      .orderBy(supportMessages.createdAt);

    const result = [];
    for (const msg of messages) {
      const user = await this.getUser(msg.userId);
      if (user) result.push({ ...msg, user });
    }
    return result;
  }

  async addSupportMessage(
    ticketId: string,
    userId: string,
    message: string,
    isAdmin = false
  ): Promise<SupportMessage> {
    const [msg] = await db
      .insert(supportMessages)
      .values({ ticketId, userId, message, isAdmin })
      .returning();

    await db
      .update(supportTickets)
      .set({ updatedAt: new Date() })
      .where(eq(supportTickets.id, ticketId));

    return msg;
  }

  async getLevelCommissions(): Promise<LevelCommission[]> {
    return db
      .select()
      .from(levelCommissions)
      .orderBy(levelCommissions.level);
  }

  async updateLevelCommission(level: number, percentage: string): Promise<LevelCommission> {
    const [existing] = await db
      .select()
      .from(levelCommissions)
      .where(eq(levelCommissions.level, level));

    if (existing) {
      const [result] = await db
        .update(levelCommissions)
        .set({ percentage, updatedAt: new Date() })
        .where(eq(levelCommissions.level, level))
        .returning();
      return result;
    }

    const [result] = await db
      .insert(levelCommissions)
      .values({ level, percentage })
      .returning();
    return result;
  }

  async distributeLevelCommissions(buyerId: string, ticketPrice: string, lotteryTitle: string): Promise<number> {
    const commissions = await this.getLevelCommissions();
    const buyer = await this.getUser(buyerId);
    if (!buyer || !buyer.referredBy) return 0;

    let currentUplineId: string | null = buyer.referredBy;
    let totalPaid = 0;

    for (let level = 1; level <= 10; level++) {
      if (!currentUplineId) break;

      const commission = commissions.find(c => c.level === level);
      const pct = parseFloat(commission?.percentage || "0");
      if (pct <= 0) {
        const upline = await this.getUser(currentUplineId);
        currentUplineId = upline?.referredBy || null;
        continue;
      }

      const amount = ((parseFloat(ticketPrice) * pct) / 100).toFixed(8);
      if (parseFloat(amount) <= 0) {
        const upline = await this.getUser(currentUplineId);
        currentUplineId = upline?.referredBy || null;
        continue;
      }

      await this.updateBalance(currentUplineId, amount, true);
      await this.addTransaction(
        currentUplineId,
        amount,
        "commission",
        `L${level} commission from ${lotteryTitle}`,
        buyerId
      );
      totalPaid += parseFloat(amount);

      const upline = await this.getUser(currentUplineId);
      currentUplineId = upline?.referredBy || null;
    }

    return totalPaid;
  }

  async getWalletTransactions(userId: string): Promise<WalletTransaction[]> {
    return db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt));
  }

  async addTransaction(
    userId: string,
    amount: string,
    type: string,
    description: string,
    reference?: string
  ): Promise<WalletTransaction> {
    const [tx] = await db
      .insert(walletTransactions)
      .values({ userId, amount, type: type as any, description, reference })
      .returning();
    return tx;
  }

  async updateBalance(userId: string, amount: string, isCredit: boolean): Promise<void> {
    if (isCredit) {
      await db
        .update(users)
        .set({
          walletBalance: sql`${users.walletBalance} + ${amount}`,
        })
        .where(eq(users.id, userId));
    } else {
      await db
        .update(users)
        .set({
          walletBalance: sql`${users.walletBalance} - ${amount}`,
        })
        .where(eq(users.id, userId));
    }
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    totalLotteries: number;
    activeLotteries: number;
    totalTicketsSold: number;
    totalPrizePool: string;
  }> {
    const [{ totalUsers }] = await db
      .select({ totalUsers: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.isBot, false));

    const [{ activeUsers }] = await db
      .select({ activeUsers: sql<number>`count(*)` })
      .from(users)
      .where(and(eq(users.status, "active"), eq(users.isBot, false)));

    const [{ totalLotteries }] = await db
      .select({ totalLotteries: sql<number>`count(*)` })
      .from(lotteries);

    const [{ activeLotteries }] = await db
      .select({ activeLotteries: sql<number>`count(*)` })
      .from(lotteries)
      .where(eq(lotteries.status, "active"));

    const [{ totalTicketsSold }] = await db
      .select({ totalTicketsSold: sql<number>`coalesce(sum(sold_tickets), 0)` })
      .from(lotteries);

    const [{ totalPrizePool }] = await db
      .select({ totalPrizePool: sql<string>`coalesce(sum(prize_pool)::text, '0')` })
      .from(lotteries);

    return {
      totalUsers: Number(totalUsers),
      activeUsers: Number(activeUsers),
      totalLotteries: Number(totalLotteries),
      activeLotteries: Number(activeLotteries),
      totalTicketsSold: Number(totalTicketsSold),
      totalPrizePool: totalPrizePool || "0",
    };
  }

  async getWalletSettings(): Promise<WalletSettings | undefined> {
    const [settings] = await db
      .select()
      .from(walletSettings)
      .orderBy(desc(walletSettings.updatedAt))
      .limit(1);
    return settings;
  }

  async saveWalletSettings(data: Partial<WalletSettings>): Promise<WalletSettings> {
    const existing = await this.getWalletSettings();
    if (existing) {
      const [result] = await db
        .update(walletSettings)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(walletSettings.id, existing.id))
        .returning();
      return result;
    }
    const [result] = await db.insert(walletSettings).values(data as any).returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
