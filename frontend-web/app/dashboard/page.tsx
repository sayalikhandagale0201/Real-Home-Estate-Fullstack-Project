"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { 
  Search, 
  Heart, 
  MessageCircle, 
  FileText, 
  Calendar,
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  LogOut,
  Eye,
  Filter,
  User,
  Edit,
  Save,
  X
} from "lucide-react"

export default function RenterDashboard() {
  const [user, setUser] = useState({
    name: "Renter",
    email: "",
    role: "",
    id: null,
    phone: "",
  })
  const [properties, setProperties] = useState<any[]>([])
  const [favorites, setFavorites] = useState<any[]>([])
  const [inquiries, setInquiries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("browse")
  const [searchTerm, setSearchTerm] = useState("")
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: ""
  })
  const [saving, setSaving] = useState(false)

  // Check user role and fetch data on component mount
  useEffect(() => {
    const checkUserRoleAndFetchData = async () => {
      try {
        // Get user data from localStorage
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          // User data from localStorage already parsed
        
        // Check if user is a renter, if not redirect to appropriate dashboard
        if (userData.role !== "RENTER") {
          if (userData.role === "OWNER") {
            window.location.href = "/owner-dashboard"
          } else {
            window.location.href = "/"
          }
          return
        }
        
        setUser({
          name: userData.name,
          email: userData.email,
          role: userData.role,
          id: userData.id,
          phone: userData.phone || "",
        })
        
        setProfileForm({
          name: userData.name,
          phone: userData.phone || "",
        })
        
        // Fetch all properties for browsing
        await fetchProperties()
        
        // Fetch user's favorite properties
        await fetchFavorites(userData.id)
        
        // Fetch user's inquiries
        await fetchUserInquiries(userData.id)
      } else {
        // If no user data, redirect to login
        window.location.href = "/login"
        return
      }
    } catch (error) {
      // Failed to check user role, redirect to login
      // If there's an error, redirect to login
      window.location.href = "/login"
      return
    }
  }
  
  const fetchProperties = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/properties")
      if (!response.ok) {
        throw new Error("Failed to fetch properties")
      }
      const data = await response.json()
      setProperties(data)
    } catch (err) {
      // Error fetching properties
      setProperties([])
    }
  }
  
  const fetchFavorites = async (userId: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/favorites/user/${userId}`, {
        headers: {
          "User-Id": userId.toString()
        }
      })
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch favorites: ${response.status} ${response.statusText} - ${errorText}`)
      }
      
      const data = await response.json()
      
      // Validate the data structure
      if (Array.isArray(data)) {
        // Filter out any invalid favorites
        const validFavorites = data.filter(fav => {
          const isValid = fav && fav.property && fav.property.id;
          if (!isValid) {
          }
          return isValid;
        });
        setFavorites(validFavorites);
      } else {
        setFavorites([]);
      }
    } catch (err) {
      // Error fetching favorites
      setFavorites([]);
    }
  }
  
  const fetchUserInquiries = async (userId: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/inquiries/renter/${userId}`, {
        headers: {
          "User-Id": userId.toString()
      }
      })
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch inquiries: ${response.status} ${response.statusText} - ${errorText}`)
      }
      const data = await response.json()
      setInquiries(data)
    } catch (err) {
      // Error fetching inquiries
      setInquiries([])
    } finally {
      setLoading(false)
    }
  }
  
  checkUserRoleAndFetchData()
}, [])

  const toggleFavorite = async (propertyId: number) => {
    try {
      const storedUser = localStorage.getItem("user")
      if (!storedUser) {
        throw new Error("User not found. Please log in again.")
      }
      
      const userData = JSON.parse(storedUser)
      
      // Check if already favorited by looking in the current favorites array
      const isFavorited = favorites.some(fav => fav.property && fav.property.id === propertyId)
      
      if (isFavorited) {
        // Remove from favorites
        const response = await fetch(`http://localhost:8080/api/favorites?propertyId=${propertyId}`, {
          method: "DELETE",
          headers: {
            "User-Id": userData.id.toString()
          }
        })
        
        if (response.ok) {
        } else {
          const errorText = await response.text();
        }
        
        // Update local state regardless of response status
        const newFavorites = favorites.filter(fav => fav.property && fav.property.id !== propertyId);
        setFavorites(newFavorites);
      } else {
        // Add to favorites
        const response = await fetch(`http://localhost:8080/api/favorites?propertyId=${propertyId}`, {
          method: "POST",
          headers: {
            "User-Id": userData.id.toString()
          }
        })
        
        if (response.ok) {
          const newFavorite = await response.json()
          // Update local state regardless of response status
          const newFavorites = [...favorites, newFavorite];
          setFavorites(newFavorites);
        } else {
          const errorText = await response.text();
          // Still update UI to provide feedback to user
          // Create a temporary favorite object for UI update
          const tempFavorite = {
            id: Date.now(), // temporary ID
            userId: userData.id,
            property: { id: propertyId }, // minimal property object
            createdAt: new Date().toISOString()
          };
          const newFavorites = [...favorites, tempFavorite];
          setFavorites(newFavorites);
        }
      }
    } catch (err) {
      // Error toggling favorite
      alert(err instanceof Error ? err.message : "Failed to update favorite. Please try again.");
    }
  }

  const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem("user")
    // Redirect to login page
    window.location.href = "/login"
  }

  const filteredProperties = properties.filter(property => 
    property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    property.location.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const favoritePropertyIds = (() => {
    const ids = favorites.map(fav => {
      if (!fav || !fav.property) {
        return null;
      }
      return fav.property.id;
    }).filter(id => id !== null && id !== undefined);
    return ids;
  })();

  const handleProfileEdit = () => {
    setIsEditingProfile(true)
  }

  const handleProfileCancel = () => {
    setIsEditingProfile(false)
    setProfileForm({
      name: user.name,
      phone: user.phone,
    })
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleProfileSave = async () => {
    try {
      setSaving(true)
      
      // Validate form
      if (!profileForm.name.trim()) {
        alert("Name is required")
        setSaving(false)
        return
      }
      
      if (!profileForm.phone.trim()) {
        alert("Phone number is required")
        setSaving(false)
        return
      }
      
      // Get user data from localStorage
      const storedUser = localStorage.getItem("user")
      if (!storedUser) {
        throw new Error("User not found")
      }
      
      const userData = JSON.parse(storedUser)
      
      // Prepare update data (only name and phone)
      const updateData = {
        name: profileForm.name,
        phone: profileForm.phone,
        // Keep other fields unchanged
        email: userData.email,
        role: userData.role,
        password: userData.password // This will be ignored in the backend if not changed
      }
      
      // Make API call to update user
      const response = await fetch(`http://localhost:8080/api/users/${userData.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updateData)
      })
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update profile: ${response.status} ${response.statusText} - ${errorText}`)
      }
      
      const updatedUser = await response.json()
      
      // Update localStorage
      const newUser = {
        ...userData,
        name: updatedUser.name,
        phone: updatedUser.phone
      }
      localStorage.setItem("user", JSON.stringify(newUser))
      
      // Update state
      setUser(prev => ({
        ...prev,
        name: updatedUser.name,
        phone: updatedUser.phone
      }))
      
      // Exit edit mode
      setIsEditingProfile(false)
      alert("Profile updated successfully!")
    } catch (err) {
      // Error updating profile
      alert("Failed to update profile. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    )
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
              <div className="hidden md:flex items-center gap-4">
                <span className="text-foreground">Welcome, {user.name}</span>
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
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Renter Dashboard</h1>
            <p className="text-muted-foreground">Find your perfect rental property</p>
          </div>
        </div>

        {/* Profile Section */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="p-6 border-b border-border">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">Profile Information</h2>
              {!isEditingProfile ? (
                <button
                  onClick={handleProfileEdit}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                >
                  <Edit size={16} />
                  Edit Profile
                </button>
              ) : null}
            </div>
          </div>
          
          <div className="p-6">
            {isEditingProfile ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Name</label>
                    <input
                      type="text"
                      name="name"
                      value={profileForm.name}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Phone Number</label>
                    <input
                      type="text"
                      name="phone"
                      value={profileForm.phone}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3">
                  <button
                    onClick={handleProfileCancel}
                    className="flex items-center gap-2 border border-border text-foreground px-4 py-2 rounded-lg hover:bg-secondary transition"
                    disabled={saving}
                  >
                    <X size={16} />
                    Cancel
                  </button>
                  <button
                    onClick={handleProfileSave}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-semibold text-foreground">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-semibold text-foreground">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone Number</p>
                  <p className="font-semibold text-foreground">{user.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Role</p>
                  <p className="font-semibold text-foreground">{user.role}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="border-b border-border">
            <nav className="flex">
              <button
                onClick={() => setActiveTab("browse")}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                  activeTab === "browse"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Browse Properties
              </button>
              <button
                onClick={() => setActiveTab("favorites")}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                  activeTab === "favorites"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Favorites ({favorites.length})
              </button>
              <button
                onClick={() => setActiveTab("inquiries")}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                  activeTab === "inquiries"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                My Inquiries ({inquiries.length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Browse Properties Tab */}
            {activeTab === "browse" && (
              <div>
                {/* Search Bar */}
                <div className="mb-8">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input
                      type="text"
                      placeholder="Search properties by location or title..."
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Properties Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProperties.map((property) => (
                    <div key={property.id} className="border border-border rounded-lg overflow-hidden hover:shadow-md transition">
                      <div className="relative">
                        <div className="w-full h-48 bg-muted">
                          {property.imageUrls && property.imageUrls.length > 0 ? (
                            <img
                              src={property.imageUrls[0]}
                              alt={property.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // Fallback to placeholder if image fails to load
                                e.currentTarget.src = "/placeholder.svg";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="text-center">
                                <FileText className="mx-auto text-muted-foreground mb-2" size={32} />
                                <p className="text-muted-foreground text-sm">No image available</p>
                              </div>
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={() => toggleFavorite(property.id)}
                          className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-secondary transition"
                        >
                          <Heart 
                            size={18} 
                            className={favoritePropertyIds.includes(property.id) ? "text-destructive fill-current" : "text-foreground"} 
                          />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-lg text-foreground">{property.title}</h3>
                          <span className="font-bold text-primary">₹{property.rent?.toLocaleString()}/mo</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-3">
                          <MapPin size={16} />
                          <span className="text-sm">{property.location}</span>
                        </div>
                        <div className="flex gap-4 mb-4">
                          <div className="flex items-center gap-1">
                            <Bed size={16} className="text-muted-foreground" />
                            <span className="text-sm">{property.bhk} BHK</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Bath size={16} className="text-muted-foreground" />
                            <span className="text-sm">{property.bath} Bath</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Maximize2 size={16} className="text-muted-foreground" />
                            <span className="text-sm">{property.size} sq ft</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Link
                            href={`/property/${property.id}`}
                            className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:opacity-90 transition text-center text-sm font-semibold"
                          >
                            View Details
                          </Link>
                          <button className="p-2 border border-border rounded-lg hover:bg-secondary transition">
                            <MessageCircle size={18} className="text-foreground" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredProperties.length === 0 && (
                  <div className="text-center py-12">
                    <FileText className="mx-auto text-muted-foreground mb-4" size={48} />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No properties found</h3>
                    <p className="text-muted-foreground">Try adjusting your search criteria</p>
                  </div>
                )}
              </div>
            )}

            {/* Favorites Tab */}
            {activeTab === "favorites" && (
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6">Your Favorite Properties</h2>
                {favorites.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((favorite) => {
                      // Check if favorite has a valid property
                      if (!favorite.property) {
                        return null;
                      }
                      
                      const property = favorite.property;
                      return (
                        <div key={property.id} className="border border-border rounded-lg overflow-hidden hover:shadow-md transition">
                          <div className="relative">
                            <div className="w-full h-48 bg-muted">
                              {property.imageUrls && property.imageUrls.length > 0 ? (
                                <img
                                  src={property.imageUrls[0]}
                                  alt={property.title}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    // Fallback to placeholder if image fails to load
                                    e.currentTarget.src = "/placeholder.svg";
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <div className="text-center">
                                    <FileText className="mx-auto text-muted-foreground mb-2" size={32} />
                                    <p className="text-muted-foreground text-sm">No image available</p>
                                  </div>
                                </div>
                              )}
                            </div>
                            <button 
                              onClick={() => toggleFavorite(property.id)}
                              className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-secondary transition"
                            >
                              <Heart size={18} className="text-destructive fill-current" />
                            </button>
                          </div>
                          <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-semibold text-lg text-foreground">{property.title}</h3>
                              <span className="font-bold text-primary">₹{property.rent?.toLocaleString()}/mo</span>
                            </div>
                            <div className="flex items-center gap-1 text-muted-foreground mb-3">
                              <MapPin size={16} />
                              <span className="text-sm">{property.location}</span>
                            </div>
                            <div className="flex gap-4 mb-4">
                              <div className="flex items-center gap-1">
                                <Bed size={16} className="text-muted-foreground" />
                                <span className="text-sm">{property.bhk} BHK</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Bath size={16} className="text-muted-foreground" />
                                <span className="text-sm">{property.bath} Bath</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Maximize2 size={16} className="text-muted-foreground" />
                                <span className="text-sm">{property.size} sq ft</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Link
                                href={`/property/${property.id}`}
                                className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:opacity-90 transition text-center text-sm font-semibold"
                              >
                                View Details
                              </Link>
                              <button className="p-2 border border-border rounded-lg hover:bg-secondary transition">
                                <MessageCircle size={18} className="text-foreground" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Heart className="mx-auto text-muted-foreground mb-4" size={48} />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No favorites yet</h3>
                    <p className="text-muted-foreground mb-4">Start browsing properties and save your favorites</p>
                    <button 
                      onClick={() => setActiveTab("browse")}
                      className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                    >
                      Browse Properties
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Inquiries Tab */}
            {activeTab === "inquiries" && (
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6">Your Property Inquiries</h2>
                {inquiries.length > 0 ? (
                  <div className="space-y-4">
                    {inquiries.map((inquiry) => (
                      <div key={inquiry.id} className="border border-border rounded-lg p-4 hover:bg-secondary/50 transition">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-foreground">{inquiry.propertyTitle}</h3>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              inquiry.status === "PENDING"
                                ? "bg-yellow-100 text-yellow-800"
                                : inquiry.status === "REPLIED"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {inquiry.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                          <span>To: Property Owner</span>
                          <span>•</span>
                          <span>{new Date(inquiry.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-foreground mb-3">{inquiry.message}</p>
                        {inquiry.replyMessage && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-3">
                            <p className="font-semibold text-blue-800 mb-2">Owner's Reply:</p>
                            <p className="text-blue-700">{inquiry.replyMessage}</p>
                            {inquiry.repliedAt && (
                              <p className="text-xs text-blue-600 mt-2">
                                Replied on: {new Date(inquiry.repliedAt).toLocaleString()}
                              </p>
                            )}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Link 
                            href={`/property/${inquiry.propertyId}`}
                            className="text-sm bg-primary text-primary-foreground px-3 py-1 rounded hover:opacity-90 transition"
                          >
                            View Property
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <MessageCircle className="mx-auto text-muted-foreground mb-4" size={48} />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No inquiries yet</h3>
                    <p className="text-muted-foreground mb-4">When you inquire about properties, they will appear here</p>
                    <button 
                      onClick={() => setActiveTab("browse")}
                      className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
                    >
                      Browse Properties
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}