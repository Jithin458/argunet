from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from datetime import datetime

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/debates", tags=["Debates"])


# -------------------------
# CREATE DEBATE
# -------------------------

@router.post("/", response_model=schemas.DebateResponse)
def create_debate(debate: schemas.DebateCreate, db: Session = Depends(get_db)):

    # Validate user exists (FK validation at app level)
    user = db.query(models.User).filter(models.User.user_id == debate.created_by).first()
    if not user:
        raise HTTPException(status_code=404, detail="Creator user not found")

    # Optional: Validate time logic at app level (DB also checks)
    if debate.start_time >= debate.end_time:
        raise HTTPException(status_code=400, detail="start_time must be before end_time")

    db_debate = models.Debate(
        title=debate.title,
        description=debate.description,
        created_by=debate.created_by,
        start_time=debate.start_time,
        end_time=debate.end_time
    )

    db.add(db_debate)

    try:
        db.commit()
        db.refresh(db_debate)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Database constraint error")

    return db_debate


# -------------------------
# LIST DEBATES
# -------------------------

@router.get("/")
def get_debates(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    debates = db.query(models.Debate).offset(skip).limit(limit).all()
    return debates

@router.put("/{debate_id}/close")
def close_debate(debate_id: int, db: Session = Depends(get_db)):

    debate = db.query(models.Debate).filter(
        models.Debate.debate_id == debate_id
    ).first()

    if not debate:
        raise HTTPException(status_code=404, detail="Debate not found")

    if debate.status.value == "CLOSED":
        raise HTTPException(status_code=400, detail="Debate already closed")

    debate.status = models.DebateStatus.CLOSED

    db.commit()
    db.refresh(debate)

    return {"message": "Debate closed successfully"}
