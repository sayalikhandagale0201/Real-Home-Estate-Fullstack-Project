"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { MapPin, Bed, Bath, Maximize2, Heart, Menu, X, LogOut, ArrowRight, Plus } from "lucide-react"

export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [featuredProperties, setFeaturedProperties] = useState<any[]>([])
  const [allProperties, setAllProperties] = useState<any[]>([]) // Store all properties for search
  const [searchTerm, setSearchTerm] = useState("") // State for search term

  // Check if user is logged in
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setIsLoggedIn(true)
      setUser(JSON.parse(storedUser))
    }
  }, [])

  // Fetch all properties
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/properties")
        if (!response.ok) {
          throw new Error("Failed to fetch properties")
        }
        const data = await response.json()
        setAllProperties(data) // Store all properties
        // Take first 3 properties as featured
        setFeaturedProperties(data.slice(0, 3))
      } catch (err) {
        // Fallback to hardcoded data if API fails
        setAllProperties([
          {
            id: 1,
            title: "Luxury 3BHK Apartment",
            location: "Bandra, Mumbai",
            rent: "₹85,000",
            bhk: 3,
            bath: 3,
            size: 1800,
            image: "/placeholder.svg?key=prop1",
          },
          {
            id: 2,
            title: "Modern 2BHK Villa",
            location: "Whitefield, Bangalore",
            rent: "₹65,000",
            bhk: 2,
            bath: 2,
            size: 1200,
            image: "/placeholder.svg?key=prop2",
          },
          {
            id: 3,
            title: "Cozy Studio Apartment",
            location: "Powai, Mumbai",
            rent: "₹35,000",
            bhk: 1,
            bath: 1,
            size: 600,
            image: "/placeholder.svg?key=prop3",
          },
        ])
        setFeaturedProperties([
          {
            id: 1,
            title: "Luxury 3BHK Apartment",
            location: "Bandra, Mumbai",
            rent: "₹85,000",
            bhk: 3,
            bath: 3,
            size: 1800,
            image: "/placeholder.svg?key=prop1",
          },
          {
            id: 2,
            title: "Modern 2BHK Villa",
            location: "Whitefield, Bangalore",
            rent: "₹65,000",
            bhk: 2,
            bath: 2,
            size: 1200,
            image: "/placeholder.svg?key=prop2",
          },
          {
            id: 3,
            title: "Cozy Studio Apartment",
            location: "Powai, Mumbai",
            rent: "₹35,000",
            bhk: 1,
            bath: 1,
            size: 600,
            image: "/placeholder.svg?key=prop3",
          },
        ])
      }
    }

    fetchProperties()
  }, [])

  // Filter properties based on search term
  const filteredProperties = allProperties.filter(property => {
    if (!searchTerm) return true // Show all if no search term
    const searchTermLower = searchTerm.toLowerCase()
    return (
      property.title?.toLowerCase().includes(searchTermLower) ||
      property.location?.toLowerCase().includes(searchTermLower) ||
      property.propertyType?.toLowerCase().includes(searchTermLower)
    )
  })

  // Handle search submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Search is handled by the filter above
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

            {/* Mobile menu button */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-foreground">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Desktop menu */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/search" className="text-foreground hover:text-primary transition">
                Search
              </Link>
              {user && user.role === "OWNER" && (
                <Link href="/list-property" className="text-foreground hover:text-primary transition">
                  List Property
                </Link>
              )}
              {user && user.role === "ADMIN" && (
                <Link href="/admin" className="text-foreground hover:text-primary transition">
                  Admin Dashboard
                </Link>
              )}
              <Link href="/services" className="text-foreground hover:text-primary transition">
                Services
              </Link>


              {isLoggedIn ? (
                <button
                  onClick={() => {
                    localStorage.removeItem("user")
                    setIsLoggedIn(false)
                    window.location.href = "/"
                  }}
                  className="flex items-center gap-2 bg-destructive text-destructive-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              ) : (
                <Link
                  href="/login"
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>

          {/* Mobile menu */}
          {isMenuOpen && (
            <div className="md:hidden pb-4 space-y-2">
              <Link href="/search" className="block text-foreground hover:text-primary transition">
                Search
              </Link>
              {user && user.role === "OWNER" && (
                <Link href="/list-property" className="block text-foreground hover:text-primary transition">
                  List Property
                </Link>
              )}
              {user && user.role === "ADMIN" && (
                <Link href="/admin" className="block text-foreground hover:text-primary transition">
                  Admin Dashboard
                </Link>
              )}
              <Link href="/services" className="block text-foreground hover:text-primary transition">
                Services
              </Link>


              <Link href="/login" className="block text-foreground hover:text-primary transition">
                Sign In
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">Find Your Perfect Home</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Direct from owners, zero brokerage. Transparent, trusted, and simple property marketplace.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto mb-8">
            <input
              type="text"
              placeholder="Search by city, locality or landmark..."
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button 
              type="submit"
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:opacity-90 transition font-semibold"
            >
              Search
            </button>
          </form>

          {/* Quick Actions */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            <button className="px-4 py-2 bg-white border-2 border-primary text-primary rounded-lg hover:bg-primary hover:text-primary-foreground transition">
              Rent
            </button>
            <button className="px-4 py-2 bg-white border-2 border-primary text-primary rounded-lg hover:bg-primary hover:text-primary-foreground transition">
              Buy
            </button>
            {user && user.role === "OWNER" && (
              <button className="px-4 py-2 bg-white border-2 border-primary text-primary rounded-lg hover:bg-primary hover:text-primary-foreground transition">
                List Property
              </button>
            )}
            <Link href="/pay-rent" className="px-4 py-2 bg-white border-2 border-primary text-primary rounded-lg hover:bg-primary hover:text-primary-foreground transition">
              Pay Rent
            </Link>

          </div>

          {/* USP */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-primary">0%</div>
              <div className="text-sm text-muted-foreground">Brokerage</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-primary">10K+</div>
              <div className="text-sm text-muted-foreground">Properties</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-primary">100K+</div>
              <div className="text-sm text-muted-foreground">Users</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-primary">24/7</div>
              <div className="text-sm text-muted-foreground">Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Properties */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-foreground mb-8">
            {searchTerm ? `Search Results (${filteredProperties.length})` : "Featured Properties"}
          </h2>

          {filteredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredProperties.slice(0, 3).map((property) => (
                <Link key={property.id} href={`/property/${property.id}`}>
                  <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition cursor-pointer group">
                    <div className="relative overflow-hidden h-64">
                      <img
                        src={property.imageUrls && property.imageUrls.length > 0 ? property.imageUrls[0] : "/placeholder.svg"}
                        alt={property.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                      <button className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-100">
                        <Heart size={20} className="text-destructive" />
                      </button>
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-foreground mb-2">{property.title}</h3>

                      <div className="flex items-center gap-1 text-muted-foreground mb-4">
                        <MapPin size={16} />
                        <span className="text-sm">{property.location}</span>
                      </div>

                      <div className="mb-4">
                        <div className="text-2xl font-bold text-primary mb-2">
                          ₹{property.rent?.toLocaleString()}
                          <span className="text-sm text-muted-foreground">/mo</span>
                        </div>
                      </div>

                      <div className="flex gap-4 text-sm text-muted-foreground border-t pt-4">
                        <div className="flex items-center gap-1">
                          <Bed size={16} />
                          <span>{property.bhk} BHK</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bath size={16} />
                          <span>{property.bath} Bath</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Maximize2 size={16} />
                          <span>{property.size} sqft</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No properties found matching "{searchTerm}"</p>
              <button 
                onClick={() => setSearchTerm("")}
                className="mt-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="bg-secondary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-foreground mb-12 text-center">Why Choose HomeEase?</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-4">No Broker</div>
              <p className="text-muted-foreground">Direct connection with property owners means no middleman fees.</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-4">Verified</div>
              <p className="text-muted-foreground">All listings are verified and authentic for your peace of mind.</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-4">Secure</div>
              <p className="text-muted-foreground">Integrated payments and digital agreements for safe transactions.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-12">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Find Your Home?</h2>
          <p className="mb-8 text-lg opacity-90">
            Join thousands of users finding their perfect home with zero brokerage.
          </p>
          <Link
            href="/search"
            className="inline-block bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Browse Properties
          </Link>
        </div>
      </div>
    </div>
  )
}