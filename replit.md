# LottoChain - Web3 Lottery Platform

## Overview
A professional web3 lottery platform with decentralized lottery management, referral system, wallet integration, and a comprehensive admin panel.

## Architecture
- **Frontend**: React + TypeScript + TanStack Query + Wouter (routing) + shadcn/ui
- **Backend**: Express.js + Node.js 
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Email OTP only (with SMTP or fallback 000000)

## Key Features
- Email OTP login only (no wallet/MetaMask)
- Unique USDT BEP20 deposit address per user
- Referral code passed via ?ref= query param on connect page
- Profile setup (name, phone with country code, email)
- 10-level referral tree system with commission tracking
- Two lottery types: Random ticket (system generates 3-digit number 100-999) and Custom ticket (user chooses 100-999)
- Multiple winners per lottery (admin selects numberOfWinners + drawDate when creating)
- Level commission system: admin sets L1-L10 commission % on ticket purchases, auto-distributed to upline
- Admin panel with full control (create/manage lotteries, users, support, SMTP, level commissions)
- Admin can preset winner, add bot tickets to fill draws
- Dashboard displays latest active lottery with countdown timer to draw date
- Team page: Direct Sponsors tab + Level-wise Team View (accordion) + WhatsApp share
- Support ticket system with real-time messaging
- Wallet transaction history

## Pages
- `/` - Connect page (email OTP login, supports ?ref= for referral code)
- `/profile-setup` - Profile setup
- `/dashboard` - Main dashboard
- `/team` - 10-level referral tree
- `/wallet` - Balance + transaction history  
- `/lottery` - Browse and buy lottery tickets
- `/lottery/:id` - Lottery detail + ticket purchase
- `/support` - Support tickets
- `/profile` - User profile
- `/admin` - Admin panel (users, lotteries, support, SMTP)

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

## Theme & Design System (Premium Redesign v2)
- Dark red/gold crypto theme with premium surface treatment
- Background: HSL(0 20% 5%), Primary: HSL(0 72% 48%)
- Surface pattern: `rgba(255,255,255,0.02)` background + `rgba(255,255,255,0.04)` border (replaces Card components in most places)
- CSS utilities: `.hero-gradient` (dark gradient with radial light orbs via ::before), `.stat-card` (glassmorphism with hover), `.premium-surface`, `.glass-card`, `.glow-red`, `.glow-gold`
- Typography: Inter font, `letter-spacing: -0.025em` headings, `font-black` for primary values/headings, `font-bold` for secondary labels
- Labels: `text-[10px] font-bold uppercase tracking-widest text-white/25`
- Header: linear-gradient `rgba(13,5,5,0.96)` with `backdrop-blur(24px)`, `border-bottom: 1px solid rgba(255,255,255,0.04)`
- Mobile nav: `linear-gradient(180deg, rgba(13,5,5,0.95), rgba(10,4,4,0.98))` with `backdrop-blur(24px)`
- Sidebar logo icon: gradient `#dc2626 -> #b91c1c` with `boxShadow` glow + `text-amber-300` Zap icon
- Hero sections: `.hero-gradient` class with `::before` radial gradients for ambient lighting
- Wallet hero: custom inline gradient with centered balance, dollar-sign prefix
- Accent colors: emerald for income, red for expense, amber for prizes, orange for commission, blue for tickets
- Buttons: inline gradient backgrounds with `inset 0 1px 0 rgba(255,255,255,0.1)` highlight + shadow
- Active states: `active:scale-[0.98]` or `active:scale-[0.95]` for press feedback
- Radius: `--radius: .75rem`, rounded-2xl for cards/containers, rounded-xl for inputs/buttons
- Connect page: centered glass card with radial gradient ambient lighting
- Custom scrollbar: 4px, transparent track, rgba(255,255,255,0.08) thumb
- `fontVariantNumeric: 'tabular-nums'` on numeric displays for alignment

## Development Notes
- User ID header `x-user-id` is used for authentication
- Admin auth via `x-user-id` + DB check for `isAdmin: true`
- OTP fallback: if no SMTP configured, code is always `000000`
- Wallet addresses are stored lowercase
