const API_URL = (
  import.meta.env.VITE_API_URL  || "https://sme-assist-api.onrender.com" || "http://localhost:8000"
).replace(/\/+$/, "");

export default API_URL;