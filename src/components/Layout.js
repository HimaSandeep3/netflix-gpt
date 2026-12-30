import React from "react";
import Footer from "./Footer";
import GradientBackground from "./GradientBackground";
import Header from "./Header";

const Layout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <GradientBackground />
    <Header />
    <main className="flex flex-col flex-1">{children}</main>
    <Footer />
  </div>
);

export default Layout;
