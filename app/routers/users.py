from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/users", tags=["Users"])


# -------------------------
# CREATE USER
# -------------------------

@router.post("/", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):

    db_user = models.User(
        name=user.name,
        email=user.email,
        password=user.password, # Plain text password for now based on plan
        region=user.region,
        age_group=user.age_group
    )

    db.add(db_user)

    try:
        db.commit()
        db.refresh(db_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Email already exists")

    return db_user


# -------------------------
# LIST USERS
# -------------------------

@router.get("/", response_model=list[schemas.UserResponse])
def get_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return users


# -------------------------
# LOGIN USER
# -------------------------

@router.post("/login", response_model=schemas.UserResponse)
def login_user(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == credentials.email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Simple plain-text check for now
    if user.password != credentials.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    return user
