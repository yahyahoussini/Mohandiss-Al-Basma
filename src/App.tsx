import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ErrorBoundary } from "react-error-boundary";
import { lazy, Suspense } from "react";

// Components
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { Loading } from "@/components/ui/Loading";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

// Lazy Load Pages
// Public
const Home = lazy(() => import("@/pages/public/Home"));
const About = lazy(() => import("@/pages/public/About"));
const Team = lazy(() => import("@/pages/public/Team"));
const Contact = lazy(() => import("@/pages/public/Contact"));
const Blog = lazy(() => import("@/pages/public/Blog"));
const BlogPost = lazy(() => import("@/pages/public/BlogPost"));
const NotFound = lazy(() => import("@/pages/public/NotFound"));

// Auth
const Auth = lazy(() => import("@/pages/auth/Auth"));

// Dashboard (Admin/User)
const Feed = lazy(() => import("@/pages/dashboard/Feed"));
const Leaderboard = lazy(() => import("@/pages/dashboard/Leaderboard"));
const Members = lazy(() => import("@/pages/dashboard/Members"));
const MemberProfile = lazy(() => import("@/pages/dashboard/MemberProfile"));
const Meetings = lazy(() => import("@/pages/dashboard/Meetings"));
const Profile = lazy(() => import("@/pages/dashboard/Profile"));
const Missions = lazy(() => import("@/pages/dashboard/Missions"));
const AdminPoints = lazy(() => import("@/pages/dashboard/AdminPoints"));
const AdminBlog = lazy(() => import("@/pages/dashboard/AdminBlog"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
      onError: (error) => {
        console.error('Mutation error:', error);
      },
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <AuthProvider>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Suspense fallback={<Loading />}>
                <Routes>
                  {/* Public Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/team" element={<Team />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/blog/:slug" element={<BlogPost />} />
                  </Route>

                  {/* Auth Route */}
                  <Route path="/auth" element={<Auth />} />

                  {/* Dashboard Routes */}
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<Feed />} />
                    <Route path="leaderboard" element={<Leaderboard />} />
                    <Route path="members" element={<Members />} />
                    <Route path="members/:id" element={<MemberProfile />} />
                    <Route path="meetings" element={<Meetings />} />
                    <Route path="missions" element={<Missions />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="admin/points" element={<AdminPoints />} />
                    <Route path="admin/blog" element={<AdminBlog />} />
                  </Route>

                  {/* Catch-all */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </TooltipProvider>
        </LanguageProvider>
      </AuthProvider>
    </ErrorBoundary>
  </QueryClientProvider>
);

export default App;
