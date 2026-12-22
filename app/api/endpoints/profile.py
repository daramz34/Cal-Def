from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import crud, models, schemas, services
from app.core.security import get_current_user
from app.database import get_db
from app.core.dependencies import get_current_profile

router = APIRouter(prefix="/profile", tags=["profile"])


@router.put("", response_model=schemas.ProfileOut)
def save_profile(
    data: schemas.ProfileCreate,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return crud.upsert_profile(db, user, data)


@router.get("", response_model=schemas.ProfileOut)
def read_profile(profile: models.Profile = Depends(get_current_profile)):
    return profile


@router.get("/target", response_model=schemas.TargetOut)
def read_target(profile: models.Profile = Depends(get_current_profile)):
    return services.build_plan(profile)