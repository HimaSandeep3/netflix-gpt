import React from "react";

const Footer = () => (
  <footer className="flex flex-col items-center gap-3 py-6 text-xs text-center text-gray-400 border-t page-x sm:flex-row sm:text-left border-white/10">
    <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className="shrink-0">
      <img src={`${process.env.PUBLIC_URL}/tmdb-logo.svg`} alt="TMDB" className="h-3" />
    </a>
    <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
  </footer>
);

export default Footer;
