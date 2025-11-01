"use client";

import { useQuery } from "@tanstack/react-query";
import useUser from "@/utils/useUser";

export default function AdminDashboard() {
  const { data: user } = useUser();

  const { data: listingsData } = useQuery({
    queryKey: ["listings-all"],
    queryFn: async () => {
      const response = await fetch("/api/listings?limit=100");
      if (!response.ok) throw new Error("Failed to fetch listings");
      return response.json();
    },
  });

  const { data: bookingsData } = useQuery({
    queryKey: ["bookings-all"],
    queryFn: async () => {
      const response = await fetch("/api/bookings");
      if (!response.ok) throw new Error("Failed to fetch bookings");
      return response.json();
    },
  });

  const listings = listingsData?.listings || [];
  const bookings = bookingsData?.bookings || [];

  const stats = {
    totalListings: listings.length,
    activeListings: listings.filter((l) => l.status === "active").length,
    totalBookings: bookings.length,
    confirmedBookings: bookings.filter((b) => b.status === "confirmed").length,
    totalRevenue: bookings.reduce((sum, b) => sum + Number(b.total_price), 0),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">⚙️</span>
              </div>
              <span className="font-bold text-xl">Admin Dashboard</span>
            </div>
            <a href="/" className="text-slate-600 hover:text-slate-900">
              Back to Home
            </a>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <p className="text-slate-600 text-sm font-medium mb-2">
              Total Listings
            </p>
            <p className="text-4xl font-bold text-slate-900">
              {stats.totalListings}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              {stats.activeListings} active
            </p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <p className="text-slate-600 text-sm font-medium mb-2">
              Total Bookings
            </p>
            <p className="text-4xl font-bold text-slate-900">
              {stats.totalBookings}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              {stats.confirmedBookings} confirmed
            </p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <p className="text-slate-600 text-sm font-medium mb-2">
              Total Revenue
            </p>
            <p className="text-4xl font-bold text-slate-900">
              ${stats.totalRevenue.toFixed(0)}
            </p>
            <p className="text-xs text-slate-500 mt-2">All time</p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <p className="text-slate-600 text-sm font-medium mb-2">
              Avg. Booking Value
            </p>
            <p className="text-4xl font-bold text-slate-900">
              $
              {bookings.length > 0
                ? (stats.totalRevenue / bookings.length).toFixed(0)
                : 0}
            </p>
            <p className="text-xs text-slate-500 mt-2">Per booking</p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <p className="text-slate-600 text-sm font-medium mb-2">
              Conversion Rate
            </p>
            <p className="text-4xl font-bold text-slate-900">
              {listings.length > 0
                ? ((bookings.length / (listings.length * 5)) * 100).toFixed(1)
                : 0}
              %
            </p>
            <p className="text-xs text-slate-500 mt-2">Est. rate</p>
          </div>
        </div>

        {/* Recent Listings */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Recent Listings
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Price/Day
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {listings.slice(0, 10).map((listing) => (
                  <tr
                    key={listing.id}
                    className="border-b border-slate-200 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 text-sm text-slate-900">
                      {listing.title_en}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {listing.name_en}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      ${listing.price_per_day}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex items-center gap-1">
                        <span className="text-yellow-500">★</span>
                        {listing.rating}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          listing.status === "active"
                            ? "bg-green-100 text-green-800"
                            : "bg-slate-100 text-slate-800"
                        }`}
                      >
                        {listing.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Bookings */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Recent Bookings
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Booking ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Dates
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Payment
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 10).map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b border-slate-200 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 text-sm text-slate-900">
                      #{booking.id}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(booking.start_date).toLocaleDateString()} -{" "}
                      {new Date(booking.end_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      ${booking.total_price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : booking.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-slate-100 text-slate-800"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.payment_status === "completed"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {booking.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
