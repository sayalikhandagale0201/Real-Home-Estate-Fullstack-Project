"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Search, Ban, Shield, Edit, Trash2 } from "lucide-react"
import { adminUsersApi } from "../services/adminApi"

// Define type for user data
type User = {
  id: number
  name: string
  email: string
  role: string
  status: string
  joinDate: string
}

export default function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean; userId: number | null; userName: string }>({
    isOpen: false,
    userId: null,
    userName: ""
  })

  // Fetch users when component mounts
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const response = await adminUsersApi.getAllUsers()
        if (response.success) {
          // Transform API response to match our UI needs
          const transformedUsers = response.users.map((user: any) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role?.toLowerCase() || "user",
            status: "active", // Default status
            joinDate: user.createdAt ? new Date(user.createdAt).toISOString().split('T')[0] : "Unknown"
          }))
          setUsers(transformedUsers)
          setFilteredUsers(transformedUsers)
        } else {
          setError(response.message || "Failed to fetch users")
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch users")
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  // Filter users when search term changes
  useEffect(() => {
    const filtered = users.filter(
      (user) =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredUsers(filtered)
  }, [searchTerm, users])

  // Handle delete user
  const handleDeleteUser = async (userId: number) => {
    try {
      await adminUsersApi.deleteUser(userId)
      // Remove the deleted user from the state
      setUsers(prevUsers => prevUsers.filter(user => user.id !== userId))
      setFilteredUsers(prevUsers => prevUsers.filter(user => user.id !== userId))
      setDeleteConfirmation({ isOpen: false, userId: null, userName: "" })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user")
    }
  }

  // Open delete confirmation dialog
  const openDeleteConfirmation = (userId: number, userName: string) => {
    setDeleteConfirmation({ isOpen: true, userId, userName })
  }

  // Close delete confirmation dialog
  const closeDeleteConfirmation = () => {
    setDeleteConfirmation({ isOpen: false, userId: null, userName: "" })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="mt-4 text-foreground">Loading users...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive text-xl font-semibold">Error</div>
          <p className="mt-2 text-foreground">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Delete Confirmation Dialog */}
      {deleteConfirmation.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">Confirm Deletion</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete user <span className="font-semibold">{deleteConfirmation.userName}</span>? 
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={closeDeleteConfirmation}
                className="px-4 py-2 border border-border rounded-lg hover:bg-secondary transition"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteConfirmation.userId && handleDeleteUser(deleteConfirmation.userId)}
                className="px-4 py-2 bg-destructive text-white rounded-lg hover:opacity-90 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/admin" className="flex items-center gap-2 text-foreground hover:text-primary transition">
              <ArrowLeft size={20} />
              Back to Admin
            </Link>
            <Link href="/" className="text-2xl font-bold text-primary">
              HomeEase Admin
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">User Management</h1>
          <p className="text-muted-foreground">Manage and moderate user accounts</p>
        </div>

        {/* Search */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Role</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Join Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-secondary/30 transition">
                    <td className="px-6 py-4 font-medium text-foreground">{user.name}</td>
                    <td className="px-6 py-4 text-muted-foreground text-sm">{user.email}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-semibold">
                        {user.role === "owner" ? <Shield size={14} /> : null}
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${
                          user.status === "active"
                            ? "bg-green-100 text-green-800"
                            : user.status === "verified"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-sm">{user.joinDate}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button className="p-2 text-primary hover:bg-primary/10 rounded-lg transition">
                          <Edit size={18} />
                        </button>
                        <button 
                          className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition"
                          onClick={() => openDeleteConfirmation(user.id, user.name)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <Search className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-semibold text-foreground">No users found</h3>
              <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search terms.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}