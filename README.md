# PLUGchat

> **Add an AI support agent to your website in 60 seconds — no developers needed.**

PLUGchat is a full-stack SaaS platform that empowers any business owner to deploy a fully customizable, AI-powered customer support chatbot on their website with a single script tag. Business owners control the AI's knowledge, branding, and lead capture behavior — all from a clean, modern dashboard.

---

## ✨ Features

### 🤖 AI-Powered Chatbot Widget
- Embeds on **any website** with a single `<script>` tag
- Powered by **Google Gemini** for intelligent, context-aware responses
- Streams responses in real-time for a fast, natural feel
- Remembers conversation history within a session

### 🎨 Customization Engine
- Set a custom **Bot Name** (e.g. "Pizza Bot", "Dental Support")
- Choose an exact **Brand Color** using a color picker — applied live to the widget button, header, and chat bubbles
- All settings sync dynamically — no rebuild required

### 📧 Lead Generation System
- Toggle **Lead Capture Mode** to require an email address before a user can start chatting
- Captured emails are saved to the database and visible in the Chat History dashboard
- Designed to work for restaurants, e-commerce, clinics, and any customer-facing business

### 📊 AI Analytics Dashboard
- One-click **AI Insights** report generated from your last 20 chat sessions
- Report includes:
  - 📈 Top Trending Topics
  - ⚠️ Critical Knowledge Gaps (what your bot doesn't know yet)
  - 🔥 Hot Leads & Action Items (individual follow-up list with captured emails)
  - 🎭 Customer Sentiment summary
- Powered by Gemini for deep, contextual analysis

### 🗂️ Chat History Management
- View all customer sessions in a clean, readable format
- Sessions with a captured lead email are highlighted with a green badge
- **Delete any session** you don't need with one click

### 🔐 Secure Authentication
- OAuth login via **Scalekit** (Google SSO)
- CSRF protection using a cryptographic state parameter
- `access_token`, `refresh_token`, and `id_token` stored as secure, HttpOnly cookies
- Always prompts account selection on login — no silent re-authentication

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| AI | Google Gemini API (`@google/genai`) |
| Database | MongoDB + Mongoose |
| Auth | Scalekit OAuth |
| Styling | Tailwind CSS |
| Animations | Motion (Framer Motion) |
| HTTP Client | Axios |
| Widget | Vanilla JavaScript (zero dependencies) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB Atlas account
- A Google Gemini API key
- A Scalekit account (for OAuth)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/PLUGchat.git
cd PLUGchat
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root of the project:

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# MongoDB
MONGODB_URL=your_mongodb_connection_string

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key

# Scalekit (Auth)
SCALEKIT_ENVIRONMENT_URL=your_scalekit_environment_url
SCALEKIT_CLIENT_ID=your_scalekit_client_id
SCALEKIT_CLIENT_SECRET=your_scalekit_client_secret
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📖 How to Use

### For Business Owners

1. **Login** with your Google account at [localhost:3000](http://localhost:3000)
2. Go to your **Dashboard**
3. Fill in your **Business Details** (name, support email)
4. Set your **Widget Appearance** (bot name, brand color)
5. Toggle **Lead Capture Mode** if you want to collect emails before chatting
6. Paste your business knowledge, FAQs, and policies into the **Training Data** box
7. Click **Deploy Changes**
8. Go to the **Embed** page, copy the script tag, and paste it into your website's HTML before `</body>`

### For Website Visitors (Your Customers)

1. Click the floating chat button on the bottom-right of the website
2. If Lead Capture Mode is on, enter their email address first
3. Ask any question — the AI answers using only the business knowledge you trained it with

---

## 📂 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/         # OAuth login redirect
│   │   │   ├── logout/        # Cookie cleanup + redirect
│   │   │   └── callback/      # OAuth token exchange
│   │   ├── chat/              # AI chat endpoint (streaming)
│   │   ├── history/           # Fetch & delete chat sessions
│   │   ├── insights/          # AI analytics generation
│   │   ├── settings/          # Save & retrieve business config
│   │   └── widget/config/     # Public endpoint for widget config
│   ├── dashboard/             # Protected dashboard page
│   ├── embed/                 # Embed code & live preview page
│   └── page.tsx               # Home/landing page
├── components/
│   ├── DashboardClient.tsx    # Full dashboard UI
│   ├── EmbedClient.tsx        # Embed page UI
│   └── HomeClient.tsx         # Landing page UI
├── lib/
│   ├── db.ts                  # MongoDB connection with caching
│   ├── scalekit.ts            # Scalekit SDK init
│   └── getSession.ts          # Session/token verification
├── model/
│   ├── chatlog.model.ts       # Chat session schema
│   └── settings.model.ts      # Business settings schema
└── public/
    └── chatBot.js             # Standalone embeddable widget
```

---

## ⚙️ API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/auth/login` | Initiates OAuth flow |
| `GET` | `/api/auth/callback` | Handles OAuth token exchange |
| `GET` | `/api/auth/logout` | Clears session cookies |
| `POST` | `/api/chat` | Sends a message and streams AI response |
| `POST` | `/api/settings` | Saves business settings |
| `POST` | `/api/settings/get` | Retrieves business settings |
| `GET` | `/api/widget/config` | Public endpoint for widget config (CORS enabled) |
| `POST` | `/api/history` | Fetches all chat sessions for an owner |
| `DELETE` | `/api/history` | Deletes a specific chat session |
| `POST` | `/api/insights` | Generates AI analytics report |

---

## 🔒 Security Notes

- All sensitive routes read `ownerId` from a verified JWT session cookie — not from user-controlled input
- The `/api/widget/config` and `/api/chat` endpoints are intentionally public with CORS headers to enable cross-origin embedding
- CSRF attacks during login are prevented using a cryptographic `state` parameter stored in an HttpOnly cookie

---

## 📸 Screenshots

> *(Add your screenshots here)*

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first. Please make sure to update tests as appropriate.

---

## 📄 License

[MIT](LICENSE)

---

<p align="center">Built with ❤️ using Next.js and Google Gemini</p>
