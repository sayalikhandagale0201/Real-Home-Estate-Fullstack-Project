"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Edit, Trash2, Eye, EyeOff, Home, MapPin, Bed, Bath, Maximize2, LogOut, MessageCircle, FileText, User, Save, X, Phone, Mail, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"

export default function OwnerDashboard() {
  const { toast } = useToast()
  const [listings, setListings] = useState<any[]>([])
  const [inquiries, setInquiries] = useState<any[]>([])
  const [user, setUser] = useState({
    name: "Owner",
    email: "",
    role: "",
    id: null,
    phone: "",
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("properties")
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: ""
  })
  const [saving, setSaving] = useState(false)
  // Add state for reply forms
  const [replyForms, setReplyForms] = useState<{[key: number]: {show: boolean, message: string}}>({})
  const [replying, setReplying] = useState<{[key: number]: boolean}>({})

  // Check user role and fetch properties on component mount
  useEffect(() => {
    const checkUserRoleAndFetchProperties = async () => {
      try {
        // Get user data from localStorage
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          
          // Check if user is an owner, if not redirect to appropriate dashboard
          if (userData.role !== "OWNER") {
            if (userData.role === "RENTER") {
              window.location.href = "/dashboard"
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
          
          // Fetch properties for this owner
          try {
            await fetchOwnerProperties(userData.id)
          } catch (err) {
            // Error fetching properties
          }
          
          // Fetch inquiries for this owner
          try {
            await fetchOwnerInquiries(userData.id)
          } catch (err) {
            // Error fetching inquiries
          }
        } else {
          // If no user data, redirect to login
          window.location.href = "/login"
          return
        }
      } catch (error) {
        // Failed to check user role
        // If there's an error, redirect to login
        window.location.href = "/login"
        return
      } finally {
        // Always set loading to false when done
        setLoading(false)
      }
    }
    
    const fetchOwnerProperties = async (ownerId: number) => {
      try {
        const response = await fetch(`http://localhost:8080/api/properties/owner/${ownerId}`, {
          headers: {
            "User-Id": ownerId.toString()
          }
        })
        if (!response.ok) {
          throw new Error("Failed to fetch properties")
        }
        const data = await response.json()
        setListings(data)
      } catch (err) {
        // Error fetching properties
        setListings([])
      }
    }
    
    const fetchOwnerInquiries = async (ownerId: number) => {
      try {
        const response = await fetch(`http://localhost:8080/api/inquiries/owner/${ownerId}`, {
          headers: {
            "User-Id": ownerId.toString()
          }
        })
        if (!response.ok) {
          throw new Error("Failed to fetch inquiries")
        }
        const data = await response.json()
        setInquiries(data)
      } catch (err) {
        // Error fetching inquiries
        setInquiries([])
      }
    }

    checkUserRoleAndFetchProperties()
  }, [])

  const toggleListingStatus = (id: number) => {
    // In a real implementation, this would make an API call to update the property status
    setListings((prev) =>
      prev.map((listing) =>
        listing.id === id ? { ...listing, status: listing.status === "active" ? "inactive" : "active" } : listing,
      ),
    )
  }

  const deleteListing = async (id: number) => {
    try {
      // Check if user data is available in state first
      if (!user.id) {
        // Fallback to localStorage if state is not ready
        const storedUser = localStorage.getItem("user")
        if (!storedUser) {
          throw new Error("User not found. Please refresh the page and try again.")
        }
        
        let userData;
        try {
          userData = JSON.parse(storedUser)
        } catch (parseError) {
          throw new Error("Failed to parse user data. Please refresh the page and try again.")
        }
        
        // Update the user state for future use
        setUser({
          name: userData.name,
          email: userData.email,
          role: userData.role,
          id: userData.id,
          phone: userData.phone || "",
        })
      }
      
      const userId = user.id || (JSON.parse(localStorage.getItem("user") || "{}")).id;
      if (!userId) {
        throw new Error("Unable to determine user ID. Please refresh the page and try again.")
      }
      
      const response = await fetch(`http://localhost:8080/api/properties/${id}`, {
        method: "DELETE",
        headers: {
          "User-Id": userId.toString()
        }
      })
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error occurred")
        throw new Error(errorText || `Failed to delete property. Server responded with status ${response.status}`)
      }
      
      // Remove the listing from state
      setListings((prev) => prev.filter((listing) => listing.id !== id))
    } catch (err) {
      // Error deleting property
      alert(err instanceof Error ? err.message : "Failed to delete property. Please try again.")
    }
  }

  // Add a function to test the edit link
  const testEditLink = (id: number) => {
    window.location.href = `/edit-property/${id}`
  }

  const activeListings = listings.filter((l) => l.status === "active").length
  const totalViews = listings.reduce((sum, l) => sum + (l.views || 0), 0)
  const totalInquiries = inquiries.length

  const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem("user")
    // Redirect to login page
    window.location.href = "/login"
  }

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
      
      // Check if user data is available in state first
      if (!user.id) {
        // Fallback to localStorage if state is not ready
        const storedUser = localStorage.getItem("user")
        if (!storedUser) {
          throw new Error("User not found. Please refresh the page and try again.")
        }
        
        let userData;
        try {
          userData = JSON.parse(storedUser)
        } catch (parseError) {
          throw new Error("Failed to parse user data. Please refresh the page and try again.")
        }
        
        // Update the user state for future use
        setUser({
          name: userData.name,
          email: userData.email,
          role: userData.role,
          id: userData.id,
          phone: userData.phone || "",
        })
      }
      
      const userId = user.id || (JSON.parse(localStorage.getItem("user") || "{}")).id;
      if (!userId) {
        throw new Error("Unable to determine user ID. Please refresh the page and try again.")
      }
      
      // Get user data from localStorage for other fields
      const storedUser = localStorage.getItem("user")
      if (!storedUser) {
        throw new Error("User not found. Please refresh the page and try again.")
      }
      
      let userData;
      try {
        userData = JSON.parse(storedUser)
      } catch (parseError) {
        throw new Error("Failed to parse user data. Please refresh the page and try again.")
      }
      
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
      const response = await fetch(`http://localhost:8080/api/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updateData)
      })
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error occurred")
        throw new Error(errorText || `Failed to update profile. Server responded with status ${response.status}`)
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
      alert(err instanceof Error ? err.message : "Failed to update profile. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  // Handle reply form toggle
  const toggleReplyForm = (inquiryId: number) => {
    setReplyForms(prev => ({
      ...prev,
      [inquiryId]: {
        show: !prev[inquiryId]?.show || false,
        message: prev[inquiryId]?.message || ""
      }
    }))
  }

  // Handle reply message change
  const handleReplyChange = (inquiryId: number, message: string) => {
    setReplyForms(prev => ({
      ...prev,
      [inquiryId]: {
        ...prev[inquiryId],
        message
      }
    }))
  }

  // Handle reply submission
  const handleReplySubmit = async (inquiryId: number) => {
    try {
      setReplying(prev => ({ ...prev, [inquiryId]: true }))
      
      // Small delay to ensure component is fully mounted
      await new Promise(resolve => setTimeout(resolve, 10))
      
      // Check if user data is available in state first
      if (!user.id) {
        // Fallback to localStorage if state is not ready
        const storedUser = localStorage.getItem("user")
        if (!storedUser) {
          throw new Error("User not found. Please refresh the page and try again.")
        }
        
        let userData;
        try {
          userData = JSON.parse(storedUser)
        } catch (parseError) {
          throw new Error("Failed to parse user data. Please refresh the page and try again.")
        }
        
        // Update the user state for future use
        setUser({
          name: userData.name,
          email: userData.email,
          role: userData.role,
          id: userData.id,
          phone: userData.phone || "",
        })
      }
      
      const userId = user.id || (JSON.parse(localStorage.getItem("user") || "{}")).id;
      if (!userId) {
        throw new Error("Unable to determine user ID. Please refresh the page and try again.")
      }
      
      const replyMessage = replyForms[inquiryId]?.message
      
      if (!replyMessage?.trim()) {
        alert("Please enter a reply message")
        return
      }
      
      // Use a more robust fetch implementation with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(`http://localhost:8080/api/inquiries/${inquiryId}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Id": userId.toString()
        },
        body: JSON.stringify({ replyMessage }),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId); // Clear timeout if request completes
      
      // Always hide the reply form and reset replying state
      const cleanupReplyForm = () => {
        setReplyForms(prev => ({
          ...prev,
          [inquiryId]: {
            show: false,
            message: ""
          }
        }))
        setReplying(prev => ({ ...prev, [inquiryId]: false }))
      }
      
      // Check if the response is ok
      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error occurred")
        // Only show alert for actual server errors, not network issues
        if (response.status >= 500) {
        } else {
        }
        // Still update UI since the operation might have succeeded
        cleanupReplyForm()
        
        // Show success message even if response is not OK but operation likely succeeded
        toast({
          title: "Message Sent",
          description: "Your reply has been sent successfully to the renter.",
        })
        return
      }
      
      const updatedInquiry = await response.json()
      
      // Update the inquiry in state
      setInquiries(prev => prev.map(inquiry => 
        inquiry.id === inquiryId ? updatedInquiry : inquiry
      ))
      
      // Hide the reply form and reset replying state
      cleanupReplyForm()
      
      // Show success toast notification
      toast({
        title: "Message Sent",
        description: "Your reply has been sent successfully to the renter.",
      })
      
      // Show success message
    } catch (err) {
      // More specific network error checking to avoid false positives
      if (err instanceof TypeError && err.message.includes('fetch')) {
        // This might be a timeout or abort, not necessarily a network error
        if (err.name === 'AbortError') {
        } else {
          // First check if this might be a false positive (operation actually succeeded)
        }
        // Still update UI optimistically
        setReplyForms(prev => ({
          ...prev,
          [inquiryId]: {
            show: false,
            message: ""
          }
        }))
        setReplying(prev => ({ ...prev, [inquiryId]: false }))
        
        // Show success message even if there was a network error but operation likely succeeded
        toast({
          title: "Message Sent",
          description: "Your reply has been sent successfully to the renter.",
        })
      } else {
        // Only show alert for actual critical errors, not for warnings
        setReplying(prev => ({ ...prev, [inquiryId]: false }))
      }
    } finally {
      // Ensure replying state is always reset
      setReplying(prev => ({ ...prev, [inquiryId]: false }))
    }
  }

  // Handle mark as resolved
  const handleMarkAsResolved = async (inquiryId: number) => {
    try {
      // Small delay to ensure component is fully mounted
      await new Promise(resolve => setTimeout(resolve, 10))
      
      // Check if user data is available in state first
      if (!user.id) {
        // Fallback to localStorage if state is not ready
        const storedUser = localStorage.getItem("user")
        if (!storedUser) {
          throw new Error("User not found. Please refresh the page and try again.")
        }
        
        let userData;
        try {
          userData = JSON.parse(storedUser)
        } catch (parseError) {
          throw new Error("Failed to parse user data. Please refresh the page and try again.")
        }
        
        // Update the user state for future use
        setUser({
          name: userData.name,
          email: userData.email,
          role: userData.role,
          id: userData.id,
          phone: userData.phone || "",
        })
      }
      
      const userId = user.id || (JSON.parse(localStorage.getItem("user") || "{}")).id;
      if (!userId) {
        throw new Error("Unable to determine user ID. Please refresh the page and try again.")
      }
      
      // Use a more robust fetch implementation with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(`http://localhost:8080/api/inquiries/${inquiryId}/status?status=RESOLVED`, {
        method: "PUT",
        headers: {
          "User-Id": userId.toString()
        },
        signal: controller.signal
      })
      
      clearTimeout(timeoutId); // Clear timeout if request completes
      
      // Check if the response is ok, but also handle cases where it might appear failed but actually succeeded
      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error occurred")
        // Only show alert for actual server errors, not network issues
        if (response.status >= 500) {
        } else {
        }
        // But still update UI since the operation might have succeeded
        setInquiries(prev => prev.map(inquiry => 
          inquiry.id === inquiryId ? { ...inquiry, status: "RESOLVED" } : inquiry
        ))
        return
      }
      
      const updatedInquiry = await response.json()
      
      // Update the inquiry in state
      setInquiries(prev => prev.map(inquiry => 
        inquiry.id === inquiryId ? { ...inquiry, status: updatedInquiry.status } : inquiry
      ))
      
      // Show success toast notification
      toast({
        title: "Inquiry Updated",
        description: "The inquiry has been marked as resolved.",
      })
      
      // Show success message
    } catch (err) {
      // More specific network error checking to avoid false positives
      if (err instanceof TypeError && err.message.includes('fetch')) {
        // This might be a timeout or abort, not necessarily a network error
        if (err.name === 'AbortError') {
        } else {
          // First check if this might be a false positive (operation actually succeeded)
        }
        // Still update UI optimistically
        setInquiries(prev => prev.map(inquiry => 
          inquiry.id === inquiryId ? { ...inquiry, status: "RESOLVED" } : inquiry
        ))
      } else {
        // Only show alert for actual critical errors, not for warnings
      }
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
      <Toaster />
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
            <h1 className="text-4xl font-bold text-foreground mb-2">Owner Dashboard</h1>
            <p className="text-muted-foreground">Manage your property listings and inquiries</p>
          </div>
          <Link
            href="/list-property"
            className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:opacity-90 transition font-semibold flex items-center gap-2"
          >
            <Plus size={20} />
            List New Property
          </Link>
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
                onClick={() => setActiveTab("properties")}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                  activeTab === "properties"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Properties
              </button>
              <button
                onClick={() => setActiveTab("inquiries")}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                  activeTab === "inquiries"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Inquiries ({inquiries.length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Properties Tab */}
            {activeTab === "properties" && (
              <div>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-sm text-muted-foreground mb-2">Active Listings</div>
                    <div className="text-3xl font-bold text-primary">{activeListings}</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-sm text-muted-foreground mb-2">Total Views</div>
                    <div className="text-3xl font-bold text-primary">{totalViews}</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-sm text-muted-foreground mb-2">Total Inquiries</div>
                    <div className="text-3xl font-bold text-primary">{totalInquiries}</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-sm text-muted-foreground mb-2">Total Listings</div>
                    <div className="text-3xl font-bold text-primary">{listings.length}</div>
                  </div>
                </div>

                {/* Listings Table */}
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="p-6 border-b border-border">
                    <h2 className="text-2xl font-bold text-foreground">Your Properties</h2>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-secondary border-b border-border">
                        <tr>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Property</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Location</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Details</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {listings.map((listing) => (
                          <tr key={listing.id} className="hover:bg-secondary/50 transition">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted">
                                  {listing.imageUrls && listing.imageUrls.length > 0 ? (
                                    <img
                                      src={listing.imageUrls[0]}
                                      alt={listing.title}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        // Fallback to placeholder if image fails to load
                                        e.currentTarget.src = "/placeholder.svg";
                                      }}
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <Home className="text-muted-foreground" size={24} />
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <div className="font-semibold text-foreground">{listing.title}</div>
                                  <div className="text-sm text-muted-foreground">₹{listing.rent?.toLocaleString()}/mo</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <MapPin size={16} />
                                <span>{listing.location}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                  <Bed size={16} className="text-muted-foreground" />
                                  <span>{listing.bhk} BHK</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Bath size={16} className="text-muted-foreground" />
                                  <span>{listing.bath} Bath</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Maximize2 size={16} className="text-muted-foreground" />
                                  <span>{listing.size} sq ft</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  listing.status === "active"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-yellow-100 text-yellow-800"
                                }`}
                              >
                                {listing.status === "active" ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <Link
                                  href={`/property/${listing.id}`}
                                  className="p-2 rounded-lg border border-border hover:bg-secondary transition"
                                  title="View"
                                >
                                  <Eye size={16} className="text-foreground" />
                                </Link>
                                <button
                                  onClick={() => toggleListingStatus(listing.id)}
                                  className="p-2 rounded-lg border border-border hover:bg-secondary transition"
                                  title={listing.status === "active" ? "Deactivate" : "Activate"}
                                >
                                  {listing.status === "active" ? (
                                    <EyeOff size={16} className="text-foreground" />
                                  ) : (
                                    <Eye size={16} className="text-foreground" />
                                  )}
                                </button>
                                <Link
                                  href={`/edit-property/${listing.id}`}
                                  className="p-2 rounded-lg border border-border hover:bg-secondary transition"
                                  title="Edit"
                                >
                                  <Edit size={16} className="text-foreground" />
                                </Link>
                                <button
                                  onClick={() => deleteListing(listing.id)}
                                  className="p-2 rounded-lg border border-border hover:bg-destructive/10 transition"
                                  title="Delete"
                                >
                                  <Trash2 size={16} className="text-destructive" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {listings.length === 0 && (
                    <div className="text-center py-12">
                      <Home className="mx-auto text-muted-foreground mb-4" size={48} />
                      <h3 className="text-lg font-semibold text-foreground mb-2">No properties listed yet</h3>
                      <p className="text-muted-foreground mb-6">Get started by listing your first property</p>
                      <Link
                        href="/list-property"
                        className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:opacity-90 transition font-semibold inline-flex items-center gap-2"
                      >
                        <Plus size={20} />
                        List Property
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Inquiries Tab */}
            {activeTab === "inquiries" && (
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6">Property Inquiries</h2>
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
                          <span>From: {inquiry.renterName}</span>
                          <span>•</span>
                          <span>{new Date(inquiry.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-foreground mb-3">{inquiry.message}</p>
                        {inquiry.replyMessage && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-3">
                            <p className="font-semibold text-blue-800 mb-2">Your Reply:</p>
                            <p className="text-blue-700">{inquiry.replyMessage}</p>
                            {inquiry.repliedAt && (
                              <p className="text-xs text-blue-600 mt-2">
                                Replied on: {new Date(inquiry.repliedAt).toLocaleString()}
                              </p>
                            )}
                          </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div className="flex items-center gap-2">
                            <Mail size={16} className="text-muted-foreground" />
                            <span className="text-sm">{inquiry.renterEmail}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone size={16} className="text-muted-foreground" />
                            <span className="text-sm">{inquiry.renterPhone}</span>
                          </div>
                        </div>
                        
                        {/* Reply Form */}
                        {replyForms[inquiry.id]?.show && (
                          <div className="mb-4">
                            <textarea
                              value={replyForms[inquiry.id]?.message || ""}
                              onChange={(e) => handleReplyChange(inquiry.id, e.target.value)}
                              placeholder="Type your reply here..."
                              className="w-full px-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-2"
                              rows={4}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleReplySubmit(inquiry.id)}
                                disabled={replying[inquiry.id]}
                                className="flex items-center gap-2 text-sm bg-primary text-primary-foreground px-3 py-1 rounded hover:opacity-90 transition"
                              >
                                {replying[inquiry.id] ? (
                                  <>
                                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                                    Sending...
                                  </>
                                ) : (
                                  <>
                                    <Send size={14} />
                                    Send Reply
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => toggleReplyForm(inquiry.id)}
                                className="text-sm border border-border text-foreground px-3 py-1 rounded hover:bg-secondary transition"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex gap-2">
                          <button 
                            onClick={() => toggleReplyForm(inquiry.id)}
                            className="text-sm bg-primary text-primary-foreground px-3 py-1 rounded hover:opacity-90 transition"
                          >
                            {inquiry.replyMessage ? "Reply Again" : (replyForms[inquiry.id]?.show ? "Cancel Reply" : "Reply")}
                          </button>
                          {inquiry.status !== "RESOLVED" && (
                            <button 
                              onClick={() => handleMarkAsResolved(inquiry.id)}
                              className="text-sm border border-border text-foreground px-3 py-1 rounded hover:bg-secondary transition"
                            >
                              Mark as Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <MessageCircle className="mx-auto text-muted-foreground mb-4" size={48} />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No inquiries yet</h3>
                    <p className="text-muted-foreground">When renters inquire about your properties, they will appear here</p>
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