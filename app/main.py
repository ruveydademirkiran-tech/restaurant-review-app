import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import (
    Base,
    add_missing_sqlite_columns,
    add_missing_sqlite_indexes,
    engine,
)
from app import models
from app.routers import favorites, restaurants, reviews, users


load_dotenv()


def get_cors_origins() -> list[str]:
    origins = os.getenv(
        "CORS_ORIGINS",
        (
            "http://localhost:3000,"
            "http://localhost:3001,"
            "http://localhost:3002,"
            "http://127.0.0.1:3000,"
            "http://127.0.0.1:3001,"
            "http://127.0.0.1:3002"
        ),
    )
    return [origin.strip() for origin in origins.split(",") if origin.strip()]


Base.metadata.create_all(bind=engine)
add_missing_sqlite_columns()
add_missing_sqlite_indexes()
Path("uploads").mkdir(exist_ok=True)

app = FastAPI(
    title="Restaurant Review API",
    description=(
        "A beginner-friendly FastAPI backend for restaurants and reviews. "
        "Register, login, create restaurants, and add 1-5 star reviews."
    ),
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(users.router)
app.include_router(restaurants.router)
app.include_router(reviews.router)
app.include_router(favorites.router)


@app.get("/")
def root():
    return {"message": "Restaurant Review API is running"}
