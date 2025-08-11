💧 Water Quality Monitoring System
📌 Overview
The Water Quality Monitoring System is a full-stack application that predicts whether water is safe or unsafe for drinking using machine learning.
It provides:

SHAP-based explainability

Multilingual & audio explanations

Prediction history storage

Future-ready architecture for IoT and mobile integration

🚀 Features
User Input Interface — Enter key water quality parameters manually

ML Prediction — Stacked model (Decision Tree, Random Forest, XGBoost) with >85% accuracy

Explainable AI (XAI) — SHAP values to show feature impact

LLM Integration — Multilingual explanations with audio output

Prediction History — Store, view, and delete past results

Scalable Architecture — Ready for IoT real-time data integration

🛠 Tech Stack
Frontend — React + Vite + TailwindCSS + Material UI

Backend — FastAPI (Python)

Database — PostgreSQL

ML Models — scikit-learn, XGBoost

Explainability — SHAP

LLM API — OpenRouter API (GPT) + Local LLM fallback

📥 Installation & Setup


1️⃣ Clone Repository
https://github.com/zantkmr/water_quality_monitor-.git
cd water-quality-monitoring


2️⃣ Backend Setup

cd backend
python -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
pip install -r requirements.txt
Create .env file:


DATABASE_URL=postgresql://user:password@localhost:5432/water_dbs
OPENROUTER_API_KEY=your_api_key
Run backend:


uvicorn main:app --reload

3️⃣ Frontend Setup

cd frontend
npm install
npm run dev

📊 Water Quality Parameters
Parameter	Unit	Description
pH	-	Acidity/basicity
Hardness	mg/L	Concentration of calcium & magnesium
Solids	mg/L	Dissolved solids
Chloramines	mg/L	Disinfectant byproducts
Sulfate	mg/L	Sulfate concentration
Trihalomethanes	µg/L	Harmful byproducts of chlorination
...	...	...

🧑‍💻 Author
Developed by Santhakumar V as part of a final-year project.

