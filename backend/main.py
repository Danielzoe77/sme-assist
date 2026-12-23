
from pathlib import Path

import joblib
import pandas as pd
import numpy as np
from routes.auth import router as auth_router, get_current_user

from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from database import Base, engine, get_db
import models

from routes.auth import router as auth_router, get_current_user

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# ----------------------------------
# LOAD TRAINED MODEL
# ----------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "sme_financial_distress_model.pkl"

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

model = joblib.load(MODEL_PATH)


# ----------------------------------
# CREATE FASTAPI APPLICATION
# ----------------------------------

app = FastAPI(
    title="SME Financial Assessment API",
    description="API for assessing SME access-to-finance obstacles",
    version="1.0.0"
)


# ----------------------------------
# DATABASE SETUP
# ----------------------------------

Base.metadata.create_all(bind=engine)

# Add any missing email verification columns
# to existing users tables.

inspector = inspect(engine)

user_columns = [
    column["name"]
    for column in inspector.get_columns("users")
]

with engine.begin() as connection:

    if "is_verified" not in user_columns:
        connection.execute(text(
            "ALTER TABLE users "
            "ADD COLUMN is_verified BOOLEAN NOT NULL DEFAULT 0"
        ))

    if "verification_code_hash" not in user_columns:
        connection.execute(text(
            "ALTER TABLE users "
            "ADD COLUMN verification_code_hash VARCHAR(255)"
        ))

    if "verification_code_expires_at" not in user_columns:
        connection.execute(text(
            "ALTER TABLE users "
            "ADD COLUMN verification_code_expires_at DATETIME"
        ))


# ----------------------------------
# FRONTEND CONNECTION
# ----------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------------------------------
# AUTHENTICATION ROUTES
# ----------------------------------

app.include_router(auth_router)


# ----------------------------------
# ASSESSMENT INPUT
# ----------------------------------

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

    annual_sales: float = Field(ge=0)
    export_sales_share: float = Field(ge=0, le=100)


# ----------------------------------
# CATEGORY INTERPRETATION
# ----------------------------------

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


# ----------------------------------
# HOME ROUTE
# ----------------------------------

@app.get("/")
def home():
    return {
        "message": "SME Financial Assessment API is running"
    }


# ----------------------------------
# HEALTH CHECK
# ----------------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": model is not None
    }


# ----------------------------------
# PREDICTION AND DATABASE SAVING
# ----------------------------------

@app.post("/predict")
def predict_assessment(
    data: AssessmentInput,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    try:

        if data.business_size not in ["Small", "Medium"]:
            raise HTTPException(
                status_code=400,
                detail="Business size must be Small or Medium"
            )

        # Prepare the model input
        input_data = pd.DataFrame([{
            "employment_change": data.employment_change,

            "selected_external_financing_share":
                data.selected_external_financing_share,

            "uses_bank_financing": data.uses_bank_financing,
            "uses_nonbank_financing": data.uses_nonbank_financing,
            "uses_supplier_credit": data.uses_supplier_credit,
            "uses_internal_financing": data.uses_internal_financing,
            "high_internal_financing": data.high_internal_financing,

            "business_size": data.business_size,
            "business_age": data.business_age,

            "log_annual_sales": np.log1p(data.annual_sales),

            "export_sales_share": data.export_sales_share
        }])

        # Run the trained model
        prediction = int(model.predict(input_data)[0])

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

        # Save the assessment in the database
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

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )
# ----------------------------------
# GET USER ASSESSMENT HISTORY
# ----------------------------------


# ----------------------------------
# GET USER ASSESSMENT HISTORY
# ----------------------------------

@app.get("/assessments")
def get_assessment_history(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Retrieve only assessments belonging to the logged-in user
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

    # Prepare assessment records for the frontend
    assessment_list = []

    for assessment in assessments:

        assessment_list.append({
            "id": assessment.id,
            "predicted_category": assessment.predicted_category,
            "category_name": assessment.category_name,
            "warning_level": assessment.warning_level,
            "interpretation": assessment.interpretation,
            "business_size": assessment.business_size,
            "created_at": assessment.created_at
        })

    return {
        "success": True,
        "total": len(assessment_list),
        "assessments": assessment_list
    }