"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, MapPin, Bed, Bath, Maximize2, Home, Building, Plus, Upload, Check } from "lucide-react"

export default function ListPropertyPage() {
  const [formStep, setFormStep] = useState(1)
  const [user, setUser] = useState<any>(null)
  const [propertyData, setPropertyData] = useState({
    title: "",
    description: "",
    location: "",
    rent: "",
    bhk: "",
    bath: "",
    size: "",
    furnishing: "unfurnished",
    propertyType: "apartment",
    amenities: [] as string[],
    images: [] as string[],
  })

  const amenitiesList = [
    "Air Conditioning",
    "Parking",
    "Balcony",
    "Gym",
    "Swimming Pool",
    "Security",
    "Lift",
    "Intercom",
    "Garden",
    "WiFi",
  ]

  // Check if user is logged in and is an owner
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      
      // Redirect if user is not an owner
      if (userData.role !== "OWNER") {
        alert(`Only owners can list properties. Your role is: ${userData.role}. Redirecting to dashboard.`)
        window.location.href = "/dashboard"
      }
    } else {
      window.location.href = "/login"
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setPropertyData({
      ...propertyData,
      [e.target.name]: e.target.value,
    })
  }

  const toggleAmenity = (amenity: string) => {
    setPropertyData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      // Check if adding these files would exceed the limit of 10 images
      if (propertyData.images.length + files.length > 10) {
        alert("You can upload a maximum of 10 images. Please remove some images or upload fewer at a time.")
        return
      }
      
      // Validate file types
      const validFiles = Array.from(files).filter(file => 
        file.type.startsWith('image/')
      )
      
      if (validFiles.length !== files.length) {
        alert("Some files were not uploaded because they are not valid images. Please upload only image files (JPEG, PNG, etc.).")
      }
      
      if (validFiles.length === 0) {
        return
      }
      
      // Check file sizes (limit to 5MB per image)
      const largeFiles = validFiles.filter(file => file.size > 5 * 1024 * 1024) // 5MB limit
      if (largeFiles.length > 0) {
        alert(`Some images are too large (over 5MB). Please compress them or use smaller images. Files: ${largeFiles.map(f => f.name).join(', ')}`)
        return
      }
      
      // Convert files to base64 data URLs
      const readFileAsBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => {
            const result = reader.result as string
            // Check if the base64 string is too long (limit to ~8MB when decoded for 5MB limit)
            if (result && result.length > 8.0 * 1024 * 1024) { // Roughly 5MB when decoded
              reject(new Error(`Image ${file.name} is too large after encoding. Please use a smaller image.`))
            } else {
              resolve(result)
            }
          }
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
      }
      
      // Process all selected files
      Promise.all(validFiles.map(readFileAsBase64))
        .then(base64Images => {
          setPropertyData(prev => ({
            ...prev,
            images: [...prev.images, ...base64Images],
          }))
        })
        .catch(error => {
          alert(`Failed to read image files: ${error.message}. Please try smaller images.`)
        })
    }
  }

  const removeImage = (index: number) => {
    setPropertyData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formStep < 4) {
      setFormStep(formStep + 1)
    } else {
      // Submit the form to backend
      try {
        // Get user data from localStorage
        const userData = localStorage.getItem("user")
        
        if (!userData) {
          alert("You must be logged in to list a property")
          window.location.href = "/login"
          return
        }
        
        const user = JSON.parse(userData)
        
        // Double-check that user is an owner by validating against database
        const userValidationResponse = await fetch(`http://localhost:8080/api/users/${user.id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json"
          }
        })
        
        if (!userValidationResponse.ok) {
          const errorText = await userValidationResponse.text()
          alert(`User validation failed: ${errorText}. Please log in again.`)
          window.location.href = "/login"
          return
        }
        
        const dbUser = await userValidationResponse.json()
        
        if (dbUser.role !== "OWNER") {
          alert(`Only owners can list properties. Your account role is: ${dbUser.role}. Please log in with an owner account.`)
          window.location.href = "/dashboard"
          return
        }
        
        // Validate property data
        if (!propertyData.title || propertyData.title.trim().length === 0) {
          alert("Please enter a property title.")
          return
        }
        
        if (!propertyData.description || propertyData.description.trim().length === 0) {
          alert("Please enter a property description.")
          return
        }
        
        if (!propertyData.location || propertyData.location.trim().length === 0) {
          alert("Please enter a property location.")
          return
        }
        
        if (!propertyData.rent || parseFloat(propertyData.rent) <= 0) {
          alert("Please enter a valid monthly rent amount.")
          return
        }
        
        if (!propertyData.bhk || parseInt(propertyData.bhk) <= 0) {
          alert("Please enter a valid number of bedrooms (BHK).")
          return
        }
        
        if (!propertyData.bath || parseInt(propertyData.bath) <= 0) {
          alert("Please enter a valid number of bathrooms.")
          return
        }
        
        if (!propertyData.size || parseFloat(propertyData.size) <= 0) {
          alert("Please enter a valid property size.")
          return
        }
        
        // Validate that at least one image is uploaded
        if (propertyData.images.length === 0) {
          alert("Please upload at least one image of the property.")
          return
        }
        
        // Check total size of images (5MB limit = ~8MB in base64 string length)
        const totalImageSize = propertyData.images.reduce((total, image) => total + image.length, 0)
        if (totalImageSize > 8.0 * 1024 * 1024) { // 5MB limit
          alert("Total size of all images is too large. Please reduce the number of images or use smaller images.")
          return
        }
        
        // Validate image data format
        const invalidImages = propertyData.images.filter(
          (image) => !image.startsWith("data:image/")
        )
        if (invalidImages.length > 0) {
          alert("Some images are not in a valid format. Please try uploading them again.")
          return
        }
        
        // Validate enum values
        const validPropertyTypes = ['APARTMENT', 'VILLA', 'STUDIO', 'INDEPENDENT_HOUSE', 'PENTHOUSE'];
        const propertyTypeFormatted = propertyData.propertyType.toUpperCase().replace('-', '_').replace(' ', '_');
        if (!validPropertyTypes.includes(propertyTypeFormatted)) {
          alert(`Invalid property type: ${propertyData.propertyType}. Valid types are: ${validPropertyTypes.join(', ')}`);
          return;
        }
        
        const validFurnishingTypes = ['UNFURNISHED', 'SEMI_FURNISHED', 'FURNISHED'];
        const furnishingFormatted = propertyData.furnishing.toUpperCase().replace('-', '_').replace(' ', '_');
        if (!validFurnishingTypes.includes(furnishingFormatted)) {
          alert(`Invalid furnishing type: ${propertyData.furnishing}. Valid types are: ${validFurnishingTypes.join(', ')}`);
          return;
        }
        
        // Prepare property data for backend with proper formatting
        const propertyDataToSend = {
          title: propertyData.title.trim(),
          description: propertyData.description.trim(),
          location: propertyData.location.trim(),
          rent: parseFloat(propertyData.rent),
          bhk: parseInt(propertyData.bhk),
          bath: parseInt(propertyData.bath),
          size: parseFloat(propertyData.size),
          propertyType: propertyTypeFormatted,
          furnishing: furnishingFormatted,
          amenities: propertyData.amenities,
          imageUrls: propertyData.images,
          ownerId: user.id
        }
        
        // Check if any required fields are missing
        const requiredFields = ['title', 'description', 'location', 'rent', 'bhk', 'bath', 'size', 'propertyType', 'furnishing', 'ownerId'];
        const propertyDataToSendAny = propertyDataToSend as any;
        const missingFields = requiredFields.filter(field => {
          const value = propertyDataToSendAny[field];
          return value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || (typeof value === 'number' && isNaN(value));
        });
        
        if (missingFields.length > 0) {
          alert(`Missing required fields: ${missingFields.join(', ')}`);
          return;
        }
        
        // Make API call to backend
        const response = await fetch("http://localhost:8080/api/properties", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Id": user.id.toString()  // Make sure this is a string
          },
          body: JSON.stringify(propertyDataToSend),
        })

        if (!response.ok) {
          let errorMessage = `HTTP error! status: ${response.status}`
          let errorDetails = ''
          
          try {
            // Try to get JSON error first
            const errorData = await response.json()
            errorDetails = JSON.stringify(errorData, null, 2)
            // Check if the error data has a message property
            if (errorData && typeof errorData === 'object' && errorData.message) {
              errorMessage = errorData.message
            } else if (errorData && typeof errorData === 'string') {
              errorMessage = errorData
            } else if (errorData && typeof errorData === 'object') {
              // Try to stringify the whole object
              errorMessage = JSON.stringify(errorData)
            }
          } catch (jsonError) {
            // If JSON parsing fails, try to get text
            try {
              const errorText = await response.text()
              errorDetails = errorText
              if (errorText) {
                errorMessage = errorText
              }
            } catch (textError) {
              errorDetails = 'No additional error details available'
            }
          }
          
          // Special handling for the database column size issue
          if (errorMessage.includes("value too long") || errorMessage.includes("character varying")) {
            errorMessage = "Image file is too large. Please use smaller images or reduce the number of images."
          }
          
          throw new Error(`${errorMessage} (Status: ${response.status})`)
        }

        const result = await response.json()
        
        alert("Property listed successfully!")
        setFormStep(1)
        setPropertyData({
          title: "",
          description: "",
          location: "",
          rent: "",
          bhk: "",
          bath: "",
          size: "",
          furnishing: "unfurnished",
          propertyType: "apartment",
          amenities: [],
          images: [],
        })
        
        // Redirect to owner dashboard
        window.location.href = "/owner-dashboard"
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to list property. Please try again."
        alert(`Error: ${errorMessage}`)
      }
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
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

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">List Your Property</h1>
          <p className="text-muted-foreground">Fill in the details to get your property listed in minutes</p>
        </div>

        {/* Progress Steps */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`flex-1 h-2 rounded-full transition ${step <= formStep ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Basic Information */}
            {formStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Basic Information</h2>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">Property Title</label>
                  <input
                    type="text"
                    name="title"
                    value={propertyData.title}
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
                    value={propertyData.description}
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
                      value={propertyData.location}
                      onChange={handleInputChange}
                      placeholder="e.g., Bandra, Mumbai"
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setFormStep(2)}
                    className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                  >
                    Next
                    <ArrowLeft size={18} className="rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Property Details */}
            {formStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Property Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Monthly Rent (₹)</label>
                    <input
                      type="number"
                      name="rent"
                      value={propertyData.rent}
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
                      value={propertyData.size}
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
                        value={propertyData.bhk}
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
                        value={propertyData.bath}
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
                    <div className="relative">
                      <Home className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                      <select
                        name="propertyType"
                        value={propertyData.propertyType}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                        required
                      >
                        <option value="apartment">Apartment</option>
                        <option value="villa">Villa</option>
                        <option value="studio">Studio</option>
                        <option value="independent_house">Independent House</option>
                        <option value="penthouse">Penthouse</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Furnishing</label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                      <select
                        name="furnishing"
                        value={propertyData.furnishing}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                        required
                      >
                        <option value="unfurnished">Unfurnished</option>
                        <option value="semi_furnished">Semi Furnished</option>
                        <option value="fully_furnished">Fully Furnished</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setFormStep(1)}
                    className="border border-border text-foreground px-6 py-3 rounded-lg font-semibold hover:bg-secondary transition flex items-center gap-2"
                  >
                    <ArrowLeft size={18} />
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStep(3)}
                    className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                  >
                    Next
                    <ArrowLeft size={18} className="rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Amenities */}
            {formStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Amenities</h2>
                  <p className="text-muted-foreground">Select the amenities available in your property</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {amenitiesList.map((amenity) => (
                    <label
                      key={amenity}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                        propertyData.amenities.includes(amenity)
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-secondary"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={propertyData.amenities.includes(amenity)}
                        onChange={() => toggleAmenity(amenity)}
                        className="w-4 h-4 rounded border-border cursor-pointer"
                      />
                      <span className="text-foreground">{amenity}</span>
                    </label>
                  ))}
                </div>

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setFormStep(2)}
                    className="border border-border text-foreground px-6 py-3 rounded-lg font-semibold hover:bg-secondary transition flex items-center gap-2"
                  >
                    <ArrowLeft size={18} />
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStep(4)}
                    className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                  >
                    Next
                    <ArrowLeft size={18} className="rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Images */}
            {formStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Property Images</h2>
                  <p className="text-muted-foreground">Upload images of your property (maximum 10 images)</p>
                </div>

                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                  <Upload className="mx-auto text-muted-foreground mb-4" size={48} />
                  <p className="text-muted-foreground mb-4">Drag & drop images here or click to browse</p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="inline-block bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition cursor-pointer"
                  >
                    Choose Images
                  </label>
                  {propertyData.images.length > 0 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {propertyData.images.length} of 10 images uploaded
                    </p>
                  )}
                </div>

                {propertyData.images.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">Uploaded Images</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {propertyData.images.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={image}
                            alt={`Property ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 bg-destructive text-destructive-foreground w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setFormStep(3)}
                    className="border border-border text-foreground px-6 py-3 rounded-lg font-semibold hover:bg-secondary transition flex items-center gap-2"
                  >
                    <ArrowLeft size={18} />
                    Previous
                  </button>
                  <button
                    type="submit"
                    className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                  >
                    Submit Property
                    <Check size={18} />
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}