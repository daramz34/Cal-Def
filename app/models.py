from datetime import date, datetime, timezone

from sqlalchemy import (
    Column, Date, DateTime, Float, ForeignKey, Integer, String
)
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def today() -> date:
    return date.today()


def pk():
    return Column(Integer, primary_key=True, index=True)


def fk(target: str, ondelete: str = "CASCADE", nullable: bool = False,
       index: bool = False, unique: bool = False):
    return Column(
        Integer,
        ForeignKey(target, ondelete=ondelete),
        nullable=nullable,
        index=index,
        unique=unique,
    )


def created():
    return Column(DateTime(timezone=True), nullable=False, default=utcnow)


def updated():
    return Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)


class User(Base):
    __tablename__ = "users"

    id = pk()
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)  # store lowercased
    password_hash = Column(String(255), nullable=False)

    created_at = created()
    updated_at = updated()

    profile = relationship(
        "Profile", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    meals = relationship(
        "Meal", back_populates="user", cascade="all, delete-orphan"
    )


class Profile(Base):
    __tablename__ = "profiles"

    id = pk()
    user_id = fk("users.id", unique=True)  # one profile per user
    weight_kg = Column(Float, nullable=False)
    height_cm = Column(Float, nullable=False)
    age = Column(Integer, nullable=False)
    sex = Column(String(10), nullable=False)
    activity_level = Column(String(20), nullable=False)
    deficit = Column(Integer, nullable=False, default=500)

    created_at = created()
    updated_at = updated()

    user = relationship("User", back_populates="profile")


class Meal(Base):
    __tablename__ = "meals"

    id = pk()
    user_id = fk("users.id", index=True)
    name = Column(String(100), nullable=False)
    calories = Column(Integer, nullable=False)
    date = Column(Date, nullable=False, default=today, index=True)

    created_at = created()

    user = relationship("User", back_populates="meals")