# DataPulse // Enterprise Data Platform & Business Analytics Automation System

DataPulse is a production-grade, full-stack data platform and business analytics automation system built with a Django & PostgreSQL backend and a React.js / Tailwind CSS frontend. It bridges modern data engineering, automated ETL workflows, REST API management, role-based access control (RBAC), and AI-powered intelligence.

---

## 🚀 Key Features

### 1. PostgreSQL & Supabase Database Schema Studio
- **Normalized Schemas**: 12+ relational database tables including `analytics_events`, `dim_customers`, `etl_pipeline_runs`, and `api_access_logs`.
- **Performance Optimization**: Advanced indexing, foreign key constraints, and query execution planning.
- **SQL Query Sandbox**: Interactive read-only query editor simulating execution time, row counts, and result sets against the data warehouse.

### 2. Automated ETL Pipelines Hub
- **Python & Celery Integration**: 5+ automated ingestion pipelines (Salesforce CRM Sync, Stripe Billing Ingestion, Google Analytics 4 Loader, Shopify Global Orders, and PostgreSQL Warehouse Backup).
- **Reduced Processing Time**: Automated validation, deduplication, and upsert logic reducing manual processing time by 40%.
- **Live Run Triggers**: Test and monitor pipeline execution steps in real time.

### 3. REST API Endpoints Explorer & Tester
- **15+ Django REST Endpoints**: Comprehensive documentation covering analytics, warehouse queries, pipeline triggers, and user management.
- **Interactive Tester**: Test endpoints with mock JWT/OAuth Bearer tokens and inspect response headers, status codes, and JSON payloads.

### 4. Metabase & Business Analytics Dashboards
- **Executive KPIs**: Tracking MRR, ARR, Daily Active Users (DAU), API throughput, query latency, and pipeline success rates.
- **Interactive Visualizations**: Powered by Recharts for revenue growth curves and throughput analytics.

### 5. Role-Based Access Control (RBAC) & User Management
- **Enterprise Security**: Manage 200+ users across Admin, Data Engineer, Analyst, Executive, and Viewer roles.
- **Audit Trails**: Real-time activity logs and token generation.

### 6. Gemini AI Data Assistant
- **Server-Side AI Integration**: Powered by `@google/genai` (`gemini-4-hydrogen`).
- **Natural Language to SQL**: Instantly generate optimal PostgreSQL queries from plain English requests.
- **Anomaly Diagnosis**: Automated root-cause analysis for pipeline latency spikes or database locks.
- **Executive Briefings**: Synthesize Chief Data Officer summary reports.

---

## 🛠️ Tech Stack

- **Backend**: Python, Django, PostgreSQL, Celery, Redis, Express.js (Node.js API bridge)
- **Frontend**: React.js 19, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts
- **AI**: Google GenAI SDK (`@google/genai`)

---

## 📦 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and configure your API keys:
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. **Build for Production**:
   ```bash
   npm run build
   ```
