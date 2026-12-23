const browserLocation = typeof window === "undefined" ? null : window.location
const configuredApi = import.meta.env.VITE_API_BASE_URL?.trim()
const hostApi = browserLocation
	? `${browserLocation.protocol}//${browserLocation.hostname}:5000`
	: "http://localhost:5000"

export const server_api = (configuredApi || hostApi).replace(/\/+$/, "")
export const client_api = browserLocation?.origin || "http://localhost:5173"
