# Intelligent Exploit & Patch Management Platform

This repository contains a full‑stack proof‑of‑concept platform built by students to connect
vulnerabilities (CVEs) with real‑world exploits and recommend critical patches based on
exploit likelihood. The system tracks an inventory of machines and installed software, scans
for vulnerabilities, and automatically generates remediation scripts.

## 🚀 Project Overview

- **Input:** CVE feeds from NVD, inventory of operating systems and software.
- **Output:** Risk‑ranked patching roadmap tailored to current exploit trends.

### 🔧 Key Features

1. **AI‑driven exploit prediction** – use machine learning to estimate which CVEs are most
   likely to be targeted in the near future, going beyond static scores like CVSS.
2. **Attack‑path mapping** – visualize how attackers could chain exploits through a
   network, aiding in prioritization of fixes.
3. **Automated remediation** – generate patching scripts for vulnerable hosts.  Scripts
   are now produced server‑side: the Python backend calls an external AI microservice
   to craft bash code, falling back to a simple template if the AI is offline.
4. **Live dashboard** – React/Vite frontend presenting exploit‑driven patch prioritization
   and inventory status (inspired by tools such as Nessus/Tenable but with dynamic scoring).

## 📁 Repository Structure

- `/nvd_cve` – Python backend for CVE data ingestion, preprocessing, model training, and
  server-side script generation (the `/api/generate_patch` endpoint proxies AI calls).
  API routes (FastAPI/Flask).
- `/src` – React frontend components, pages, and services (API wrappers, Gemini AI calls).
- `/public` – static assets for the client.
- `venv/` – Python virtual environment (ignored from version control).

## 🛠  Getting Started

1. **Backend** (Python)
   - Activate virtual environment: `venv\\Scripts\\activate` (Windows) or `source venv/bin/activate`.
   - Install requirements: `pip install -r nvd_cve/requirements.txt`.
   - Run the API: `python nvd_cve/app.py`.

2. **Frontend** (Node/React)
   - Install dependencies: `npm install`.
   - Start dev server: `npm run dev`.

## 📌 Expected Outcome

A working dashboard that prioritizes patches based on exploit risk, demonstrating an
intelligent, attack‑aware approach compared to traditional vulnerability scanners.

---

This project is intended for educational purposes and was developed as part of a
university course.

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
