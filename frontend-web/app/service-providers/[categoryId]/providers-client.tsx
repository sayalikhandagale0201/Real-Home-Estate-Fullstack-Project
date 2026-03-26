// app/service-providers/[categoryId]/providers-client.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, MapPin, ShieldCheck, ArrowLeft } from "lucide-react";

type Provider = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  experience: number;
  available: boolean;
  basePrice: number;
  categoryId?: number;
  categoryTitle?: string;
  serviceType?: string;
  description?: string;
};

type BookingData = {
  userId: number;
  providerId: number | null;
  categoryId: number | null;
  scheduledDate: string;
  address: string;
  amount: string; // send as string, backend can parse
};

export default function ProvidersClient({ categoryId }: { categoryId: string }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [showCityModal, setShowCityModal] = useState(true);

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(
    null
  );

  const [bookingData, setBookingData] = useState<BookingData>({
    userId: 1, // TODO: replace with logged-in user ID
    providerId: null,
    categoryId: null,
    scheduledDate: "",
    address: "",
    amount: "",
  });

  useEffect(() => {
    if (!categoryId || !city) return;

    let isMounted = true;

    const fetchProviders = async () => {
      try {
        setLoading(true);
        setError(null);

        // if you don't use JWT for this endpoint, you can drop this token
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("token")
            : null;

        const res = await fetch(
          `http://localhost:8080/api/providers/category/${categoryId}?city=${encodeURIComponent(
            city
          )}`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }
        );

        if (!res.ok) {
          throw new Error(`API error: ${res.status} ${res.statusText}`);
        }

        const data: Provider[] = await res.json();
        if (!isMounted) return;

        setProviders(data);
        // 🔧 backend DTO uses `categoryTitle`, not `categoryName`
        setCategoryName(data?.[0]?.categoryTitle ?? "Service Providers");
      } catch (err: any) {
        if (isMounted) setError(err.message || "Unknown error");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProviders();
    return () => {
      isMounted = false;
    };
  }, [categoryId, city]);

  const handleCitySelect = (selectedCity: string) => {
    setCity(selectedCity);
    setShowCityModal(false);
  };

  return (
    <>
      <div className="min-h-screen bg-background">
        {/* Navigation */}
        <nav className="sticky top-0 z-50 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="text-2xl font-bold text-primary">
                HomeEase
              </Link>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden text-foreground"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <div className="hidden md:flex items-center gap-8">
                <Link
                  href="/search"
                  className="text-foreground hover:text-primary transition"
                >
                  Search
                </Link>
                <Link
                  href="/list-property"
                  className="text-foreground hover:text-primary transition"
                >
                  List Property
                </Link>
                <Link
                  href="/services"
                  className="text-foreground hover:text-primary transition font-medium"
                >
                  Services
                </Link>
                <Link
                  href="/login"
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <div className="bg-gradient-to-b from-primary/10 to-background py-12 md:py-20">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-primary font-semibold mb-4 hover:underline"
            >
              <ArrowLeft size={18} />
              Back to All Services
            </Link>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {loading ? "Loading Providers..." : `Find a Pro for ${categoryName}`}
            </h1>
            <p className="text-xl text-muted-foreground">
              Browse our list of verified professionals ready to help you.
            </p>
          </div>
        </div>

        {/* Provider List */}
        <div className="max-w-7xl mx-auto px-4 py-16">
          {loading && <p className="text-center">Loading...</p>}
          {error && <p className="text-center text-red-500">Error: {error}</p>}

          {!loading && !error && (
            <>
              {providers.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                  <h3 className="text-2xl font-semibold text-foreground">
                    No Providers Found
                  </h3>
                  <p className="text-muted-foreground mt-2">
                    There are no providers for this category in your city.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {providers.map((provider) => (
                    <div
                      key={provider.id}
                      className="bg-white rounded-2xl shadow-md p-6 flex flex-col md:flex-row gap-6"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-2xl font-bold text-foreground">
                            {provider.name}
                          </h3>
                          <span className="flex items-center text-xs font-semibold bg-green-100 text-green-800 px-2 py-1 rounded-full">
                            <ShieldCheck size={14} className="mr-1" />
                            Verified
                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground mb-2">
                          Service:{" "}
                          <span className="font-medium">
                            {provider.categoryTitle ?? "N/A"}
                          </span>
                        </p>

                        <div className="flex gap-4 text-sm text-muted-foreground mb-2">
                          <span className="flex items-center">
                            <MapPin size={16} className="mr-1 text-primary" />
                            {provider.city}
                          </span>
                          <span>🧰 {provider.experience} years</span>
                        </div>

                        <div className="text-base font-semibold text-primary mb-4">
                          Base Price: ₹{provider.basePrice}
                        </div>

                        <p className="text-sm text-muted-foreground">
                          {provider.description ??
                            "Professional provider ready to serve you."}
                        </p>
                      </div>

                      {/* Book Button */}
                      <div className="w-full md:w-auto">
                        <button
                          className="w-full bg-primary text-white py-3 rounded-lg font-semibold"
                          onClick={() => {
                            setSelectedProvider(provider);

                            setBookingData((prev) => ({
                              ...prev,
                              providerId: provider.id,
                              categoryId: provider.categoryId ?? null,
                              amount: String(provider.basePrice ?? ""),
                            }));

                            setShowBookingModal(true);
                          }}
                        >
                          Book Service
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* City modal */}
      {showCityModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-96 text-center">
            <h2 className="text-2xl font-semibold mb-4">Choose Your City</h2>
            <p className="mb-6">Please select your city to find providers.</p>
            <div className="space-y-3">
              {["Pune", "Mumbai", "Delhi", "Bangalore"].map((c) => (
                <button
                  key={c}
                  onClick={() => handleCitySelect(c)}
                  className="w-full bg-primary text-white py-2 rounded-lg"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && selectedProvider && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[90%] max-w-md">
            <h2 className="text-2xl font-semibold mb-4 text-center">
              Book Service with {selectedProvider.name}
            </h2>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const token = localStorage.getItem("token");

                  const response = await fetch(
                    "http://localhost:8080/api/bookings",
                    {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                      },
                      body: JSON.stringify(bookingData),
                    }
                  );

                  if (!response.ok) throw new Error("Booking failed");

                  alert("Service booked successfully!");
                  setShowBookingModal(false);
                } catch (err) {
                  console.error(err);
                  alert("Failed to book service.");
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium">
                  Scheduled Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={bookingData.scheduledDate}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      scheduledDate: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-3 py-2 mt-1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Address</label>
                <input
                  type="text"
                  required
                  value={bookingData.address}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      address: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-3 py-2 mt-1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Amount</label>
                <input
                  type="number"
                  required
                  value={bookingData.amount}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      amount: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-3 py-2 mt-1"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-primary text-white py-2.5 rounded-lg"
                >
                  Confirm Booking
                </button>
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
