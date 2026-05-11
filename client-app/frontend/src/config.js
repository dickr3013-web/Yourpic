// Centralized API Configuration
// This is the SINGLE verifiable source of truth for the API URL.
// Ensure your backend is running on this exact port.
const API_BASE_URL = "http://localhost:8001/api/v1";
const ADMIN_API_URL = "http://localhost:8000/api/v1";
const GOOGLE_CLIENT_ID = "35816680911-grp31s6u3sq64763jt9ba0p443mt012l.apps.googleusercontent.com";

export { API_BASE_URL, ADMIN_API_URL, GOOGLE_CLIENT_ID };
export default API_BASE_URL;
