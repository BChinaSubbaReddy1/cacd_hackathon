/**
 * API Utility Configuration
 * ===============================================================
 */
const JAVA_URL = 'http://localhost:8080';   // Spring Boot (Auth, AI, Users)
const PYTHON_URL = 'http://localhost:5000'; // Flask (CVE, Inventory)

/**
 * Session Management
 * Handles storing and retrieving tokens with expiry logic
 */
export const setSession = (key, value, expiryHours = 1) => {
  if (expiryHours === -1) {
    localStorage.removeItem(key);
  } else {
    const expiry = new Date().getTime() + expiryHours * 60 * 60 * 1000;
    localStorage.setItem(key, JSON.stringify({ value, expiry }));
  }
};

export const getSession = (key) => {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) return null;

  try {
    const item = JSON.parse(itemStr);
    // Check if token is expired
    if (new Date().getTime() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return item.value;
  } catch (error) {
    return itemStr; // Fallback for non-JSON strings
  }
};

/**
 * Smart API Caller
 * Automatically routes, attaches tokens, and handles JSON parsing
 * 
 * @param {string} method - 'GET', 'POST', 'PUT', 'DELETE'
 * @param {string} endpoint - The path (e.g., '/api/ai/analyze')
 * @param {object} data - The request body (optional)
 */
export const callApi = async (method, endpoint, data = null) => {
  try {
    // 1. Precise Routing Logic
    let baseUrl;

    if (endpoint.startsWith('/api/ai') || endpoint.startsWith('/auth') || endpoint.startsWith('/users')) {
      baseUrl = JAVA_URL;
    } else if (
      endpoint.startsWith('/api/vulnerabilities') ||
      endpoint.startsWith('/api/inventory') ||
      endpoint.startsWith('/api/generate_patch')
    ) {
      baseUrl = PYTHON_URL;
    } else {
      // Default fallback
      baseUrl = JAVA_URL;
    }

    // 2. Prepare Headers & Token
    const token = getSession('user_token'); // Make sure this matches your login key
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // 3. Configure Fetch Options
    const options = {
      method: method.toUpperCase(), // Prevents case-sensitive errors
      headers: headers,
    };

    // Only add body if method is not GET
    if (method.toUpperCase() !== 'GET' && data) {
      options.body = JSON.stringify(data);
    }

    // 4. Execute Request
    const response = await fetch(`${baseUrl}${endpoint}`, options);

    // 5. Parse Response
    const contentType = response.headers.get("content-type");
    let responseData;
    
    if (contentType && contentType.includes("application/json")) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    // Return a standardized object
    return {
      status: response.status,
      success: response.ok,
      data: responseData
    };

  } catch (error) {
    console.error('Network or Logic Error:', error);
    return {
      status: 500,
      success: false,
      data: 'Connection Failed: Backend might be offline.'
    };
  }
};

/**
 * Specific Python Data Fetcher (Helper)
 */
export const fetchVulnerabilities = async () => {
  const result = await callApi('GET', '/api/vulnerabilities');
  return result.success ? result.data : [];
};

// convenience wrapper for inventory endpoint
export const fetchInventory = async () => {
  const result = await callApi('GET', '/api/inventory/');
  return result.success ? result.data : [];
};