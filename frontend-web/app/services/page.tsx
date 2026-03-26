"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu, X, Zap, Home, Shield, Wrench, Paintbrush, Droplet, Plus, ArrowRight } from "lucide-react"

export default function ServicesPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const services = [
    {
      id: 1,
      title: "Electrical Repairs",
      description: "Professional electrical work including wiring, switches, repairs and installations.",
      icon: Zap,
      price: "Starting from ₹500",
      available: true,
    },
    {
      id: 2,
      title: "Plumbing Services",
      description: "Expert plumbing solutions for leaks, fixtures, pipes, and water systems.",
      icon: Droplet,
      price: "Starting from ₹300",
      available: true,
    },
    {
      id: 3,
      title: "Home Cleaning",
      description: "Professional deep cleaning and maintenance for your entire property.",
      icon: Home,
      price: "Starting from ₹2000",
      available: true,
    },
    {
      id: 4,
      title: "Painting & Decor",
      description: "Interior and exterior painting with expert color consultation.",
      icon: Paintbrush,
      price: "Starting from ₹5000",
      available: true,
    },
    {
      id: 5,
      title: "Property Inspection",
      description: "Comprehensive property inspection before rental or purchase.",
      icon: Shield,
      price: "Starting from ₹3000",
      available: true,
    },
    {
      id: 6,
      title: "Maintenance & Repairs",
      description: "General maintenance, repairs, and maintenance contracts available.",
      icon: Wrench,
      price: "Starting from ₹1000",
      available: true,
    },
  ]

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
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-foreground"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Desktop menu */}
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

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-primary/10 to-background py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Home Services at Your Fingertips
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Professional contractors and service providers for all your home
            maintenance and repair needs
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Services Grid */}
        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {services.map((service) => {
            const IconComponent = service.icon;
            return (
              <div
                key={service.id}
                className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition flex flex-col"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center">
                    <IconComponent size={28} className="text-primary" />
                  </div>
                  {service.available && (
                    <div className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-1 rounded-full">
                      Available
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-foreground mb-2">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 flex-1">
                  {service.description}
                </p>

                <div className="border-t border-border pt-4 mb-4">
                  <div className="text-primary font-semibold text-sm mb-4">
                    {service.price}
                  </div>
                </div>

                <button className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg hover:opacity-90 transition font-semibold flex items-center justify-center gap-2">
                  Book Service
                  <ArrowRight size={18} />
                </button>
              </div>
            );
          })} */}
        <div>
          <div className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center">
                <Home />
              </div>
            </div>

            <h3 className="text-xl font-bold text-foreground mb-2">
              Home services
            </h3>
            <p className="text-muted-foreground text-sm mb-4 flex-1">
              best cleaning service home
            </p>

            {/* <div className="border-t border-border pt-4 mb-4">
              <div className="text-primary font-semibold text-sm mb-4">
                Starting form 2000 /month only
              </div>
            </div> */}

            <button
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg hover:opacity-90 transition font-semibold flex items-center justify-center gap-2"
              onClick={() => (window.location.href = "/home")}
            >
              check home Services
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-12 text-center">
        <h2 className="text-3xl font-bold mb-4">Don't see what you need?</h2>
        <p className="text-lg opacity-90 mb-6">
          Post your service request and get quotes from verified professionals
        </p>
        <button className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition inline-flex items-center gap-2">
          <Plus size={20} />
          Post a Request
        </button>
      </div>
    </div>
  );
}
