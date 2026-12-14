const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL is not defined");
}

export const config = {
  apiBaseUrl: (apiBaseUrl || "http://localhost:8080").replace(/\/+$/, ""),
};
