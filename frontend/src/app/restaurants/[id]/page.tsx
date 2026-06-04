"use client";

import dynamic from "next/dynamic";
import { FormEvent, useEffect, useState } from "react";
import {
  addFavorite,
  createReview,
  getFavorites,
  getRestaurant,
  getRestaurantImageUrl,
  removeFavorite
} from "@/lib/api";
import type { RestaurantDetail } from "@/types/api";

const RestaurantMap = dynamic(
  () => import("@/components/RestaurantMap").then((module) => module.RestaurantMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 items-center justify-center rounded-md border border-line bg-white text-sm text-slate-600">
        Harita yukleniyor...
      </div>
    )
  }
);

export default function RestaurantDetailPage({ params }: { params: { id: string } }) {
  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);

  async function loadRestaurant() {
    const data = await getRestaurant(params.id);
    setRestaurant(data);
    try {
      const favorites = await getFavorites();
      setIsFavorite(favorites.some((item) => item.id === data.id));
    } catch {
      setIsFavorite(false);
    }
  }

  useEffect(() => {
    loadRestaurant().catch((err) => {
      setError(err instanceof Error ? err.message : "Restoran yuklenemedi");
    });
  }, [params.id]);

  async function handleReviewSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await createReview(params.id, { rating, comment });
      setComment("");
      setRating(5);
      setMessage("Yorum eklendi.");
      await loadRestaurant();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yorum eklenemedi");
    }
  }

  async function toggleFavorite() {
    if (!restaurant) {
      return;
    }

    setError("");
    setMessage("");

    try {
      if (isFavorite) {
        await removeFavorite(restaurant.id);
        setIsFavorite(false);
        setMessage("Favorilerden kaldirildi.");
      } else {
        await addFavorite(restaurant.id);
        setIsFavorite(true);
        setMessage("Favorilere eklendi.");
      }
    } catch (err) {
      console.error("Favori detayi hatasi:", err);
      setError(err instanceof Error ? err.message : "Favori islemi basarisiz");
    }
  }

  if (!restaurant) {
    return <p className="text-sm text-slate-600">Restoran yukleniyor...</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section className="bg-white p-6">
        <img
          src={getRestaurantImageUrl(restaurant.image_url)}
          alt={restaurant.name}
          className="mb-5 h-64 w-full rounded-md border border-line object-cover"
        />
        <p className="text-sm text-slate-600">{restaurant.city} / {restaurant.cuisine_type}</p>
        <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-semibold text-ink">{restaurant.name}</h1>
          <button
            className={`rounded-md border px-4 py-2 text-sm ${
              isFavorite
                ? "border-red-300 bg-red-50 text-red-700"
                : "border-line bg-white text-slate-700"
            }`}
            onClick={toggleFavorite}
            type="button"
          >
            {isFavorite ? "\u2665 Favorilerden Kaldir" : "\u2661 Favorilere Ekle"}
          </button>
        </div>
        <p className="mt-3 text-slate-700">{restaurant.description}</p>
        <div className="mt-5 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          <p><span className="font-medium">Adres:</span> {restaurant.address}</p>
          <p><span className="font-medium">Telefon:</span> {restaurant.phone || "-"}</p>
          <p><span className="font-medium">Web sitesi:</span> {restaurant.website || "-"}</p>
          <p><span className="font-medium">Fiyat:</span> {restaurant.price_level}/5</p>
        </div>
        <div className="mt-6">
          <RestaurantMap restaurants={[restaurant]} height="300px" />
        </div>
        <div className="mt-6 flex gap-6 border-t border-line pt-5">
          <div>
            <p className="text-2xl font-semibold">{restaurant.average_rating.toFixed(1)}</p>
            <p className="text-sm text-slate-600">ortalama puan</p>
          </div>
          <div>
            <p className="text-2xl font-semibold">{restaurant.review_count}</p>
            <p className="text-sm text-slate-600">yorum</p>
          </div>
        </div>

        <section className="mt-7">
          <h2 className="text-xl font-semibold">Son yorumlar</h2>
          <div className="mt-3 divide-y divide-line border border-line">
            {restaurant.recent_reviews.length === 0 ? (
              <p className="p-4 text-sm text-slate-600">Henuz yorum yok.</p>
            ) : (
              restaurant.recent_reviews.map((review) => (
                <div key={review.id} className="bg-white p-4">
                  <p className="font-medium">{review.rating} / 5</p>
                  <p className="mt-1 text-sm text-slate-700">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </section>

      <aside className="bg-white p-6">
        <h2 className="text-xl font-semibold">Yorum ekle</h2>
        <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
          <select className="w-full rounded-md border border-line px-3 py-2" value={rating} onChange={(event) => setRating(Number(event.target.value))}>
            <option value={5}>5 - Mukemmel</option>
            <option value={4}>4 - Iyi</option>
            <option value={3}>3 - Orta</option>
            <option value={2}>2 - Zayif</option>
            <option value={1}>1 - Kotu</option>
          </select>
          <textarea className="min-h-28 w-full rounded-md border border-line px-3 py-2" placeholder="Yorumunu yaz" value={comment} onChange={(event) => setComment(event.target.value)} />
          {message && <p className="text-sm text-brand">{message}</p>}
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button className="w-full rounded-md bg-brand px-4 py-2 font-medium text-white">
            Yorumu Gonder
          </button>
        </form>
      </aside>
    </div>
  );
}
