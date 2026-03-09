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

## Theme
- Dark red/gold crypto theme (WinXpress-inspired)
- Background: HSL(0 25% 6%), Primary: HSL(0 80% 50%)
- Gradients: `from-red-900 via-red-800 to-orange-950`
- Glow classes: `.glow-red`, `.glow-red-lg`, `.glow-gold`
- Decorative blurs: `bg-red-500` and `bg-amber-400`
- Icon backgrounds: `from-red-600/30 to-orange-600/30`
- Hero accent text: `text-amber-300`
- Buy ticket CTA: `bg-amber-500 text-white hover:bg-amber-600`

## Development Notes
- User ID header `x-user-id` is used for authentication
- Admin auth via `x-user-id` + DB check for `isAdmin: true`
- OTP fallback: if no SMTP configured, code is always `000000`
- Wallet addresses are stored lowercase
