from fastapi import APIRouter

from app.api.endpoints import ai, auth, exercise, meals, weights, feedback, profile

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(profile.router)
api_router.include_router(meals.router)
api_router.include_router(exercise.router)
api_router.include_router(ai.router)
api_router.include_router(feedback.router)
api_router.include_router(weights.router)