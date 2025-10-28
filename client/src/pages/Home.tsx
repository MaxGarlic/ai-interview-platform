import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Video, LogIn, LogOut } from "lucide-react";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Link } from "wouter";

/**
 * All content in this page are only for example, delete if unneeded
 * When building pages, remember your instructions in Frontend Workflow, Frontend Best Practices, Design Guide and Common Pitfalls
 */
export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  // If theme is switchable in App.tsx, we can implement theme toggling like this:
  // const { theme, toggleTheme } = useTheme();

  // Use APP_LOGO (as image src) and APP_TITLE if needed

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="h-6 w-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900">{APP_TITLE}</h1>
          </div>
          <div>
            {isAuthenticated ? (
              <Button variant="outline" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            ) : (
              <Button onClick={() => window.location.href = getLoginUrl()}>
                <LogIn className="mr-2 h-4 w-4" />
                Login
              </Button>
            )}
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-2xl w-full space-y-8 text-center">
          <div className="space-y-4">
            <h2 className="text-5xl font-bold text-slate-900">
              AI-Powered Video Interviews
            </h2>
            <p className="text-xl text-slate-600">
              Create personalized interview links. AI conducts natural conversations. 
              Get professional video testimonials automatically.
            </p>
          </div>

          {isAuthenticated ? (
            <div className="space-y-4">
              <p className="text-slate-700">Welcome back, <strong>{user?.name || user?.email}</strong>!</p>
              <div className="flex gap-4 justify-center">
                <Link href="/test-video">
                  <Button size="lg" className="gap-2">
                    <Video className="h-5 w-5" />
                    Test Video Recording
                  </Button>
                </Link>
                <Link href="/admin/dashboard">
                  <Button size="lg" variant="outline">
                    Admin Dashboard
                  </Button>
                </Link>
                <Link href="/business/dashboard">
                  <Button size="lg" variant="outline">
                    Business Dashboard
                  </Button>
                </Link>
                <Link href="/super-admin/dashboard">
                  <Button size="lg" variant="outline">
                    Super Admin
                  </Button>
                </Link>
                <Link href="/admin/settings">
                  <Button size="lg" variant="outline">
                    Settings
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Button 
                size="lg" 
                onClick={() => window.location.href = getLoginUrl()}
                className="gap-2"
              >
                <LogIn className="h-5 w-5" />
                Get Started
              </Button>
              <p className="text-sm text-slate-500">
                Sign in to create your first AI interview
              </p>
            </div>
          )}

          <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-2">For Admins</h3>
              <p className="text-sm text-slate-600">
                Create interviews in 2 minutes. Get professional video testimonials without scheduling calls.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-2">For Interviewees</h3>
              <p className="text-sm text-slate-600">
                Complete on your own time. Natural AI conversation, not a form. Professional experience.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-2">For Business</h3>
              <p className="text-sm text-slate-600">
                Scalable customer story collection. Authentic testimonials. Reusable video content.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
