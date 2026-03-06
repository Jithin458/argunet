from sqlalchemy import Column, Integer, String, Enum, Text, ForeignKey, DateTime, TIMESTAMP, Table
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import enum
from sqlalchemy import Enum as SQLEnum

# -------------------------
# ENUMS
# -------------------------

class AgeGroup(enum.Enum):
    A1 = "18-25"
    A2 = "26-35"
    A3 = "36-50"
    A4 = "50+"


class DebateStatus(enum.Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"


class Stance(enum.Enum):
    FOR = "FOR"
    AGAINST = "AGAINST"
    NEUTRAL = "NEUTRAL"


class VoteType(enum.Enum):
    UP = "UP"
    DOWN = "DOWN"


class DebateVoteChoice(enum.Enum):
    FOR = "FOR"
    AGAINST = "AGAINST"


# -------------------------
# ASSOCIATION TABLE
# -------------------------

debate_topics = Table(
    "debate_topics",
    Base.metadata,
    Column("debate_id", Integer, ForeignKey("debates.debate_id", ondelete="CASCADE"), primary_key=True),
    Column("topic_id", Integer, ForeignKey("topics.topic_id", ondelete="CASCADE"), primary_key=True),
)


# -------------------------
# MODELS
# -------------------------

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    password = Column(String(255), nullable=False)
    region = Column(String(100), nullable=False)
    age_group = Column(SQLEnum(AgeGroup, values_callable=lambda obj: [e.value for e in obj]),nullable=False)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    debates = relationship("Debate", back_populates="creator")
    arguments = relationship("Argument", back_populates="author")


class Debate(Base):
    __tablename__ = "debates"

    debate_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    created_by = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"))
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    status = Column(Enum(DebateStatus), default=DebateStatus.OPEN)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    creator = relationship("User", back_populates="debates")
    arguments = relationship("Argument", back_populates="debate")


class Topic(Base):
    __tablename__ = "topics"

    topic_id = Column(Integer, primary_key=True)
    name = Column(String(150), unique=True, nullable=False)


class Argument(Base):
    __tablename__ = "arguments"

    argument_id = Column(Integer, primary_key=True)
    debate_id = Column(Integer, ForeignKey("debates.debate_id", ondelete="CASCADE"))
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"))
    stance = Column(Enum(Stance), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)

    debate = relationship("Debate", back_populates="arguments")
    author = relationship("User", back_populates="arguments")


class ArgumentVote(Base):
    __tablename__ = "argument_votes"

    vote_id = Column(Integer, primary_key=True)
    argument_id = Column(Integer, ForeignKey("arguments.argument_id", ondelete="CASCADE"))
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"))
    vote_type = Column(Enum(VoteType), nullable=False)
    voted_at = Column(TIMESTAMP, default=datetime.utcnow)


class DebateVote(Base):
    __tablename__ = "debate_votes"

    debate_vote_id = Column(Integer, primary_key=True)
    debate_id = Column(Integer, ForeignKey("debates.debate_id", ondelete="CASCADE"))
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"))
    vote_choice = Column(Enum(DebateVoteChoice), nullable=False)
    voted_at = Column(TIMESTAMP, default=datetime.utcnow)
