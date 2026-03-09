# Digital Lottery - Web3 Lottery Platform

## Overview
A professional web3 lottery platform with decentralized lottery management, referral system, wallet integration, and a comprehensive admin panel.

## Architecture
- **Frontend**: React + TypeScript + TanStack Query + Wouter (routing) + shadcn/ui
- **Backend**: Express.js + Node.js 
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Email OTP only (with SMTP or fallback 000000)
- **Blockchain**: ethers.js for BEP20 USDT on BSC

## Key Features
- Email OTP login only (no wallet/MetaMask)
- Unique USDT BEP20 deposit address per user with auto-transfer to admin wallet
- Referral code passed via ?ref= query param on connect page
- Profile setup (name, phone with country code, email)
- 10-level referral tree system with commission tracking
- Two lottery types: Random ticket (system generates 3-digit number 100-999) and Custom ticket (user chooses 100-999)
- Multiple winners per lottery (admin selects numberOfWinners + drawDate when creating)
- Level commission system: admin sets L1-L10 commission % on ticket purchases, auto-distributed to upline
- Admin panel with full control (create/manage lotteries, users, support, SMTP, wallet settings, level commissions, credit/debit balance, view-as-user impersonation)
- Admin can preset winner, add bot tickets to fill draws
- Dashboard displays latest active lottery with countdown timer to draw date
- Team page: Direct Sponsors tab + Level-wise Team View (accordion) + WhatsApp share
- Support ticket system with real-time messaging
- Wallet page: professional deposit/withdraw dialogs, QR code, check deposit button, transaction history with filters

## Pages
- `/` - Connect page (email OTP login, supports ?ref= for referral code)
- `/profile-setup` - Profile setup
- `/dashboard` - Main dashboard
- `/team` - 10-level referral tree
- `/wallet` - Balance + deposit/withdraw + recent deposits & withdrawals  
- `/transactions` - Full transaction history with filters (all, deposits, withdrawals, purchases, prizes, commissions)
- `/lottery` - Browse and buy lottery tickets
- `/lottery/:id` - Lottery detail + ticket purchase
- `/support` - Support tickets
- `/profile` - User profile
- `/admin` - Admin panel (users, lotteries, support, wallet settings, SMTP, commissions)

## Default Admin Account
- Email: admin@lottochain.com
- OTP: 000000 (when SMTP not configured)
- User ID: Auto-generated (check logs)

## Database Tables
- `users` - User accounts with wallet, email, referral code, User ID
- `referrals` - 10-level referral relationships
- `lotteries` - Lottery draws (random/custom)
- `lottery_tickets` - Purchased tickets
- `otp_codes` - Email OTP codes
- `smtp_settings` - SMTP email configuration
- `wallet_settings` - Admin wallet address, gas/withdrawal private keys, min deposit
- `support_tickets` - Support tickets
- `support_messages` - Support ticket messages
- `wallet_transactions` - Balance history (types: credit, debit, prize, purchase, commission)
- `level_commissions` - Admin-configured L1-L10 commission percentages

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-provisioned)
- `SESSION_SECRET` - Session secret

## Mobile-First Design
- Bottom navigation bar on mobile (Home, Lottery, Wallet, Team, Support)
- Gradient hero sections on mobile for Dashboard, Wallet, Team, Profile, Connect, Activate, Profile Setup
- Responsive padding: `px-4 py-5` mobile, `p-6` desktop
- `pb-20` on main content to account for bottom nav
- Admin tabs horizontally scrollable on mobile
- `safe-area-bottom` CSS class for iOS notch support
- `scrollbar-hide` utility class for clean scroll containers

## Theme & Design System (Light Mode v3)
- LIGHT MODE with red/gold crypto branding
- Background: HSL(0 0% 97%), Cards: white with `border-border/60 shadow-sm`
- CSS utilities: `.hero-gradient` (red gradient with ::before radial orbs — white text on hero), `.stat-card` (white bg, subtle shadow, hover), `.premium-surface`, `.glass-card`, `.glow-red`, `.glow-gold`
- Typography: Inter font, `font-black` for primary values, `font-bold` for labels
- Labels: `text-[10px] font-bold uppercase tracking-widest text-muted-foreground`
- Header: `bg-white border-b border-border shadow-sm`
- Mobile nav: `bg-white border-t border-border shadow-lg`
- Sidebar: white bg, standard border colors
- Hero sections: `.hero-gradient` (red gradient) with white text, retained on Dashboard, Wallet, Team
- Connect/Profile-setup pages: soft gradient background `#fef2f2 → #fff7ed → #f8fafc`, centered white card with shadow
- Accent colors: emerald-600 income, red-600 expense, amber-600 prizes, orange-600 commission, blue-600 tickets
- Buttons: `linear-gradient(135deg, #dc2626, #b91c1c)` with shadow, white text
- Active states: `active:scale-[0.98]` press feedback
- Radius: `--radius: .75rem`, rounded-2xl cards, rounded-xl inputs/buttons
- Dialog centering: `sm:max-w-[400px]` on DialogContent, NO `mx-4` — Radix handles `fixed left-[50%] top-[50%] translate`
- `fontVariantNumeric: 'tabular-nums'` on numeric displays
- Surface pattern: `bg-white rounded-2xl border border-border/60 shadow-sm`

## Blockchain Integration
- BEP20 service: `server/bep20.ts` — BSC mainnet, USDT contract `0x55d398326f99059fF775485246999027B3197955`
- Each user gets unique deposit address; deposits auto-transfer to admin wallet
- QR code display via `qrcode.react`
- Deposit flow: user sends USDT → clicks "Check Deposit" → balance checked → auto-transfer to admin → credited
- Withdrawal flow: user enters amount + address → USDT sent from withdrawal wallet
- Admin configures wallet settings (admin address, gas key, withdrawal key, min deposit) in admin panel

## Development Notes
- User ID header `x-user-id` is used for authentication
- Admin auth via `x-user-id` + DB check for `isAdmin: true`
- OTP fallback: if no SMTP configured, code is always `000000`
- Wallet addresses are stored lowercase
- Admin view-as-user: stores original admin ID in `lc_admin_original_id`, swaps `lc_user_id`
- `paginateItems(items, perPage)` is a PURE UTILITY, not a hook
- Featured lotteries: endpoint `/api/lotteries/latest-active` returns array; only starred ones returned
