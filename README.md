# ⚡ GullyHub — India's Manufacturing Marketplace

**Production-grade B2B manufacturing marketplace** built for Gully Sales Private Limited.

---

## 🎨 Brand System

| Color | Hex | Use |
|-------|-----|-----|
| **White** | `#FFFFFF` | Page backgrounds, cards |
| **Navy** | `#0B1D3A` | Headers, sidebar, footers, text |
| **Orange** | `#F5A623` | CTAs, active states, accents |

---

## 🚀 Quick Start (5 Steps)

### Step 1 — Create Database

```bash
# Option A: Terminal
psql -U postgres -c "CREATE DATABASE gullyhub;"

# Option B: pgAdmin GUI
# Right-click Databases → Create → Database → Name: gullyhub → Save
```

### Step 2 — Configure Environment

```bash
# Backend
cd apps/backend
cp .env.example .env
```

Edit `apps/backend/.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/gullyhub"
JWT_SECRET="gullyhub-super-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

```bash
# Frontend
cd apps/frontend
cp .env.example .env.local
```

`apps/frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Step 3 — Install Dependencies

```bash
# Backend
cd apps/backend && npm install

# Frontend
cd apps/frontend && npm install
```

### Step 4 — Setup Database

```bash
cd apps/backend

# Generate Prisma TypeScript types
npx prisma generate

# Create all 18 database tables
npx prisma migrate dev --name init

# Seed sample data (8 manufacturers, 5 enquiries, 2 buyers)
npx prisma db seed
```

Expected seed output:
```
✅ Admin user: admin@gullyhub.com
✅ Industries: 8 created
✅ Categories: 10 created  
✅ Capabilities: 12 created
✅ Manufacturers: 8 created (various statuses)
✅ Buyers: 2 created
✅ Enquiries: 5 created
🎉 Database seeded successfully!
```

### Step 5 — Start Both Servers

**Terminal 1 — Backend (NestJS):**
```bash
cd apps/backend
npm run start:dev
# ✅ Ready: http://localhost:3001/api
# ✅ Swagger: http://localhost:3001/api/docs
```

**Terminal 2 — Frontend (Next.js):**
```bash
cd apps/frontend
npm run dev
# ✅ Ready: http://localhost:3000
```

---

## 🔐 Demo Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | admin@gullyhub.com | password123 | Full admin panel |
| Manufacturer | vikram@precisiontools.com | password123 | Manufacturer portal |
| Buyer | rohit@techcorp.com | password123 | Buyer dashboard |

---

## 🌐 Complete Page Directory

### Public Pages
| URL | Page | Purpose |
|-----|------|---------|
| `/` | Landing Page | Hero RFQ, industry browse, manufacturer cards |
| `/rfq` | Post Requirement | Full RFQ form (pre-fills from hero) |
| `/manufacturers` | Browse Suppliers | Search, filter, contact suppliers |
| `/profile` | List Business | Manufacturer registration form |
| `/listing` | Learn More | Pricing plans, benefits for manufacturers |
| `/help` | Help Center | FAQs, contact, support topics |
| `/resources` | Resources | Guides, best practices |
| `/about` | About Us | Company info, GullySales details |
| `/careers` | Careers | Job openings |
| `/terms` | Terms | Terms of service |
| `/privacy` | Privacy | Privacy policy |
| `/auth/login` | Login | Secure login with success popup |

### Buyer Portal (`/buyer/*`)
| URL | Page | Purpose |
|-----|------|---------|
| `/buyer` | Dashboard | RFQ list, quote cards, categories, manufacturer grid |
| `/buyer/enquiries` | My Enquiries | All RFQs with status timeline |
| `/buyer/quotes` | Quote Comparison | Compare manufacturer quotes, accept/reject |
| `/buyer/messages` | Messages | Real-time chat with suppliers |
| `/buyer/profile` | My Profile | Primary details, address, business info, notifications |
| `/buyer/seller-verification` | Know Your Seller | Verify supplier credentials |
| `/buyer/payment-protection` | Payment Protection | Coverage details, claim process, FAQs |
| `/buyer/shipping` | Ship With GullyHub | Full Truck/Part Truck/Courier with transport quotes |
| `/buyer/tickets` | Support Tickets | Create and track support tickets |

### Admin Panel (`/admin/*`)
| URL | Page | Purpose |
|-----|------|---------|
| `/admin/dashboard` | Dashboard | KPIs with blinking pending alerts |
| `/admin/users` | Users | All platform users with role management |
| `/admin/manufacturers` | Manufacturers | Approve/reject with email triggers |
| `/admin/manufacturers/[id]` | Manufacturer Detail | Full profile, approve/reject buttons |
| `/admin/enquiries` | Enquiries | Monitor RFQs with blinking In-Progress |
| `/admin/enquiries/[id]` | Enquiry Detail | Timeline, matched manufacturers |
| `/admin/quotes` | Quotes | All manufacturer quotes with audit view |
| `/admin/categories` | Categories | 3-step wizard: Industry → Category → Capability |
| `/admin/tickets` | Support Tickets | View and respond to buyer tickets |
| `/admin/audit-logs` | Audit Logs | Track all platform actions |
| `/admin/settings` | Settings | Profile, password, notification preferences |

---

## 👥 Actor Journeys

### 🔵 BUYER JOURNEY (Step-by-Step)

```
1. DISCOVERY
   └─ Visits gullyhub.com landing page
   └─ After 3.5s → Phone number popup appears
   └─ Enters phone → Redirected to /buyer dashboard

2. POST REQUIREMENT (RFQ Flow — NO DUPLICATES)
   └─ Fills hero form (name, email, product, category, qty)
   └─ POST /enquiries → Creates DRAFT record in DB → Returns {id}
   └─ Redirected to /rfq?id=xxx&from=hero
   └─ Full form pre-filled from draft
   └─ PATCH /enquiries/:id/complete → Updates SAME record → status: NEW
   └─ Backend runs matching engine → Finds approved manufacturers
   └─ Status: MATCHED → Emails sent to manufacturers + buyer

3. QUOTE COMPARISON (/buyer/quotes)
   └─ Manufacturers submit quotes via API
   └─ Buyer sees all quotes with price, delivery, ratings
   └─ Clicks Accept → Quote status: ACCEPTED
   └─ Clicks Reject → Quote status: REJECTED
   └─ Chat button → Opens /buyer/messages

4. MESSAGING (/buyer/messages)
   └─ Real-time chat with suppliers (5s polling)
   └─ Can start new conversations
   └─ Messages stored in Conversation + Message tables

5. PROFILE MANAGEMENT (/buyer/profile)
   └─ Primary Details: name, phone
   └─ Address: street, city, state, pincode
   └─ Business: company, GSTIN, type, annual purchase
   └─ Profile Strength meter (updates in real-time)
   └─ Notification Settings: email, SMS, app, per-event toggles

6. SELLER VERIFICATION (/buyer/seller-verification)
   └─ Search by company name, phone, or GST
   └─ Shows verification badges, certifications, ratings
   └─ Safety tips panel

7. SHIPPING (/buyer/shipping)
   └─ Choose: Full Truck / Part Truck / Courier
   └─ Fields change dynamically per type
   └─ Submit → Creates ShipmentRequest
   └─ Auto-generates 4 transport provider quotes (DHL, DTDC, Blue Dart, Delhivery)
   └─ Buyer compares and books

8. SUPPORT (/buyer/tickets)
   └─ Creates ticket with subject, category, priority, description
   └─ Status: OPEN → IN_PROGRESS → RESOLVED → CLOSED
   └─ Real-time reply thread between buyer and admin
   └─ View /buyer/payment-protection for claim process
```

### 🟡 MANUFACTURER JOURNEY

```
1. DISCOVERY
   └─ Visits /listing → Reviews pricing plans, benefits
   └─ Clicks "Create Your Profile"

2. REGISTRATION (/profile)
   └─ Fills: company name, email, phone, location
   └─ Optional: GST, year established, employee count, certifications
   └─ Selects manufacturing categories
   └─ POST /auth/register + POST /manufacturers
   └─ Status: PENDING

3. APPROVAL (Admin approves)
   └─ Email sent: "Congratulations! Your profile is approved"
   └─ Status: APPROVED → Goes live on platform

4. RECEIVE ENQUIRIES
   └─ When buyer submits RFQ in matching category
   └─ Email: "New enquiry from [Buyer] — [Requirement]"
   └─ Manufacturer can submit quote via API

5. SUBMIT QUOTES
   └─ POST /quotes → Amount, delivery days, description, validity
   └─ Buyer sees quote in /buyer/quotes
   └─ Can chat via /buyer/messages
```

### 🔴 ADMIN JOURNEY

```
1. LOGIN (/auth/login)
   └─ Email + password → JWT token stored in cookie
   └─ Success popup → Redirect to /admin/dashboard

2. DASHBOARD (/admin/dashboard)
   └─ Sees: Total Manufacturers, Pending Approvals (BLINKING), 
            Active Manufacturers, Total Enquiries
   └─ Pending Approvals card pulses orange when count > 0
   └─ Recent manufacturers and enquiries listed

3. APPROVE MANUFACTURERS (/admin/manufacturers)
   └─ Tab filters: All / Pending / Approved / Rejected
   └─ Click manufacturer → /admin/manufacturers/[id]
   └─ Click "Approve" → Email sent to manufacturer → Status: APPROVED
   └─ Click "Reject" → Modal for reason → Email sent

4. MONITOR ENQUIRIES (/admin/enquiries)
   └─ In-Progress cards blink orange-red for urgent attention
   └─ View matched manufacturers and timeline
   └─ Update status: NEW → MATCHED → IN_PROGRESS → CLOSED

5. QUOTE MANAGEMENT (/admin/quotes)
   └─ Filter by enquiry
   └─ See all quotes: price, delivery, status
   └─ Audit trail of all quote activities

6. TICKET MANAGEMENT (/admin/tickets)
   └─ See all support tickets with priority badges
   └─ Click ticket → Full thread view
   └─ Admin replies marked with "🛡️ Admin Response"
   └─ Update status via dropdown

7. CATEGORY MANAGEMENT (/admin/categories)
   └─ Step 1: Select Industry FIRST (warning if skipped)
   └─ Step 2: Add categories for that industry (parent filtering)
   └─ Step 3: Add capabilities per category (empty until category chosen)

8. AUDIT LOGS (/admin/audit-logs)
   └─ Track every CREATE, UPDATE, DELETE, APPROVE, REJECT, LOGIN
   └─ Filter by entity type
   └─ Paginated history

9. USER MANAGEMENT (/admin/users)
   └─ All platform users with roles
   └─ Filter by role: Admin / Manufacturer / Buyer
   └─ Search by name or email

10. SETTINGS (/admin/settings)
    └─ Update profile name, email
    └─ Change password securely
    └─ Notification toggle preferences
    └─ System info panel
```

---

## 🔄 Data Flow (Frontend → Backend → DB)

```
User Action (React)
    ↓
API call (Axios /lib/api.ts)
    ↓
NestJS Controller (validates JWT, extracts user)
    ↓
DTO (class-validator validates + transforms)
    ↓
Service (business logic, relations)
    ↓
Prisma ORM (type-safe SQL query)
    ↓
PostgreSQL (persists data)
    ↓
Returns JSON → React Query cache → UI updates
```

---

## 📧 Email System (3 Triggers)

| Trigger | Recipient | Template |
|---------|-----------|---------|
| Manufacturer Approved | Manufacturer | Approval confirmation + next steps |
| RFQ Matched | Each matched manufacturer | New lead notification |
| RFQ Submitted (with email) | Buyer | Acknowledgement with enquiry number |

**Current mode:** Console logging (development)

**To enable real emails:**
```typescript
// apps/backend/src/notifications/email.service.ts
// Replace console.log with your provider:

// SendGrid:
import sgMail from '@sendgrid/mail';
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
await sgMail.send({ to, from: 'hello@gullysales.com', subject, html });

// Nodemailer:
const transporter = nodemailer.createTransport({ host, port, auth });
await transporter.sendMail({ from, to, subject, html });
```

---

## 🗄️ Database Schema (18 Tables)

```
User                 — All platform users (buyers, manufacturers, admins)
Industry             — Top-level industry taxonomy (Metal, Auto, Textile...)
Category             — Sub-categories with parent support
Capability           — Specific manufacturing skills per category
Manufacturer         — Company profiles, status, certifications, ratings
ManufacturerCategory — M:M junction: manufacturer ↔ category
ManufacturerCapability — M:M: manufacturer ↔ capability
Buyer                — Buyer profiles with address, business details
Enquiry              — RFQ records (DRAFT → NEW → MATCHED → IN_PROGRESS → CLOSED)
EnquiryManufacturer  — Matched manufacturers per enquiry
Quote                — Manufacturer quotes per enquiry (PENDING/ACCEPTED/REJECTED)
Conversation         — Chat threads
ConversationUser     — Participants per conversation
Message              — Individual messages with sender
ShipmentRequest      — Logistics requests (Full Truck/Part Truck/Courier)
TransportQuote       — Auto-generated provider quotes per shipment
Ticket               — Support tickets with priority, category, status
TicketResponse       — Reply threads for tickets
Notification         — Platform notifications per user
NotificationSettings — Per-user notification preferences (email/SMS/app)
AuditLog             — Immutable action trail (CREATE/UPDATE/APPROVE/LOGIN...)
```

---

## 🔌 API Modules (16 NestJS Modules)

| Module | Endpoints | Purpose |
|--------|-----------|---------|
| Auth | POST /auth/login, /auth/register, GET /auth/me | JWT auth |
| Users | GET /users, GET /users/me, PATCH /users/me/* | User management |
| Manufacturers | GET/POST/PATCH /manufacturers, approve/reject | Supplier management |
| Enquiries | POST /enquiries, PATCH /:id/complete, status updates | RFQ lifecycle |
| Industries | Full CRUD | Top-level taxonomy |
| Categories | Full CRUD with industry filter | Category management |
| Capabilities | Full CRUD with category filter | Capability management |
| Dashboard | GET /dashboard | Aggregated admin stats |
| Notifications | GET/PATCH /notifications | Bell icon, mark read |
| Quotes | Full CRUD + status | Quote management |
| Messages | Conversations + messages CRUD | Real-time chat |
| Tickets | Full CRUD + respond | Support system |
| Shipments | Create + list + auto-quote | Logistics engine |
| AuditLogs | GET /audit-logs with filter/pagination | Audit trail |
| BuyerProfile | GET/PATCH profile + notification settings | Buyer profile |

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| `password authentication failed` | Edit `DATABASE_URL` in `apps/backend/.env` with correct PostgreSQL password |
| `ECONNREFUSED :3001` | Backend not running — start: `cd apps/backend && npm run start:dev` |
| `ECONNREFUSED :3000` | Frontend not running — start: `cd apps/frontend && npm run dev` |
| `Cannot find module` | Run `npm install` in the specific app folder |
| `Table does not exist` | Run `npx prisma migrate dev --name init` in `apps/backend` |
| Seed fails (unique constraint) | Run `npx prisma migrate reset` to clear and re-seed |
| Categories showing all/empty | `enabled: !!industryId` fix ensures fetching only when selected |
| Capabilities pre-populating | `enabled: !!categoryId` fix — only fetches when category chosen |
| Notification bell not working | Login required — bell only shows for authenticated users |
| Login loop | Clear cookies and localStorage: DevTools → Application → Clear Storage |
| Blinking KPIs not showing | Ensure pending manufacturers exist — re-run seed or submit profile |
| Messages not updating | Polling interval is 5s — wait or refresh the page |
| Build error on Prisma types | Run `npx prisma generate` after any schema change |

---

## 🚀 Production Deployment

```bash
# 1. Set strong secrets
JWT_SECRET="minimum-32-chars-random-string-here"

# 2. Build backend
cd apps/backend
npm run build
node dist/main.js

# 3. Build frontend  
cd apps/frontend
npm run build
npm start

# 4. Run migrations (not dev)
npx prisma migrate deploy

# 5. Process management
npm install -g pm2
pm2 start dist/main.js --name gullyhub-api
pm2 save

# 6. Reverse proxy (Nginx)
# proxy /api to :3001, / to :3000
# Enable SSL with Certbot
```

---

## 🗂️ Project Structure

```
gullyhub/
├── apps/
│   ├── backend/                      NestJS REST API
│   │   ├── src/
│   │   │   ├── auth/                 JWT auth (login, register, guards)
│   │   │   ├── users/                User CRUD + admin listing
│   │   │   ├── manufacturers/        Manufacturer lifecycle
│   │   │   ├── enquiries/            RFQ draft→complete flow
│   │   │   ├── industries/           Industry taxonomy CRUD
│   │   │   ├── categories/           Category CRUD with parent
│   │   │   ├── capabilities/         Capability CRUD
│   │   │   ├── dashboard/            Admin stats aggregation
│   │   │   ├── notifications/        DB + Email notification system
│   │   │   ├── quotes/               Manufacturer quote management
│   │   │   ├── messages/             Conversation + message system
│   │   │   ├── tickets/              Support ticket system
│   │   │   ├── shipments/            Logistics + transport quotes
│   │   │   ├── audit-logs/           Immutable action trail
│   │   │   └── buyer-profile/        Buyer profile + notification settings
│   │   └── prisma/
│   │       ├── schema.prisma         21 models, all relations defined
│   │       └── seed.ts               Sample data for all entities
│   └── frontend/                     Next.js 14 App Router
│       ├── src/app/
│       │   ├── page.tsx              Landing page (all wireframe sections)
│       │   ├── rfq/                  RFQ form (hero → full, pre-filled)
│       │   ├── manufacturers/        Browse + filter + contact
│       │   ├── profile/              Manufacturer registration
│       │   ├── listing/              Pricing + benefits page
│       │   ├── buyer/                Full buyer portal (9 pages)
│       │   │   ├── page.tsx          Buyer dashboard
│       │   │   ├── enquiries/        RFQ tracking with timeline
│       │   │   ├── quotes/           Quote comparison cards
│       │   │   ├── messages/         Real-time chat interface
│       │   │   ├── profile/          Profile + notification settings
│       │   │   ├── seller-verification/ Know Your Seller
│       │   │   ├── payment-protection/  Coverage + claim process
│       │   │   ├── shipping/         Logistics with transport quotes
│       │   │   └── tickets/          Support ticket system
│       │   ├── admin/                Full admin panel (9 pages)
│       │   │   ├── dashboard/        KPIs + blinking alerts
│       │   │   ├── users/            User management
│       │   │   ├── manufacturers/    Approve/reject + email
│       │   │   ├── enquiries/        Monitor + status update
│       │   │   ├── quotes/           Quote audit view
│       │   │   ├── categories/       3-step taxonomy wizard
│       │   │   ├── tickets/          Support ticket management
│       │   │   ├── audit-logs/       Platform action trail
│       │   │   └── settings/         Admin preferences
│       │   ├── help/                 Help center + FAQs
│       │   ├── resources/            Guides + insights
│       │   ├── notifications/        All notifications page
│       │   ├── about/                About GullyHub
│       │   ├── careers/              Job openings
│       │   ├── terms/                Terms of service
│       │   └── privacy/              Privacy policy
│       └── src/
│           ├── components/
│           │   ├── ui/Toast.tsx       Global toast notifications
│           │   ├── ui/NotificationBell.tsx  Real-time bell (15s poll)
│           │   └── layout/
│           │       ├── AdminSidebar.tsx   Admin nav (9 items)
│           │       ├── AdminTopbar.tsx    Search + bell + user menu
│           │       └── BuyerLayout.tsx    Buyer portal sidebar (11 items)
│           ├── hooks/useApi.ts        React Query hooks for all APIs
│           ├── lib/api.ts             Axios client + all API endpoints
│           └── store/auth.tsx         JWT auth context
└── README.md                         This file
```

---

## 🧪 Testing Checklist

- [ ] **RFQ No-Duplicate Flow**: Hero form → Submit → Check `/admin/enquiries` → Only 1 record
- [ ] **Buyer Dashboard**: Phone popup → Enter number → `/buyer` portal appears
- [ ] **Quote Accept/Reject**: Submit RFQ → Admin approves manufacturer → Quote appears → Accept
- [ ] **Chat**: Start conversation → Send message → Refresh → Message persists in DB
- [ ] **Shipping**: Create shipment → 4 transport quotes auto-generated
- [ ] **Support Ticket**: Create ticket → Admin responds → Reply thread visible
- [ ] **Approval Blinking**: Pending manufacturer exists → Dashboard KPI blinks orange
- [ ] **Category Wizard**: Step 1 without industry → Warning toast → Select industry → Next works
- [ ] **Capabilities Empty**: Step 3 → Empty by default → Select category → Only that category's capabilities show
- [ ] **Notification Bell**: Login → Approve something → Bell shows unread count
- [ ] **Audit Logs**: Approve manufacturer → Check `/admin/audit-logs` → Entry logged
- [ ] **Seller Verification**: Search known manufacturer name → Verified badge appears
- [ ] **Payment Protection**: Navigate to `/buyer/payment-protection` → All sections render
- [ ] **Profile Strength**: Update fields → Meter increases in real-time
- [ ] **Admin Users**: Navigate to `/admin/users` → All users listed with roles

---

*© 2024 Gully Sales Private Limited · hello@gullysales.com · +91-8095858589*
*GullyHub — India's Manufacturing Marketplace · #257, Nagarbhavi 8th Block, Bengaluru - 560072*
