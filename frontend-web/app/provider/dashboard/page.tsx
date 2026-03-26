"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  LogOut,
  CheckCircle2,
  Clock,
  MapPin,
  User,
} from "lucide-react";

type Provider = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  serviceType?: string;
};

type BookingStatus = "PENDING" | "COMPLETED" | string;

type ServiceBooking = {
  id: number;
  userName: string;
  amount: number;
  status: BookingStatus;
  bookingDate: string;
  scheduleDate: string;
  address: string;
};

const ProviderDashboard: React.FC = () => {
  const [provider, setProvider] = useState<Provider | null>(null);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchBookings = async (providerId: number) => {
      setError("");
      try {
        const response = await fetch(
          `http://localhost:8080/api/bookings/provider/${providerId}`
        );
        if (!response.ok) {
          throw new Error("Failed to load bookings");
        }
        const data: ServiceBooking[] = await response.json();
        setBookings(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load bookings"
        );
        setBookings([]);
      }
    };

    const init = async () => {
      try {
        if (typeof window === "undefined") return;

        const stored = localStorage.getItem("provider");
        if (!stored) {
          window.location.href = "/provider/login";
          return;
        }

        const providerData: Provider = JSON.parse(stored);
        if (!providerData.id) {
          window.location.href = "/provider/login";
          return;
        }

        setProvider(providerData);
        await fetchBookings(providerData.id);
      } catch {
        if (typeof window !== "undefined") {
          window.location.href = "/provider/login";
        }
      } finally {
        setLoading(false);
      }
    };

    void init();
  }, []);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("provider");
      window.location.href = "/provider/login";
    }
  };

  const markCompleted = async (bookingId: number) => {
    setUpdatingId(bookingId);
    setError("");
    try {
      const response = await fetch(
        `http://localhost:8080/api/bookings/${bookingId}/status?status=COMPLETED`,
        {
          method: "PUT",
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Failed to update status");
      }

      const updated: ServiceBooking = await response.json();

      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, ...updated } : b))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update booking status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "PENDING").length;
  const completedCount = bookings.filter((b) => b.status === "COMPLETED").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">
            Loading your provider dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-primary">
              HomeEase
            </Link>

            <div className="flex items-center gap-6">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm text-muted-foreground">Provider</span>
                <span className="text-foreground font-medium">
                  {provider.name}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-destructive hover:opacity-80 transition"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-2">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Provider Dashboard
            </h1>
            <p className="text-muted-foreground">
              View and manage service inquiries from your customers
            </p>
          </div>
        </div>

        {/* Provider info card */}
        <div className="bg-white rounded-lg shadow-md p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-semibold text-foreground">{provider.name}</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="font-semibold text-foreground break-all">
              {provider.email}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Phone</p>
              <p className="font-semibold text-foreground">
                {provider.phone || "Not set"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">City</p>
              <p className="font-semibold text-foreground">
                {provider.city || "Not set"}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase">
                Total Bookings
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {bookings.length}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase">
                Pending
              </p>
              <p className="text-2xl font-bold text-yellow-600 mt-1">
                {pendingCount}
              </p>
            </div>
            <Clock className="text-yellow-500" />
          </div>
          <div className="bg-white rounded-lg shadow-md p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase">
                Completed
              </p>
              <p className="text-2xl font-bold text-green-600 mt-1">
                {completedCount}
              </p>
            </div>
            <CheckCircle2 className="text-green-500" />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Bookings Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="border-b border-border px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">
              Service Inquiries
            </h2>
            <p className="text-xs text-muted-foreground">
              Data from <code>service_booking</code> table
            </p>
          </div>

          {bookings.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              No service bookings found yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Amount (₹)
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Booking Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Schedule Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Address
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking, index) => (
                    <tr
                      key={booking.id}
                      className="border-t border-gray-100 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 align-top">{index + 1}</td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex items-center gap-2">
                          <User size={16} className="text-muted-foreground" />
                          <span className="font-medium text-foreground">
                            {booking.userName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top font-semibold">
                        ₹ {booking.amount}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                            booking.status === "COMPLETED"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                        {booking.bookingDate
                          ? new Date(booking.bookingDate).toLocaleString()
                          : "-"}
                      </td>
                      <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                        {booking.scheduleDate
                          ? new Date(booking.scheduleDate).toLocaleString()
                          : "-"}
                      </td>
                      <td className="px-4 py-3 align-top text-xs text-muted-foreground max-w-xs">
                        <div className="flex items-start gap-1">
                          <MapPin size={14} className="mt-[2px]" />
                          <span>{booking.address}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {booking.status === "PENDING" ? (
                          <button
                            onClick={() => markCompleted(booking.id)}
                            disabled={updatingId === booking.id}
                            className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:opacity-90 disabled:opacity-50"
                          >
                            {updatingId === booking.id
                              ? "Updating..."
                              : "Mark Completed"}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
