# Project Nigrani: The AI-Powered Public Accountability Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B8?style=for-the-badge&logo=google&logoColor=white)](https://ai.google/discover/gemini/)

**Project Nigrani is a full-stack, AI-driven platform designed to close the transparency gap in Indian public finance. It transforms opaque, unstructured MPLADS expenditure reports and multi-term parliamentary datasets into a searchable, interactive, and actionable public accountability database.**

---

## 1. The Problem: The ₹2,700 Crore Black Box

Every year, billions of rupees are disbursed through the Members of Parliament Local Area Development Scheme (MPLADS) for local development projects. However, this critical financial data is locked away in a chaotic ecosystem of:

-   Inconsistent, non-standardized PDF reports.
-   Scanned documents and low-quality images.
-   Disparate, difficult-to-navigate government websites.

For journalists, researchers, and citizens, trying to follow the money is a near-impossible manual task. This creates a massive **transparency gap** where public accountability should be, leaving critical questions unanswered: Is the money being spent on the right things? Is it a fair price? Or is it being wasted?



## 2. Our Solution: An End-to-End AI Pipeline

Project Nigrani is not just a dashboard; it's a complete, automated pipeline that turns chaos into clarity. It provides a single source of truth for public spending and empowers users to take meaningful action.

### Core Architecture
1.  **Multi-Term Data Ingestion:** Supports automated PDF/OCR ingestion (`report_inbox` + **Tesseract OCR** + **Google Gemini API**) alongside structured CSV/dataset importers for **17th Lok Sabha** work-level MPLADS records and **16th Lok Sabha** historical GoI fund release summaries.
2.  **Centralized Database:** All structured data is stored in **SQLite** (default local development) or **PostgreSQL**, managed via **SQLAlchemy**, with `Decimal` financial precision and explicit provenance tracking.
3.  **High-Performance API:** A **FastAPI** backend serves `/api/v1` (16th Lok Sabha Demo, Policy Simulation, Legal Assistant, Insights) and `/api/v2` (17th Lok Sabha Works & 16th Lok Sabha Historical GoI Summary) endpoints.
4.  **Interactive Frontend:** A dynamic and responsive frontend built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS** provides a 3-term parliamentary switcher UI, interactive Recharts visualizations, and citizen accountability tools.

## 3. Key Features 

Project Nigrani moves beyond simple data visualization to provide powerful, AI-driven tools for investigation and action across three parliamentary term modes:

### Feature A: Multi-Term Parliamentary Data & Forensic Investigator
-   **17th Lok Sabha (2019–2024, `v2`):** Work-level MPLADS dataset (`5,597` Karnataka work rows across `16` target constituencies and `23` implementing agencies) with `Decimal` financial aggregation, explicit provenance (`third_party_unverified_portal_scrape`, `released_amount_inr = NULL`, partial coverage `2023-06-21` to `2024-03-16`), and deterministic analytical risk indicators.
-   **16th Lok Sabha Historical GoI Summary (2014–2019, `v2`):** Official GoI fund release and unspent balance summary (`17` target Karnataka rows across `16` constituencies including Bellary by-election 2 MPs, as on `21/08/2022`), 5 KPI cards including `Unsanctioned Balance`, and illustrative 6-sector allocation charts.
-   **16th Lok Sabha Demo (`v1`):** Preserved demo dataset for constituency, project, AI insight, and evidence workflows, with evidence-backed findings and interactive deep dives.

### Feature B: The "AI District Commissioner" (Policy & Budget Simulation)
This feature moves from reactive analysis to proactive governance. It answers the question: "Was this money spent wisely?"
-   **Policy Simulation Engine:** `POST /api/v1/budget/generate-optimal` supports `balanced`, `human_capital`, and `water_climate` policy models, using Google Gemini with deterministic fallbacks when `GOOGLE_API_KEY` is absent or the upstream API returns `503`.
-   **Instant Visual Comparison:** The platform displays the historical spending pie chart next to the simulated optimal budget pie chart, highlighting potential policy misalignments.

### Feature C: The AI-Powered Legal Assistant
What happens when data is missing or anomalies appear? Project Nigrani turns a dead end into an action plan.
-   **Guided Civic Action:** For constituencies with "Missing" or "Outdated" reports, our **Accountability Action Hub** provides a clear, multi-level escalation path, from a simple email to legal action.
-   **Automated Document Generation:** The AI Legal Assistant uses Gemini to generate:
    1.  A legally-vetted **RTI (Right to Information) Application** to formally demand the data.
    2.  A pre-emptive **First Appeal** document for when the government fails to respond.
    3.  A preliminary **PIL (Public Interest Litigation) Brief** for a lawyer to evaluate.

---

## 4. Tech Stack

| Category      | Technology                                    |
|---------------|-----------------------------------------------|
| **Frontend**  | Next.js, React, TypeScript, Tailwind CSS, Recharts |
| **Backend**   | Python, FastAPI, SQLAlchemy                 |
| **Database**  | SQLite (local dev) / PostgreSQL               |
| **AI / OCR**  | Google Gemini API, Tesseract OCR, Poppler     |
| **Deployment**| Vercel (Frontend), Docker (Backend)           |

---

## 5. Getting Started & Local Setup

### Prerequisites
-   Node.js (v18+) and npm
-   Python (v3.10+) and pip
-   PostgreSQL server (optional; SQLite is supported out of the box for local development)
-   Tesseract OCR installed and accessible in your system's PATH.
-   Poppler (for `pdf2image`) installed and accessible in your system's PATH.
-   A Google AI API Key (optional; deterministic fallbacks handle missing keys or `503` capacity limits).

### Backend Setup
1.  **Clone the repository and navigate to the backend:**
    ```bash
    git clone https://your-repo-url.git
    cd Srujana_hackathon_NetaNomics/backend
    ```
2.  **Create a virtual environment and install dependencies:**
    ```bash
    python -m venv venv
    # On Windows:
    venv\Scripts\activate
    # On macOS/Linux:
    # source venv/bin/activate
    pip install -r requirements.txt
    ```
3.  **Configure Environment Variables:**
    -   Create a file named `.env` in the `backend` directory.
    -   Add your database URL (defaults to local SQLite if omitted) and optional Google API key:
        ```env
        DATABASE_URL="sqlite:///./netanomics.db"
        GOOGLE_API_KEY="YOUR_GEMINI_API_KEY_HERE"
        ```
4.  **Setup the Database:**
    -   Run the 17th LS and 16th LS Historical importers from the `backend` directory:
        ```bash
        python scripts/import_mplads_17ls.py
        python scripts/import_mplads_16ls.py
        ```
5.  **Run the Backend Server:**
    ```bash
    uvicorn main:app --reload --port 8000
    ```
    The API will be available at `http://127.0.0.1:8000`.

### Frontend Setup
1.  **Navigate to the frontend directory:**
    ```bash
    cd ../frontend
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Configure Environment Variables:**
    -   Create a file named `.env.local` in the `frontend` directory.
    -   Add the URL of your running backend API:
        ```env
        NEXT_PUBLIC_API_URL="http://127.0.0.1:8000"
        ```
4.  **Run the Frontend Development Server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:3000`.

### Render Deployment (Production)
1. **PostgreSQL Database:** Create a Render PostgreSQL instance and copy its **Internal Database URL** (for the backend) and **External Database URL** (for one-time migration).
2. **Backend Web Service:**
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Environment Variables:** `DATABASE_URL` (Internal Database URL), `FRONTEND_URL` (your Render frontend URL), and optionally `GOOGLE_API_KEY`.
3. **Migrate Data (SQLite → Render PostgreSQL):**
   ```bash
   cd backend
   python scripts/migrate_sqlite_to_postgres.py --dry-run
   python scripts/migrate_sqlite_to_postgres.py --postgres-url "<RENDER_EXTERNAL_DATABASE_URL>"
   ```
4. **Frontend Web Service:**
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
   - **Environment Variables:** `NEXT_PUBLIC_API_URL` (your Render backend URL).

---

## 6. Future Roadmap

-   **Conflict-of-Interest Detection:** Integrate MP financial disclosures from the Election Commission of India to automatically flag potential conflicts of interest with awarded contractors.
-   **Real-time Tender Integration:** Connect to the Central Public Procurement Portal (CPPP) to cross-reference contractors with live government tenders and flag bid-rigging anomalies.
-   **National-Scale Historical Analysis:** Expand the data pipeline to cover all 543 constituencies and historical reports to perform powerful trend analysis over time.
