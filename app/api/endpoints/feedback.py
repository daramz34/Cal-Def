from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.core.config import settings
from app.core.limiter import limiter
from app.core.security import get_current_user
from app.database import get_db

router = APIRouter(prefix="/feedback", tags=["feedback"])


@router.post("", response_model=schemas.FeedbackOut, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/hour")
def send_feedback(
    request: Request,
    data: schemas.FeedbackCreate,
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return crud.create_feedback(db, user.id, data)


@router.get("", response_model=list[schemas.FeedbackOut])
def read_feedback(
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Admin only: reads the 100 most recent feedback entries
    if not settings.ADMIN_EMAIL or user.email.lower() != settings.ADMIN_EMAIL.lower():
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not allowed")
    return crud.list_feedback(db)