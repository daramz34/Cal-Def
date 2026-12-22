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