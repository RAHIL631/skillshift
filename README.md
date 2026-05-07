# 🚀 SkillShift: Workforce Reskilling OS

![SkillShift Banner](https://via.placeholder.com/1200x300.png?text=SkillShift+Workforce+Reskilling+OS)

SkillShift is a high-performance, event-driven platform designed to assess worker displacement risks, provide personalized reskilling pathways, and facilitate automated job matching in the modern AI-driven economy.

---

## 🏗️ Repository Structure

This repository is organized into two primary workspaces:

1. **`reskilling-os/`**: The robust microservices backend infrastructure. Built with Python (FastAPI), Kafka, and Supabase.
2. **`Reskilling-os new/`**: The modern, interactive frontend client. Built with React, Vite, and tailored for a seamless user experience.

---

## ✨ Core Features

* **AI-Powered Risk Assessment**: Analyzes current skills and job markets to provide a displacement risk score.
* **Personalized Learning Paths**: Generates custom curricula tailored to bridge individual skill gaps.
* **Event-Driven Architecture**: Real-time notifications, skill updates, and system-wide synchronization using Apache Kafka.
* **Intelligent Job Matching**: Connects newly upskilled workers with relevant employment opportunities automatically.
* **Blockchain-Ready Certifications**: (Optional) Secure, verifiable credentials issued upon course completion.

---

## 🛠️ Tech Stack

### Backend (`reskilling-os/`)
* **Framework**: FastAPI (Python 3.11+)
* **Database**: PostgreSQL (via Supabase)
* **Message Broker**: Apache Kafka
* **Caching & Limits**: Redis
* **Orchestration**: Docker & Docker Compose
* **API Gateway**: Kong

### Frontend (`Reskilling-os new/`)
* **Framework**: React.js 18+ (Vite)
* **Styling**: TailwindCSS / Custom CSS
* **State Management**: React Context / Zustand
* **API Integration**: Axios / Supabase Client

---

## 🚀 Quick Start Guide

### Prerequisites
* Docker & Docker Compose
* Node.js 20+
* Python 3.11+
* Git

### 1. Start the Backend Infrastructure
Navigate to the backend directory and spin up the microservices:
```bash
cd reskilling-os
cp .env.example .env
# Start all databases, Kafka, Kong, and microservices
docker-compose up -d --build
```
> **Note**: Verify backend services are running by accessing the Kong API Gateway or the individual service Swagger Docs (e.g., Auth at `http://localhost:8000/docs`).

### 2. Start the Frontend Application
In a new terminal window, start the interactive UI:
```bash
cd "Reskilling-os new/src/frontend"
npm install
npm run dev
```
> The application should now be accessible at `http://localhost:5173` (or your Vite configured port).

---

## 📚 Service Directory Overview

| Service | Port | Description |
| :--- | :--- | :--- |
| **Auth** | `8000` | User Identity, JWT, Stripe Billing |
| **Skills** | `8001` | Assessments, Skill Gap Analysis |
| **AI Risk**| `8002` | Worker displacement risk scoring |
| **Path Gen**| `8003` | Personalized learning path generation |
| **Frontend**| `5173` | Worker & Employer User Interface |
| **Gateway**| `8888` | Kong API Routing |

For more detailed backend architectural documentation, see [reskilling-os/README.md](./reskilling-os/README.md).

---

## 🤝 Contributing

1. Fork the repository and create your feature branch (`git checkout -b feature/amazing-feature`).
2. Commit your changes (`git commit -m 'Add some amazing feature'`).
3. Push to the branch (`git push origin feature/amazing-feature`).
4. Open a Pull Request.

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---
*Built to empower the future workforce.*
