from fastapi import Depends, HTTPException, status

from app import models
from app.core.security import get_current_user


def get_current_profile(
    user: models.User = Depends(get_current_user),
) -> models.Profile:
    if user.profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Set up your profile first (PUT /profile)",
        )
    return user.profile