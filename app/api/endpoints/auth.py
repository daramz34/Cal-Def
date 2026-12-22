from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app import crud, schemas
from app.core.security import create_access_token, verify_password
from app.database import get_db

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def signup(data: schemas.UserCreate, db: Session = Depends(get_db)):
    if crud.get_user_by_email(db, data.email.lower()):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Email already registered")
    return crud.create_user(db, data)


@router.post("/login", response_model=schemas.Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = crud.get_user_by_email(db, form_data.username.lower())
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return schemas.Token(
        access_token=create_access_token(user.id),
        refresh_token=crud.issue_refresh_token(db, user.id),
    )


@router.post("/refresh", response_model=schemas.Token)
def refresh(data: schemas.RefreshRequest, db: Session = Depends(get_db)):
    row = crud.get_valid_refresh_token(db, data.refresh_token)
    if row is None:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Invalid or expired refresh token",
        )
    user_id = row.user_id
    crud.revoke_refresh_token(db, row)  # each refresh token works only once
    return schemas.Token(
        access_token=create_access_token(user_id),
        refresh_token=crud.issue_refresh_token(db, user_id),
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(data: schemas.RefreshRequest, db: Session = Depends(get_db)):
    row = crud.get_valid_refresh_token(db, data.refresh_token)
    if row:
        crud.revoke_refresh_token(db, row)