from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app import models, schemas
from sqlalchemy.exc import IntegrityError, OperationalError
router = APIRouter(prefix="/votes", tags=["Votes"])


# -------------------------
# VOTE ON ARGUMENT
# -------------------------

@router.post("/argument")
def vote_argument(vote: schemas.ArgumentVoteCreate, db: Session = Depends(get_db)):

    # Check argument exists
    argument = db.query(models.Argument).filter(
        models.Argument.argument_id == vote.argument_id
    ).first()

    if not argument:
        raise HTTPException(status_code=404, detail="Argument not found")

    # Check user exists
    user = db.query(models.User).filter(
        models.User.user_id == vote.user_id
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Prevent self-voting
    if argument.user_id == vote.user_id:
        raise HTTPException(status_code=400, detail="Cannot vote on your own argument")

    db_vote = models.ArgumentVote(
        argument_id=vote.argument_id,
        user_id=vote.user_id,
        vote_type=vote.vote_type
    )

    db.add(db_vote)

    try:
        db.commit()
    except IntegrityError:
     db.rollback()
     raise HTTPException(status_code=400, detail="Already voted")

    except OperationalError as e:
     db.rollback()
     raise HTTPException(status_code=400, detail=str(e.orig))

    return {"message": "Vote recorded"}
    

# -------------------------
# VOTE ON DEBATE
# -------------------------

@router.post("/debate")
def vote_debate(vote: schemas.DebateVoteCreate, db: Session = Depends(get_db)):

    # Check debate exists
    debate = db.query(models.Debate).filter(
        models.Debate.debate_id == vote.debate_id
    ).first()

    if not debate:
        raise HTTPException(status_code=404, detail="Debate not found")

    # Check user exists
    user = db.query(models.User).filter(
        models.User.user_id == vote.user_id
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Prevent self-voting
    if debate.created_by == vote.user_id:
        raise HTTPException(status_code=400, detail="Cannot vote on your own debate")

    db_vote = models.DebateVote(
        debate_id=vote.debate_id,
        user_id=vote.user_id,
        vote_choice=vote.vote_choice
    )

    db.add(db_vote)

    
    try:
        db.commit()
    except IntegrityError:
     db.rollback()
     raise HTTPException(status_code=400, detail="Already voted")

    except OperationalError as e:
     db.rollback()
     raise HTTPException(status_code=400, detail=str(e.orig))

    return {"message": "Vote recorded"}
    