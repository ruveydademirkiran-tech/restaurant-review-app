"use client";

import { useEffect, useState } from "react";
import {
  deleteRestaurant,
  deleteReview,
  getCurrentUser,
  getRestaurants,
  getReviews
} from "@/lib/api";
import type { Restaurant, Review, User } from "@/types/api";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadAdminData() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      if (!currentUser.is_admin) {
        setError("Bu sayfaya sadece admin kullanicilar erisebilir.");
        return;
      }

      const [restaurantData, reviewData] = await Promise.all([
        getRestaurants({}),
        getReviews()
      ]);
      setRestaurants(restaurantData);
      setReviews(reviewData);
    } catch (err) {
      console.error("Admin panel yukleme hatasi:", err);
      setError(err instanceof Error ? err.message : "Admin panel yuklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function handleDeleteRestaurant(id: number) {
    setError("");
    setMessage("");

    try {
      await deleteRestaurant(id);
      setRestaurants((current) => current.filter((item) => item.id !== id));
      setReviews((current) => current.filter((item) => item.restaurant_id !== id));
      setMessage("Restoran silindi.");
    } catch (err) {
      console.error("Restoran silme hatasi:", err);
      setError(err instanceof Error ? err.message : "Restoran silinemedi");
    }
  }

  async function handleDeleteReview(id: number) {
    setError("");
    setMessage("");

    try {
      await deleteReview(id);
      setReviews((current) => current.filter((item) => item.id !== id));
      setMessage("Yorum silindi.");
    } catch (err) {
      console.error("Yorum silme hatasi:", err);
      setError(err instanceof Error ? err.message : "Yorum silinemedi");
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-600">Admin panel yukleniyor...</p>;
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-semibold text-ink">Admin Panel</h1>
        <p className="mt-1 text-sm text-slate-600">
          Restoranlari ve yorumlari yonet.
        </p>
        {user && (
          <p className="mt-2 text-sm text-slate-700">
            Giris yapan kullanici: {user.username}{" "}
            {user.is_admin ? "(admin)" : "(admin degil)"}
          </p>
        )}
      </section>

      {message && <p className="rounded-md bg-emerald-50 p-3 text-sm text-brand">{message}</p>}
      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {user?.is_admin && (
        <>
          <section className="bg-white p-4">
            <h2 className="text-xl font-semibold">Restoranlar</h2>
            <div className="mt-4 divide-y divide-line border border-line">
              {restaurants.length === 0 ? (
                <p className="p-4 text-sm text-slate-600">Restoran yok.</p>
              ) : (
                restaurants.map((restaurant) => (
                  <div
                    key={restaurant.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium text-ink">{restaurant.name}</p>
                      <p className="text-sm text-slate-600">
                        {restaurant.city} / {restaurant.cuisine_type || "Mutfak turu yok"}
                      </p>
                    </div>
                    <button
                      className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-700"
                      onClick={() => handleDeleteRestaurant(restaurant.id)}
                    >
                      Restorani Sil
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="bg-white p-4">
            <h2 className="text-xl font-semibold">Yorumlar</h2>
            <div className="mt-4 divide-y divide-line border border-line">
              {reviews.length === 0 ? (
                <p className="p-4 text-sm text-slate-600">Yorum yok.</p>
              ) : (
                reviews.map((review) => (
                  <div
                    key={review.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium text-ink">{review.rating} / 5</p>
                      <p className="text-sm text-slate-600">
                        Restoran ID: {review.restaurant_id} / Kullanici ID: {review.user_id}
                      </p>
                      <p className="mt-1 text-sm text-slate-700">{review.comment || "-"}</p>
                    </div>
                    <button
                      className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-700"
                      onClick={() => handleDeleteReview(review.id)}
                    >
                      Yorumu Sil
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
