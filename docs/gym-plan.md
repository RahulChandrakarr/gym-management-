# Tallyo for gyms: build plan

Based on a full read of the old Flutter + Supabase app (`ractrotech-dev/gimi`, last commit 1 March 2026).
The new product is a website built in this project: Next.js, Neon Postgres, Prisma and Neon Auth.

## 1. What the old app has

### Working features (copy these)

| Area | What it does |
|---|---|
| Login | Email and password, Google sign-in, sign out |
| Roles | `user` (member), `admin` (gym owner), `super_admin`; each lands on its own home |
| Gyms | Owner can add several gyms, pick one, switch between them |
| Members | Add, edit, remove, search by name, email or phone; status active / inactive / expired |
| Member login | Owner creates a member with email and password, or adds one without login; owner can change the member's password |
| Member profile | Photo upload, contact details, joined date, height, weight, BMI with category chart, body notes, diet plan text, assigned trainer |
| Trainers | Add, edit, remove, search; specialization; trainer profile |
| Training log | Log a session with date, body part or training type, duration and notes; edit and delete; 29 seeded training types in 5 categories |
| Membership (read only) | Shows plan name, joining date, end date, amount paid, payment status and notes |
| Member dashboard | Tabs: Overview, Training, Diet, Membership, Profile. Greeting by time of day, rotating motivational quote (60 seeded), meal-time hints, BMI card, own training log with month filter |
| Owner overview | Total members and trainers for the selected gym |

### Screens that are only mock-ups (no data behind them)

Attendance (check-in / check-out, RFID and biometric devices), Diet & Training plans, Leads funnel, Messaging and WhatsApp, Reports & Analytics, Staff & Payroll, Super Admin dashboard, and the "today's check-ins", "active leads" and "revenue" cards on the overview.

### Gaps found

- **No way to create plans or record a payment.** The tables and service code exist, but no screen calls them. Fee collection, the core of a gym product, was never finished.
- No renewals, dues list, receipts or reminders.
- Gym details cannot be edited after creation.
- The `gyms` and `profiles` tables are not in the repo's SQL files.
- Security: the two server functions read the login token without verifying it, and any signed-in user can overwrite any member photo. Do not carry these over.

## 2. What to build

### Phase 1: same as the old app, on the web

1. Sign-up and login (email first, Google next), with owner, staff, trainer and member roles
2. Gym setup, several gyms per owner, gym switcher, edit gym details
3. Members: list, search, filters, add, edit, remove, photo, status
4. Member profile: body details, BMI, notes, diet plan, assigned trainer
5. Trainers: list, search, profile, members assigned to each
6. Training log with the same training types
7. Member portal: overview, training, diet, membership, profile, daily quote

### Phase 2: finish what was missing (this is what owners pay for)

8. Plans: name, duration, price
9. Assign or renew a membership, record payments (cash, UPI, card), part payments, dues
10. Receipts to print or share
11. "Follow up today": expiring in 7 days, expired, dues pending, not visited in 10 days
12. One-tap WhatsApp reminder with a ready message
13. Attendance: front-desk check-in by search or member QR code
14. Dashboard: active members, collections this month, dues, expiring, today's check-ins
15. Reports: collections, new against lost members, plan popularity, peak hours; export to Excel

### Phase 3: the mock-up screens, made real

16. Leads: enquiry, contacted, trial, joined; source; follow-up date
17. Staff roles and permissions; trainer attendance and salary notes
18. Structured diet and workout plan templates, assigned to members
19. Messaging: bulk messages, birthday and festival wishes, templates
20. Super admin: all gyms, owners and subscriptions

### Additions worth making

- Import members from Excel or CSV (the fastest way to get a gym started)
- Weight and measurement history with a progress chart, not only the latest value
- Membership freeze and resume
- Public join page per gym where a visitor leaves an enquiry
- Expenses, so the owner sees profit and not only collections
- Activity history: who changed a payment or deleted a member
- Hindi and English from the start; works well on a phone browser
- Later: online payments, automatic WhatsApp through the official API, biometric devices

## 3. Data model

Carried over: Gym, Member, Trainer, MembershipPlan, Membership, TrainingType, TrainingSession, Quote.
New: GymUser (role per gym), Payment, Attendance, Lead, BodyMeasurement, Expense, MessageTemplate, AuditLog.

Rules: every record carries `gymId` and every query filters by it; money is stored in paise; payments are never deleted, only reversed; permission checks run on the server.

## 4. Effect on the current project

- Keep: Next.js setup, Neon database, Neon Auth sign-up and sign-in pages, `Membership` (user to business link), Customer (becomes Member), Payment and Expense ideas.
- Remove: the kirana tables (products, sales, stock, purchases, bill series).
- The kirana plan stays in `docs/mvp-kirana.md` for reference.

## 5. Build order

Phase 1 screens 1 to 3, then Phase 2 items 8 to 12 before anything else. A gym can run on members, plans, payments and the follow-up list alone; everything after that is an improvement.
