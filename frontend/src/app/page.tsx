"use client";

import dynamic from "next/dynamic";
import { FormEvent, useEffect, useState } from "react";
import { RestaurantCard } from "@/components/RestaurantCard";
import { getFavorites, getRestaurants } from "@/lib/api";
import type { Restaurant } from "@/types/api";

const RestaurantMap = dynamic(
  () => import("@/components/RestaurantMap").then((module) => module.RestaurantMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center rounded-md border border-line bg-white text-sm text-slate-600">
        Harita yukleniyor...
      </div>
    )
  }
);

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [minRating, setMinRating] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRestaurants() {
    setLoading(true);
    setError("");
    try {
      const data = await getRestaurants({
        search,
        city,
        cuisine_type: cuisineType,
        min_rating: minRating,
        sort_by: sortBy
      });
      setRestaurants(data);
      try {
        const favorites = await getFavorites();
        setFavoriteIds(favorites.map((restaurant) => restaurant.id));
      } catch {
        setFavoriteIds([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Restoranlar yuklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRestaurants();
  }, []);

  function applyFilters(event: FormEvent) {
    event.preventDefault();
    loadRestaurants();
  }

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-2xl font-semibold text-ink">Restoranlar</h1>
        <p className="mt-1 text-sm text-slate-600">
          Restoranlari ara, filtrele ve sirala.
        </p>
      </section>

      <form onSubmit={applyFilters} className="grid gap-3 bg-white p-4 md:grid-cols-6">
        <input
          className="rounded-md border border-line px-3 py-2 md:col-span-2"
          placeholder="Restoran ara"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <input
          className="rounded-md border border-line px-3 py-2"
          placeholder="Sehir"
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />
        <input
          className="rounded-md border border-line px-3 py-2"
          placeholder="Mutfak turu"
          value={cuisineType}
          onChange={(event) => setCuisineType(event.target.value)}
        />
        <select
          className="rounded-md border border-line px-3 py-2"
          value={minRating}
          onChange={(event) => setMinRating(event.target.value)}
        >
          <option value="">Minimum puan</option>
          <option value="3">3+</option>
          <option value="4">4+</option>
          <option value="5">5</option>
        </select>
        <select
          className="rounded-md border border-line px-3 py-2"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="">Varsayilan siralama</option>
          <option value="rating">Puana gore</option>
          <option value="review_count">Yorum sayisina gore</option>
          <option value="newest">En yeni</option>
        </select>
        <button className="rounded-md bg-brand px-4 py-2 font-medium text-white md:col-span-6">
          Filtreleri uygula
        </button>
      </form>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="text-sm text-slate-600">Restoranlar yukleniyor...</p>
      ) : (
        <>
          <section className="bg-white p-4">
            <h2 className="mb-3 text-lg font-semibold text-ink">Konumlar</h2>
            <RestaurantMap restaurants={restaurants} height="260px" />
          </section>

          <section className="overflow-hidden border border-line bg-white">
            {restaurants.length === 0 ? (
              <p className="p-4 text-sm text-slate-600">Restoran bulunamadi.</p>
            ) : (
              restaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  initialFavorite={favoriteIds.includes(restaurant.id)}
                  onFavoriteChange={(restaurantId, isFavorite) => {
                    setFavoriteIds((current) =>
                      isFavorite
                        ? [...current, restaurantId]
                        : current.filter((id) => id !== restaurantId)
                    );
                  }}
                />
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
