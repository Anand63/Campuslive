import React, { useContext } from "react";
import { AppContext } from "../contexts/AppContext";
import { useNavigate, Link } from "react-router-dom";

const Navbar = () => {
  const { isAuthenticated, user, setUser, setIsAuthenticated } =
    useContext(AppContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="flex justify-between items-center px-5 py-4 w-full md:w-[55vw] mx-auto">
        <Link to="/" className="text-xl font-bold text-gray-800 tracking-tight">
          🎓 CampusLive
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-xs text-gray-400 font-medium">
              {user?.firstName} {user?.lastName}
              {user?.role === "admin" && (
                <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs">
                  Admin
                </span>
              )}
            </span>
            <Link
              className="px-4 py-2 bg-amber-400 hover:bg-amber-500 rounded-lg text-sm font-medium text-white cursor-pointer transition-colors"
              to="/dashboard"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              to="/login"
            >
              Login
            </Link>
            <Link
              className="px-4 py-2 bg-amber-400 hover:bg-amber-500 rounded-lg text-sm font-medium text-white transition-colors"
              to="/signup"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
