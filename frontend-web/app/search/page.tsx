"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { MapPin, Bed, Bath, Maximize2, Heart, Menu, X, SearchIcon, Sliders, ArrowUpDown } from "lucide-react"

export default function SearchPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [filters, setFilters] = useState({
    search: "",
    priceMin: "",
    priceMax: "",
    bhk: "",
    city: "",
    propertyType: "all",
    furnishing: "all",
    sortBy: "newest",
  })
  const [favorites, setFavorites] = useState<number[]>([])
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  // New state for login prompt
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  // Fetch user data and properties from backend
  useEffect(() => {
    const fetchUserData = async () => {
      const storedUser = localStorage.getItem("user")
      if (storedUser) {
        setUser(JSON.parse(storedUser))
      }
    }
    
    const fetchProperties = async () => {
      try {
        setLoading(true)
        const response = await fetch("http://localhost:8080/api/properties")
        if (!response.ok) {
          throw new Error("Failed to fetch properties")
        }
        const data = await response.json()
        setProperties(data)
        setLoading(false)
      } catch (err) {
        // Error fetching properties
        setProperties([])
        setLoading(false)
      }
    }

    fetchUserData()
    fetchProperties()
  }, [])

  // Fetch user's favorites
  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user || user.role !== "RENTER") return
      
      try {
        const response = await fetch(`http://localhost:8080/api/favorites/user/${user.id}`, {
          headers: {
            "User-Id": user.id.toString()
          }
        })
        if (!response.ok) {
          throw new Error("Failed to fetch favorites")
        }
        const data = await response.json()
        // Extract property IDs from favorites
        const favoriteIds = data.map((fav: any) => fav.property.id)
        setFavorites(favoriteIds)
      } catch (err) {
        // Error fetching favorites
      }
    }

    fetchFavorites()
  }, [user])

  const toggleFavorite = async (propertyId: number) => {
    // Check if user is logged in
    const storedUser = localStorage.getItem("user")
    if (!storedUser) {
      setShowLoginPrompt(true)
      return
    }
    
    if (user.role !== "RENTER") {
      alert("Only renters can add favorites")
      return
    }
    
    try {
      if (favorites.includes(propertyId)) {
        // Remove from favorites
        const response = await fetch(`http://localhost:8080/api/favorites?propertyId=${propertyId}`, {
          method: "DELETE",
          headers: {
            "User-Id": user.id.toString()
          }
        })
        
        // Update UI state regardless of response status
        setFavorites(favorites.filter(id => id !== propertyId))
      } else {
        // Add to favorites
        const response = await fetch(`http://localhost:8080/api/favorites?propertyId=${propertyId}`, {
          method: "POST",
          headers: {
            "User-Id": user.id.toString()
          }
        })
        
        // Update UI state regardless of response status
        setFavorites([...favorites, propertyId])
      }
    } catch (err) {
      // Error toggling favorite
      // Revert the UI state change in case of error
      if (favorites.includes(propertyId)) {
        setFavorites(favorites.filter(id => id !== propertyId))
      } else {
        setFavorites([...favorites, propertyId])
      }
      alert("Failed to update favorite. Please try again.")
    }
  }

  // Handle login redirect
  const handleLoginRedirect = () => {
    // Store the current path in localStorage to redirect back after login
    localStorage.setItem("redirectAfterLogin", "/search")
    window.location.href = "/login"
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    })
  }

  // Filter properties based on filters
  const filteredProperties = properties.filter((property) => {
    // Search filter
    if (filters.search && !property.location.toLowerCase().includes(filters.search.toLowerCase())) {
      return false
    }
    
    // BHK filter
    if (filters.bhk && property.bhk.toString() !== filters.bhk) {
      return false
    }
    
    // Property type filter
    if (filters.propertyType !== "all" && 
        property.propertyType.toLowerCase() !== filters.propertyType.toLowerCase()) {
      return false
    }
    
    // Furnishing filter
    if (filters.furnishing !== "all" && 
        property.furnishing.toLowerCase() !== filters.furnishing.toLowerCase()) {
      return false
    }
    
    // Price filters
    if (filters.priceMin && property.rent < parseFloat(filters.priceMin)) {
      return false
    }
    
    if (filters.priceMax && property.rent > parseFloat(filters.priceMax)) {
      return false
    }
    
    return true
  }).sort((a, b) => {
    // Sort by selected option
    switch (filters.sortBy) {
      case "price-low":
        return a.rent - b.rent
      case "price-high":
        return b.rent - a.rent
      case "size":
        return b.size - a.size
      case "newest":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading properties...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-foreground mb-2">Login Required</h3>
            <p className="text-muted-foreground mb-6">
              Please login to add properties to favorites and access other features.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="flex-1 border border-border text-foreground py-2 rounded-lg hover:bg-secondary transition"
              >
                Cancel
              </button>
              <button
                onClick={handleLoginRedirect}
                className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg hover:opacity-90 transition"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      )}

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
              <Link href="/search" className="text-foreground hover:text-primary transition font-medium">
                Search
              </Link>
              {user && user.role === "OWNER" && (
                <Link href="/list-property" className="text-foreground hover:text-primary transition">
                  List Property
                </Link>
              )}
              <Link href="/services" className="text-foreground hover:text-primary transition">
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Find Your Perfect Home</h1>
          <p className="text-muted-foreground">Browse through thousands of verified properties</p>
        </div>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <div
            className={`${
              isFiltersOpen ? "block" : "hidden"
            } md:block w-full md:w-64 bg-white rounded-lg shadow-md p-6 h-fit`}
          >
            <div className="flex items-center justify-between md:block mb-6">
              <h2 className="text-lg font-bold text-foreground">Filters</h2>
              <button
                onClick={() => setIsFiltersOpen(false)}
                className="md:hidden text-foreground hover:text-primary transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Search Input */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Search</label>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <input
                    type="text"
                    name="search"
                    placeholder="City or locality"
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                </div>
              </div>

              {/* Property Type */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Property Type</label>
                <select
                  name="propertyType"
                  value={filters.propertyType}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="apartment">Apartment</option>
                  <option value="villa">Villa</option>
                  <option value="studio">Studio</option>
                  <option value="independent_house">Independent House</option>
                  <option value="penthouse">Penthouse</option>
                </select>
              </div>

              {/* Furnishing */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Furnishing</label>
                <select
                  name="furnishing"
                  value={filters.furnishing}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="fully_furnished">Fully Furnished</option>
                  <option value="semi_furnished">Semi Furnished</option>
                  <option value="unfurnished">Unfurnished</option>
                </select>
              </div>

              {/* BHK */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Bedrooms</label>
                <select
                  name="bhk"
                  value={filters.bhk}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                >
                  <option value="">Any</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Price Range (₹)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="priceMin"
                    placeholder="Min"
                    value={filters.priceMin}
                    onChange={handleFilterChange}
                    className="px-3 py-2 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                  <input
                    type="number"
                    name="priceMax"
                    placeholder="Max"
                    value={filters.priceMax}
                    onChange={handleFilterChange}
                    className="px-3 py-2 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                </div>
              </div>

              {/* Apply Filters Button */}
              <button className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-semibold hover:opacity-90 transition">
                Apply Filters
              </button>
            </div>
          </div>

          {/* Properties Grid */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {filteredProperties.length} Properties Found
                </h2>
                <p className="text-sm text-muted-foreground">
                  {filters.search ? `Results for "${filters.search}"` : "Showing all properties"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <ArrowUpDown size={16} className="text-muted-foreground" />
                  <select
                    name="sortBy"
                    value={filters.sortBy}
                    onChange={handleFilterChange}
                    className="text-sm border border-border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="newest">Newest</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="size">Size: Largest First</option>
                  </select>
                </div>
                <button
                  onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                  className="md:hidden flex items-center gap-2 bg-secondary text-foreground px-4 py-2 rounded-lg"
                >
                  <Sliders size={16} />
                  Filters
                </button>
              </div>
            </div>

            {filteredProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProperties.map((property) => (
                  <div key={property.id} className="border border-border rounded-lg overflow-hidden hover:shadow-md transition">
                    <div className="relative">
                      <img
                        src={property.imageUrls && property.imageUrls.length > 0 ? property.imageUrls[0] : "/placeholder.svg"}
                        alt={property.title}
                        className="w-full h-48 object-cover"
                      />
                      <button 
                        onClick={() => toggleFavorite(property.id)}
                        className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition"
                      >
                        <Heart 
                          size={18} 
                          className={favorites.includes(property.id) ? "text-destructive fill-destructive" : "text-foreground"} 
                        />
                      </button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-foreground mb-1">{property.title}</h3>
                      <div className="flex items-center gap-1 text-muted-foreground mb-2">
                        <MapPin size={16} />
                        <span className="text-sm">{property.location}</span>
                      </div>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex gap-2">
                          <div className="flex items-center gap-1 text-sm">
                            <Bed size={16} className="text-muted-foreground" />
                            <span>{property.bhk} BHK</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <Bath size={16} className="text-muted-foreground" />
                            <span>{property.bath} Bath</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <Maximize2 size={16} className="text-muted-foreground" />
                            <span>{property.size} sq ft</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="text-lg font-bold text-primary">₹{property.rent?.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">/month</div>
                      </div>
                      <Link 
                        href={`/property/${property.id}`} 
                        className="block mt-4 text-center bg-secondary text-foreground py-2 rounded-lg font-medium hover:opacity-90 transition"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">No properties found matching your criteria</div>
                <button 
                  onClick={() => setFilters({
                    search: "",
                    priceMin: "",
                    priceMax: "",
                    bhk: "",
                    city: "",
                    propertyType: "all",
                    furnishing: "all",
                    sortBy: "newest",
                  })}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}