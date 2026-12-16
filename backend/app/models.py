import uuid

from sqlalchemy import Boolean, Column, ForeignKey, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    avatar_url = Column(String, nullable=True)

    properties = relationship(
        "Property", back_populates="owner", cascade="all, delete-orphan"
    )


class Property(Base):
    __tablename__ = "properties"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id = Column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False
    )
    name = Column(String, nullable=False)
    address = Column(String, nullable=False)
    type = Column(String, nullable=False)
    rent = Column(Numeric(10, 2), nullable=False)
    status = Column(String, nullable=False, default="vacant")
    image_url = Column(String, nullable=True)
    notes = Column(String, nullable=True)

    owner = relationship("User", back_populates="properties")
    tenants = relationship(
        "Tenant", back_populates="property", cascade="all, delete-orphan"
    )


class Tenant(Base):
    __tablename__ = "tenants"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id = Column(
        UUID(as_uuid=True), ForeignKey("properties.id"), nullable=False
    )
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    lease_start = Column(String, nullable=False)
    lease_end = Column(String, nullable=False)
    rent_paid = Column(Boolean, nullable=False, default=False)

    property = relationship("Property", back_populates="tenants")
    payments = relationship(
        "Payment", back_populates="tenant", cascade="all, delete-orphan"
    )


class Payment(Base):
    __tablename__ = "payments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(
        UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False
    )
    amount = Column(Numeric(10, 2), nullable=False)
    month = Column(String, nullable=False)  # e.g. '2026-12'
    paid_at = Column(String, nullable=False)  # ISO datetime string
    method = Column(String, nullable=False, default="cash")  # cash | bank | card

    tenant = relationship("Tenant", back_populates="payments")