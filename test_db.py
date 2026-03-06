import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    print("Users:")
    users = conn.execute(text("SELECT user_id, name FROM users")).fetchall()
    for u in users:
        print(u)
        
    print("\nArguments:")
    args = conn.execute(text("SELECT argument_id, debate_id, user_id FROM arguments")).fetchall()
    for a in args:
        print(a)

    print("\nArgument Votes:")
    votes = conn.execute(text("SELECT vote_id, argument_id, user_id, vote_type FROM argument_votes")).fetchall()
    for v in votes:
        print(v)
