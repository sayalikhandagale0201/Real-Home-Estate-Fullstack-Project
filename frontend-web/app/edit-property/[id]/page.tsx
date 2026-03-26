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
  Save, 
  Upload,
  Plus,
  X
} from "lucide-react"

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  // Unwrap the params promise
  const unwrappedParams = use(params)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [property, setProperty] = useState<any>(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    rent: "",
    bhk: "",
    bath: "",
    size: "",
    propertyType: "apartment",
    furnishing: "unfurnished",
    amenities: [] as string[],
    images: [] as string[],
  })
  const [newAmenity, setNewAmenity] = useState("")
  const [error, setError] = useState("")

  // Log the params to see what's being received

  // Fetch user data and property data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user data from localStorage
        const storedUser = localStorage.getItem("user")
        if (!storedUser) {
          router.push("/login")
          return
        }
        
        const userData = JSON.parse(storedUser)
        setUser(userData)
        
        // Check if user is an owner
        if (userData.role !== "OWNER") {
          router.push("/dashboard")
          return
        }
        
        // Fetch property data
        const response = await fetch(`http://localhost:8080/api/properties/${unwrappedParams.id}`, {
          headers: {
            "User-Id": userData.id.toString()
          }
        })
        
        
        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`Failed to fetch property: ${response.status} ${response.statusText}`)
        }
        
        const propertyData = await response.json()
        setProperty(propertyData)
        
        // Set form data with property values
        const propertyTypeFormatted = propertyData.propertyType?.toLowerCase().replace(/_/g, '-') || "apartment"
        const furnishingFormatted = propertyData.furnishing?.toLowerCase().replace(/_/g, '-') || "unfurnished"
        
        // Validate that the formatted values match available options
        const validPropertyTypes = ["apartment", "villa", "studio", "independent-house", "penthouse"]
        const validFurnishing = ["unfurnished", "semi-furnished", "furnished"]
        
        if (!validPropertyTypes.includes(propertyTypeFormatted)) {
        }
        
        if (!validFurnishing.includes(furnishingFormatted)) {
        }
        
        // Set form data with property values
        setFormData({
          title: propertyData.title || "",
          description: propertyData.description || "",
          location: propertyData.location || "",
          rent: propertyData.rent ? propertyData.rent.toString() : "",
          bhk: propertyData.bhk ? propertyData.bhk.toString() : "",
          bath: propertyData.bath ? propertyData.bath.toString() : "",
          size: propertyData.size ? propertyData.size.toString() : "",
          propertyType: validPropertyTypes.includes(propertyTypeFormatted) ? propertyTypeFormatted : "apartment",
          furnishing: validFurnishing.includes(furnishingFormatted) ? furnishingFormatted : "unfurnished",
          amenities: propertyData.amenities || [],
          images: propertyData.imageUrls || [],
        })
      } catch (err) {
        // Error fetching data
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }))
      setNewAmenity("")
    }
  }

  const removeAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const reader = new FileReader()
      
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          const base64Image = event.target.result as string
          
          // Check if adding this image would exceed the total limit
          const currentTotalSize = formData.images.reduce((total, img) => total + img.length, 0);
          if (currentTotalSize + base64Image.length > 8.0 * 1024 * 1024) { // 5MB total limit
            alert(`Adding this image would exceed the total size limit of 5MB. Please remove some images or use smaller ones.`);
            return;
          }
          
          // Check if the base64 string is too long (limit to ~8MB when decoded for 5MB limit)
          if (base64Image.length > 8.0 * 1024 * 1024) { // Roughly 5MB when decoded
            alert(`Image ${file.name} is too large after encoding. Please use a smaller image.`);
            return;
          }
          
          setFormData(prev => ({
            ...prev,
            images: [...prev.images, base64Image]
          }))
        }
      }
      
      reader.onerror = (error) => {
        // Error reading file
        alert("Failed to read image file. Please try again.")
      }
      
      reader.readAsDataURL(file)
    }
  }

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      // Check if user is available
      const storedUser = localStorage.getItem("user")
      if (!storedUser) {
        throw new Error("User not found. Please log in again.")
      }
      
      const userData = JSON.parse(storedUser)
      
      // Validate required fields
      if (!formData.title.trim()) {
        throw new Error("Property title is required")
      }
      
      if (!formData.location.trim()) {
        throw new Error("Property location is required")
      }
      
      if (!formData.rent || parseFloat(formData.rent) <= 0) {
        throw new Error("Valid rent amount is required")
      }
      
      if (!formData.bhk || parseInt(formData.bhk) <= 0) {
        throw new Error("Valid number of bedrooms is required")
      }
      
      if (!formData.bath || parseInt(formData.bath) <= 0) {
        throw new Error("Valid number of bathrooms is required")
      }
      
      if (!formData.size || parseFloat(formData.size) <= 0) {
        throw new Error("Valid property size is required")
      }
      
      // Prepare property data for backend
      const propertyDataToSend = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        rent: parseFloat(formData.rent),
        bhk: parseInt(formData.bhk),
        bath: parseInt(formData.bath),
        size: parseFloat(formData.size),
        propertyType: formData.propertyType.toUpperCase().replace(/-/g, '_'),
        furnishing: formData.furnishing.toUpperCase().replace(/-/g, '_'),
        amenities: formData.amenities,
        imageUrls: formData.images,
        ownerId: userData.id
      }

      // Make API call to backend
      const response = await fetch(`http://localhost:8080/api/properties/${unwrappedParams.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "User-Id": userData.id.toString()
        },
        body: JSON.stringify(propertyDataToSend),
      })
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to update property: ${response.status} ${response.statusText}`)
      }

      const result = await response.json()
      
      alert("Property updated successfully!")
      router.push("/owner-dashboard")
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update property. Please try again.")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading property data...</p>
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
          <Link href="/owner-dashboard" className="text-primary hover:underline">
            Back to Dashboard
          </Link>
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
            <Link 
              href="/owner-dashboard" 
              className="flex items-center gap-2 text-foreground hover:text-primary transition"
            >
              <ArrowLeft size={20} />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Edit Property</h1>
          <p className="text-muted-foreground">Update your property details</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Basic Information</h2>
              
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Property Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Luxury 3BHK in Downtown"
                  className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your property, features, and highlights..."
                  className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  rows={4}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g., Bandra, Mumbai"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>
            </div>
            
            {/* Property Details */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Property Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    name="rent"
                    value={formData.rent}
                    onChange={handleInputChange}
                    placeholder="e.g., 50000"
                    className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Property Size (sq ft)</label>
                  <input
                    type="number"
                    name="size"
                    value={formData.size}
                    onChange={handleInputChange}
                    placeholder="e.g., 1500"
                    className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Bedrooms (BHK)</label>
                  <div className="relative">
                    <Bed className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input
                      type="number"
                      name="bhk"
                      value={formData.bhk}
                      onChange={handleInputChange}
                      placeholder="e.g., 3"
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Bathrooms</label>
                  <div className="relative">
                    <Bath className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input
                      type="number"
                      name="bath"
                      value={formData.bath}
                      onChange={handleInputChange}
                      placeholder="e.g., 2"
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Property Type</label>
                  <select
                    name="propertyType"
                    value={formData.propertyType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  >
                    <option value="apartment">Apartment</option>
                    <option value="villa">Villa</option>
                    <option value="studio">Studio</option>
                    <option value="independent-house">Independent House</option>
                    <option value="penthouse">Penthouse</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Furnishing</label>
                  <select
                    name="furnishing"
                    value={formData.furnishing}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  >
                    <option value="unfurnished">Unfurnished</option>
                    <option value="semi_furnished">Semi Furnished</option>
                    <option value="furnished">Furnished</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Amenities */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Amenities</h2>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAmenity}
                  onChange={(e) => setNewAmenity(e.target.value)}
                  placeholder="Add an amenity"
                  className="flex-1 px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                />
                <button
                  type="button"
                  onClick={addAmenity}
                  className="bg-primary text-primary-foreground px-4 py-3 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                >
                  <Plus size={20} />
                  Add
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {formData.amenities.map((amenity, index) => (
                  <div key={index} className="bg-secondary px-3 py-1 rounded-full flex items-center gap-2">
                    <span className="text-sm">{amenity}</span>
                    <button 
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Images */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Property Images</h2>
              
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Upload className="mx-auto text-muted-foreground mb-2" size={24} />
                <p className="text-muted-foreground mb-4">Upload property images</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  multiple
                />
                <label
                  htmlFor="image-upload"
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition cursor-pointer"
                >
                  Choose Files
                </label>
              </div>
              
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Property ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                        onError={(e) => {
                          // Fallback to placeholder if image fails to load
                          e.currentTarget.src = "/placeholder.svg";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:opacity-90 transition"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Submit Button */}
            <div className="flex justify-end gap-4 pt-6">
              <Link
                href="/owner-dashboard"
                className="border border-border text-foreground px-6 py-3 rounded-lg font-semibold hover:bg-secondary transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
              >
                <Save size={20} />
                Update Property
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}