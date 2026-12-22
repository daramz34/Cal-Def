export function getErrorMessage(error, fallback = "Something went wrong. Try again.") {
  if (!error?.response) {
    return "Can't reach the server. Check that the backend is running.";
  }
  const data = error.response.data;
  if (typeof data?.detail === "string") return data.detail;
  if (Array.isArray(data?.detail) && data.detail.length > 0) {
    const first = data.detail[0];
    const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : "";
    return field ? `${field}: ${first.msg}` : first.msg;
  }
  if (error.response.status === 429) {
    return "Too many requests. Wait a minute and try again.";
  }
  return fallback;
}

export const formatNumber = (n) => Math.round(n).toLocaleString();

export function titleCase(key) {
  const text = key.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
