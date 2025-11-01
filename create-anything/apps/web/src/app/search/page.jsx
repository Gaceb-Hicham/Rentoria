"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";

export default function SearchPage() {
  const [categoryId, setCategoryId] = useState(null);
  const [search, setSearch] = useState("");
  const [priceRange, setPriceRange] = useState([0, 1000]);

  // Get category from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCategoryId(params.get("categoryId"));
  }, []);

  const { data: listingsData } = useQuery({
    queryKey: ["listings", categoryId, search],
    queryFn: async () => {
      let url = "/api/listings?";
      if (categoryId) url += `categoryId=${categoryId}&`;
      if (search) url += `search=${encodeURIComponent(search)}&`;
      url += "limit=50";

      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch listings");
      return response.json();
    },
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      return response.json();
    },
  });

  const listings = listingsData?.listings || [];
  const categories = categoriesData?.categories || [];
  const filteredListings = listings.filter(
    (l) => l.price_per_day >= priceRange[0] && l.price_per_day <= priceRange[1],
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            Search Rentals
          </h1>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, location, or type..."
            className="w-full px-6 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-6">Filters</h2>

              {/* Category Filter */}
              <div className="mb-8">
                <h3 className="font-semibold text-slate-900 mb-3">Category</h3>
                <div className="space-y-2">
                  <a
                    href="/search"
                    className={`block px-4 py-2 rounded-lg ${
                      !categoryId
                        ? "bg-blue-100 text-blue-900 font-semibold"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    All Categories
                  </a>
                  {categories.map((cat) => (
                    <a
                      key={cat.id}
                      href={`/search?categoryId=${cat.id}`}
                      className={`block px-4 py-2 rounded-lg ${
                        categoryId === String(cat.id)
                          ? "bg-blue-100 text-blue-900 font-semibold"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {cat.name_en}
                    </a>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3">
                  Price Range
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-slate-600">
                      Min: ${priceRange[0]}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={priceRange[0]}
                      onChange={(e) =>
                        setPriceRange([Number(e.target.value), priceRange[1]])
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-600">
                      Max: ${priceRange[1]}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], Number(e.target.value)])
                      }
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Listings Grid */}
          <div className="lg:col-span-3">
            {filteredListings.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-slate-600">
                  No listings found matching your criteria
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredListings.map((listing) => (
                  <a
                    key={listing.id}
                    href={`/listing/${listing.id}`}
                    className="group overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-xl transition"
                  >
                    {listing.images && listing.images[0] && (
                      <div className="relative h-48 overflow-hidden bg-slate-200">
                        <img
                          src={listing.images[0]}
                          alt={listing.title_en}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-2">
                        {listing.title_en}
                      </h3>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-yellow-500">★</span>
                        <span className="font-semibold text-slate-900">
                          {listing.rating}
                        </span>
                        <span className="text-slate-600">
                          ({listing.total_reviews})
                        </span>
                      </div>
                      {listing.location && (
                        <p className="text-slate-600 text-sm mb-4">
                          📍 {listing.location}
                        </p>
                      )}
                      <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                        <div>
                          <span className="text-2xl font-bold text-slate-900">
                            ${listing.price_per_day}
                          </span>
                          <span className="text-slate-600">/day</span>
                        </div>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition">
                          View
                        </button>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
