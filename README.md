# 🎓 Learning AI Assistant

A full-stack AI-powered educational assistant built with **Next.js 15**, **React 19**, and **OpenRouter AI**. Supports personalized learning roadmaps, interactive chat, and AI-generated quizzes.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 AI Chat | Streaming chat with AI assistant, learning roadmaps on demand |
| 🧠 Quiz Generator | Multiple-choice quizzes on any topic, auto-graded with explanations |
| ⚙️ Admin Panel | Configure API key, model, student level, and system prompt |
| 📊 Level Adaptation | Beginner / Intermediate / Advanced mode |
| 🔒 Admin Auth | Protected admin panel (username: `admin`, password: `admin`) |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd Learning_AI
npm install
```

### 2. Run in Development

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 3. Configure the Admin Panel

1. Go to [http://localhost:3000/admin](http://localhost:3000/admin)
2. Login with **admin / admin**
3. Paste your [OpenRouter API key](https://openrouter.ai/keys)
4. Select a model (free models available by default)
5. Set student level and customize the system prompt
6. Click **Save Settings**

---

## 🗂️ Project Structure

```
Learning_AI/
├── app/
│   ├── page.tsx              # Home / landing page
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Global styles (Tailwind v4)
│   ├── admin/page.tsx        # Admin panel UI
│   ├── chat/page.tsx         # Chat interface
│   ├── quiz/page.tsx         # Quiz generator UI
│   └── api/
│       ├── auth/route.ts     # Admin login endpoint
│       ├── admin/settings/   # GET/POST settings
│       ├── chat/route.ts     # Streaming chat proxy
│       └── quiz/route.ts     # Quiz generation endpoint
├── lib/
│   ├── settings.ts           # Read/write settings.json
│   └── openrouter.ts         # OpenRouter streaming helper
├── data/
│   └── settings.json         # Persistent app settings (gitignored)
└── global.d.ts               # TypeScript declarations
```

---

## ⚙️ Admin Panel

Access at `/admin` — login with `admin` / `admin`.

### Settings

| Setting | Description |
|---|---|
| **API Key** | Your OpenRouter API key (`sk-or-v1-...`) |
| **Model** | Select from pre-loaded models or add custom ones |
| **Level** | Beginner / Intermediate / Advanced — adjusts AI responses |
| **System Prompt** | Customize AI behavior and personality |

### Default Free Models

- OpenAI GPT-4o Mini (free)
- OpenAI GPT-4.1 Nano (free)
- Meta Llama 4 Maverick (free)
- Meta Llama 4 Scout (free)
- Google Gemma 3 27B (free)
- DeepSeek R1 (free)
- Microsoft Phi-4 Reasoning (free)

You can add any model from [openrouter.ai/models](https://openrouter.ai/models) by entering its ID in the Admin Panel.

---

## 📡 API Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/auth` | POST | Validate admin credentials |
| `/api/admin/settings` | GET | Fetch current settings |
| `/api/admin/settings` | POST | Update settings |
| `/api/chat` | POST | Streaming chat with OpenRouter |
| `/api/quiz` | POST | Generate quiz questions |

### Chat API

```json
POST /api/chat
{
  "messages": [
    { "role": "user", "content": "Create a Python learning roadmap" }
  ]
}
```

### Quiz API

```json
POST /api/quiz
{
  "topic": "JavaScript Promises",
  "count": 5
}
```

---

## 🏗️ Production Build

```bash
npm run build
npm start
```

---

## 🐳 Docker Deployment

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t learning-ai .
docker run -p 3000:3000 learning-ai
```

---

## ☁️ Deploy to Vercel

```bash
npm i -g vercel
vercel
```

> **Note:** When deploying to Vercel or serverless platforms, the `data/settings.json` file won't persist between deployments. Replace it with a database (Postgres, Redis, or Vercel KV) for production use.

---

## 🔧 Environment Variables (Optional)

For production, you can pre-seed the API key via environment variable instead of the admin panel:

```bash
# .env.local
OPENROUTER_API_KEY=sk-or-v1-your-key-here
DEFAULT_MODEL=openai/gpt-4o-mini-search-preview:free
```

Then update `lib/settings.ts` to fall back to `process.env.OPENROUTER_API_KEY`.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Frontend:** React 19
- **Styling:** Tailwind CSS v4
- **AI Provider:** [OpenRouter](https://openrouter.ai)
- **Icons:** Lucide React
- **Language:** TypeScript

---

## 📝 License

MIT — free to use and modify.
