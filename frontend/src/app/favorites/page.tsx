"use client";

import { useEffect, useState } from "react";
import { RestaurantCard } from "@/components/RestaurantCard";
import { getFavorites } from "@/lib/api";
import type { Restaurant } from "@/types/api";

export default function FavoritesPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadFavorites() {
    setLoading(true);
    setError("");

    try {
      const data = await getFavorites();
      setRestaurants(data);
    } catch (err) {
      console.error("Favoriler yukleme hatasi:", err);
      setError(err instanceof Error ? err.message : "Favoriler yuklenemedi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFavorites();
  }, []);

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-2xl font-semibold text-ink">Favorilerim</h1>
        <p className="mt-1 text-sm text-slate-600">
          Favorilere ekledigin restoranlar burada gorunur.
        </p>
      </section>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="text-sm text-slate-600">Favoriler yukleniyor...</p>
      ) : (
        <section className="overflow-hidden border border-line bg-white">
          {restaurants.length === 0 ? (
            <p className="p-4 text-sm text-slate-600">Henuz favori restoran yok.</p>
          ) : (
            restaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                initialFavorite
                onFavoriteChange={(restaurantId, isFavorite) => {
                  if (!isFavorite) {
                    setRestaurants((current) =>
                      current.filter((item) => item.id !== restaurantId)
                    );
                  }
                }}
              />
            ))
          )}
        </section>
      )}
    </div>
  );
}
