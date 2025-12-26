
# Thesis Writer AI

A comprehensive AI-powered platform for generating, editing, and scoring academic theses.

## 🚀 Features

### 🎓 AI Thesis Generation
- **Personas**: Specialized generation for Master's and Doctoral levels.
- **Job Orchestration**: Asynchronous, stateful generation pipeline.
- **Academic Integrity**: Built-in plagiarism checks and citation style enforcement (APA, MLA, etc.).

### 📝 Intelligent Editor
- **Streaming AI**: Real-time text generation and refinement.
- **Chat Interface**: Context-aware AI assistant in the sidebar.
- **Section Management**: Granular control over document sections.

### 🤖 Thesis Scorer
- **Simulated Examiner**: Detailed feedback based on academic rigor.
- **Scoring Dimensions**: Evaluates Problem Definition, Literature Review, Methodology, Analysis, and Originality.

### 💳 SaaS Infrastructure
- **Subscription Management**: Tiered access (Free, Student, Researcher, Pro).
- **Usage Tracking**: Monthly token and thesis limits.
- **Secure Billing**: Integrated with Stripe.

## 🛠 Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **AI**: OpenAI GPT-4o
- **Payment**: Stripe

## 📦 Project Structure

```bash
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable UI components
│   ├── lib/             # Utilities and helpers
│   ├── pages/           # Application routes
│   └── integrations/    # Supabase & external services
├── supabase/
│   ├── functions/       # Deno Edge Functions
│   └── migrations/      # Database schema changes
└── buckets/             # Prompt templates and knowledge base
```

## 🚀 Getting Started

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start development server:**
    ```bash
    npm run dev
    ```

## 🔐 Environment Setup

Ensure you have the following environment variables in your Supabase project:

- `OPENAI_API_KEY`: For AI generation.
- `STRIPE_SECRET_KEY`: For billing.
- `STRIPE_WEBHOOK_SECRET`: For subscription sync.
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`: For database access.

## 📄 License

This project is licensed under the MIT License.
