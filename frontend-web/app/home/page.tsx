// "use client";

// import { useState, useEffect } from "react";
// import Link from "next/link";
// import {
//   Menu,
//   X,
//   Zap,
//   Home,
//   Shield,
//   Wrench,
//   Paintbrush,
//   Droplet,
//   Plus,
//   ArrowRight,
// } from "lucide-react";

// const iconMap = {
//   Menu,
//   X,
//   Zap,
//   Home,
//   Shield,
//   Wrench,
//   Paintbrush,
//   Droplet,
//   Plus,
//   ArrowRight,
// };

// // ✅ CORRECT TYPE
// type Category = {
//   id: number;
//   title: string;
//   description: string;
//   icon: keyof typeof iconMap;
//   available: boolean;
//   price: number;
// };

// export default function ServicesPage() {
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const fetchCategories = async () => {
//       try {
//         const response = await fetch("http://localhost:8080/api/categories");
//         if (!response.ok) {
//           throw new Error("Network response was not ok");
//         }

//         const data: Category[] = await response.json();
//         setCategories(data);
//         console.log("DATA:", data);
//       } catch (err: unknown) {
//         const message =
//           err instanceof Error ? err.message : "Failed to load categories";
//         setError(message);
//         console.error("ERROR:", message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCategories();
//   }, []);

//   return (
//     <div className="min-h-screen bg-background">
//       {/* Navigation */}
//       <nav className="sticky top-0 z-50 bg-white shadow-sm">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-16">
//             <Link href="/" className="text-2xl font-bold text-primary">
//               HomeEase
//             </Link>

//             <button
//               onClick={() => setIsMenuOpen(!isMenuOpen)}
//               className="md:hidden text-foreground"
//             >
//               {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
//             </button>

//             <div className="hidden md:flex items-center gap-8">
//               <Link href="/search" className="text-foreground hover:text-primary transition">
//                 Search
//               </Link>
//               <Link href="/list-property" className="text-foreground hover:text-primary transition">
//                 List Property
//               </Link>
//               <Link href="/services" className="text-foreground hover:text-primary transition font-medium">
//                 Services
//               </Link>
//               <Link href="/login" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition">
//                 Sign In
//               </Link>
//             </div>
//           </div>
//         </div>
//       </nav>

//       {/* Hero Section */}
//       <div className="bg-gradient-to-b from-primary/10 to-background py-12 md:py-20">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
//           <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
//             Home Services at Your Fingertips
//           </h1>
//           <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
//             Professional contractors and service providers for all your home maintenance and repair needs
//           </p>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
//         {loading && (
//           <p className="text-center text-muted-foreground">Loading services...</p>
//         )}

//         {error && (
//           <p className="text-center text-red-500">Error: {error}</p>
//         )}

//         {!loading && !error && (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
//             {categories.map((category) => {
//               const IconComponent = iconMap[category.icon] || Home;

//               return (
//                 <div
//                   key={category.id}
//                   className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition flex flex-col"
//                 >
//                   <div className="flex items-center gap-4 mb-4">
//                     <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center">
//                       <IconComponent size={28} className="text-primary" />
//                     </div>

//                     {category.available && (
//                       <div className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-1 rounded-full">
//                         Available
//                       </div>
//                     )}
//                   </div>

//                   <h3 className="text-xl font-bold text-foreground mb-2">
//                     {category.title}
//                   </h3>

//                   <p className="text-muted-foreground text-sm mb-4 flex-1">
//                     {category.description}
//                   </p>

//                   {/* PRICE DISPLAY */}
//                   <p className="text-lg font-semibold mb-4">
//                     ₹ {category.price}
//                   </p>

//                   <Link href={`/service-providers/${category.id}`} className="mt-auto">
//                     <button className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg hover:opacity-90 transition font-semibold flex items-center justify-center gap-2">
//                       View Providers
//                       <ArrowRight size={18} />
//                     </button>
//                   </Link>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>

//       {/* CTA Section */}
//       <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-12 text-center">
//         <h2 className="text-3xl font-bold mb-4">Don't see what you need?</h2>
//         <p className="text-lg opacity-90 mb-6">
//           Post your service request and get quotes from verified professionals
//         </p>
//         <button className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition inline-flex items-center gap-2">
//           <Plus size={20} />
//           Post a Request
//         </button>
//       </div>
//     </div>
//   );
// }
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  Zap,
  Home,
  Shield,
  Wrench,
  Paintbrush,
  Droplet,
  Plus,
  ArrowRight,
} from "lucide-react";

const iconMap = {
  Menu,
  X,
  Zap,
  Home,
  Shield,
  Wrench,
  Paintbrush,
  Droplet,
  Plus,
  ArrowRight,
};

type Category = {
  id: number;
  title: string;
  description: string;
  icon: keyof typeof iconMap;
  available: boolean;
  price: number;
};

export default function ServicesPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/categories");
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }

        const data: Category[] = await response.json();
        setCategories(data);
        console.log("DATA:", data);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to load categories";
        setError(message);
        console.error("ERROR:", message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-primary">
              HomeEase
            </Link>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-foreground"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        {loading && (
          <p className="text-center text-muted-foreground">
            Loading services...
          </p>
        )}

        {error && (
          <p className="text-center text-red-500">Error: {error}</p>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-4">
            {categories.map((category) => {
              const IconComponent = iconMap[category.icon] || Home;

              return (
                <div
                  key={category.id}
                  className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition flex flex-col"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center">
                      <IconComponent size={28} className="text-primary" />
                    </div>

                    {category.available && (
                      <div className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        Available
                      </div>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-foreground mb-2">
                    {category.title}
                  </h3>

                  <p className="text-muted-foreground text-sm mb-4 flex-1">
                    {category.description}
                  </p>

                  <p className="text-lg font-semibold mb-4">
                    ₹ {category.price}
                  </p>

                  <Link
                    href={`/service-providers/${category.id}`}
                    className="mt-auto"
                  >
                    <button className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg hover:opacity-90 transition font-semibold flex items-center justify-center gap-2">
                      View Providers
                      <ArrowRight size={18} />
                    </button>
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* PROVIDER CTA SECTION (replaces "Post a Request") */}
        <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Are you a service professional?
          </h2>
          <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">
            Create your provider account, receive service inquiries, and manage
            bookings directly from your dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/provider/register"
              className="inline-flex justify-center"
            >
              <button className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition inline-flex items-center gap-2">
                <Plus size={20} />
                Register as Provider
              </button>
            </Link>
            <Link href="/provider/login" className="inline-flex justify-center">
              <button className="border border-white/80 text-primary-foreground px-8 py-3 rounded-lg font-semibold bg-primary/40 hover:bg-primary/30 transition">
                Provider Login
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
