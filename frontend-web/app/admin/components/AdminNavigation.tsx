"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { BarChart3, Users, Home, AlertCircle, LogOut } from "lucide-react"

export default function AdminNavigation() {
  const pathname = usePathname()
  const router = useRouter()
  
  const handleLogout = () => {
    // Remove user data from localStorage
    localStorage.removeItem('user')
    // Redirect to login page
    router.push('/login')
  }
  
  const navigationItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: BarChart3,
      active: pathname === "/admin"
    },
    {
      name: "Users",
      href: "/admin/users",
      icon: Users,
      active: pathname === "/admin/users"
    },
    {
      name: "Properties",
      href: "/admin/properties",
      icon: Home,
      active: pathname === "/admin/properties"
    },
    {
      name: "Moderation",
      href: "/admin/moderation",
      icon: AlertCircle,
      active: pathname === "/admin/moderation"
    }
  ]

  return (
    <nav className="bg-white shadow-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/admin" className="text-2xl font-bold text-primary">
            HomeEase Admin
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            {navigationItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-1 py-2 text-sm font-medium transition ${
                    item.active
                      ? "text-primary border-b-2 border-primary -mb-[2px]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {item.name}
                </Link>
              )
            })}
          </div>
          
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-foreground">Admin User</span>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-destructive hover:opacity-80 transition"
            >
              <LogOut size={20} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}