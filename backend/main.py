from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import pandas as pd
import shap
from sqlalchemy import create_engine, Column, Integer, Float, Boolean, DateTime
from datetime import datetime
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
import os
from dotenv import load_dotenv
from llm_explainer import generate_explanation
from models import Base, Prediction 

# Load environment
load_dotenv()

app = FastAPI()


# Load RandomForest model
try:
    model = joblib.load("stacked_model.pkl")
    print("✅ Model loaded successfully.")
except Exception as e:
    print(f"❌ Model loading failed: {e}")
    raise

# SHAP setup
FEATURE_COLS = ['ph','Hardness','Solids','Chloramines','Sulfate','Conductivity','Organic_carbon','Trihalomethanes','Turbidity']
_df_bg = pd.read_csv("water_potability.csv")[FEATURE_COLS].dropna()
explainer = shap.Explainer(model.predict, _df_bg.sample(100, random_state=42))

# DB setup (if you use it)
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

# Enable CORS for frontend-backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (for development only)
    allow_methods=["*"],
    allow_headers=["*"],
)



# Define Prediction table
class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    ph = Column(Float)
    Hardness = Column(Float)
    Conductivity = Column(Float)
    Turbidity = Column(Float)
    Solids = Column(Float)
    Chloramines = Column(Float)
    Sulfate = Column(Float)
    Organic_carbon = Column(Float)
    Trihalomethanes = Column(Float)
    potable = Column(Boolean)
    created_at = Column(DateTime, default=datetime.utcnow)

# Create database tables
Base.metadata.create_all(bind=engine)



# Input schema
class WaterQualityInput(BaseModel):
    ph: float = Field(..., ge=0, le=14)
    Hardness: float = Field(..., ge=0, le=500)
    Conductivity: float = Field(..., ge=0, le=2000)
    Turbidity: float = Field(..., ge=0, le=100)
    Solids: float = Field(..., ge=0, le=2000)
    Chloramines: float = Field(None, ge=0, le=10)
    Sulfate: float = Field(None, ge=0, le=500)
    Organic_carbon: float = Field(None, ge=0, le=30)
    Trihalomethanes: float = Field(None, ge=0, le=200)

@app.post("/predict")
async def predict(request: Request):
    try:
        body = await request.json()
        mode = body.get("mode", "local")
        language = body.get("language", "English")
        data = WaterQualityInput(**body)

        input_dict = {
            "ph": data.ph,
            "Hardness": data.Hardness,
            "Solids": data.Solids,
            "Chloramines": data.Chloramines or 4.0,
            "Sulfate": data.Sulfate or 250.0,
            "Conductivity": data.Conductivity,
            "Organic_carbon": data.Organic_carbon or 5.0,
            "Trihalomethanes": data.Trihalomethanes or 80.0,
            "Turbidity": data.Turbidity
        }
        df = pd.DataFrame([input_dict])
        pred = bool(model.predict(df)[0])
        shap_vals = explainer(df).values[0].tolist()

        explanation = generate_explanation(
            shap_vals, FEATURE_COLS, pred, mode=mode, language=language
        )
        # Save to DB with proper session handling
        db = SessionLocal()
        try:
            record = Prediction(
                ph=data.ph,
                Hardness=data.Hardness,
                Conductivity=data.Conductivity,
                Turbidity=data.Turbidity,
                Solids=data.Solids,
                Chloramines=data.Chloramines or 4.0,
                Sulfate=data.Sulfate or 250.0,
                Organic_carbon=data.Organic_carbon or 5.0,
                Trihalomethanes=data.Trihalomethanes or 80.0,
                potable=pred
            )
            db.add(record)
            db.commit()
            db.refresh(record)
        finally:
            db.close()

        return {
            "potable": pred,
            "shap_values": shap_vals,
            "explanation": explanation,
            "id": record.id
             }


    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history")
def get_history():
    db = SessionLocal()
    records = db.query(Prediction).order_by(Prediction.created_at.desc()).all()

    def serialize(record):
        return {
            "id": record.id,
            "ph": record.ph,
            "Hardness": record.Hardness,
            "Solids": record.Solids,
            "Chloramines": record.Chloramines,
            "Sulfate": record.Sulfate,
            "Conductivity": record.Conductivity,
            "Organic_carbon": record.Organic_carbon,
            "Trihalomethanes": record.Trihalomethanes,
            "Turbidity": record.Turbidity,
            "potable": record.potable,
            "created_at": record.created_at.isoformat()
        }

    return [serialize(record) for record in records]


@app.delete("/history/{id}")
def delete_history(id: int):
    db = SessionLocal()
    record = db.query(Prediction).get(id)
    if not record:
        return {"error": "Not found"}
    db.delete(record)
    db.commit()
    return {"message": f"Deleted prediction {id}"}

@app.get("/")
def home():
    return {"message": "API running."}
