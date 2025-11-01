"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import useUser from "@/utils/useUser";

export default function ListingDetailPage({ params: { id } }) {
  const { data: user } = useUser();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: listingData, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: async () => {
      const response = await fetch(`/api/listings/${id}`);
      if (!response.ok) throw new Error("Failed to fetch listing");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  const listing = listingData?.listing;
  if (!listing) {
    return (
      <div className="flex h-screen items-center justify-center">
        Listing not found
      </div>
    );
  }

  const images = listing.images || [];
  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  };
  const days = calculateDays();
  const totalPrice = days > 0 ? days * listing.price_per_day : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Back Navigation */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <a href="/" className="text-blue-600 hover:text-blue-700 font-medium">
          ← Back
        </a>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Images */}
          <div className="lg:col-span-2">
            {images.length > 0 && (
              <div className="space-y-4">
                <div className="relative w-full h-96 bg-slate-200 rounded-2xl overflow-hidden">
                  <img
                    src={images[currentImageIndex]}
                    alt="Listing"
                    className="w-full h-full object-cover"
                  />
                </div>
                {images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {images.map((image, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                          idx === currentImageIndex
                            ? "border-blue-600"
                            : "border-slate-300"
                        }`}
                      >
                        <img
                          src={image}
                          alt={`Thumbnail ${idx}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Listing Details */}
            <div className="mt-12">
              <h1 className="text-4xl font-bold text-slate-900 mb-4">
                {listing.title_en}
              </h1>
              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">★</span>
                  <span className="font-bold text-xl">{listing.rating}</span>
                  <span className="text-slate-600">
                    ({listing.total_reviews} reviews)
                  </span>
                </div>
                <span className="text-slate-600">📍 {listing.location}</span>
              </div>

              <div className="prose max-w-none">
                <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">
                  About
                </h2>
                <p className="text-slate-700 leading-relaxed">
                  {listing.description_en}
                </p>

                {listing.amenities && listing.amenities.length > 0 && (
                  <>
                    <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">
                      Amenities
                    </h2>
                    <ul className="grid grid-cols-2 gap-3">
                      {listing.amenities.map((amenity, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2 text-slate-700"
                        >
                          <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                          {amenity}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {listing.specifications && (
                  <>
                    <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">
                      Specifications
                    </h2>
                    <dl className="grid grid-cols-2 gap-4">
                      {Object.entries(listing.specifications).map(
                        ([key, value]) => (
                          <div
                            key={key}
                            className="border-b border-slate-200 pb-2"
                          >
                            <dt className="text-slate-600 text-sm font-medium capitalize">
                              {key}
                            </dt>
                            <dd className="text-slate-900 font-semibold">
                              {String(value)}
                            </dd>
                          </div>
                        ),
                      )}
                    </dl>
                  </>
                )}
              </div>

              {/* Owner Section */}
              <div className="mt-12 p-8 bg-slate-50 rounded-2xl border border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">
                  Meet the Owner
                </h2>
                <div className="flex items-center gap-4 pb-6 border-b border-slate-200">
                  {listing.owner_image && (
                    <img
                      src={listing.owner_image}
                      alt={listing.owner_name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {listing.owner_name}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="text-yellow-500">★</span>
                      <span>{listing.owner_rating}</span>
                    </div>
                  </div>
                </div>
                <button className="w-full mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                  Contact Owner
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Booking */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
              <div className="text-center mb-8">
                <p className="text-slate-600 text-sm mb-2">Price per day</p>
                <div className="text-4xl font-bold text-slate-900">
                  ${listing.price_per_day}
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {days > 0 && (
                <div className="bg-slate-50 rounded-lg p-4 mb-8">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600">
                      ${listing.price_per_day} x {days} days
                    </span>
                    <span className="font-semibold">
                      ${(listing.price_per_day * days).toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-4 flex justify-between">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="text-2xl font-bold text-blue-600">
                      ${totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <button
                disabled={!startDate || !endDate || !user}
                className={`w-full py-3 rounded-lg font-bold text-white transition ${
                  startDate && endDate && user
                    ? "bg-blue-600 hover:bg-blue-700 cursor-pointer"
                    : "bg-slate-300 cursor-not-allowed"
                }`}
              >
                {!user ? "Sign In to Book" : "Reserve Now"}
              </button>

              <p className="text-xs text-slate-600 text-center mt-4">
                You won't be charged yet
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
