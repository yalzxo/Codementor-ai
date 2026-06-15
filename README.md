# CodeMentor AI 🚀

**CodeMentor AI** is an AI-powered DSA Interview Coach that helps students understand, explain, and master coding interview solutions. Instead of simply generating code, it provides detailed breakdowns, dry runs, complexity analysis, interview-ready explanations, and algorithm pattern detection.

---

## ✨ Features

* 🤖 **AI-Powered Code Analysis**

  * Analyze Python, Java, and C++ solutions
  * Generate structured educational explanations

* 🧠 **Algorithm Pattern Detection**

  * Dynamic Programming
  * Greedy
  * Sliding Window
  * Two Pointers
  * Binary Search
  * DFS / BFS
  * Stack / Queue
  * Hash Map
  * Backtracking

* 📖 **Intuition & Thought Process**

  * High-level problem understanding
  * Brute Force → Optimization journey
  * Interview-style reasoning

* 🔍 **Line-by-Line Explanation**

  * Purpose of each code segment
  * Why the logic exists
  * Impact of removing specific logic

* ▶️ **Interactive Dry Run Simulator**

  * Step-by-step execution walkthrough
  * Timeline navigation
  * Auto-play simulation
  * Visual representation of arrays, stacks, queues, and hash maps

* 📊 **Complexity Analysis**

  * Time Complexity
  * Space Complexity
  * Mathematical derivation and reasoning

* 🎤 **Interview Preparation**

  * 1–2 minute interview explanation
  * Common follow-up questions and answers

* 👤 **Authentication System**

  * User Registration
  * Login & JWT Authentication
  * Analysis History Tracking

---

## 🏗️ Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* Monaco Editor
* Framer Motion

### Backend

* FastAPI
* Python
* SQLAlchemy
* Pydantic
* JWT Authentication

### AI Layer

* Gemini API (OpenAI-Compatible Endpoint)
* Structured JSON Response Generation

### Database

* PostgreSQL
* SQLite Fallback Support

---

## 📂 Project Structure

```bash
CodeMentor-AI/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── styles/
│
├── backend/
│   ├── ai.py
│   ├── auth.py
│   ├── config.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── main.py
│
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file inside the backend directory:

```env
OPENAI_API_KEY=YOUR_GEMINI_API_KEY
OPENAI_API_BASE=https://generativelanguage.googleapis.com/v1beta/openai/
OPENAI_MODEL_NAME=gemini-2.5-flash

JWT_SECRET=your_secret_key
```

---

## 🚀 Backend Setup

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Run FastAPI Server

```bash
uvicorn app.main:app --reload
```

Backend URL:

```text
http://localhost:8000
```

API Documentation:

```text
http://localhost:8000/docs
```

---

## 🚀 Frontend Setup

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

---

## 📡 API Endpoints

### Authentication

```http
POST /auth/register
POST /auth/token
GET  /auth/me
```

### Analysis

```http
POST /analyze
GET  /history
GET  /history/{id}
DELETE /history/{id}
```

---

## 🎯 Example Workflow

1. Paste your DSA solution.
2. Select programming language.
3. Click **Analyze Code**.
4. Receive:

   * Algorithm Pattern Detection
   * Intuition
   * Thought Process
   * Line-by-Line Explanation
   * Interactive Dry Run
   * Complexity Analysis
   * Interview Explanation
   * Follow-up Questions

---

## 🔮 Future Enhancements

* Tree & Graph Visualizers
* Voice-Based Interview Mode
* Company-Specific Interview Questions
* Personalized Learning Paths
* Competitive Programming Analysis
* AI Mock Interviews
* Performance Analytics Dashboard

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Feel free to fork the project and submit a pull request.

---

## 📜 License

This project is licensed under the MIT License.

---

### 🌟 Built to help students understand algorithms, improve problem-solving skills, and confidently explain solutions in technical interviews.
