import React, { useContext } from "react";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import axios from "axios";
import toast from "react-hot-toast";
import { AppContext } from "../contexts/AppContext";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const { setIsAuthenticated, setUser } = useContext(AppContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData(e.target);

      const payload = {
        email: formData.get("email"),
        password: formData.get("password"),
      };

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/login`,
        payload
      );
      const data = res.data;
      if (data.success) {
        toast.success(data.message);
        e.target.reset();
        localStorage.setItem("user", JSON.stringify(data.data.user));
        localStorage.setItem("token", data.data.token);
        setUser(data.data.user);
        setIsAuthenticated(true);
        navigate("/dashboard");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md px-8 py-10 bg-white rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome back 👋</h1>
        <p className="text-gray-500 mb-8 text-sm">Login to access your CampusLive account</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input id="email" type="email" placeholder="Email address" />
          <Input id="password" type="password" placeholder="Password" />
          <Button text="Login" />
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="text-amber-500 font-semibold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
