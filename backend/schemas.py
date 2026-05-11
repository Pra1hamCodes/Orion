from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, List


class SignupRequest(BaseModel):
    username: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: str


class TokenResponse(BaseModel):
    token: str
    user: UserResponse


class PredictRequest(BaseModel):
    claim: str
    model: str = "m4"


class ModelVote(BaseModel):
    model: str
    verdict: str
    confidence: float


class PredictResponse(BaseModel):
    verdict: str
    confidence: float
    class_probabilities: Dict[str, float]
    model_votes: List[ModelVote]
    processing_time_ms: int
    claim_id: Optional[int] = None


class DatasetRow(BaseModel):
    id: int
    claim: str
    verdict: str
    speaker: str
    date: str
    url: str
    subject: str


class DatasetPage(BaseModel):
    items: List[dict]
    total: int
    page: int
    limit: int
    pages: int
