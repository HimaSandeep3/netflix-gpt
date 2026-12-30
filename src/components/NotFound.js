import React from "react";
import { Link } from "react-router-dom";
import GradientBackground from "./GradientBackground";
import Logo from "./Logo";

const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-screen gap-5 p-6 text-center">
    <GradientBackground />
    <Logo />
    <h1 className="text-3xl font-bold sm:text-4xl">Page not found</h1>
    <Link to="/" className="bg-orange-600 btn hover:bg-orange-500">
      Go to the home page
    </Link>
  </div>
);

export default NotFound;
