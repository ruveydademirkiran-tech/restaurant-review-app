import type { LoginResponse, Restaurant, RestaurantDetail, Review, User } from "@/types/api";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";
export const TOKEN_KEY = "restaurant_review_token";
export const DEFAULT_RESTAURANT_IMAGE = "/default-restaurant.svg";

type RestaurantFilters = {
  search?: string;
  city?: string;
  cuisine_type?: string;
  min_rating?: string;
  sort_by?: string;
};

function getToken() {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${path}`;
  const method = options.method || "GET";
  const isRestaurantListRequest = path.startsWith("/restaurants");
  let response: Response;

  console.log("API fetch basliyor:", {
    apiUrl: API_URL,
    url,
    path,
    method,
    body: options.body || null
  });

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
  } catch (error) {
    const browserError =
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
            cause: error.cause
          }
        : error;

    console.error("Browser fetch hatasi:", browserError);
    console.error("Fetch istegi basarisiz oldu:", {
      apiUrl: API_URL,
      url,
      path,
      method,
      body: options.body || null,
      error: browserError
    });

    if (isRestaurantListRequest) {
      console.error("GET /restaurants Network hatasi:", {
        url,
        method,
        browserError
      });
    }

    throw new Error(
      `API'ye baglanilamadi. Browser hatasi: ${
        error instanceof Error ? error.message : String(error)
      }. URL: ${url}`
    );
  }

  const responseText = await response.text();

  console.log("API fetch cevabi:", {
    url,
    method,
    status: response.status,
    ok: response.ok,
    responseText
  });

  if (!response.ok) {
    const error = parseJsonSafely(responseText);
    console.error("API hata cevabi:", {
      url,
      method,
      status: response.status,
      responseText,
      detail: error
    });
    throw new Error(formatApiError(error?.detail) || "Istek basarisiz");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return parseJsonSafely(responseText) as T;
}

function parseJsonSafely(text: string) {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    console.error("Response JSON parse edilemedi:", {
      text,
      error
    });
    return null;
  }
}

function formatApiError(detail: unknown) {
  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item?.msg === "string") {
          return item.msg;
        }
        return JSON.stringify(item);
      })
      .join(", ");
  }

  return "";
}

export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getRestaurantImageUrl(imageUrl: string | null | undefined) {
  if (!imageUrl) {
    return DEFAULT_RESTAURANT_IMAGE;
  }

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  return `${API_URL}${imageUrl}`;
}

export async function login(username: string, password: string) {
  const body = new URLSearchParams();
  body.set("username", username);
  body.set("password", password);

  const url = `${API_URL}/auth/login`;
  console.log("Login fetch basliyor:", {
    apiUrl: API_URL,
    url,
    method: "POST"
  });

  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      body,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      }
    });
  } catch (error) {
    console.error("Login fetch hatasi:", {
      url,
      error
    });
    throw new Error(
      `API'ye baglanilamadi. Browser hatasi: ${
        error instanceof Error ? error.message : String(error)
      }. URL: ${url}`
    );
  }

  const responseText = await response.text();

  console.log("Login fetch cevabi:", {
    url,
    status: response.status,
    ok: response.ok,
    responseText
  });

  if (!response.ok) {
    console.error("Login API hata cevabi:", {
      url,
      status: response.status,
      responseText
    });
    throw new Error("Kullanici adi veya sifre hatali");
  }

  return parseJsonSafely(responseText) as LoginResponse;
}

export async function registerUser(data: {
  username: string;
  email: string;
  password: string;
}) {
  console.log("Register istegi gonderiliyor:", {
    url: `${API_URL}/auth/register`,
    body: {
      username: data.username,
      email: data.email,
      password: "***"
    }
  });

  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export async function getRestaurants(filters: RestaurantFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return request<Restaurant[]>(`/restaurants${query ? `?${query}` : ""}`);
}

export async function getCurrentUser() {
  return request<User>("/auth/me", {
    headers: authHeaders()
  });
}

export async function getRestaurant(id: string) {
  return request<RestaurantDetail>(`/restaurants/${id}`);
}

export async function getFavorites() {
  return request<Restaurant[]>("/me/favorites", {
    headers: authHeaders()
  });
}

export async function addFavorite(restaurantId: number) {
  return request<{ message: string }>(`/restaurants/${restaurantId}/favorite`, {
    method: "POST",
    headers: authHeaders()
  });
}

export async function removeFavorite(restaurantId: number) {
  return request<void>(`/restaurants/${restaurantId}/favorite`, {
    method: "DELETE",
    headers: authHeaders()
  });
}

export async function createRestaurant(data: {
  name: string;
  description: string;
  city: string;
  address: string;
  phone: string;
  website: string;
  image_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  price_level: number;
  cuisine_type: string;
}) {
  return request<Restaurant>("/restaurants", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
}

export async function uploadRestaurantImage(restaurantId: number, image: File) {
  const url = `${API_URL}/restaurants/${restaurantId}/image`;
  const formData = new FormData();
  formData.append("image", image);

  console.log("Restoran fotografi yukleniyor:", {
    url,
    fileName: image.name,
    fileType: image.type,
    fileSize: image.size
  });

  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: authHeaders(),
      body: formData
    });
  } catch (error) {
    console.error("Fotograf upload fetch hatasi:", {
      url,
      error
    });
    throw new Error(
      `Fotograf yuklenemedi. Browser hatasi: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }

  const responseText = await response.text();

  console.log("Fotograf upload cevabi:", {
    url,
    status: response.status,
    ok: response.ok,
    responseText
  });

  if (!response.ok) {
    const error = parseJsonSafely(responseText);
    throw new Error(formatApiError(error?.detail) || "Fotograf yuklenemedi");
  }

  return parseJsonSafely(responseText) as Restaurant;
}

export async function createReview(restaurantId: string, data: {
  rating: number;
  comment: string;
}) {
  return request<Review>(`/restaurants/${restaurantId}/reviews`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
}

export async function getReviews() {
  return request<Review[]>("/admin/reviews", {
    headers: authHeaders()
  });
}

export async function deleteRestaurant(id: number) {
  return request<void>(`/restaurants/${id}`, {
    method: "DELETE",
    headers: authHeaders()
  });
}

export async function deleteReview(id: number) {
  return request<void>(`/reviews/${id}`, {
    method: "DELETE",
    headers: authHeaders()
  });
}
