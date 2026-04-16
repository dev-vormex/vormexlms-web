const CODEVX_LOADER_SEEN_KEY = "codevx-loader-seen";
const CODEVX_LOADER_ACTIVE_KEY = "codevx-loader-active";

export const CODEVX_LOADER_START_EVENT = "codevx-loader-start";
export const CODEVX_LOADER_FINISH_EVENT = "codevx-loader-finish";

export function hasSeenCodeVXLoader() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.sessionStorage.getItem(CODEVX_LOADER_SEEN_KEY) === "1";
}

export function isCodeVXLoaderActive() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.sessionStorage.getItem(CODEVX_LOADER_ACTIVE_KEY) === "1";
}

export function startCodeVXLoader() {
  if (typeof window === "undefined") {
    return false;
  }

  if (hasSeenCodeVXLoader() || isCodeVXLoaderActive()) {
    return false;
  }

  window.sessionStorage.setItem(CODEVX_LOADER_ACTIVE_KEY, "1");
  window.dispatchEvent(new Event(CODEVX_LOADER_START_EVENT));

  return true;
}

export function markCodeVXLoaderSeen() {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(CODEVX_LOADER_SEEN_KEY, "1");
}

export function finishCodeVXLoader() {
  if (typeof window === "undefined") {
    return;
  }

  markCodeVXLoaderSeen();
  window.sessionStorage.removeItem(CODEVX_LOADER_ACTIVE_KEY);
  window.dispatchEvent(new Event(CODEVX_LOADER_FINISH_EVENT));
}
