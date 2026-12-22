from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.core.security import get_current_user
from app.database import get_db

router = APIRouter(prefix="/weights", tags=["weights"])


@router.post("", response_model=schemas.WeightOut, status_code=status.HTTP_201_CREATED)
def log_weight(
    data: schemas.WeightCreate,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # One day of slack, so users ahead of the server's clock (timezones) can still log "today"
    if data.date and data.date > date.today() + timedelta(days=1):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Date can't be in the future")
    return crud.upsert_weight(db, user, data)


@router.get("", response_model=list[schemas.WeightOut])
def list_weights(
    days: int = Query(365, ge=7, le=3650),
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return crud.list_weights(db, user.id, date.today() - timedelta(days=days))


@router.delete("/{weight_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_weight(
    weight_id: int,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = crud.get_weight(db, user.id, weight_id)
    if entry is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Entry not found")
    crud.delete_weight(db, entry)