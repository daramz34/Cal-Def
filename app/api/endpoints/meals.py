from datetime import date as date_type
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import crud, models, schemas, services
from app.core.security import get_current_user
from app.database import get_db
from app.core.dependencies import get_current_profile

router = APIRouter(prefix="/meals", tags=["meals"])


@router.post("", response_model=schemas.MealOut, status_code=status.HTTP_201_CREATED)
def add_meal(
    data: schemas.MealCreate,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return crud.create_meal(db, user.id, data)


@router.get("", response_model=list[schemas.MealOut])
def list_meals(
    day: Optional[date_type] = None,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return crud.get_meals_by_date(db, user.id, day or date_type.today())


@router.get("/summary", response_model=schemas.DailySummary)
def daily_summary(
    day: Optional[date_type] = None,
    user: models.User = Depends(get_current_user),
    profile: models.Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
):
    day = day or date_type.today()
    target = services.build_plan(profile).daily_target
    eaten = crud.total_calories(db, user.id, day)
    burned = crud.total_burned(db, user.id, day)

    return schemas.DailySummary(
        date=day,
        calories_eaten=eaten,
        calories_burned=burned,
        daily_target=target,
        remaining=target - eaten + burned,
        meals=crud.get_meals_by_date(db, user.id, day),
        workouts=[services.workout_out(w) for w in crud.list_exercise_logs(db, user.id, day)],
    )


@router.delete("/{meal_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_meal(
    meal_id: int,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    meal = crud.get_meal(db, user.id, meal_id)
    if meal is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Meal not found")
    crud.delete_meal(db, meal)