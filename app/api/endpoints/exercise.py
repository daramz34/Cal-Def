from fastapi import APIRouter, Depends, Query

from app import calculator, models, schemas
from app.core.dependencies import get_current_profile

router = APIRouter(prefix="/exercise", tags=["exercise"])


@router.get("/burn", response_model=schemas.ExerciseOut)
def burn(
    calories: int = Query(gt=0, le=5000),
    profile: models.Profile = Depends(get_current_profile),
):
    return schemas.ExerciseOut(
        calories_to_burn=calories,
        weight_kg=profile.weight_kg,
        minutes=calculator.calories_to_minutes(calories, profile.weight_kg),
    )

from datetime import date as date_type
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app import calculator, crud, models, schemas, services
from app.core.security import get_current_user
from app.database import get_db
from app.core.dependencies import get_current_profile

router = APIRouter(prefix="/exercise", tags=["exercise"])


@router.get("/burn", response_model=schemas.ExerciseOut)
def burn(
    calories: int = Query(gt=0, le=5000),
    profile: models.Profile = Depends(get_current_profile),
):
    return schemas.ExerciseOut(
        calories_to_burn=calories,
        weight_kg=profile.weight_kg,
        minutes=calculator.calories_to_minutes(calories, profile.weight_kg),
    )


@router.get("/activities", response_model=list[schemas.ActivityOut])
def activities(user: models.User = Depends(get_current_user)):
    return [
        schemas.ActivityOut(key=key, label=label)
        for key, (label, _met) in calculator.ACTIVITIES.items()
    ]


@router.post("/log", response_model=schemas.ExerciseLogOut, status_code=status.HTTP_201_CREATED)
def log_workout(
    data: schemas.ExerciseLogCreate,
    user: models.User = Depends(get_current_user),
    profile: models.Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
):
    if data.activity not in calculator.ACTIVITIES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Unknown activity")
    calories = calculator.calories_burned(data.activity, data.minutes, profile.weight_kg)
    entry = crud.create_exercise_log(
        db, user.id, data.activity, data.minutes, calories, data.date or date_type.today()
    )
    return services.workout_out(entry)


@router.get("/log", response_model=list[schemas.ExerciseLogOut])
def list_workouts(
    day: Optional[date_type] = None,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entries = crud.list_exercise_logs(db, user.id, day or date_type.today())
    return [services.workout_out(e) for e in entries]


@router.delete("/log/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_workout(
    log_id: int,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = crud.get_exercise_log(db, user.id, log_id)
    if entry is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Workout not found")
    crud.delete_exercise_log(db, entry)