from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import get_db

router = APIRouter(prefix="/analytics", tags=["Analytics"])


# -------------------------
# DEBATE RESULTS (VIEW)
# -------------------------

@router.get("/debate-results")
def get_debate_results(db: Session = Depends(get_db)):

    result = db.execute(text("SELECT * FROM debate_results"))
    rows = result.mappings().all()

    return rows


# -------------------------
# ARGUMENT SCORES (VIEW)
# -------------------------

@router.get("/argument-scores")
def get_argument_scores(db: Session = Depends(get_db)):

    result = db.execute(text("SELECT * FROM argument_scores"))
    rows = result.mappings().all()

    return rows


# -------------------------
# REGION-BASED VOTE BREAKDOWN
# -------------------------

@router.get("/regional-debate-breakdown")
def regional_breakdown(db: Session = Depends(get_db)):

    query = """
    SELECT u.region,
           dv.vote_choice,
           COUNT(*) AS total_votes
    FROM debate_votes dv
    JOIN users u ON dv.user_id = u.user_id
    GROUP BY u.region, dv.vote_choice
    """

    result = db.execute(text(query))
    rows = result.mappings().all()

    return rows
@router.get("/user-reputation")
def user_reputation(db: Session = Depends(get_db)):

    query = """
    SELECT u.user_id,
           u.name,
           COALESCE(SUM(
               CASE 
                   WHEN av.vote_type='UP' THEN 1
                   WHEN av.vote_type='DOWN' THEN -1
               END
           ), 0) AS reputation
    FROM users u
    LEFT JOIN arguments a ON u.user_id = a.user_id
    LEFT JOIN argument_votes av ON a.argument_id = av.argument_id
    GROUP BY u.user_id, u.name
    """

    result = db.execute(text(query))
    return result.mappings().all()
@router.get("/top-arguments-per-debate")
def top_arguments_per_debate(db: Session = Depends(get_db)):

    query = """
    SELECT * FROM (
        SELECT a.argument_id,
               a.debate_id,
               a.content,
               COALESCE(SUM(
                   CASE 
                       WHEN av.vote_type='UP' THEN 1
                       WHEN av.vote_type='DOWN' THEN -1
                   END
               ), 0) AS score,
               ROW_NUMBER() OVER (
                   PARTITION BY a.debate_id 
                   ORDER BY COALESCE(SUM(
                       CASE 
                           WHEN av.vote_type='UP' THEN 1
                           WHEN av.vote_type='DOWN' THEN -1
                       END
                   ), 0) DESC
               ) AS rank_position
        FROM arguments a
        LEFT JOIN argument_votes av ON a.argument_id = av.argument_id
        GROUP BY a.argument_id
    ) ranked
    WHERE rank_position <= 3;
    """

    result = db.execute(text(query))
    return result.mappings().all()

# -------------------------
# PERSONALIZED ANALYTICS (USER'S DEBATES)
# -------------------------

@router.get("/user/{user_id}/debate-votes")
def user_debate_votes(user_id: int, db: Session = Depends(get_db)):
    query = """
    SELECT d.title,
           CAST(COALESCE(SUM(CASE WHEN dv.vote_choice='FOR' THEN 1 ELSE 0 END), 0) AS SIGNED) as total_for,
           CAST(COALESCE(SUM(CASE WHEN dv.vote_choice='AGAINST' THEN 1 ELSE 0 END), 0) AS SIGNED) as total_against
    FROM debates d
    LEFT JOIN debate_votes dv ON d.debate_id = dv.debate_id
    WHERE d.created_by = :user_id
    GROUP BY d.title
    """
    
    # Use params dictionary for bind parameters in SQLAlchemy text()
    result = db.execute(text(query), {"user_id": user_id})
    return result.mappings().all()

@router.get("/user/{user_id}/voter-regions")
def user_voter_regions(user_id: int, db: Session = Depends(get_db)):
    query = """
    SELECT voter.region, CAST(COUNT(*) AS SIGNED) as total_votes
    FROM debates d
    JOIN debate_votes dv ON d.debate_id = dv.debate_id
    JOIN users voter ON dv.user_id = voter.user_id
    WHERE d.created_by = :user_id
    GROUP BY voter.region
    """
    
    # Use params dictionary for bind parameters in SQLAlchemy text()
    result = db.execute(text(query), {"user_id": user_id})
    return result.mappings().all()

@router.get("/user/{user_id}/top-arguments")
def user_top_arguments(user_id: int, db: Session = Depends(get_db)):
    query = """
    SELECT a.argument_id,
           a.debate_id,
           d.title as debate_context,
           a.content,
           CAST(COALESCE(SUM(
               CASE 
                   WHEN av.vote_type='UP' THEN 1
                   WHEN av.vote_type='DOWN' THEN -1
               END
           ), 0) AS SIGNED) AS score
    FROM arguments a
    JOIN debates d ON a.debate_id = d.debate_id
    LEFT JOIN argument_votes av ON a.argument_id = av.argument_id
    WHERE a.user_id = :user_id
    GROUP BY a.argument_id, d.title
    ORDER BY score DESC
    LIMIT 5
    """
    
    result = db.execute(text(query), {"user_id": user_id})
    return result.mappings().all()
