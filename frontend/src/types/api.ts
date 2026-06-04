export type Restaurant = {
  id: number;
  name: string;
  description: string | null;
  city: string;
  address: string;
  phone: string | null;
  website: string | null;
  image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  price_level: number;
  cuisine_type: string | null;
  average_rating: number;
  review_count: number;
};

export type Review = {
  id: number;
  rating: number;
  comment: string | null;
  user_id: number;
  restaurant_id: number;
};

export type RestaurantDetail = Restaurant & {
  recent_reviews: Review[];
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
};

export type User = {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
};
