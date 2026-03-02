import React from "react";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData(e.target);

      const payload = {
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        password: formData.get("password"),
      };

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/signup`,
        payload
      );
      const data = res.data;
      if (data.success) {
        toast.success(data.message);
        e.target.reset();
        navigate("/login");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md px-8 py-10 bg-white rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Account 🎓</h1>
        <p className="text-gray-500 mb-8 text-sm">Join CampusLive and never miss an event</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex gap-3">
            <Input id="firstName" type="text" placeholder="First Name" />
            <Input id="lastName" type="text" placeholder="Last Name" />
          </div>
          <Input id="email" type="email" placeholder="Email Address" />
          <Input id="password" type="password" placeholder="Password" />
          <Button text="Create Account" />
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-amber-500 font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
