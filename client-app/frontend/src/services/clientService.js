import axios from 'axios';
import { API_BASE_URL } from '../config';

const getAuthHeader = () => {
    const token = localStorage.getItem('client_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Helper to log the full URL being requested
const logRequest = (url) => {
    console.log(`[clientService] Requesting: ${API_BASE_URL}${url}`);
};

// Centralized response interceptor for Auth errors (401)
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            console.warn('[clientService] Session expired - Clearing token and redirecting');
            localStorage.removeItem('client_token');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login?expired=true'; 
            }
        }
        return Promise.reject(error);
    }
);

const clientService = {
    // Get all product categories (for step 1)
    getCategories: async () => {
        const url = '/client/categories';
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getCategories failed:', err);
            throw err;
        }
    },
    // Get all frames/products
    getProducts: async (categoryId = null) => {
        const url = categoryId ? `/client/products?category_id=${categoryId}` : '/client/products';
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getProducts failed:', err);
            throw err;
        }
    },

    // Get a specific frame by ID
    getFrame: async (frameId) => {
        const url = `/client/products/${frameId}`;
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getFrame failed:', err);
            throw err;
        }
    },

    // Get a specific category by ID
    getCategory: async (categoryId) => {
        const url = `/client/categories/${categoryId}`;
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getCategory failed:', err);
            throw err;
        }
    },

    // Get frames/models for a given category (step 2)
    getProductModels: async (categoryId) => {
        const url = `/client/products?category_id=${categoryId}`;
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getProductModels failed:', err);
            throw err;
        }
    },

    // Get a specific project (for resume)
    getProject: async (projectId) => {
        const url = `/client/projects/${projectId}`;
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getProject failed:', err);
            throw err;
        }
    },

    // Get all projects for the current user
    getProjects: async () => {
        const url = '/client/projects';
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getProjects failed:', err);
            throw err;
        }
    },

    // Get all orders for the current user
    getOrders: async () => {
        const url = '/client/orders/my-orders';
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getOrders failed:', err);
            throw err;
        }
    },

    // Create a new project
    createProject: async (projectData) => {
        const url = '/client/projects';
        logRequest(url);
        try {
            const res = await axios.post(`${API_BASE_URL}${url}`, projectData, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('createProject failed:', err);
            throw err;
        }
    },

    // Add a photo to an existing project
    addProjectPhoto: async (projectId, file) => {
        const url = `/client/projects/${projectId}/photos`;
        logRequest(url);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await axios.post(`${API_BASE_URL}${url}`, formData, {
                headers: getAuthHeader()
            });
            return res.data;
        } catch (err) {
            console.error('addProjectPhoto failed:', err);
            throw err;
        }
    },

    // Shipping zones (if needed)
    getShippingZones: async () => {
        const url = '/client/shipping-zones';
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.warn('Shipping zones API not found. Using mock data.');
            return [
                { id: 1, zone_name: "Douala - Centre", fee: 1000 },
                { id: 2, zone_name: "Douala - Périphérie", fee: 2000 },
                { id: 3, zone_name: "Yaoundé", fee: 3000 }
            ];
        }
    },

    // Place final order
    placeOrder: async (orderData) => {
        const url = '/client/orders';
        logRequest(url);
        try {
            // Translate the "project_id" into the "items" array the backend expects
            const project = await clientService.getProject(orderData.project_id);
            
            // Map payment method names to backend expectations
            let mappedMethod = orderData.payment_method;
            if (mappedMethod === 'CASH') mappedMethod = 'Especes';

            const backendPayload = {
                payment_method: mappedMethod,
                payer: orderData.payer, // MeSomb phone number
                promo_code: null,
                items: [
                    {
                        frame_id: project.frame_id,
                        quantity: 1,
                        photos: (project.photos || []).map(p => ({
                            file_path: p.file_path,
                            position: p.position || 0
                        }))
                    }
                ]
            };
            const res = await axios.post(`${API_BASE_URL}${url}`, backendPayload, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('placeOrder failed:', err.response?.data || err.message);
            throw err;
        }
    },

    // Cancel an order (client-side)
    cancelOrder: async (orderId) => {
        const url = `/client/orders/${orderId}/cancel`;
        logRequest(url);
        try {
            const res = await axios.patch(`${API_BASE_URL}${url}`, {}, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('cancelOrder failed:', err.response?.data || err.message);
            throw err;
        }
    },

    deleteProject: async (projectId, silent = false) => {
        const url = `/client/projects/${projectId}`;
        logRequest(url);
        try {
            const res = await axios.delete(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            if (!silent) {
                console.error('deleteProject failed:', err.response?.data || err.message);
            }
            throw err;
        }
    },

    // Get summary for dashboard (stats + recent activity)
    getDashboardSummary: async () => {
        const url = '/client/orders/summary';
        logRequest(url);
        try {
            const res = await axios.get(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
            return res.data;
        } catch (err) {
            console.error('getDashboardSummary failed:', err.response?.data || err.message);
            throw err;
        }
    }
};

export default clientService;