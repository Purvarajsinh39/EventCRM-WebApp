<div align="center">

# EventCRM — Full-Stack Event Management & QR Ticketing Platform

**An end-to-end MERN stack platform for event organizers, scanner staff, and attendees — featuring multi-tier ticketing, live camera QR check-ins, Razorpay billing with PDF GST invoices, automated Email/SMS broadcasts, and a multi-provider AI Event Assistant.**

[![Frontend - Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://event-crm-web-app.vercel.app/)
[![Backend - Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://eventcrm-webapp.onrender.com)
[![Stack - MERN](https://img.shields.io/badge/Stack-MERN-3FA037?style=for-the-badge&logo=mongodb&logoColor=white)](#tech-stack--architecture)
[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Express 5](https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Application](https://event-crm-web-app.vercel.app/) · [API Health Check](https://eventcrm-webapp.onrender.com/api/health-check) · [Interactive API Docs](https://event-crm-web-app.vercel.app/api-docs) · [Project Documentation](Documentation/EventCRM%20Documentation.pdf)

</div>

---

## Table of Contents

1. [Overview](#overview)
2. [Live Deployments](#live-deployments)
3. [Key Features](#key-features)
4. [Tech Stack & Architecture](#tech-stack--architecture)
5. [Project Structure](#project-structure)
6. [Platform Flows & Diagrams](#platform-flows--diagrams)
7. [How to Use the Platform](#how-to-use-the-platform)
8. [Database Schema (Mongoose Models)](#database-schema-mongoose-models)
9. [REST API Reference](#rest-api-reference)
10. [Local Setup & Installation](#local-setup--installation)
11. [Deployment & CI/CD](#deployment--cicd)
12. [Documentation & Visual Diagrams](#documentation--visual-diagrams)
13. [Roadmap & Future Enhancements](#roadmap--future-enhancements)

---

## Overview

**EventCRM** bridges the gap between complex event coordination and attendee relationship management. Built on the **MERN stack (MongoDB, Express.js, React.js, Node.js)**, it unifies three distinct experiences under one roof:

1. **Organizer Portal** — Create and publish events, configure multi-tier ticket pricing, manage attendees, approve and assign gate scanner staff, broadcast announcements via Email/SMS, track real-time check-in analytics, and manage event capacity subscriptions with automated GST PDF invoicing.
2. **Scanner Staff Portal** — Mobile-responsive web scanner powered by `html5-qrcode` for real-time camera QR ticket verification, duplicate check-in prevention, scan logging, and assigned event tracking.
3. **Public Attendee Booking Portal** — Frictionless public event discovery and ticket booking (`/book`) with Razorpay payment integration and instant PDF ticket passes with embedded QR codes delivered via email.

---

## Live Deployments

| Service | Platform | URL |
| :--- | :--- | :--- |
| **Frontend Web App** | Vercel | https://event-crm-web-app.vercel.app/ |
| **Backend REST API** | Render | https://eventcrm-webapp.onrender.com |
| **API Health Check** | Render | https://eventcrm-webapp.onrender.com/api/health-check |
| **API Documentation UI** | Vercel | https://event-crm-web-app.vercel.app/api-docs |

---

## Key Features

### Organization & Event Management
- **Multi-Role Authentication & OTP Verification**: JWT-based authentication with bcrypt password hashing, email OTP verification, and password reset flows.
- **Event Lifecycle & Ticketing**: Create, edit, and publish events with Cloudinary-hosted banners, custom schedules, venue details, and multi-tier ticket types (`VIP`, `General`, etc.) with live seat availability tracking.
- **Public Booking QR & Link**: Automatically generates shareable booking links and QR codes for every published event.
- **Attendee Management**: Search, filter, and inspect attendee bookings, ticket tiers, payment statuses, and real-time check-in timestamps.
- **Subscription & Billing**: New organizer accounts include **1 free event**; additional event capacity can be purchased (configured via `SUBSCRIPTION_PRICE_PER_EVENT`, default ₹10/event) via **Razorpay** with webhook signature verification and downloadable **PDFKit** tax invoices.

### Scanner Delegation & Live QR Check-In
- **Organization Code Onboarding**: Scanners register using an organizer's unique code and enter a dedicated waiting room (`/scanner-waiting`) until approved.
- **Staff Lifecycle Controls**: Organizers can approve pending scanners, assign/unassign them to specific events, soft-delete (trash), or restore scanner accounts.
- **Live Camera QR Verification**: Real-time camera scanning via `html5-qrcode` with configurable scan cooldown (`REACT_APP_SCAN_REST_SECONDS`), instant **Access Granted / Duplicate Entry / Invalid Ticket** feedback, and immutable `ScanLog` audit trails.

### Multi-Provider AI Engine
- **AI Event Description Generator**: Generates structured, engaging event descriptions from basic event metadata.
- **AI Announcement Drafter**: Drafts contextual event updates and emergency alerts for attendees and staff.
- **AI Event Assistant Chatbot**: Built-in organizer assistant (`EventAssistantChatbot`) powered by real-time event data.
- **Flexible Provider Routing**: Supports **Google Gemini** (`gemini-1.5-flash`), **NVIDIA Nemotron** (`nvidia/nemotron-3.5-bolt-e4b`), **Local Qwen3 LLM**, and **ngrok-tunneled LLM** endpoints.

### Automated Communications
- **Transactional Emails**: Powered by **Brevo API / Nodemailer** for OTPs, booking confirmations, and **PDFKit** ticket passes + GST invoices.
- **SMS Broadcasts**: Powered by **Textbee SMS Gateway** for urgent event announcements.

---

## Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, React Router v7, Tailwind CSS 3, Lucide React | Responsive SPA, role-based routing, lazy-loaded dashboards |
| **QR & Media (Client)** | `html5-qrcode`, `react-qr-code`, `react-hot-toast`, Axios | Live camera QR scanning, ticket QR rendering, API client |
| **Backend** | Node.js (ESM), Express 5.2, JWT (`jsonwebtoken`), `bcrypt` | REST API, RBAC middleware, webhook verification |
| **Database** | MongoDB + Mongoose 9.9 | Document modeling across 14 collections |
| **Payments** | Razorpay SDK + HMAC Webhook Verification | Ticket checkout & organizer subscription billing |
| **Media & PDFs** | Cloudinary, PDFKit, `qrcode` | Banner/QR image CDN hosting & dynamic PDF tickets/invoices |
| **Email & SMS** | Brevo / Nodemailer, Textbee SMS Gateway | OTP verification, PDF ticket delivery, SMS announcements |
| **AI Providers** | Google Gemini, NVIDIA NIM, Local/ngrok OpenAI-compatible LLM | Content generation & interactive Event Assistant chatbot |
| **CI/CD & Hosting** | GitHub Actions, Vercel, Render, MongoDB Atlas | Automated frontend/backend deployments & cloud database |

---

## Project Structure

```text
Event-CRM/
├── .github/
│   └── workflows/
│       ├── deploy-backend.yml          # CI/CD pipeline for Render backend
│       └── deploy-frontend.yml         # CI/CD pipeline for Vercel frontend
│
├── Client/                             # React.js Frontend Application
│   ├── public/
│   │   ├── documentation/              # Bundled PDF, DOCX & PPTX docs
│   │   ├── invoice_preview.html        # Tax invoice layout preview
│   │   ├── robots.txt & sitemap.xml    # SEO configuration
│   │   └── manifest.json & icons       # PWA manifest & icons
│   ├── src/
│   │   ├── assets/                     # Event category & UI WebP imagery
│   │   ├── Components/
│   │   │   ├── auth/                   # Login, Register, OTP, Forgot Password forms
│   │   │   │   ├── AuthPage.jsx
│   │   │   │   ├── LoginForm.jsx
│   │   │   │   ├── RegisterForm.jsx
│   │   │   │   ├── OtpVerification.jsx
│   │   │   │   └── ForgotPasswordForm.jsx
│   │   │   ├── common/                 # Shared utilities (SEO, SkeletonLoader, SubscriptionLimitBanner)
│   │   │   ├── landing/                # Public landing page (Navbar, Hero, EventTypes, HowItWorks, Features, Pricing, Footer)
│   │   │   ├── organization/           # Organizer Dashboard, Events, Attendees, Scanners, Announcements, Subscription, Settings, AI Chatbot
│   │   │   │   ├── DashboardLayout.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   ├── TopHeader.jsx
│   │   │   │   ├── Dashboard/
│   │   │   │   │   ├── Dashboard.jsx
│   │   │   │   │   ├── EventsTable.jsx
│   │   │   │   │   ├── QuickActions.jsx
│   │   │   │   │   └── RecentActivity.jsx
│   │   │   │   ├── events/
│   │   │   │   │   ├── EventsPage.jsx
│   │   │   │   │   ├── CreateEventPage.jsx
│   │   │   │   │   ├── EditEventPage.jsx
│   │   │   │   │   ├── EventDetailsPage.jsx
│   │   │   │   │   ├── EventCard.jsx
│   │   │   │   │   ├── EventScannersPage.jsx
│   │   │   │   │   └── AiOverwriteConfirmModal.jsx
│   │   │   │   ├── attendees/
│   │   │   │   │   ├── AttendeesPage.jsx
│   │   │   │   │   └── AttendeeDetailsDrawer.jsx
│   │   │   │   ├── scanners/
│   │   │   │   │   ├── ScannersPage.jsx
│   │   │   │   │   ├── ScannerDetailsPage.jsx
│   │   │   │   │   ├── ScannerEventsPage.jsx
│   │   │   │   │   ├── AddScannerModal.jsx
│   │   │   │   │   └── Modals.jsx
│   │   │   │   ├── announcements/
│   │   │   │   │   └── AnnouncementsPage.jsx
│   │   │   │   ├── subscription/
│   │   │   │   │   └── SubscriptionPage.jsx
│   │   │   │   ├── settings/
│   │   │   │   │   └── SettingsPage.jsx
│   │   │   │   ├── EventAssistantChatbot.jsx
│   │   │   │   ├── LogoutModal.jsx
│   │   │   │   ├── PlaceholderPages.jsx
│   │   │   │   ├── Icons.jsx
│   │   │   │   ├── StatCard.jsx
│   │   │   │   ├── SubscriptionCard.jsx
│   │   │   │   └── Toast.jsx
│   │   │   ├── public/                 # Public pages (Booking, About, Contact, Help, Privacy, Terms)
│   │   │   │   ├── PublicBookingPage.jsx
│   │   │   │   ├── PublicHeader.jsx
│   │   │   │   ├── AboutPage.jsx
│   │   │   │   ├── ContactPage.jsx
│   │   │   │   ├── HelpCenterPage.jsx
│   │   │   │   ├── PrivacyPolicyPage.jsx
│   │   │   │   └── TermsOfServicePage.jsx
│   │   │   ├── scanner/                # Scanner Staff Portal (Layout, Dashboard, Waiting, Live Scan, Events, Attendees)
│   │   │   │   ├── ScannerLayout.jsx
│   │   │   │   ├── ScannerSidebar.jsx
│   │   │   │   ├── ScannerTopHeader.jsx
│   │   │   │   ├── ScannerBottomNav.jsx
│   │   │   │   ├── ScannerLogoutModal.jsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   └── ScannerDashboard.jsx
│   │   │   │   ├── events/
│   │   │   │   │   ├── ScannerEventsPage.jsx
│   │   │   │   │   └── ScannerEventDetailsPage.jsx
│   │   │   │   ├── scan/
│   │   │   │   │   └── ScannerScanPage.jsx
│   │   │   │   ├── attendees/
│   │   │   │   │   └── ScannerAttendeesPage.jsx
│   │   │   │   ├── announcements/
│   │   │   │   │   └── ScannerAnnouncementsPage.jsx
│   │   │   │   ├── settings/
│   │   │   │   │   └── ScannerSettings.jsx
│   │   │   │   └── waiting/
│   │   │   │       └── ScannerWaitingPage.jsx
│   │   │   ├── ApiDoc.jsx              # Interactive /api-docs page
│   │   │   └── AuthRoute.js            # Role-based route guard (organization / scanner)
│   │   ├── utils/
│   │   │   ├── razorpay.js             # Razorpay checkout loader
│   │   │   ├── seoConfig.js            # Per-route SEO metadata
│   │   │   └── validateSeo.js          # Build-time SEO validator (`npm run validate:seo`)
│   │   ├── App.js                      # Application router & Axios 401/403 interceptor
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vercel.json                     # Vercel SPA rewrite rules
│
├── Server/                             # Node.js / Express Backend API
│   ├── config/
│   │   └── Db.js                       # MongoDB Atlas / local connection
│   ├── controller/                     # Request handlers (12 controllers)
│   │   ├── aiController.js             # AI status, config, description/announcement & chat
│   │   ├── announcementController.js   # Event & scanner announcements
│   │   ├── attendeeController.js       # Attendee directory & per-event attendees
│   │   ├── authController.js           # Org/Scanner registration, login, OTP, password reset
│   │   ├── bookingController.js        # Public order creation, payment verification, ticket retry
│   │   ├── eventController.js          # Event CRUD & public event fetch
│   │   ├── organizationController.js   # Scanner approval, trash/restore, event assignment & logs
│   │   ├── paymentController.js        # Razorpay webhook handler
│   │   ├── profileController.js        # Org & Scanner profiles, password change
│   │   ├── scannerController.js        # Assigned events, attendee list & QR scan verification
│   │   └── subscriptionController.js   # Subscription orders, verification & event capacity
│   ├── model/                          # 14 Mongoose Schemas
│   │   ├── Announcement.js
│   │   ├── Booking.js
│   │   ├── Counter.js
│   │   ├── Event.js
│   │   ├── EventScanner.js
│   │   ├── Invoice.js
│   │   ├── Otp.js
│   │   ├── ScanLog.js
│   │   ├── Subscription.js
│   │   ├── SubscriptionPurchase.js
│   │   ├── SystemConfig.js
│   │   ├── Ticket.js
│   │   ├── TicketType.js
│   │   └── User.js
│   ├── route/                          # Express REST API Route Modules (10 route files)
│   │   ├── aiRoutes.js
│   │   ├── announcementRoutes.js
│   │   ├── attendeeRoutes.js
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── organizationRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── scannerRoutes.js
│   │   └── subscriptionRoutes.js
│   ├── services/
│   │   ├── ai/                         # Multi-provider AI engine
│   │   │   ├── aiService.js
│   │   │   ├── eventAssistantService.js
│   │   │   ├── eventAssistantDataService.js
│   │   │   ├── eventAssistantPrompts.js
│   │   │   ├── geminiProvider.js
│   │   │   ├── nvidiaProvider.js
│   │   │   ├── localAiProvider.js
│   │   │   ├── providerConfig.js
│   │   │   └── systemPrompt.js
│   │   ├── cloudinaryService.js        # Banner & QR image uploads
│   │   ├── emailService.js             # Brevo / Nodemailer transactional emails
│   │   ├── invoiceService.js           # GST tax invoice generation
│   │   ├── pdfService.js               # PDFKit ticket pass & invoice rendering
│   │   ├── razorpayService.js          # Razorpay order & signature utilities
│   │   └── smsService.js               # Textbee SMS announcements
│   ├── utils/
│   │   ├── Authmiddleware.js           # JWT verification & role guards
│   │   ├── dateTimeUtils.js            # Date/time helpers
│   │   ├── jwtutils.js                 # Token signing helpers
│   │   └── logger.js                   # Structured module logger
│   ├── .env.example
│   ├── App.js                          # Express app entry point
│   ├── jwtconfig.js
│   ├── package.json
│   ├── testAiProvider.js
│   ├── testEventAssistant.js
│   └── testNvidiaAssistant.js
│
├── Documentation/                      # Complete Engineering & Academic Documentation
│   ├── Diagrams/                       # UML Class, Use Case, Activity, Interaction & Agile charts
│   │   ├── UseCase.png
│   │   ├── Event CRM UML Class Diagram.png
│   │   ├── Activity - End User.png
│   │   ├── Activity - org.png
│   │   ├── Activity - Scanner.png
│   │   ├── EventCRM Agile Roadmap Gantt Chart.png
│   │   ├── Burn Chart_ Planned vs Actual Days.png
│   │   ├── New interaction  - Auth Org.png
│   │   ├── New interaction - Attendee Management.png
│   │   ├── New interaction - End User.png
│   │   ├── New interaction - Event Management.png
│   │   ├── New interaction - Organizer Profile Management.png
│   │   ├── New interaction - Scanner Auth.png
│   │   ├── New interaction - Scanner Check-in.png
│   │   ├── New interaction - Scanner Management.png
│   │   ├── New interaction - Scanner Profile Management.png
│   │   ├── New interaction - Subscription Management.png
│   │   └── Old interection Diagrams/   # Earlier iteration interaction diagrams
│   ├── EventCRM Documentation.docx      # Full project report (Word)
│   ├── EventCRM Documentation.pdf       # Full project report (PDF, 90 pages)
│   └── EventCRM_Presentation.pptx      # Project presentation deck
│
└── README.md
```

---

## Platform Flows & Diagrams

### End-to-End System Architecture Flow

```mermaid
flowchart LR
    A[Public Attendee] -->|Browse & Book /book| B[React Frontend]
    O[Event Organizer] -->|Manage Events & Staff| B
    S[Scanner Staff] -->|Camera QR Check-in| B

    B -->|REST API + JWT| C[Express 5 Backend]
    C --> D[(MongoDB Atlas)]
    C -->|Images & QRs| E[Cloudinary]
    C -->|Orders & Webhooks| F[Razorpay]
    C -->|PDF Passes & OTPs| G[Brevo / Nodemailer]
    C -->|Broadcast Alerts| H[Textbee SMS]
    C -->|AI Generation & Chat| I[Gemini / NVIDIA / Local LLM]
```

### 1. Authentication & Role Onboarding Flow

1. **Organizer Registration**: Registers via `/register` → receives OTP via email → verifies OTP (`/verify-otp`) → receives 1 free event credit and a unique **Organization Code**.
2. **Scanner Registration**: Registers as a scanner using the organizer's **Organization Code** → verifies OTP → enters `/scanner-waiting` until approved by the organizer.
3. **Password Recovery**: `/forgot-password` sends a reset OTP (`/api/auth/forgot-password`), verifies it (`/api/auth/verify-reset-otp`), and updates credentials (`/api/auth/reset-password`).

### 2. Event Creation & Ticketing Flow

1. Organizer navigates to `/events/new` (gated by remaining subscription event quota).
2. Uploads event banner (stored on **Cloudinary**), sets schedule/venue, and optionally clicks **Generate with AI** (`/api/ai/generate-event-description`).
3. Defines one or more **Ticket Types** (`TicketType` model) with prices and capacities.
4. On publish, the backend generates a public booking URL (`/book?eventId=...`) and QR code.

### 3. Public Booking & QR Ticket Delivery Flow

1. Attendee opens `/book` (or scans the event's public QR code).
2. Selects ticket tier(s) and quantity, enters attendee details, and initiates checkout (`/api/bookings/create-order`).
3. Completes payment via **Razorpay** (or free registration) → backend verifies signature (`/api/bookings/verify-payment`).
4. System creates `Booking` and unique `Ticket` records, generates a **PDFKit** pass with an embedded QR code, and emails it to the attendee (with `/api/bookings/retry-email/:bookingId` available if needed).

### 4. Scanner Approval, Assignment & Live QR Check-In Flow

1. Organizer reviews pending scanner requests on `/scanners`, approves the staff member (`PUT /api/organization/approve-scanner/:id`), and assigns them to specific events (`POST /api/organization/assign-event`).
2. Approved scanner logs in, navigates to `/scanner/scan`, grants camera access, and scans attendee QR passes.
3. Backend (`POST /api/scanner/scan-ticket`) validates the ticket signature, checks assignment & event status, **blocks duplicate check-ins**, marks the ticket as checked in, and writes a `ScanLog` entry.

### 5. Subscription & Billing Flow

1. Organizer visits `/subscription` to view current event limits and billing history.
2. Selects additional event capacity → backend creates a Razorpay order (`/api/subscription/create-order`).
3. Upon payment verification (`/api/subscription/verify-payment`) and webhook confirmation (`/api/payment/webhook`), `Subscription` capacity increases and a GST `Invoice` PDF is generated.

### 6. Broadcast Announcements & AI Assistant Flow

- **Announcements**: Organizers compose updates (or draft them with `/api/ai/generate-announcement`) on `/announcements` to notify attendees/scanners via Email and Textbee SMS.
- **AI Event Assistant**: Organizers can query event stats, attendance insights, and operational questions directly through the in-dashboard `EventAssistantChatbot` (`/api/ai/event-assistant/chat`).

---

## How to Use the Platform

### For Event Organizers

1. **Sign Up & Verify**: Visit `/register`, choose **Organization**, enter your details, and verify your email using the OTP.
2. **Note Your Organization Code**: Find your organization code in `/settings` or `/scanners` to share with your gate staff.
3. **Create an Event**: Go to **Events → Create Event** (`/events/new`), upload a banner, add ticket tiers, and publish.
4. **Share Booking Link**: Copy the public booking link (`/book`) or QR code from the event details page (`/events/:id`).
5. **Onboard Scanners**: Approve incoming scanner requests under **Scanners** (`/scanners`) and assign them to your event (`/events/:id/scanners`).
6. **Monitor & Broadcast**: Track live check-ins on **Dashboard** (`/dashboard`), inspect **Attendees** (`/attendees`), send **Announcements** (`/announcements`), or ask the **AI Assistant** for quick insights.
7. **Scale Capacity**: Purchase additional event slots anytime from **Subscription** (`/subscription`).

### For Scanner Staff

1. **Register**: Visit `/register`, select **Scanner**, and enter the **Organization Code** provided by your organizer.
2. **Wait for Approval**: Verify your email OTP; you will see `/scanner-waiting` until the organizer approves your account.
3. **Check Assigned Events**: Once approved, log in to view your assigned events (`/scanner/events`) and announcements (`/scanner/announcements`).
4. **Scan Tickets**: Open **Scan** (`/scanner/scan`), allow camera permissions, and point at the attendee's QR ticket. Green confirmation grants entry; red alerts flag already-scanned or invalid tickets.

### For Attendees

1. **Open Event Link**: Visit the organizer's shared `/book` URL.
2. **Select Tickets**: Choose your ticket tier and quantity, then enter your name, email, and phone number.
3. **Pay & Receive Pass**: Complete Razorpay checkout and receive your confirmation email with the downloadable **PDF Ticket & QR Code**.
4. **Check In**: Present the QR code (on your phone or printed) at the event entrance.

---

## Database Schema (Mongoose Models)

Located in [`Server/model/`](Server/model):

| Model | Purpose |
| :--- | :--- |
| `User` | Stores Organizer and Scanner accounts, roles, approval status, and organization codes |
| `Event` | Event metadata, schedule, venue, Cloudinary banner, and public booking QR |
| `TicketType` | Ticket tiers, pricing, total capacity, and remaining seats per event |
| `Booking` | Attendee booking orders, Razorpay order/payment IDs, and payment status |
| `Ticket` | Individual issued tickets with unique QR payloads and check-in state |
| `EventScanner` | Many-to-many assignment mapping between events and scanner staff |
| `ScanLog` | Immutable audit log of every QR scan attempt (scanner, ticket, timestamp, result) |
| `Announcement` | Event broadcast messages dispatched to attendees and scanners |
| `Subscription` | Organizer event quota and active subscription status |
| `SubscriptionPurchase` | History of capacity purchases and Razorpay transactions |
| `Invoice` | Generated tax/GST invoice records linked to subscription purchases |
| `Otp` | Time-limited OTP records for email verification and password resets |
| `Counter` | Auto-incrementing sequence counters (e.g., invoice/ticket numbering) |
| `SystemConfig` | Runtime system & AI provider configuration |

---

## REST API Reference

Interactive API documentation is also available in the app at **`/api-docs`** ([`Client/src/Components/ApiDoc.jsx`](Client/src/Components/ApiDoc.jsx)).

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **System** | `/` | `GET /`, `GET /api/health-check` |
| **Auth** | `/api/auth` | `POST /register/organization`, `POST /register/scanner`, `POST /login-organization`, `POST /login-scanner`, `POST /verify-otp`, `POST /resend-otp`, `POST /forgot-password`, `POST /verify-reset-otp`, `POST /reset-password`, `GET /me`, `DELETE /delete-account` |
| **Profile** | `/api/profile` | `GET /organization`, `GET /scanner`, `PUT /change-password` |
| **Events** | `/api/events` | `GET /public/:eventId`, `POST /`, `GET /`, `GET /:id`, `PUT /:id` |
| **Bookings** | `/api/bookings` | `POST /create-order`, `POST /verify-payment`, `POST /cancel-order`, `POST /retry-email/:bookingId`, `POST /` |
| **Attendees** | `/api/attendees` | `GET /`, `GET /event/:eventId` |
| **Organization** | `/api/organization` | `GET /active-scanners`, `GET /pending-scanners`, `GET /trashed-scanners`, `PUT /approve-scanner/:id`, `PATCH /delete-scanner/:id`, `PATCH /restore-scanner/:id`, `POST /assign-event`, `PATCH /assign-event/:id/status`, `GET /scanner/:id/scans` |
| **Scanner** | `/api/scanner` | `GET /events`, `GET /events/:eventId`, `GET /attendees`, `POST /scan-ticket` |
| **Announcements** | `/api/announcements` | `POST /`, `GET /event/:eventId`, `GET /scanner` |
| **Subscription** | `/api/subscription` | `POST /create-order`, `POST /verify-payment`, `POST /purchase` |
| **Payment** | `/api/payment` | `POST /webhook` (Razorpay webhook with raw-body signature verification) |
| **AI Services** | `/api/ai` | `GET /status`, `POST /config`, `POST /generate-event-description`, `POST /generate-announcement`, `POST /event-assistant/chat` |

---

## Local Setup & Installation

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster)
- **Third-Party Accounts** (for full feature parity):
  - **Cloudinary** (image & QR storage)
  - **Brevo** (transactional email)
  - **Razorpay** (test-mode payment gateway)
  - **Textbee** (optional, for SMS announcements)
  - **Gemini / NVIDIA / Local LLM** (optional, for AI features)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/Event-CRM.git
cd Event-CRM
```

### 2. Backend Setup (`Server/`)

```bash
cd Server
npm install
```

Create `Server/.env` based on [`Server/.env.example`](Server/.env.example):

```env
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
MONGO_URI=mongodb://localhost:27017/event_crm_db
FRONTEND_URL=http://localhost:3000

# OTP Configuration
OTP_RANDOM=true
STATIC_OTP=135790
OTP_EXPIRES_MINUTES=10

# Email (Brevo)
BREVO_API_KEY=xkeysib-your_brevo_api_key_here
EMAIL_USER=your-verified-email@gmail.com

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Subscription (Required: must be a valid non-negative number)
SUBSCRIPTION_PRICE_PER_EVENT=10

# Razorpay Payment Gateway
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Textbee SMS Gateway (Optional - Announcements)
TEXTBEE_API_KEY=
TEXTBEE_DEVICE_ID=

# AI Provider Configuration (Enable one as needed)
USE_LOCAL_LLM=true
LOCAL_LLM_BASE_URL=http://127.0.0.1:8080/v1

USE_NGROK_LLM=false
NGROK_LLM_BASE_URL=https://your-ngrok-domain.ngrok-free.app/v1

USE_AI_API=false
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash

USE_NVIDIA_LLM=false
NVIDIA_API_KEY=your_nvidia_api_key_here
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=nvidia/nemotron-3.5-bolt-e4b
```

Start the backend server:

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

> **Note:** `Server/App.js` validates `SUBSCRIPTION_PRICE_PER_EVENT` on startup and will exit if it is missing or invalid.

### 3. Frontend Setup (`Client/`)

Open a new terminal window:

```bash
cd Client
npm install
```

Create `Client/.env` based on [`Client/.env.example`](Client/.env.example):

```env
REACT_APP_API_URL=http://localhost:5000
GENERATE_SOURCEMAP=false
REACT_APP_SCAN_REST_SECONDS=2
```

Start the React development server:

```bash
npm start
```

Other available frontend scripts:

```bash
npm run build         # Build production bundle
npm run validate:seo  # Validate SEO configuration (src/utils/validateSeo.js)
npm test              # Run Jest / React Testing Library tests
```

---

## Deployment & CI/CD

- **Frontend (Vercel)**: Configured with [`Client/vercel.json`](Client/vercel.json) for SPA client-side routing and automated via [`.github/workflows/deploy-frontend.yml`](.github/workflows/deploy-frontend.yml).
- **Backend (Render)**: Automated via [`.github/workflows/deploy-backend.yml`](.github/workflows/deploy-backend.yml). Ensure all `Server/.env` variables are configured in your Render environment settings.
- **Database**: Hosted on **MongoDB Atlas**.

---

## Documentation & Visual Diagrams

Complete academic & engineering documentation is included in the [`Documentation/`](Documentation) directory:

### Project Reports

- **Full Project Report (PDF)**: [`Documentation/EventCRM Documentation.pdf`](Documentation/EventCRM%20Documentation.pdf) — 90-page comprehensive project documentation
- **Full Project Report (Word)**: [`Documentation/EventCRM Documentation.docx`](Documentation/EventCRM%20Documentation.docx) — Editable Word format
- **Presentation Deck**: [`Documentation/EventCRM_Presentation.pptx`](Documentation/EventCRM_Presentation.pptx) — Project presentation slides

### System Diagrams (`Documentation/Diagrams/`)

| Diagram | Preview / Link |
| :--- | :--- |
| **Use Case Diagram** | [`UseCase.png`](Documentation/Diagrams/UseCase.png) |
| **UML Class Diagram** | [`Event CRM UML Class Diagram.png`](Documentation/Diagrams/Event%20CRM%20UML%20Class%20Diagram.png) |
| **Activity — End User** | [`Activity - End User.png`](Documentation/Diagrams/Activity%20-%20End%20User.png) |
| **Activity — Organizer** | [`Activity - org.png`](Documentation/Diagrams/Activity%20-%20org.png) |
| **Activity — Scanner** | [`Activity - Scanner.png`](Documentation/Diagrams/Activity%20-%20Scanner.png) |
| **Agile Roadmap Gantt Chart** | [`EventCRM Agile Roadmap Gantt Chart.png`](Documentation/Diagrams/EventCRM%20Agile%20Roadmap%20Gantt%20Chart.png) |
| **Burn Chart (Planned vs Actual)** | [`Burn Chart_ Planned vs Actual Days.png`](Documentation/Diagrams/Burn%20Chart_%20Planned%20vs%20Actual%20Days.png) |
| **Interaction Diagrams (Updated)** | [Auth Org](Documentation/Diagrams/New%20interaction%20%20-%20Auth%20Org.png) · [Event Mgmt](Documentation/Diagrams/New%20interaction%20-%20Event%20Management.png) · [Attendee Mgmt](Documentation/Diagrams/New%20interaction%20-%20Attendee%20Management.png) · [End User](Documentation/Diagrams/New%20interaction%20-%20End%20User.png) · [Organizer Profile](Documentation/Diagrams/New%20interaction%20-%20Organizer%20Profile%20Management.png) · [Scanner Auth](Documentation/Diagrams/New%20interaction%20-%20Scanner%20Auth.png) · [Scanner Mgmt](Documentation/Diagrams/New%20interaction%20-%20Scanner%20Management.png) · [Scanner Profile](Documentation/Diagrams/New%20interaction%20-%20Scanner%20Profile%20Management.png) · [Scanner Check-in](Documentation/Diagrams/New%20interaction%20-%20Scanner%20Check-in.png) · [Subscription Mgmt](Documentation/Diagrams/New%20interaction%20-%20Subscription%20Management.png) |
| **Old Interaction Diagrams** | [`Old interection Diagrams/`](Documentation/Diagrams/Old%20interection%20Diagrams/) — Earlier iteration diagrams |

<details>
<summary>Preview Core Architecture Diagrams (Use Case & UML Class Diagram)</summary>

#### Use Case Diagram
![Use Case Diagram](Documentation/Diagrams/UseCase.png)

#### UML Class Diagram
![UML Class Diagram](Documentation/Diagrams/Event%20CRM%20UML%20Class%20Diagram.png)

</details>

---

## Roadmap & Future Enhancements

As outlined in the [Project Documentation](Documentation/EventCRM%20Documentation.pdf), planned future enhancements include:

1. **Category-Based Dynamic Ticket & Badge Customizer** — Drag-and-drop badge/ticket designer with custom branding and lanyard layouts.
2. **Automated WhatsApp Business Bot** — Two-way WhatsApp Business Cloud API integration for ticket delivery and reminders.
3. **Offline-First PWA Scanner Mode** — Service Workers + IndexedDB local ticket caching for zero-connectivity venues with auto-sync.
4. **Multi-Channel Broadcast Automation** — Simultaneous Email, SMS, WhatsApp, and Telegram dispatch with delivery tracking.
5. **Interactive 2D Spatial Seat Selection** — SVG/Canvas floor-plan designer with live seat-locking.
6. **Facial Recognition & Web NFC Check-ins** — Contactless badge/wristband tapping and AI-assisted entry verification.
7. **Predictive Analytics & Dynamic Pricing** — AI-driven attendance forecasting and early-bird pricing recommendations.
8. **White-Label Subdomain Mapping** — Custom domains and full brand theming for enterprise organizers.

<div align="center">
<strong>EventCRM</strong> — Built with ❤️ using the MERN Stack
</div>