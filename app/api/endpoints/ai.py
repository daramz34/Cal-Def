from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app import ai_service, crud, models, schemas, services
from app.core.limiter import limiter
from app.core.security import get_current_user
from app.database import get_db
from app.core.dependencies import get_current_profile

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
@limiter.limit("10/minute")
def chat(
    request: Request,
    data: schemas.ChatRequest,
    user: models.User = Depends(get_current_user),
    profile: models.Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
):
    day = data.day or date.today()
    target = services.build_plan(profile).daily_target
    eaten = crud.total_calories(db, user.id, day)
    burned = crud.total_burned(db, user.id, day)
    history = crud.recent_chat(db, user.id)

    try:
        reply = ai_service.chat(data.message, target, eaten, burned, history)
    except ai_service.AIServiceError as exc:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, str(exc))

    crud.save_chat_pair(db, user.id, data.message, reply)
    return schemas.ChatOut(reply=reply)


@router.get("/chat/history", response_model=list[schemas.ChatMessageOut])
def chat_history(
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return crud.recent_chat(db, user.id, limit=50)


@router.delete("/chat/history", status_code=status.HTTP_204_NO_CONTENT)
def clear_chat_history(
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    crud.clear_chat(db, user.id)