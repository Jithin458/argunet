from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/arguments", tags=["Arguments"])


# -------------------------
# CREATE ARGUMENT
# -------------------------

@router.post("/", response_model=schemas.ArgumentResponse)
def create_argument(argument: schemas.ArgumentCreate, db: Session = Depends(get_db)):

    # Check debate exists
    debate = db.query(models.Debate).filter(
        models.Debate.debate_id == argument.debate_id
    ).first()

    if not debate:
        raise HTTPException(status_code=404, detail="Debate not found")

    # Optional: Only allow arguments if debate is OPEN
    if debate.status.value == "CLOSED":
        raise HTTPException(status_code=400, detail="Debate is closed")

    # Check user exists
    user = db.query(models.User).filter(
        models.User.user_id == argument.user_id
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db_argument = models.Argument(
        debate_id=argument.debate_id,
        user_id=argument.user_id,
        stance=argument.stance,
        content=argument.content
    )

    db.add(db_argument)

    try:
        db.commit()
        db.refresh(db_argument)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Database constraint error")

    return db_argument


# -------------------------
# LIST ARGUMENTS
# -------------------------

@router.get("/", response_model=list[schemas.ArgumentResponse])
def get_arguments(db: Session = Depends(get_db)):
    return db.query(models.Argument).all()
