import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClapperboard } from "@fortawesome/free-solid-svg-icons";
import { APP_NAME } from "../utils/constants";

const Logo = () => (
  <div className="flex items-center gap-2 text-lg font-bold tracking-tight md:text-2xl whitespace-nowrap">
    <FontAwesomeIcon icon={faClapperboard} className="text-orange-500" />
    {APP_NAME}
  </div>
);

export default Logo;
