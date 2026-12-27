import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";

import NewEntryPage from "./pages/NewEntryPage";
import SearchPage from "./pages/SearchPage";
import ProtectedRoute from "./routes/ProtectedRoute"; // commented for Vercel deployment as its causing build error
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";

function App() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/login");
  };
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      {/* <header className="bg-blue-700 px-6 py-4 text-white shadow"> */}
      <header className="sticky top-0 z-50 bg-blue-700 px-6 py-4 text-white shadow">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">DataDock</h1>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <nav className="flex gap-4">
              <Link
                to="/search/false"
                className="rounded bg-red-600 px-4 py-2 hover:bg-blue-500"
              >
                Pending List
              </Link>
              <Link
                to="/new/defaulter"
                className="rounded bg-orange-600 px-4 py-2 hover:bg-green-500"
              >
                Pending Entry
              </Link>
              <div> </div>
              <Link
                to="/search/true"
                className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-500"
              >
                Search
              </Link>

              <Link
                to="/new"
                className="rounded bg-green-600 px-4 py-2 hover:bg-green-500"
              >
                New Entry
              </Link>
              <Link
                to="/new/contact"
                className="rounded bg-orange-600 px-4 py-2 hover:bg-green-500"
              >
                New Contact
              </Link>
               <Link
                to="/search/contact"
                className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-500"
              >
                Contacts
              </Link>
            </nav>
            <button
              onClick={() => navigate("/profile")}
              title="Profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-white shadow hover:bg-green-500"
            >
              ☺
            </button>
            <button
              onClick={handleLogout}
              title="Logout"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
            >
              ⎋
            </button>
          </div>
        </div>
      </header>

      {/* Pages */}
      <main className="p-4">
        <Routes>
          {/* Redirect root to login */}
          <Route
            path="/"
            element={
              localStorage.getItem("token") ? (
                <Navigate to="/search/true" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Search */}

          <Route
            // path="/search"
            path="/search/:mode"
            element={
              <ProtectedRoute>
                <SearchPage />
              </ProtectedRoute>
            }
          />
          {/* Protected for Defaulter Entry */}
          <Route
            path="/new/:mode"
            element={
              <ProtectedRoute>
                <NewEntryPage key="new" />
              </ProtectedRoute>
            }
          />
          {/* Protected New Entry */}
          <Route
            path="/new"
            element={
              <ProtectedRoute>
                <NewEntryPage key="new" />
              </ProtectedRoute>
            }
          />

          {/* Route for Edit record */}
          <Route
            path="/edit/:id"
            element={
              <ProtectedRoute>
                <NewEntryPage key="edit" />
              </ProtectedRoute>
            }
          />

          {/* Route for Edit Pending customer record */}
          <Route
            path="/edit/:id/:mode"
            element={
              <ProtectedRoute>
                <NewEntryPage key="edit" />
              </ProtectedRoute>
            }
          />
          {/* Route for change password */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
