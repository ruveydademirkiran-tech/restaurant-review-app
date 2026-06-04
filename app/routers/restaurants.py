from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.auth import get_current_admin, get_current_user
from app.database import get_db
from app.models import Restaurant, Review, User
from app.schemas import (
    RestaurantCreate,
    RestaurantDetail,
    RestaurantRead,
    RestaurantUpdate,
)


router = APIRouter(prefix="/restaurants", tags=["restaurants"])

ALLOWED_IMAGE_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
}
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_UPLOAD_SIZE = 2 * 1024 * 1024


def restaurant_with_stats(row):
    restaurant, average_rating, review_count = row
    return {
        "id": restaurant.id,
        "name": restaurant.name,
        "description": restaurant.description,
        "city": restaurant.city,
        "address": restaurant.address,
        "phone": restaurant.phone,
        "website": restaurant.website,
        "image_url": restaurant.image_url,
        "latitude": restaurant.latitude,
        "longitude": restaurant.longitude,
        "price_level": restaurant.price_level,
        "cuisine_type": restaurant.cuisine_type,
        "average_rating": round(float(average_rating or 0), 2),
        "review_count": int(review_count or 0),
    }


@router.get(
    "",
    response_model=list[RestaurantRead],
    summary="List restaurants",
    description=(
        "Returns restaurants with optional filters. "
        "Use search for restaurant name, city for city, cuisine_type for food type, "
        "min_rating for minimum average score, and sort_by for ordering."
    ),
)
def list_restaurants(
    search: str | None = Query(
        default=None,
        description="Search restaurant names. Example: kebab",
    ),
    city: str | None = Query(
        default=None,
        description="Filter by city. Example: Istanbul",
    ),
    cuisine_type: str | None = Query(
        default=None,
        description="Filter by cuisine type. Example: Turkish",
    ),
    min_rating: float | None = Query(
        default=None,
        ge=1,
        le=5,
        description="Show restaurants with at least this average rating.",
    ),
    sort_by: str | None = Query(
        default=None,
        pattern="^(rating|review_count|newest)$",
        description="Sort results by rating, review_count, or newest.",
    ),
    db: Session = Depends(get_db),
):
    average_rating = func.avg(Review.rating)
    review_count = func.count(Review.id)

    query = (
        select(
            Restaurant,
            average_rating.label("average_rating"),
            review_count.label("review_count"),
        )
        .outerjoin(Review, Review.restaurant_id == Restaurant.id)
        .group_by(Restaurant.id)
    )

    if search:
        query = query.where(Restaurant.name.ilike(f"%{search}%"))
    if city:
        query = query.where(Restaurant.city.ilike(city))
    if cuisine_type:
        query = query.where(Restaurant.cuisine_type.ilike(cuisine_type))
    if min_rating is not None:
        query = query.having(func.coalesce(average_rating, 0) >= min_rating)

    if sort_by == "rating":
        query = query.order_by(average_rating.desc(), Restaurant.id.desc())
    elif sort_by == "review_count":
        query = query.order_by(review_count.desc(), Restaurant.id.desc())
    elif sort_by == "newest":
        query = query.order_by(Restaurant.id.desc())
    else:
        query = query.order_by(Restaurant.id)

    rows = db.execute(query).all()
    return [restaurant_with_stats(row) for row in rows]


@router.get(
    "/{id}",
    response_model=RestaurantDetail,
    summary="Get one restaurant",
    description=(
        "Returns one restaurant by ID. The response includes average_rating, "
        "review_count, and the last 5 reviews."
    ),
)
def get_restaurant(id: int, db: Session = Depends(get_db)):
    row = db.execute(
        select(
            Restaurant,
            func.avg(Review.rating).label("average_rating"),
            func.count(Review.id).label("review_count"),
        )
        .outerjoin(Review, Review.restaurant_id == Restaurant.id)
        .where(Restaurant.id == id)
        .group_by(Restaurant.id)
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    restaurant_data = restaurant_with_stats(row)
    recent_reviews = db.scalars(
        select(Review)
        .where(Review.restaurant_id == id)
        .order_by(Review.id.desc())
        .limit(5)
    ).all()
    restaurant_data["recent_reviews"] = recent_reviews
    return restaurant_data


@router.post(
    "",
    response_model=RestaurantRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create restaurant",
    description="Creates a new restaurant. Login is required.",
)
def create_restaurant(
    restaurant_data: RestaurantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    restaurant = Restaurant(**restaurant_data.model_dump())
    db.add(restaurant)
    db.commit()
    db.refresh(restaurant)
    return {
        **restaurant_data.model_dump(),
        "id": restaurant.id,
        "average_rating": 0,
        "review_count": 0,
    }


@router.put(
    "/{restaurant_id}",
    response_model=RestaurantRead,
    summary="Update restaurant",
    description="Updates restaurant information. Login is required.",
)
def update_restaurant(
    restaurant_id: int,
    restaurant_data: RestaurantUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    restaurant = db.get(Restaurant, restaurant_id)
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    for field, value in restaurant_data.model_dump(exclude_unset=True).items():
        setattr(restaurant, field, value)

    db.commit()
    db.refresh(restaurant)
    return {
        "id": restaurant.id,
        "name": restaurant.name,
        "description": restaurant.description,
        "city": restaurant.city,
        "address": restaurant.address,
        "phone": restaurant.phone,
        "website": restaurant.website,
        "image_url": restaurant.image_url,
        "latitude": restaurant.latitude,
        "longitude": restaurant.longitude,
        "price_level": restaurant.price_level,
        "cuisine_type": restaurant.cuisine_type,
        "average_rating": 0,
        "review_count": 0,
    }


@router.post(
    "/{restaurant_id}/image",
    response_model=RestaurantRead,
    summary="Upload restaurant image",
    description="Uploads a restaurant photo. Login is required.",
)
def upload_restaurant_image(
    restaurant_id: int,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    restaurant = db.get(Restaurant, restaurant_id)
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    if image.content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WEBP, or GIF image files are allowed",
        )

    extension = Path(image.filename or "").suffix.lower()
    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WEBP, or GIF image files are allowed",
        )

    contents = image.file.read()
    if len(contents) > MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image file is too large. Maximum size is 2 MB",
        )

    uploads_dir = Path("uploads")
    uploads_dir.mkdir(exist_ok=True)
    file_name = f"restaurant-{restaurant_id}-{uuid4().hex}{extension}"
    file_path = uploads_dir / file_name

    with file_path.open("wb") as output:
        output.write(contents)

    restaurant.image_url = f"/uploads/{file_name}"
    db.commit()
    db.refresh(restaurant)

    return {
        "id": restaurant.id,
        "name": restaurant.name,
        "description": restaurant.description,
        "city": restaurant.city,
        "address": restaurant.address,
        "phone": restaurant.phone,
        "website": restaurant.website,
        "image_url": restaurant.image_url,
        "latitude": restaurant.latitude,
        "longitude": restaurant.longitude,
        "price_level": restaurant.price_level,
        "cuisine_type": restaurant.cuisine_type,
        "average_rating": 0,
        "review_count": 0,
    }


@router.delete(
    "/{restaurant_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete restaurant",
    description="Deletes a restaurant and its reviews. Login is required.",
)
def delete_restaurant(
    restaurant_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    restaurant = db.get(Restaurant, restaurant_id)
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    db.delete(restaurant)
    db.commit()
    return None
