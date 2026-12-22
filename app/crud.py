from datetime import date

from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models, schemas
from app.core.security import hash_password


# ---------- Users ----------

def get_user_by_email(db: Session, email: str) -> models.User | None:
    return db.query(models.User).filter(models.User.email == email).first()


def create_user(db: Session, data: schemas.UserCreate) -> models.User:
    user = models.User(
        full_name=data.full_name,
        email=data.email.lower(),
        password_hash=hash_password(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


# ---------- Profile ----------

def upsert_profile(
    db: Session, user: models.User, data: schemas.ProfileCreate
) -> models.Profile:
    values = data.model_dump()
    if user.profile:
        for key, value in values.items():
            setattr(user.profile, key, value)
        profile = user.profile
    else:
        profile = models.Profile(user_id=user.id, **values)
        db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


# ---------- Meals ----------

def create_meal(db: Session, user_id: int, data: schemas.MealCreate) -> models.Meal:
    meal = models.Meal(
        user_id=user_id,
        name=data.name,
        calories=data.calories,
        date=data.date or date.today(),
    )
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal


def get_meals_by_date(db: Session, user_id: int, day: date) -> list[models.Meal]:
    return (
        db.query(models.Meal)
        .filter(models.Meal.user_id == user_id, models.Meal.date == day)
        .order_by(models.Meal.created_at)
        .all()
    )


def get_meal(db: Session, user_id: int, meal_id: int) -> models.Meal | None:
    return (
        db.query(models.Meal)
        .filter(models.Meal.id == meal_id, models.Meal.user_id == user_id)
        .first()
    )


def delete_meal(db: Session, meal: models.Meal) -> None:
    db.delete(meal)
    db.commit()


def total_calories(db: Session, user_id: int, day: date) -> int:
    total = (
        db.query(func.coalesce(func.sum(models.Meal.calories), 0))
        .filter(models.Meal.user_id == user_id, models.Meal.date == day)
        .scalar()
    )
    return int(total)