
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float, ForeignKey
from sqlalchemy.sql import func
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)

    # Email verification fields retained for compatibility
    is_verified = Column(Boolean, default=False, nullable=False)
    verification_code_hash = Column(String(255), nullable=True)
    verification_code_expires_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)

    # Link each assessment to its owner
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    # Business information
    employment_change = Column(Float, nullable=True)
    selected_external_financing_share = Column(Float, nullable=True)
    uses_bank_financing = Column(Boolean, nullable=True)
    uses_nonbank_financing = Column(Boolean, nullable=True)
    uses_supplier_credit = Column(Boolean, nullable=True)
    uses_internal_financing = Column(Boolean, nullable=True)
    high_internal_financing = Column(Boolean, nullable=True)
    business_size = Column(String(50), nullable=True)
    business_age = Column(Float, nullable=True)
    annual_sales = Column(Float, nullable=True)
    export_sales_share = Column(Float, nullable=True)

    # Model prediction
    predicted_category = Column(Integer, nullable=False)
    category_name = Column(String(100), nullable=False)
    warning_level = Column(String(50), nullable=False)
    interpretation = Column(String(1000), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
