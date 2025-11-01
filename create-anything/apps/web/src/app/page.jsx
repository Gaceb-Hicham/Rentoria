"use client";

import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import { useQuery } from "@tanstack/react-query";

export default function HomePage() {
  const { data: user, loading } = useUser();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch listings
  const { data: listingsData } = useQuery({
    queryKey: ["listings"],
    queryFn: async () => {
      const response = await fetch("/api/listings?limit=6");
      if (!response.ok) throw new Error("Failed to fetch listings");
      return response.json();
    },
  });

  // Fetch categories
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

  const categoryIcons = {
    Vehicles: "🚗",
    Housing: "🏠",
    Workspaces: "💼",
    Storage: "📦",
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-slate-50 via-white to-slate-50 min-h-screen">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 backdrop-blur supports-[backdrop-filter]:bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">R</span>
              </div>
              <span className="font-bold text-xl text-slate-900">RentHub</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a
                href="#listings"
                className="text-slate-700 hover:text-slate-900 font-medium"
              >
                Explore
              </a>
              <a
                href="#categories"
                className="text-slate-700 hover:text-slate-900 font-medium"
              >
                Categories
              </a>
              <a
                href="#features"
                className="text-slate-700 hover:text-slate-900 font-medium"
              >
                Features
              </a>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-700">
                    Welcome, {user.name || "User"}
                  </span>
                  <a
                    href="/account/logout"
                    className="bg-slate-100 text-slate-900 px-4 py-2 rounded-lg font-medium hover:bg-slate-200 transition"
                  >
                    Logout
                  </a>
                </div>
              ) : (
                <>
                  <a
                    href="/account/signin"
                    className="text-slate-700 hover:text-slate-900 font-medium"
                  >
                    Sign In
                  </a>
                  <a
                    href="/account/signup"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
                  >
                    Sign Up
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 mb-6 leading-tight">
                Rent Anything,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  Anytime
                </span>
              </h1>
              <p className="text-xl text-slate-600 mb-8 max-w-2xl">
                The ultimate peer-to-peer rental marketplace. Find and rent
                vehicles, homes, workspaces, and storage from trusted owners in
                your area.
              </p>
              <div className="flex gap-4">
                <a
                  href="#listings"
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  Start Exploring
                </a>
                <a
                  href={user ? "#listings" : "/account/signup"}
                  className="border-2 border-slate-300 text-slate-900 px-8 py-3 rounded-lg font-semibold hover:border-slate-400 transition"
                >
                  {user ? "Continue" : "Get Started"}
                </a>
              </div>
            </div>
            <div className="relative h-96">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl transform rotate-3"></div>
              <div className="absolute inset-0 bg-white rounded-2xl shadow-2xl overflow-hidden">
                <div className="p-8">
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg"
                      >
                        <div className="w-12 h-12 bg-blue-100 rounded-lg"></div>
                        <div className="flex-1">
                          <div className="h-3 bg-slate-200 rounded w-24 mb-2"></div>
                          <div className="h-2 bg-slate-100 rounded w-16"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-slate-900 mb-4 text-center">
            Browse Categories
          </h2>
          <p className="text-center text-slate-600 mb-12 max-w-2xl mx-auto">
            Discover rentals across multiple categories tailored to your needs
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <a
                key={category.id}
                href={`/search?categoryId=${category.id}`}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-8 hover:shadow-xl transition"
              >
                <div className="absolute top-0 right-0 text-6xl opacity-10 group-hover:opacity-20 transition">
                  {categoryIcons[category.name_en] || "📌"}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2 relative">
                  {category.name_en}
                </h3>
                <p className="text-slate-600 text-sm relative">
                  {category.description_en}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section
        id="listings"
        className="py-20 bg-gradient-to-b from-slate-50 to-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 mb-2">
                Featured Rentals
              </h2>
              <p className="text-slate-600">
                Discover what's trending in your area
              </p>
            </div>
            <a
              href="#listings"
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              View All →
            </a>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.slice(0, 6).map((listing) => (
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
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-12 text-center">
            Why Choose RentHub
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: "✨",
                title: "Quality Verified",
                description: "All rentals are carefully verified and rated",
              },
              {
                icon: "🛡️",
                title: "Secure Payments",
                description: "Safe and secure transaction processing",
              },
              {
                icon: "💬",
                title: "Direct Messaging",
                description: "Communicate directly with owners",
              },
              {
                icon: "⭐",
                title: "Trusted Community",
                description: "Ratings and reviews from real users",
              },
            ].map((feature, i) => (
              <div key={i} className="text-center">
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold text-slate-900 mb-6">
            Ready to Start Renting?
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            {user
              ? "Browse our listings and find what you need today."
              : "Join thousands of users renting what they need."}
          </p>
          <a
            href={user ? "#listings" : "/account/signup"}
            className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition"
          >
            {user ? "Explore Listings" : "Sign Up Now"}
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <span className="font-bold">R</span>
                </div>
                <span className="font-bold text-lg">RentHub</span>
              </div>
              <p className="text-slate-400">The ultimate rental marketplace</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Browse</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <a href="#" className="hover:text-white">
                    Vehicles
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Housing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Workspaces
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <a href="#" className="hover:text-white">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <a href="#" className="hover:text-white">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Security
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-slate-400">
            <p>&copy; 2025 RentHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
