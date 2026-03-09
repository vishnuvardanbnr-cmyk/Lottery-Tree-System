import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { sendOtpEmail } from "./email";
import { checkUsdtBalance, transferUsdtToAdmin, processWithdrawal } from "./bep20";
import { z } from "zod";
import type { User } from "@shared/schema";

function sanitizeUser(user: User): Omit<User, 'depositPrivateKey'> {
  const { depositPrivateKey, ...safe } = user;
  return safe;
}

function requireAuth(req: Request, res: Response): string | null {
  const userId = req.headers["x-user-id"] as string;
  if (!userId) {
    res.status(401).json({ message: "Unauthorized" });
    return null;
  }
  return userId;
}

async function requireAdmin(req: Request, res: Response): Promise<boolean> {
  const userId = req.headers["x-user-id"] as string;
  if (!userId) {
    res.status(401).json({ message: "Unauthorized" });
    return false;
  }
  const user = await storage.getUser(userId);
  if (!user?.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
    return false;
  }
  return true;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/auth/email/send-otp", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ message: "Email required" });

      const otp = await storage.createOtp(email);
      await sendOtpEmail(email, otp);

      res.json({ message: "OTP sent successfully" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/auth/email/verify-otp", async (req, res) => {
    try {
      const { email, otp, referralCode } = req.body;
      if (!email || !otp) return res.status(400).json({ message: "Email and OTP required" });

      const valid = await storage.verifyOtp(email, otp);
      if (!valid) return res.status(400).json({ message: "Invalid or expired OTP" });

      let user = await storage.getUserByEmail(email);
      if (!user) {
        let referredBy: string | undefined;
        if (referralCode) {
          const referrer = await storage.getUserByReferralCode(referralCode);
          if (referrer) referredBy = referrer.id;
        }
        user = await storage.createUser({ email, referredBy, status: "active" });
        if (referredBy) {
          await buildReferralChain(user.id, referredBy);
        }
        return res.json({ user: sanitizeUser(user), isNew: true });
      }

      res.json({ user: sanitizeUser(user), isNew: false });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  async function buildReferralChain(userId: string, directReferrerId: string) {
    let currentReferrerId: string | undefined | null = directReferrerId;
    for (let level = 1; level <= 10; level++) {
      if (!currentReferrerId) break;
      await storage.createReferral(currentReferrerId, userId, level);
      const referrer = await storage.getUser(currentReferrerId);
      currentReferrerId = referrer?.referredBy;
    }
  }

  app.get("/api/users/me", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(sanitizeUser(user));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/users/me", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const { name, email, phone, countryCode } = req.body;

      if (email) {
        const existing = await storage.getUserByEmail(email);
        if (existing && existing.id !== userId) {
          return res.status(400).json({ message: "Email already in use" });
        }
      }

      const user = await storage.updateUser(userId, {
        name,
        email: email?.toLowerCase(),
        phone,
        countryCode,
        profileComplete: !!(name && (email || phone)),
        status: "active",
      });

      res.json(sanitizeUser(user));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/users/referrals", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const stats = await storage.getReferralStats(userId);
      const tree = await storage.getReferralTree(userId);
      const directSponsors = await storage.getDirectSponsors(userId);
      const sanitizedTree = tree.map(item => ({ ...item, user: sanitizeUser(item.user) }));
      const sanitizedSponsors = directSponsors.map(u => sanitizeUser(u));
      res.json({ stats, tree: sanitizedTree, directSponsors: sanitizedSponsors });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/users/wallet/transactions", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const transactions = await storage.getWalletTransactions(userId);
      res.json(transactions);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/users/wallet/check-deposit", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const user = await storage.getUser(userId);
      if (!user || !user.depositAddress) {
        return res.status(400).json({ message: "No deposit address assigned" });
      }
      const settings = await storage.getWalletSettings();
      if (!settings?.adminWalletAddress || !settings?.gasWalletPrivateKey) {
        return res.status(400).json({ message: "Wallet settings not configured. Contact admin." });
      }

      const balance = await checkUsdtBalance(user.depositAddress);
      const balanceNum = parseFloat(balance);
      const minDeposit = parseFloat(settings.minDepositAmount || "1");

      if (balanceNum < minDeposit) {
        return res.json({ balance: balanceNum.toFixed(4), status: "insufficient", message: `Balance ${balanceNum.toFixed(4)} USDT is below minimum ${minDeposit} USDT` });
      }

      res.json({ balance: balanceNum.toFixed(4), status: "found", message: `Found ${balanceNum.toFixed(4)} USDT. Processing deposit...` });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/users/wallet/process-deposit", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const user = await storage.getUser(userId);
      if (!user || !user.depositAddress) {
        return res.status(400).json({ message: "No deposit address assigned" });
      }
      const settings = await storage.getWalletSettings();
      if (!settings?.adminWalletAddress || !settings?.gasWalletPrivateKey) {
        return res.status(400).json({ message: "Wallet settings not configured" });
      }

      const balance = await checkUsdtBalance(user.depositAddress);
      const balanceNum = parseFloat(balance);
      const minDeposit = parseFloat(settings.minDepositAmount || "1");

      if (balanceNum < minDeposit) {
        return res.status(400).json({ message: `Insufficient balance: ${balanceNum.toFixed(4)} USDT` });
      }

      const depositAmount = balanceNum.toFixed(4);

      let txHash = "manual";
      if (user.depositPrivateKey) {
        try {
          const result = await transferUsdtToAdmin(
            user.depositPrivateKey,
            settings.adminWalletAddress,
            depositAmount,
            settings.gasWalletPrivateKey
          );
          txHash = result.txHash;
        } catch (transferErr: any) {
          return res.status(500).json({ message: `Transfer failed: ${transferErr.message}` });
        }
      }

      await storage.updateBalance(user.id, depositAmount, true);
      await storage.addTransaction(user.id, depositAmount, "credit", `Deposit from ${user.depositAddress}`, txHash);

      res.json({ 
        success: true, 
        amount: depositAmount, 
        txHash,
        message: `Successfully deposited ${depositAmount} USDT`,
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/users/wallet/withdraw", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const { amount, walletAddress } = req.body;

      if (!amount || !walletAddress) {
        return res.status(400).json({ message: "Amount and wallet address required" });
      }

      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      if (parseFloat(user.walletBalance) < parsedAmount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      const settings = await storage.getWalletSettings();
      if (!settings?.withdrawalWalletPrivateKey) {
        return res.status(400).json({ message: "Withdrawal not configured. Contact admin." });
      }

      let txHash = "pending";
      try {
        const result = await processWithdrawal(
          settings.withdrawalWalletPrivateKey,
          walletAddress,
          String(parsedAmount)
        );
        txHash = result.txHash;
      } catch (withdrawErr: any) {
        return res.status(500).json({ message: `Withdrawal failed: ${withdrawErr.message}` });
      }

      await storage.updateBalance(user.id, String(parsedAmount), false);
      await storage.addTransaction(user.id, String(parsedAmount), "debit", `Withdrawal to ${walletAddress}`, txHash);

      res.json({ 
        success: true, 
        amount: String(parsedAmount), 
        txHash,
        message: `Successfully withdrawn ${parsedAmount.toFixed(4)} USDT`,
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/lotteries", async (req, res) => {
    try {
      const { status } = req.query;
      const all = await storage.getAllLotteries(status as string);
      res.json(all);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/lotteries/latest-active", async (req, res) => {
    try {
      const active = await storage.getAllLotteries("active");
      if (active.length === 0) return res.json([]);
      const featured = active.filter(l => l.showOnDashboard);
      if (featured.length === 0) return res.json([]);
      featured.sort((a, b) => {
        if (a.drawDate && b.drawDate) return new Date(a.drawDate).getTime() - new Date(b.drawDate).getTime();
        if (a.drawDate) return -1;
        if (b.drawDate) return 1;
        return 0;
      });
      res.json(featured);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/lotteries/:id", async (req, res) => {
    try {
      const lottery = await storage.getLottery(req.params.id);
      if (!lottery) return res.status(404).json({ message: "Lottery not found" });
      res.json(lottery);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/lotteries/:id/tickets", async (req, res) => {
    try {
      const tickets = await storage.getLotteryTickets(req.params.id);
      res.json(tickets);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/lotteries/:id/purchase", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;

      const lottery = await storage.getLottery(req.params.id);
      if (!lottery) return res.status(404).json({ message: "Lottery not found" });
      if (lottery.status !== "active") return res.status(400).json({ message: "Lottery is not active" });
      if (lottery.soldTickets >= lottery.maxTickets) return res.status(400).json({ message: "Lottery is full" });

      const { ticketNumber } = req.body;
      let finalTicketNumber = ticketNumber;

      if (lottery.type === "random" || !ticketNumber) {
        finalTicketNumber = await storage.generateTicketNumber(lottery.id);
      } else {
        if (!/^\d{3}$/.test(ticketNumber) || parseInt(ticketNumber) < 100 || parseInt(ticketNumber) > 999) {
          return res.status(400).json({ message: "Ticket number must be 3 digits (100-999)" });
        }
        const taken = await storage.isTicketNumberTaken(lottery.id, ticketNumber);
        if (taken) return res.status(400).json({ message: "Ticket number already taken" });
      }

      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      if (parseFloat(user.walletBalance) < parseFloat(lottery.ticketPrice)) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      await storage.updateBalance(userId, lottery.ticketPrice, false);
      await storage.addTransaction(
        userId,
        lottery.ticketPrice,
        "purchase",
        `Ticket purchased for ${lottery.title}`,
        lottery.id
      );

      const ticket = await storage.purchaseTicket(lottery.id, userId, finalTicketNumber);

      const totalCommissionPaid = await storage.distributeLevelCommissions(userId, lottery.ticketPrice, lottery.title);
      const netToPrizePool = parseFloat(lottery.ticketPrice) - totalCommissionPaid;
      const currentPrize = parseFloat(lottery.prizePool) + netToPrizePool;
      await storage.updateLottery(lottery.id, { prizePool: currentPrize.toFixed(8) });

      res.json({ ticket, ticketNumber: finalTicketNumber });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/my-tickets", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const tickets = await storage.getUserTickets(userId);
      res.json(tickets);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/support", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const tickets = await storage.getUserSupportTickets(userId);
      res.json(tickets);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/support", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const { subject, message } = req.body;
      if (!subject || !message) return res.status(400).json({ message: "Subject and message required" });

      const ticket = await storage.createSupportTicket(userId, subject);
      await storage.addSupportMessage(ticket.id, userId, message, false);

      res.json(ticket);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/support/:id/messages", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const messages = await storage.getSupportMessages(req.params.id);
      res.json(messages);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/support/:id/messages", async (req, res) => {
    try {
      const userId = requireAuth(req, res);
      if (!userId) return;
      const { message } = req.body;
      if (!message) return res.status(400).json({ message: "Message required" });

      const msg = await storage.addSupportMessage(req.params.id, userId, message, false);
      res.json(msg);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/stats", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const q = req.query.q as string;

      if (q) {
        const users = await storage.searchUsers(q);
        return res.json({ users, total: users.length });
      }

      const result = await storage.getAllUsers(page, limit);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/users/:id", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { status, isAdmin, walletBalance } = req.body;
      const user = await storage.updateUser(req.params.id, { status, isAdmin, walletBalance });
      res.json(user);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/admin/users/:id", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      await storage.deleteUser(req.params.id);
      res.json({ message: "User deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/users/:id/credit", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { amount, description } = req.body;
      if (!amount) return res.status(400).json({ message: "Amount required" });
      await storage.updateBalance(req.params.id, amount, true);
      await storage.addTransaction(req.params.id, amount, "credit", description || "Admin credit");
      const user = await storage.getUser(req.params.id);
      res.json(user);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/users/:id/debit", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { amount, description } = req.body;
      const parsedAmount = parseFloat(amount);
      if (!amount || isNaN(parsedAmount) || !isFinite(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({ message: "Amount must be a positive number" });
      }
      const user = await storage.getUser(req.params.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (parseFloat(user.walletBalance) < parsedAmount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }
      await storage.updateBalance(req.params.id, String(parsedAmount), false);
      await storage.addTransaction(req.params.id, String(parsedAmount), "debit", description || "Admin debit");
      const updated = await storage.getUser(req.params.id);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/lotteries", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const lotteries = await storage.getAllLotteries();
      res.json(lotteries);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/lotteries", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const adminId = req.headers["x-user-id"] as string;
      const body = { ...req.body, adminId };
      if (body.drawDate && typeof body.drawDate === "string") {
        body.drawDate = new Date(body.drawDate);
      }
      const lottery = await storage.createLottery(body);
      res.json(lottery);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/lotteries/:id", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const body = { ...req.body };
      if (body.drawDate && typeof body.drawDate === "string") {
        body.drawDate = new Date(body.drawDate);
      }
      const lottery = await storage.updateLottery(req.params.id, body);
      res.json(lottery);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/admin/lotteries/:id", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      await storage.deleteLottery(req.params.id);
      res.json({ message: "Lottery deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/lotteries/:id/draw", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { presetWinnerId, presetWinnerIds } = req.body;
      const result = await storage.drawLottery(req.params.id, presetWinnerId, presetWinnerIds);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/lotteries/:id/add-bots", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { count } = req.body;
      if (!count || count < 1) return res.status(400).json({ message: "Count required" });
      await storage.addBotTickets(req.params.id, count);
      const lottery = await storage.getLottery(req.params.id);
      res.json(lottery);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/support", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { status } = req.query;
      const tickets = await storage.getAllSupportTickets(status as string);
      res.json(tickets);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/support/:id", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { status } = req.body;
      const ticket = await storage.updateSupportTicket(req.params.id, status);
      res.json(ticket);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/support/:id/reply", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const adminId = req.headers["x-user-id"] as string;
      const { message } = req.body;
      const msg = await storage.addSupportMessage(req.params.id, adminId, message, true);
      await storage.updateSupportTicket(req.params.id, "in_progress");
      res.json(msg);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/smtp", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const settings = await storage.getSmtpSettings();
      res.json(settings || null);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/smtp", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const settings = await storage.saveSmtpSettings(req.body);
      res.json(settings);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/wallet-settings", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const settings = await storage.getWalletSettings();
      if (settings) {
        const masked = {
          ...settings,
          gasWalletPrivateKey: settings.gasWalletPrivateKey ? "••••" + settings.gasWalletPrivateKey.slice(-6) : null,
          withdrawalWalletPrivateKey: settings.withdrawalWalletPrivateKey ? "••••" + settings.withdrawalWalletPrivateKey.slice(-6) : null,
        };
        return res.json(masked);
      }
      res.json(null);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/wallet-settings", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { adminWalletAddress, gasWalletPrivateKey, withdrawalWalletPrivateKey, minDepositAmount } = req.body;
      const data: any = {};
      if (adminWalletAddress !== undefined) data.adminWalletAddress = adminWalletAddress;
      if (gasWalletPrivateKey && gasWalletPrivateKey !== "••••" && !gasWalletPrivateKey.startsWith("••••")) {
        data.gasWalletPrivateKey = gasWalletPrivateKey;
      }
      if (withdrawalWalletPrivateKey && withdrawalWalletPrivateKey !== "••••" && !withdrawalWalletPrivateKey.startsWith("••••")) {
        data.withdrawalWalletPrivateKey = withdrawalWalletPrivateKey;
      }
      if (minDepositAmount) data.minDepositAmount = minDepositAmount;
      const settings = await storage.saveWalletSettings(data);
      const masked = {
        ...settings,
        gasWalletPrivateKey: settings.gasWalletPrivateKey ? "••••" + settings.gasWalletPrivateKey.slice(-6) : null,
        withdrawalWalletPrivateKey: settings.withdrawalWalletPrivateKey ? "••••" + settings.withdrawalWalletPrivateKey.slice(-6) : null,
      };
      res.json(masked);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/level-commissions", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const commissions = await storage.getLevelCommissions();
      res.json(commissions);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/level-commissions", async (req, res) => {
    try {
      if (!(await requireAdmin(req, res))) return;
      const { commissions } = req.body;
      if (!Array.isArray(commissions)) {
        return res.status(400).json({ message: "Commissions array required" });
      }
      const results = [];
      for (const c of commissions) {
        if (c.level < 1 || c.level > 10) continue;
        const pct = parseFloat(c.percentage);
        if (isNaN(pct) || pct < 0 || pct > 100) continue;
        const result = await storage.updateLevelCommission(c.level, pct.toFixed(2));
        results.push(result);
      }
      res.json(results);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/admin/lottery-tickets/:id/check-number", async (req, res) => {
    try {
      const { ticketNumber, lotteryId } = req.body;
      const taken = await storage.isTicketNumberTaken(lotteryId, ticketNumber);
      res.json({ available: !taken });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  return httpServer;
}
