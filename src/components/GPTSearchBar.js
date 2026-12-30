import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faSpinner, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useSelector, useDispatch } from "react-redux";
import lang from "../constants/languageConstants";
import { getRecommendations } from "../utils/api";
import { changeLanguage } from "../utils/configSlice";
import { SUPPORTED_LANGUAGES } from "../utils/constants";
import { setGPTResults } from "../utils/gptSlice";
import SlowNotice from "./SlowNotice";

const MIN_LENGTH = 3;
const MAX_LENGTH = 200; // must match the API

const GPTSearchBar = () => {
  const langKey = useSelector((store) => store.config.lang);
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const searchText = useRef(null);
  const pending = useRef(null);
  const canSearch = !loading && query.trim().length >= MIN_LENGTH;

  useEffect(() => () => pending.current?.abort(), []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!canSearch) return;
    const controller = new AbortController();
    pending.current = controller;
    setError(null);
    setLoading(true);
    try {
      const results = await getRecommendations(query.trim(), controller.signal);
      if (!controller.signal.aborted) dispatch(setGPTResults(results));
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(
        err.status === 429
          ? "Too many searches. Please wait a minute and try again."
          : "Could not get recommendations. Please try again."
      );
    }
    setLoading(false);
  };

  const clearSearch = () => {
    setQuery("");
    searchText.current.focus();
  };

  return (
    <div className="w-full max-w-3xl py-8 mx-auto page-x sm:py-12">
      <h1 className="mb-5 text-2xl font-extrabold tracking-tight text-center sm:text-3xl lg:text-4xl">
        {lang[langKey].gptHeading}
      </h1>
      <form
        className="flex items-center gap-2 p-2 pl-4 border shadow-lg rounded-xl bg-white/5 border-white/10 focus-within:border-orange-500"
        onSubmit={handleSearch}
      >
        <input
          ref={searchText}
          type="text"
          value={query}
          maxLength={MAX_LENGTH}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 min-w-0 text-base bg-transparent outline-none placeholder:text-gray-400"
          placeholder={lang[langKey].gptSearchPlaceHolder}
          aria-label={lang[langKey].gptSearchPlaceHolder}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear"
            onClick={clearSearch}
            className="w-10 h-10 text-gray-400 rounded-lg shrink-0 hover:text-white hover:bg-white/10"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          disabled={!canSearch}
          className="h-10 btn-primary shrink-0 !px-4"
        >
          <FontAwesomeIcon icon={loading ? faSpinner : faMagnifyingGlass} spin={loading} />
        </button>
      </form>
      <div className="flex justify-center mt-4">
        <select
          aria-label="Language"
          className="h-10 px-3 text-sm border rounded-lg bg-slate-900 border-white/10"
          value={langKey}
          onChange={(e) => dispatch(changeLanguage(e.target.value))}
        >
          {SUPPORTED_LANGUAGES.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      {loading && <SlowNotice />}
      {error && <p role="alert" className="mt-3 text-center text-red-400">{error}</p>}
    </div>
  );
};

export default GPTSearchBar;
