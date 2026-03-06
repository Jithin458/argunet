from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional
import enum


# -------------------------
# ENUMS (match models)
# -------------------------

class AgeGroup(str, enum.Enum):
    A1 = "18-25"
    A2 = "26-35"
    A3 = "36-50"
    A4 = "50+"


class DebateStatus(str, enum.Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"


class Stance(str, enum.Enum):
    FOR = "FOR"
    AGAINST = "AGAINST"
    NEUTRAL = "NEUTRAL"


class VoteType(str, enum.Enum):
    UP = "UP"
    DOWN = "DOWN"


class DebateVoteChoice(str, enum.Enum):
    FOR = "FOR"
    AGAINST = "AGAINST"


# -------------------------
# USER SCHEMAS
# -------------------------

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    region: str
    age_group: AgeGroup


class UserResponse(BaseModel):
    user_id: int
    name: str
    email: EmailStr
    region: str
    age_group: AgeGroup
    created_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str


# -------------------------
# DEBATE SCHEMAS
# -------------------------

class DebateCreate(BaseModel):
    title: str
    description: str
    created_by: int
    start_time: datetime
    end_time: datetime


class DebateResponse(BaseModel):
    debate_id: int
    title: str
    description: str
    created_by: int
    start_time: datetime
    end_time: datetime
    status: DebateStatus
    created_at: datetime

    class Config:
        from_attributes = True


# -------------------------
# ARGUMENT SCHEMAS
# -------------------------

class ArgumentCreate(BaseModel):
    debate_id: int
    user_id: int
    stance: Stance
    content: str


class ArgumentResponse(BaseModel):
    argument_id: int
    debate_id: int
    user_id: int
    stance: Stance
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


# -------------------------
# VOTE SCHEMAS
# -------------------------

class ArgumentVoteCreate(BaseModel):
    argument_id: int
    user_id: int
    vote_type: VoteType


class DebateVoteCreate(BaseModel):
    debate_id: int
    user_id: int
    vote_choice: DebateVoteChoice
