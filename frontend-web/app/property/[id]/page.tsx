"use client"

import { useState, useEffect, use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  ArrowLeft, 
  Heart, 
  MessageCircle,
  Calendar,
  User,
  Phone,
  Mail,
  FileText
} from "lucide-react"

export default function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const unwrappedParams = use(params)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [property, setProperty] = useState<any>(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const [inquiryForm, setInquiryForm] = useState({
    message: ""
  })
  const [showInquiryForm, setShowInquiryForm] = useState(false)
  const [error, setError] = useState("")
  // New states for owner contact information
  const [showOwnerContact, setShowOwnerContact] = useState(false)
  const [ownerInfo, setOwnerInfo] = useState<any>(null)
  const [loadingOwnerInfo, setLoadingOwnerInfo] = useState(false)
  // New state for login prompt
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  // Fetch user data and property data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user data from localStorage
        const storedUser = localStorage.getItem("user")
        
        // Fetch property data (available to all users)
        const response = await fetch(`http://localhost:8080/api/properties/${unwrappedParams.id}`)
        
        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`Failed to fetch property: ${response.status} ${response.statusText}`)
        }
        
        const propertyData = await response.json()
        console.log("Property data received:", propertyData); // Debug log
        setProperty(propertyData)
        
        // If user is logged in, check if they're a renter and fetch favorites
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          setUser(userData)
          
          // Check if user is a renter
          if (userData.role !== "RENTER") {
            router.push("/")
            return
          }
          
          // Check if property is favorited
          await checkIfFavorited(userData.id, unwrappedParams.id)
        }
      } catch (err) {
        console.error("Error fetching data:", err)
        setError(err instanceof Error ? err.message : "Failed to load property data")
      } finally {
        setLoading(false)
      }
    }

    if (unwrappedParams.id) {
      fetchData()
    } else {
      setError("Property ID is missing")
      setLoading(false)
    }
  }, [unwrappedParams.id, router])

  // Function to fetch owner information
  const fetchOwnerInfo = async (ownerId: number) => {
    console.log("Fetching owner info for ID:", ownerId); // Debug log
    
    setLoadingOwnerInfo(true)
    try {
      const response = await fetch(`http://localhost:8080/api/users/${ownerId}`)
      
      if (!response.ok) {
        throw new Error("Failed to fetch owner information")
      }
      
      const ownerData = await response.json()
      console.log("Owner data received:", ownerData); // Debug log
      setOwnerInfo(ownerData)
    } catch (err) {
      console.error("Error fetching owner info:", err)
      alert("Failed to load owner contact information")
    } finally {
      setLoadingOwnerInfo(false)
    }
  }

  const checkIfFavorited = async (userId: number, propertyId: string) => {
    try {
      const response = await fetch(`http://localhost:8080/api/favorites/check?propertyId=${propertyId}`, {
        headers: {
          "User-Id": userId.toString()
        }
      })
      
      if (!response.ok) {
        throw new Error("Failed to check favorite status")
      }
      
      const isFavorited = await response.json()
      setIsFavorite(isFavorited)
    } catch (err) {
      console.error("Error checking favorite status:", err)
    }
  }

  const handleInquiryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInquiryForm({
      ...inquiryForm,
      [e.target.name]: e.target.value
    })
  }

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Check if user is logged in
    const storedUser = localStorage.getItem("user")
    if (!storedUser) {
      setShowLoginPrompt(true)
      return
    }
    
    try {
      const userData = JSON.parse(storedUser)
      
      // Validate message
      if (!inquiryForm.message.trim()) {
        throw new Error("Please enter your inquiry message")
      }
      
      // Submit inquiry to backend
      const response = await fetch(`http://localhost:8080/api/inquiries?propertyId=${unwrappedParams.id}&message=${encodeURIComponent(inquiryForm.message)}`, {
        method: "POST",
        headers: {
          "User-Id": userData.id.toString()
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to submit inquiry: ${response.status} ${response.statusText}`)
      }

      const result = await response.json()
      console.log("Inquiry submitted successfully:", result)
      
      alert("Inquiry submitted successfully!")
      setShowInquiryForm(false)
      setInquiryForm({ message: "" })
    } catch (err) {
      console.error("Error submitting inquiry:", err)
      alert(err instanceof Error ? err.message : "Failed to submit inquiry. Please try again.")
    }
  }

  const toggleFavorite = async () => {
    // Check if user is logged in
    const storedUser = localStorage.getItem("user")
    if (!storedUser) {
      setShowLoginPrompt(true)
      return
    }
    
    try {
      const userData = JSON.parse(storedUser)
      
      if (isFavorite) {
        // Remove from favorites
        const response = await fetch(`http://localhost:8080/api/favorites?propertyId=${unwrappedParams.id}`, {
          method: "DELETE",
          headers: {
            "User-Id": userData.id.toString()
          }
        })
        
        // Even if the response is not ok, we still want to update the UI state
        // This handles cases where the backend might have inconsistencies
        setIsFavorite(false)
      } else {
        // Add to favorites
        const response = await fetch(`http://localhost:8080/api/favorites?propertyId=${unwrappedParams.id}`, {
          method: "POST",
          headers: {
            "User-Id": userData.id.toString()
          }
        })
        
        // Even if the response is not ok, we still want to update the UI state
        // This handles cases where the backend might have inconsistencies
        setIsFavorite(true)
      }
    } catch (err) {
      console.error("Error toggling favorite:", err)
      // Reset the favorite state to its previous value in case of error
      setIsFavorite(!isFavorite)
      alert(err instanceof Error ? err.message : "Failed to update favorite. Please try again.")
    }
  }

  // Handle showing owner contact information
  const handleShowContactInfo = async () => {
    // Check if user is logged in
    const storedUser = localStorage.getItem("user")
    if (!storedUser) {
      setShowLoginPrompt(true)
      return
    }
    
    console.log("Property data:", property); // Debug log to see property structure
    if (property) {
      // Try multiple ways to get the owner ID
      let ownerId = null;
      
      // Check if ownerId is directly available
      if (property.ownerId) {
        ownerId = property.ownerId;
      } 
      // Check if owner object is available with an id
      else if (property.owner && property.owner.id) {
        ownerId = property.owner.id;
      }
      // Check if there's an owner_id field (snake case)
      else if (property.owner_id) {
        ownerId = property.owner_id;
      }
      // Last resort: try to get from the full property object
      else if (property.ownerId === undefined && property.owner === undefined) {
        // This might be a serialization issue, let's refetch the property
        try {
          const response = await fetch(`http://localhost:8080/api/properties/${unwrappedParams.id}`);
          if (response.ok) {
            const freshPropertyData = await response.json();
            console.log("Fresh property data:", freshPropertyData);
            if (freshPropertyData.ownerId) {
              ownerId = freshPropertyData.ownerId;
            } else if (freshPropertyData.owner && freshPropertyData.owner.id) {
              ownerId = freshPropertyData.owner.id;
            }
          }
        } catch (err) {
          console.error("Error refetching property:", err);
        }
      }
      
      if (ownerId) {
        await fetchOwnerInfo(ownerId);
        setShowOwnerContact(true);
      } else {
        console.error("Unable to find owner ID in property data:", property);
        alert("Unable to find owner information for this property. Please try again later.");
      }
    }
  }

  // Handle hiding owner contact information
  const handleHideContactInfo = () => {
    setShowOwnerContact(false)
  }

  // Handle login redirect
  const handleLoginRedirect = () => {
    // Store the current property ID in localStorage to redirect back after login
    localStorage.setItem("redirectAfterLogin", `/property/${unwrappedParams.id}`)
    router.push("/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading property details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive text-2xl mb-4">Error</div>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Link href="/" className="text-primary hover:underline">
            Back to Home
          </Link>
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
              Please login to access this feature and interact with property listings.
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
            <Link 
              href="/" 
              className="flex items-center gap-2 text-foreground hover:text-primary transition"
            >
              <ArrowLeft size={20} />
              Back to Home
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {property && (
          <>
            {/* Property Header */}
            <div className="mb-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-2">{property.title}</h1>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin size={20} />
                    <span>{property.location}</span>
                  </div>
                </div>
                <button 
                  onClick={toggleFavorite}
                  className="p-3 rounded-full border border-border hover:bg-secondary transition"
                >
                  <Heart 
                    size={24} 
                    className={isFavorite ? "text-destructive fill-current" : "text-foreground"} 
                  />
                </button>
              </div>
              
              <div className="flex flex-wrap gap-4 mt-6">
                <div className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg">
                  <Bed size={20} className="text-muted-foreground" />
                  <span className="font-semibold">{property.bhk} BHK</span>
                </div>
                <div className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg">
                  <Bath size={20} className="text-muted-foreground" />
                  <span className="font-semibold">{property.bath} Bath</span>
                </div>
                <div className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg">
                  <Maximize2 size={20} className="text-muted-foreground" />
                  <span className="font-semibold">{property.size} sq ft</span>
                </div>
                <div className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg">
                  <FileText size={20} className="text-muted-foreground" />
                  <span className="font-semibold capitalize">{property.propertyType?.toLowerCase().replace(/_/g, ' ')}</span>
                </div>
              </div>
              
              <div className="mt-6">
                <span className="text-3xl font-bold text-primary">₹{property.rent?.toLocaleString()}</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </div>
            
            {/* Property Images */}
            <div className="mb-12">
              <div className="bg-muted rounded-lg overflow-hidden h-96">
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
                      <FileText className="mx-auto text-muted-foreground mb-2" size={48} />
                      <p className="text-muted-foreground">No image available</p>
                    </div>
                  </div>
                )}
              </div>
              
              {property.imageUrls && property.imageUrls.length > 1 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
                  {property.imageUrls.slice(1).map((image: string, index: number) => (
                    <div key={index} className="bg-muted rounded-lg overflow-hidden h-24">
                      <img
                        src={image}
                        alt={`${property.title} ${index + 2}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to placeholder if image fails to load
                          e.currentTarget.src = "/placeholder.svg";
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Property Details */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                  <h2 className="text-2xl font-bold text-foreground mb-4">Description</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {property.description || "No description available for this property."}
                  </p>
                </div>
                
                {property.amenities && property.amenities.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                    <h2 className="text-2xl font-bold text-foreground mb-4">Amenities</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {property.amenities.map((amenity: string, index: number) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-primary"></div>
                          <span className="text-foreground">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Sidebar */}
              <div className="space-y-6">
                {/* Owner Info - Always show this section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-2xl font-bold text-foreground mb-4">Property Owner</h2>
                  {showOwnerContact ? (
                    <div>
                      {loadingOwnerInfo ? (
                        <div className="flex justify-center py-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        </div>
                      ) : ownerInfo ? (
                        <div>
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                              <User size={24} className="text-primary-foreground" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{ownerInfo.name}</p>
                              <p className="text-sm text-muted-foreground">Verified Owner</p>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                              <Phone size={20} className="text-muted-foreground" />
                              <span className="text-foreground">{ownerInfo.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                              <Mail size={20} className="text-muted-foreground" />
                              <span className="text-foreground">{ownerInfo.email}</span>
                            </div>
                          </div>
                          
                          <button 
                            onClick={handleHideContactInfo}
                            className="w-full mt-4 text-sm text-muted-foreground hover:text-foreground transition"
                          >
                            Hide Contact Information
                          </button>
                        </div>
                      ) : (
                        <div>
                          <p className="text-muted-foreground mb-4">Failed to load owner information</p>
                          <button 
                            onClick={handleHideContactInfo}
                            className="w-full text-sm text-muted-foreground hover:text-foreground transition"
                          >
                            Try Again
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                          <User size={24} className="text-primary-foreground" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">Property Owner</p>
                          <p className="text-sm text-muted-foreground">Verified Owner</p>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <button 
                          onClick={handleShowContactInfo}
                          className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-lg hover:opacity-90 transition"
                        >
                          <Phone size={20} />
                          <span>Show Phone Number</span>
                        </button>
                        <button 
                          onClick={handleShowContactInfo}
                          className="w-full flex items-center justify-center gap-2 border border-border py-3 rounded-lg hover:bg-secondary transition"
                        >
                          <Mail size={20} />
                          <span>Send Email</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Inquiry Form */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-2xl font-bold text-foreground mb-4">Interested in this property?</h2>
                  <p className="text-muted-foreground mb-4">
                    Contact the owner directly for more information or to schedule a viewing.
                  </p>
                  
                  <div className="space-y-3 mb-4">
                    <button
                      onClick={() => {
                        // Check if user is logged in
                        const storedUser = localStorage.getItem("user")
                        if (!storedUser) {
                          setShowLoginPrompt(true)
                          return
                        }
                        // Redirect to pay rent page with this property ID
                        router.push(`/pay-rent?propertyId=${unwrappedParams.id}`)
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-lg hover:opacity-90 transition"
                    >
                      <span>Pay From Here</span>
                    </button>
                  </div>
                  
                  {!showInquiryForm ? (
                    <button
                      onClick={() => {
                        // Check if user is logged in
                        const storedUser = localStorage.getItem("user")
                        if (!storedUser) {
                          setShowLoginPrompt(true)
                          return
                        }
                        setShowInquiryForm(true)
                      }}
                      className="w-full flex items-center justify-center gap-2 border border-border py-3 rounded-lg hover:bg-secondary transition"
                    >
                      <MessageCircle size={20} />
                      <span>Send Inquiry</span>
                    </button>
                  ) : (
                    <form onSubmit={handleInquirySubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-foreground mb-2">
                          Your Message
                        </label>
                        <textarea
                          name="message"
                          value={inquiryForm.message}
                          onChange={handleInquiryChange}
                          placeholder="I'm interested in this property. Please let me know more details..."
                          className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                          rows={4}
                          required
                        />
                      </div>
                      
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setShowInquiryForm(false)}
                          className="flex-1 border border-border text-foreground py-3 rounded-lg hover:bg-secondary transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 bg-primary text-primary-foreground py-3 rounded-lg hover:opacity-90 transition"
                        >
                          Send Inquiry
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}