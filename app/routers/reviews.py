from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_admin, get_current_user
from app.database import get_db
from app.models import Restaurant, Review, User
from app.schemas import ReviewCreate, ReviewRead, ReviewUpdate


router = APIRouter(tags=["reviews"])


@router.get(
    "/admin/reviews",
    response_model=list[ReviewRead],
    summary="Admin list all reviews",
    description="Returns every review in the system. Admin permission is required.",
)
def admin_list_reviews(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    return db.scalars(select(Review).order_by(Review.id)).all()


@router.get(
    "/reviews",
    response_model=list[ReviewRead],
    summary="List all reviews",
    description="Returns every review in the system.",
)
def list_all_reviews(db: Session = Depends(get_db)):
    return db.scalars(select(Review).order_by(Review.id)).all()


@router.get(
    "/restaurants/{id}/reviews",
    response_model=list[ReviewRead],
    summary="List restaurant reviews",
    description="Returns reviews for a single restaurant.",
)
def list_restaurant_reviews(id: int, db: Session = Depends(get_db)):
    restaurant = db.get(Restaurant, id)
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    return db.scalars(
        select(Review)
        .where(Review.restaurant_id == id)
        .order_by(Review.id)
    ).all()


@router.post(
    "/restaurants/{id}/reviews",
    response_model=ReviewRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create restaurant review",
    description="Creates a review for a restaurant. Login is required.",
)
def create_review(
    id: int,
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    restaurant = db.get(Restaurant, id)
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    existing_review = db.scalar(
        select(Review).where(
            Review.restaurant_id == id,
            Review.user_id == current_user.id,
        )
    )
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You already reviewed this restaurant",
        )

    review = Review(
        **review_data.model_dump(),
        restaurant_id=id,
        user_id=current_user.id,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


@router.put(
    "/reviews/{id}",
    response_model=ReviewRead,
    summary="Update review",
    description="Updates a review. Only the review owner can update it.",
)
def update_review(
    id: int,
    review_data: ReviewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    review = db.get(Review, id)
    if review is None:
        raise HTTPException(status_code=404, detail="Review not found")
    if review.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to edit this review")

    for field, value in review_data.model_dump(exclude_unset=True).items():
        setattr(review, field, value)

    db.commit()
    db.refresh(review)
    return review


@router.delete(
    "/reviews/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete review",
    description="Deletes a review. Only the review owner can delete it.",
)
def delete_review(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    review = db.get(Review, id)
    if review is None:
        raise HTTPException(status_code=404, detail="Review not found")
    if review.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not allowed to delete this review")

    db.delete(review)
    db.commit()
    return None
