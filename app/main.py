from fastapi import FastAPI
from app.routers import users
from app.routers import users, debates,arguments,votes,analytics
from fastapi.middleware.cors import CORSMiddleware





app = FastAPI(title="ArguNet")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(users.router)
app.include_router(votes.router)
app.include_router(debates.router)
app.include_router(arguments.router)
app.include_router(analytics.router)


@app.get("/")
def root():
    return {"message": "ArguNet Running"}
