from datetime import date as date_type, datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---------- Users / Auth ----------

class UserCreate(BaseModel):
    full_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str

# ---------- Profile ----------

class ProfileCreate(BaseModel):
    weight_kg: float = Field(gt=0, le=500)
    height_cm: float = Field(gt=0, le=300)
    age: int = Field(ge=18, le=100)
    sex: Literal["male", "female"]
    activity_level: Literal["sedentary", "light", "moderate", "very_active"]
    deficit: int = Field(default=500, ge=0, le=1000)


class ProfileOut(ProfileCreate):
    id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)


class TargetOut(BaseModel):
    bmr: int
    tdee: int
    deficit: int
    daily_target: int


# ---------- Meals ----------

class MealCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    calories: int = Field(gt=0, le=10000)
    date: Optional[date_type] = None  # None = today


class MealOut(BaseModel):
    id: int
    name: str
    calories: int
    date: date_type
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DailySummary(BaseModel):
    date: date_type
    calories_eaten: int
    daily_target: int
    remaining: int
    meals: list[MealOut]


# ---------- Exercise ----------

class ExerciseOut(BaseModel):
    calories_to_burn: int
    weight_kg: float
    minutes: dict[str, int]



# ---------- AI ----------

class EstimateRequest(BaseModel):
    description: str = Field(min_length=3, max_length=500)


class FoodItem(BaseModel):
    name: str
    portion: str
    calories: int


class GeminiEstimate(BaseModel):
    """What Gemini returns. Kept plain on purpose."""
    items: list[FoodItem]
    note: str


class EstimateOut(BaseModel):
    """What your API returns to the user."""
    items: list[FoodItem]
    total_calories: int
    note: str = ""

class ChatRequest(BaseModel):
    message: str = Field(min_length=2, max_length=500)
    day: Optional[date_type] = None  # the user's local date; None = server's today

class ChatMessageOut(BaseModel):
    id: int
    role: str
    text: str

    model_config = ConfigDict(from_attributes=True)
    
class ChatOut(BaseModel):
    reply: str



# ---------- Feedback ----------

class FeedbackCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    message: Optional[str] = Field(default=None, max_length=1000)
    page: Optional[str] = Field(default=None, max_length=100)


class FeedbackOut(BaseModel):
    id: int
    user_id: Optional[int]
    rating: int
    message: Optional[str]
    page: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------- Weight log ----------

class WeightCreate(BaseModel):
    weight_kg: float = Field(gt=20, le=500)
    date: Optional[date_type] = None  # None = today


class WeightOut(BaseModel):
    id: int
    weight_kg: float
    date: date_type

    model_config = ConfigDict(from_attributes=True)

# ---------- Workouts ----------

class ActivityOut(BaseModel):
    key: str
    label: str


class ExerciseLogCreate(BaseModel):
    activity: str = Field(min_length=1, max_length=50)
    minutes: int = Field(gt=0, le=600)
    date: Optional[date_type] = None  # None = today


class ExerciseLogOut(BaseModel):
    id: int
    activity: str
    label: str
    minutes: int
    calories: int
    date: date_type


class DailySummary(BaseModel):
    date: date_type
    calories_eaten: int
    calories_burned: int = 0
    daily_target: int
    remaining: int
    meals: list[MealOut]
    workouts: list[ExerciseLogOut] = []