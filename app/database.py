import os

from dotenv import load_dotenv
from sqlalchemy import inspect, text
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker


load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./restaurant_review.db",
)

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def add_missing_sqlite_columns():
    if not DATABASE_URL.startswith("sqlite"):
        return

    inspector = inspect(engine)
    table_names = inspector.get_table_names()

    if "restaurants" in table_names:
        restaurant_columns = [
            column["name"] for column in inspector.get_columns("restaurants")
        ]

        with engine.begin() as connection:
            if "city" not in restaurant_columns:
                connection.execute(
                    text(
                        "ALTER TABLE restaurants "
                        "ADD COLUMN city VARCHAR(80) NOT NULL DEFAULT 'Unknown'"
                    )
                )
            if "phone" not in restaurant_columns:
                connection.execute(
                    text("ALTER TABLE restaurants ADD COLUMN phone VARCHAR(30)")
                )
            if "website" not in restaurant_columns:
                connection.execute(
                    text("ALTER TABLE restaurants ADD COLUMN website VARCHAR(255)")
                )
            if "image_url" not in restaurant_columns:
                connection.execute(
                    text("ALTER TABLE restaurants ADD COLUMN image_url VARCHAR(255)")
                )
            if "latitude" not in restaurant_columns:
                connection.execute(
                    text("ALTER TABLE restaurants ADD COLUMN latitude FLOAT")
                )
            if "longitude" not in restaurant_columns:
                connection.execute(
                    text("ALTER TABLE restaurants ADD COLUMN longitude FLOAT")
                )
            if "price_level" not in restaurant_columns:
                connection.execute(
                    text(
                        "ALTER TABLE restaurants "
                        "ADD COLUMN price_level INTEGER NOT NULL DEFAULT 3"
                    )
                )
            connection.execute(
                text(
                    "CREATE INDEX IF NOT EXISTS ix_restaurants_city ON restaurants (city)"
                )
            )

    if "users" not in table_names:
        return

    user_columns = [column["name"] for column in inspector.get_columns("users")]
    if "is_admin" not in user_columns:
        with engine.begin() as connection:
            connection.execute(
                text("ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT 0")
            )


def add_missing_sqlite_indexes():
    if not DATABASE_URL.startswith("sqlite"):
        return

    inspector = inspect(engine)
    if "reviews" not in inspector.get_table_names():
        return

    with engine.begin() as connection:
        connection.execute(
            text(
                "CREATE UNIQUE INDEX IF NOT EXISTS "
                "uq_user_restaurant_review "
                "ON reviews (user_id, restaurant_id)"
            )
        )
