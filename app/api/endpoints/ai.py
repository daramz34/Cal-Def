from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import ai_service, crud, models, schemas, services
from app.core.security import get_current_user
from app.database import get_db
from app.core.dependencies import get_current_profile
from fastapi import Request
from app.core.limiter import limiter

router = APIRouter(prefix="/ai", tags=["ai"])



@router.post("/estimate-meal", response_model=schemas.EstimateOut)
@limiter.limit("10/minute")
def estimate_meal(
    request: Request,
    data: schemas.EstimateRequest,
    user: models.User = Depends(get_current_user),
):
    try:
        return ai_service.estimate_meal(data.description)
    except ai_service.AIServiceError as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, str(exc))


@router.post("/chat", response_model=schemas.ChatOut)
def chat(
    data: schemas.ChatRequest,
    user: models.User = Depends(get_current_user),
    profile: models.Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
):
    target = services.build_plan(profile).daily_target
    eaten = crud.total_calories(db, user.id, date.today())

    try:
        reply = ai_service.chat(data.message, target, eaten)
    except ai_service.AIServiceError as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, str(exc))

    return schemas.ChatOut(reply=reply)