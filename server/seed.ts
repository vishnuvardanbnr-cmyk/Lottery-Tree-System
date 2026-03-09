import { storage } from "./storage";
import { log } from "./index";

export async function seedDatabase() {
  try {
    // Check if admin exists
    const adminCheck = await storage.getUserByEmail("admin@lottochain.com");
    if (adminCheck) {
      log("Seed: Admin already exists, skipping seed", "seed");
      return;
    }

    log("Seeding database with initial data...", "seed");

    // Create admin user
    const admin = await storage.createUser({
      email: "admin@lottochain.com",
      name: "Digital Lottery Admin",
      phone: "1234567890",
      countryCode: "+1",
      status: "active",
      isAdmin: true,
      profileComplete: true,
    });

    log(`Created admin user: ${admin.userId}`, "seed");

    // Create demo user
    const demo1 = await storage.createUser({
      email: "alice@example.com",
      name: "Alice Johnson",
      phone: "5551234567",
      countryCode: "+1",
      status: "active",
      referredBy: admin.id,
      profileComplete: true,
    });

    const demo2 = await storage.createUser({
      email: "bob@example.com",
      name: "Bob Williams",
      phone: "5559876543",
      countryCode: "+1",
      status: "active",
      referredBy: admin.id,
      profileComplete: true,
    });

    const demo3 = await storage.createUser({
      email: "carol@example.com",
      name: "Carol Martinez",
      phone: "5555551234",
      countryCode: "+44",
      status: "active",
      referredBy: demo1.id,
      profileComplete: true,
    });

    // Build referral chains
    await storage.createReferral(admin.id, demo1.id, 1);
    await storage.createReferral(admin.id, demo2.id, 1);
    await storage.createReferral(admin.id, demo3.id, 2);
    await storage.createReferral(demo1.id, demo3.id, 1);

    // Credit some demo wallets
    await storage.updateBalance(demo1.id, "500", true);
    await storage.addTransaction(demo1.id, "500", "credit", "Welcome bonus");
    await storage.updateBalance(demo2.id, "250", true);
    await storage.addTransaction(demo2.id, "250", "credit", "Welcome bonus");
    await storage.updateBalance(admin.id, "10000", true);
    await storage.addTransaction(admin.id, "10000", "credit", "Admin funds");

    // Create sample lotteries
    const drawDate1 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const lottery1 = await storage.createLottery({
      title: "Weekly Jackpot",
      description: "Win big every week! Random ticket draw with massive prizes.",
      type: "random",
      status: "active",
      ticketPrice: "10",
      maxTickets: 100,
      prizePool: "0",
      numberOfWinners: 3,
      drawDate: drawDate1,
      currency: "USDT",
      adminId: admin.id,
    });

    const drawDate2 = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const lottery2 = await storage.createLottery({
      title: "Lucky Numbers Draw",
      description: "Choose your own 6-digit lucky number for this special draw!",
      type: "custom",
      status: "active",
      ticketPrice: "25",
      maxTickets: 50,
      prizePool: "0",
      numberOfWinners: 2,
      drawDate: drawDate2,
      currency: "USDT",
      adminId: admin.id,
    });

    const lottery3 = await storage.createLottery({
      title: "VIP Express Draw",
      description: "Exclusive draw for high-value players. Limited tickets!",
      type: "random",
      status: "draft",
      ticketPrice: "100",
      maxTickets: 20,
      prizePool: "0",
      numberOfWinners: 1,
      currency: "USDT",
      adminId: admin.id,
    });

    // Add some tickets to lottery1
    const t1 = await storage.generateTicketNumber(lottery1.id);
    await storage.purchaseTicket(lottery1.id, demo1.id, t1);
    await storage.updateBalance(demo1.id, "10", false);
    await storage.updateLottery(lottery1.id, { prizePool: "10" });

    const t2 = await storage.generateTicketNumber(lottery1.id);
    await storage.purchaseTicket(lottery1.id, demo2.id, t2);
    await storage.updateBalance(demo2.id, "10", false);
    await storage.updateLottery(lottery1.id, { prizePool: "20" });

    // Add bot tickets to fill lottery1
    await storage.addBotTickets(lottery1.id, 8);
    await storage.updateLottery(lottery1.id, { prizePool: "100" });

    // Add a ticket to lottery2
    const t3 = "123456";
    await storage.purchaseTicket(lottery2.id, demo1.id, t3);
    await storage.updateLottery(lottery2.id, { prizePool: "25" });

    // Create a completed lottery
    const lottery4 = await storage.createLottery({
      title: "Last Week's Jackpot",
      description: "Completed draw from last week",
      type: "random",
      status: "completed",
      ticketPrice: "10",
      maxTickets: 50,
      prizePool: "500",
      currency: "USDT",
      adminId: admin.id,
      winnerId: demo1.id,
      winnerTicket: "045231",
    });

    // Support ticket example
    const ticket = await storage.createSupportTicket(demo1.id, "Question about lottery winnings");
    await storage.addSupportMessage(ticket.id, demo1.id, "Hi! I won the lottery but haven't received my prize yet. Can you help?", false);
    await storage.addSupportMessage(ticket.id, admin.id, "Hi Alice! Thank you for reaching out. Your winnings will be credited within 24 hours. Please be patient!", true);
    await storage.updateSupportTicket(ticket.id, "in_progress");

    log("Database seeded successfully!", "seed");
    log(`Admin credentials: email=admin@lottochain.com, use OTP login (code: 000000 if no SMTP configured)`, "seed");
  } catch (err: any) {
    log(`Seed error: ${err.message}`, "seed");
  }
}
