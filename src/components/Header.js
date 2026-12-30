import React from "react";
import { signOut } from "firebase/auth";
import { useSelector, useDispatch } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHome, faRightFromBracket, faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons";
import { auth } from "../utils/Firebase";
import { toggleGPTSearchView } from "../utils/gptSlice";
import lang from "../constants/languageConstants";
import Logo from "./Logo";

const Header = () => {
  const user = useSelector((store) => store.user);
  const showGPTSearch = useSelector((store) => store.gpt.showGPTSearch);
  const text = lang[useSelector((store) => store.config.lang)];
  const dispatch = useDispatch();
  const name = user?.displayName || user?.email || "User";
  const toggleLabel = showGPTSearch ? text.home : "Movie Recommendation";

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 gap-3 border-b page-x bg-black/80 backdrop-blur border-white/10">
      <Logo />
      {user && (
        <div className="flex items-center min-w-0 gap-2 text-sm sm:gap-3">
          {user.emailVerified && (
            <button
              className="h-10 btn-primary !px-3 sm:!px-4 whitespace-nowrap"
              aria-label={toggleLabel}
              title={toggleLabel}
              onClick={() => dispatch(toggleGPTSearchView())}
            >
              <FontAwesomeIcon icon={showGPTSearch ? faHome : faWandMagicSparkles} />
              <span className="hidden sm:inline">{toggleLabel}</span>
            </button>
          )}
          <span
            aria-hidden="true"
            className="items-center justify-center hidden w-10 h-10 font-bold uppercase rounded-full md:flex shrink-0 bg-gradient-to-br from-orange-500 to-orange-800"
          >
            {Array.from(name)[0]}
          </span>
          <p className="hidden lg:block max-w-[12rem] truncate">
            {text.hello}, {name}
          </p>
          <button
            className="h-10 btn-secondary !px-3 sm:!px-4 whitespace-nowrap"
            aria-label={text.signOut}
            title={text.signOut}
            onClick={() => signOut(auth)}
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="sm:hidden" />
            <span className="hidden sm:inline">{text.signOut}</span>
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
