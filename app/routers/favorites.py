from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Favorite, Restaurant, Review, User
from app.schemas import RestaurantRead


router = APIRouter(tags=["favorites"])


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


@router.post(
    "/restaurants/{id}/favorite",
    status_code=status.HTTP_201_CREATED,
    summary="Restorani favorilere ekle",
    description="Giris yapan kullanicinin sectigi restorani favorilerine ekler.",
)
def add_favorite(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    restaurant = db.get(Restaurant, id)
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    existing_favorite = db.scalar(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.restaurant_id == id,
        )
    )
    if existing_favorite:
        return {"message": "Restaurant is already in favorites"}

    favorite = Favorite(user_id=current_user.id, restaurant_id=id)
    db.add(favorite)
    db.commit()
    return {"message": "Restaurant added to favorites"}


@router.delete(
    "/restaurants/{id}/favorite",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Restorani favorilerden kaldir",
    description="Giris yapan kullanicinin favorilerinden secilen restorani kaldirir.",
)
def remove_favorite(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    favorite = db.scalar(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.restaurant_id == id,
        )
    )
    if favorite is None:
        raise HTTPException(status_code=404, detail="Favorite not found")

    db.delete(favorite)
    db.commit()
    return None


@router.get(
    "/me/favorites",
    response_model=list[RestaurantRead],
    summary="Favori restoranlarimi listele",
    description="Giris yapan kullanicinin favoriye ekledigi restoranlari listeler.",
)
def list_my_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = db.execute(
        select(
            Restaurant,
            func.avg(Review.rating).label("average_rating"),
            func.count(Review.id).label("review_count"),
        )
        .join(Favorite, Favorite.restaurant_id == Restaurant.id)
        .outerjoin(Review, Review.restaurant_id == Restaurant.id)
        .where(Favorite.user_id == current_user.id)
        .group_by(Restaurant.id)
        .order_by(Favorite.id.desc())
    ).all()
    return [restaurant_with_stats(row) for row in rows]
