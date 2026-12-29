
import os
import logging
from pathlib import Path
from contextlib import asynccontextmanager

import joblib
import pandas as pd
import numpy as np

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from sqlalchemy import text
from sqlalchemy.orm import Session

from database import Base, engine, get_db
import models

from routes.auth import router as auth_router, get_current_user


# ==========================================
# LOGGING
# ==========================================

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ==========================================
# LOAD TRAINED MACHINE LEARNING MODEL
# ==========================================

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "sme_financial_distress_model.pkl"

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Machine learning model not found: {MODEL_PATH}"
    )

model = joblib.load(MODEL_PATH)

logger.info("Machine learning model loaded successfully.")


# ==========================================
# DATABASE INITIALIZATION
# ==========================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info("Initializing database...")

    try:
        # Create missing tables using the SQLAlchemy models.
        # Existing tables and their data are not deleted.
        Base.metadata.create_all(bind=engine)

        # Verify database connectivity.
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        logger.info("Database connection successful.")

    except Exception:
        logger.exception("Database initialization failed.")
        raise

    yield

    logger.info("Application shutting down.")


# ==========================================
# CREATE FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="SME Financial Assessment API",
    description="AI-powered API for assessing SME financial distress and access-to-finance obstacles.",
    version="1.0.0",
    lifespan=lifespan
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://sme-assist-nine.vercel.app"
]

# Production Vercel frontend URL
frontend_url = os.getenv("FRONTEND_URL", "").strip()

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

# Additional allowed origins, comma-separated
additional_origins = os.getenv("CORS_ORIGINS", "")

if additional_origins:
    allowed_origins.extend([
        origin.strip().rstrip("/")
        for origin in additional_origins.split(",")
        if origin.strip()
    ])

# Remove duplicates
allowed_origins = list(set(allowed_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# ==========================================
# AUTHENTICATION ROUTES
# ==========================================

app.include_router(auth_router)


# ==========================================
# ASSESSMENT INPUT SCHEMA
# ==========================================

class AssessmentInput(BaseModel):

    employment_change: float

    selected_external_financing_share: float = Field(
        ge=0,
        le=100
    )

    uses_bank_financing: bool
    uses_nonbank_financing: bool
    uses_supplier_credit: bool
    uses_internal_financing: bool
    high_internal_financing: bool

    business_size: str

    business_age: float

    annual_sales: float = Field(
        ge=0
    )

    export_sales_share: float = Field(
        ge=0,
        le=100
    )


# ==========================================
# PREDICTION CATEGORIES
# ==========================================

categories = {
    0: "No obstacle",
    1: "Minor obstacle",
    2: "Moderate obstacle",
    3: "Major obstacle",
    4: "Very severe obstacle"
}

warning_levels = {
    0: "Low",
    1: "Low",
    2: "Moderate",
    3: "High",
    4: "Very High"
}


# ==========================================
# HOME ROUTE
# ==========================================

@app.get("/")
def home():

    return {
        "success": True,
        "message": "SME Financial Assessment API is running.",
        "version": "1.0.0"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():

    try:

        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected",
            "model_loaded": model is not None
        }

    except Exception:

        logger.exception("Health check failed.")

        raise HTTPException(
            status_code=503,
            detail="Service or database is unavailable."
        )


# ==========================================
# SME FINANCIAL DISTRESS PREDICTION
# ==========================================

@app.post("/predict")
def predict_assessment(
    data: AssessmentInput,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    try:

        # Validate business size.
        if data.business_size not in ["Small", "Medium"]:
            raise HTTPException(
                status_code=400,
                detail="Business size must be Small or Medium."
            )

        # Prepare model input.
        input_data = pd.DataFrame([{

            "employment_change": data.employment_change,

            "selected_external_financing_share":
                data.selected_external_financing_share,

            "uses_bank_financing":
                data.uses_bank_financing,

            "uses_nonbank_financing":
                data.uses_nonbank_financing,

            "uses_supplier_credit":
                data.uses_supplier_credit,

            "uses_internal_financing":
                data.uses_internal_financing,

            "high_internal_financing":
                data.high_internal_financing,

            "business_size":
                data.business_size,

            "business_age":
                data.business_age,

            "log_annual_sales":
                np.log1p(data.annual_sales),

            "export_sales_share":
                data.export_sales_share

        }])

        # Generate prediction.
        prediction = int(model.predict(input_data)[0])

        # Get prediction interpretation.
        category_name = categories.get(
            prediction,
            "Unknown"
        )

        warning_level = warning_levels.get(
            prediction,
            "Unknown"
        )

        interpretation = (
            f"The model classifies this SME as having a "
            f"{category_name.lower()} access-to-finance obstacle."
        )

        # Save assessment to PostgreSQL.
        new_assessment = models.Assessment(

            user_id=current_user.id,

            employment_change=data.employment_change,

            selected_external_financing_share=
                data.selected_external_financing_share,

            uses_bank_financing=data.uses_bank_financing,

            uses_nonbank_financing=data.uses_nonbank_financing,

            uses_supplier_credit=data.uses_supplier_credit,

            uses_internal_financing=data.uses_internal_financing,

            high_internal_financing=data.high_internal_financing,

            business_size=data.business_size,

            business_age=data.business_age,

            annual_sales=data.annual_sales,

            export_sales_share=data.export_sales_share,

            predicted_category=prediction,

            category_name=category_name,

            warning_level=warning_level,

            interpretation=interpretation
        )

        db.add(new_assessment)
        db.commit()
        db.refresh(new_assessment)

        logger.info(
            "Assessment %s created for user %s",
            new_assessment.id,
            current_user.id
        )

        return {
            "success": True,
            "assessment_id": new_assessment.id,
            "predicted_category": prediction,
            "category_name": category_name,
            "warning_level": warning_level,
            "interpretation": interpretation,
            "created_at": new_assessment.created_at
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:

        db.rollback()

        logger.exception(
            "Prediction failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="An error occurred while processing your assessment."
        )


# ==========================================
# GET LOGGED-IN USER'S ASSESSMENT HISTORY
# ==========================================

@app.get("/assessments")
def get_assessment_history(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    try:

        assessments = (
            db.query(models.Assessment)
            .filter(
                models.Assessment.user_id == current_user.id
            )
            .order_by(
                models.Assessment.created_at.desc()
            )
            .all()
        )

        assessment_list = []

        for assessment in assessments:

            assessment_list.append({

                "id": assessment.id,

                "predicted_category":
                    assessment.predicted_category,

                "category_name":
                    assessment.category_name,

                "warning_level":
                    assessment.warning_level,

                "interpretation":
                    assessment.interpretation,

                "business_size":
                    assessment.business_size,

                "created_at":
                    assessment.created_at

            })

        return {
            "success": True,
            "total": len(assessment_list),
            "assessments": assessment_list
        }

    except Exception:

        logger.exception(
            "Failed to retrieve assessment history for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve assessment history."
        )
