from datetime import date, datetime, timedelta, timezone
from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models, schemas
from app.core.config import settings
from app.core.security import create_refresh_token, hash_password, hash_token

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


# ---------- Refresh tokens ----------

def issue_refresh_token(db: Session, user_id: int) -> str:
    token = create_refresh_token()
    db.add(
        models.RefreshToken(
            user_id=user_id,
            token_hash=hash_token(token),
            expires_at=datetime.now(timezone.utc)
            + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
    )
    db.commit()
    return token


def get_valid_refresh_token(db: Session, token: str) -> models.RefreshToken | None:
    row = (
        db.query(models.RefreshToken)
        .filter(models.RefreshToken.token_hash == hash_token(token))
        .first()
    )
    if row is None or row.revoked or row.expires_at <= datetime.now(timezone.utc):
        return None
    return row


def revoke_refresh_token(db: Session, row: models.RefreshToken) -> None:
    row.revoked = True
    db.commit()


# ---------- Feedback ----------

def create_feedback(db: Session, user_id: int, data: schemas.FeedbackCreate) -> models.Feedback:
    feedback = models.Feedback(
        user_id=user_id,
        rating=data.rating,
        message=(data.message or "").strip() or None,
        page=data.page,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback


def list_feedback(db: Session, limit: int = 100) -> list[models.Feedback]:
    return (
        db.query(models.Feedback)
        .order_by(models.Feedback.created_at.desc())
        .limit(limit)
        .all()
    )


# ---------- Weight log ----------

def upsert_weight(db: Session, user: models.User, data: schemas.WeightCreate) -> models.WeightEntry:
    day = data.date or date.today()
    entry = (
        db.query(models.WeightEntry)
        .filter(models.WeightEntry.user_id == user.id, models.WeightEntry.date == day)
        .first()
    )
    if entry:
        entry.weight_kg = data.weight_kg
    else:
        entry = models.WeightEntry(user_id=user.id, weight_kg=data.weight_kg, date=day)
        db.add(entry)
    db.flush()

    # Keep the profile weight in step with the newest entry, so the calorie target stays accurate
    latest = (
        db.query(models.WeightEntry)
        .filter(models.WeightEntry.user_id == user.id)
        .order_by(models.WeightEntry.date.desc())
        .first()
    )
    if user.profile and latest and latest.id == entry.id:
        user.profile.weight_kg = data.weight_kg

    db.commit()
    db.refresh(entry)
    return entry


def list_weights(db: Session, user_id: int, since: date) -> list[models.WeightEntry]:
    return (
        db.query(models.WeightEntry)
        .filter(models.WeightEntry.user_id == user_id, models.WeightEntry.date >= since)
        .order_by(models.WeightEntry.date)
        .all()
    )


def get_weight(db: Session, user_id: int, weight_id: int) -> models.WeightEntry | None:
    return (
        db.query(models.WeightEntry)
        .filter(models.WeightEntry.id == weight_id, models.WeightEntry.user_id == user_id)
        .first()
    )


def delete_weight(db: Session, entry: models.WeightEntry) -> None:
    db.delete(entry)
    db.commit()

# ---------- Workouts ----------

def create_exercise_log(
    db: Session, user_id: int, activity: str, minutes: int, calories: int, day: date
) -> models.ExerciseLog:
    entry = models.ExerciseLog(
        user_id=user_id, activity=activity, minutes=minutes, calories=calories, date=day
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def list_exercise_logs(db: Session, user_id: int, day: date) -> list[models.ExerciseLog]:
    return (
        db.query(models.ExerciseLog)
        .filter(models.ExerciseLog.user_id == user_id, models.ExerciseLog.date == day)
        .order_by(models.ExerciseLog.created_at)
        .all()
    )


def get_exercise_log(db: Session, user_id: int, log_id: int) -> models.ExerciseLog | None:
    return (
        db.query(models.ExerciseLog)
        .filter(models.ExerciseLog.id == log_id, models.ExerciseLog.user_id == user_id)
        .first()
    )


def delete_exercise_log(db: Session, entry: models.ExerciseLog) -> None:
    db.delete(entry)
    db.commit()


def total_burned(db: Session, user_id: int, day: date) -> int:
    total = (
        db.query(func.coalesce(func.sum(models.ExerciseLog.calories), 0))
        .filter(models.ExerciseLog.user_id == user_id, models.ExerciseLog.date == day)
        .scalar()
    )
    return int(total)


# ---------- Coach chat history ----------

def recent_chat(db: Session, user_id: int, limit: int = 6) -> list[models.ChatMessage]:
    rows = (
        db.query(models.ChatMessage)
        .filter(models.ChatMessage.user_id == user_id)
        .order_by(models.ChatMessage.id.desc())
        .limit(limit)
        .all()
    )
    return list(reversed(rows))  # oldest first


def save_chat_pair(db: Session, user_id: int, question: str, reply: str) -> None:
    db.add(models.ChatMessage(user_id=user_id, role="user", text=question))
    db.add(models.ChatMessage(user_id=user_id, role="coach", text=reply))
    db.commit()


def clear_chat(db: Session, user_id: int) -> None:
    db.query(models.ChatMessage).filter(models.ChatMessage.user_id == user_id).delete()
    db.commit()