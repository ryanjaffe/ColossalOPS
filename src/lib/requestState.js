export function createRequestState(status = "idle", message = "") {
  return { status, message };
}

export function fromRequestFlags({
  isLoading = false,
  error = "",
  success = "",
  loadingMessage = "Loading..."
}) {
  if (isLoading) {
    return createRequestState("loading", loadingMessage);
  }

  if (error) {
    return createRequestState("error", error);
  }

  if (success) {
    return createRequestState("success", success);
  }

  return createRequestState("idle", "");
}

export function toBannerModel(state) {
  if (!state || state.status === "idle") {
    return null;
  }

  if (state.status === "loading") {
    return { tone: "loading", message: state.message || "Loading..." };
  }

  if (state.status === "error") {
    return { tone: "error", message: state.message || "Something went wrong." };
  }

  return { tone: "success", message: state.message || "Done." };
}
