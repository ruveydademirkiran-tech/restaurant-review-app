from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=6)


class UserRead(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_admin: bool = False

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class RestaurantBase(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=120,
        examples=["Lezzet Lokantasi"],
        description="Restaurant name.",
    )
    description: str | None = Field(
        default=None,
        examples=["Homemade Turkish food in a casual setting."],
        description="Short description of the restaurant.",
    )
    city: str = Field(
        min_length=2,
        max_length=80,
        examples=["Istanbul"],
        description="City where the restaurant is located.",
    )
    address: str = Field(
        min_length=3,
        max_length=255,
        examples=["Istiklal Caddesi No: 10"],
        description="Full address or location detail.",
    )
    phone: str | None = Field(
        default=None,
        max_length=30,
        examples=["+90 212 555 1234"],
        description="Optional phone number.",
    )
    website: str | None = Field(
        default=None,
        max_length=255,
        examples=["https://example-restaurant.com"],
        description="Optional website URL.",
    )
    image_url: str | None = Field(
        default=None,
        max_length=255,
        examples=["/uploads/restaurant-1.jpg"],
        description="Optional restaurant image URL.",
    )
    latitude: float | None = Field(
        default=None,
        ge=-90,
        le=90,
        examples=[41.0082],
        description="Restaurant latitude coordinate. Optional.",
    )
    longitude: float | None = Field(
        default=None,
        ge=-180,
        le=180,
        examples=[28.9784],
        description="Restaurant longitude coordinate. Optional.",
    )
    price_level: int = Field(
        default=3,
        ge=1,
        le=5,
        examples=[3],
        description="Price level from 1 to 5. 1 means cheap, 5 means expensive.",
    )
    cuisine_type: str | None = Field(
        default=None,
        max_length=80,
        examples=["Turkish"],
        description="Cuisine category, for example Turkish, Italian, or Sushi.",
    )


class RestaurantCreate(RestaurantBase):
    pass


class RestaurantUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = None
    city: str | None = Field(default=None, min_length=2, max_length=80)
    address: str | None = Field(default=None, min_length=3, max_length=255)
    phone: str | None = Field(default=None, max_length=30)
    website: str | None = Field(default=None, max_length=255)
    image_url: str | None = Field(default=None, max_length=255)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    price_level: int | None = Field(default=None, ge=1, le=5)
    cuisine_type: str | None = Field(default=None, max_length=80)


class RestaurantRead(RestaurantBase):
    id: int
    average_rating: float = 0
    review_count: int = 0

    model_config = {"from_attributes": True}


class ReviewBase(BaseModel):
    rating: int = Field(
        ge=1,
        le=5,
        examples=[5],
        description="Rating between 1 and 5.",
    )
    comment: str | None = Field(
        default=None,
        examples=["Great food and friendly service."],
        description="Optional written review.",
    )


class ReviewCreate(ReviewBase):
    pass


class ReviewUpdate(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)
    comment: str | None = None


class ReviewRead(ReviewBase):
    id: int
    user_id: int
    restaurant_id: int

    model_config = {"from_attributes": True}


class RestaurantDetail(RestaurantRead):
    recent_reviews: list[ReviewRead] = Field(
        default_factory=list,
        description="Last 5 reviews for this restaurant.",
    )
