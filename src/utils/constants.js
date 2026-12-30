export const APP_NAME = "AI Movie Finder";

const IMG_PATH = "https://image.tmdb.org/t/p/";
export const posterUrl = (path, size = "w342") => `${IMG_PATH}${size}${path}`;

export const SUPPORTED_LANGUAGES = [
  { id: "eng", name: "English" },
  { id: "hin", name: "Hindi" },
  { id: "tel", name: "Telugu" },
];
