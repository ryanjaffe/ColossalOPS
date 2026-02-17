import React from "react";
import { toBannerModel } from "../lib/requestState";

function RequestBanner({ state }) {
  const banner = toBannerModel(state);
  if (!banner) {
    return null;
  }

  return <p className={`status-banner is-${banner.tone}`}>{banner.message}</p>;
}

export default RequestBanner;
