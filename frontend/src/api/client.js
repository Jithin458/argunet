const API_BASE = 'http://127.0.0.1:8000';

const handleResponse = async (response) => {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    // FastAPI typically sends errors in a "detail" field
    const errorMsg = data?.detail 
      ? (typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)) 
      : response.statusText;
    throw new Error(errorMsg || 'An API error occurred');
  }
  return data;
};

const api = {
  get: (endpoint, userId = null) => 
    fetch(`${API_BASE}${endpoint}`, {
      headers: { 
        'Content-Type': 'application/json',
        ...(userId ? { 'X-User-ID': userId } : {}) // Pass user ID in header if needed by backend
      }
    }).then(handleResponse),
    
  post: (endpoint, body, userId = null) => 
    fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...(userId ? { 'X-User-ID': userId } : {})
      },
      body: JSON.stringify(body)
    }).then(handleResponse),
    
  put: (endpoint, body = {}, userId = null) => 
    fetch(`${API_BASE}${endpoint}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        ...(userId ? { 'X-User-ID': userId } : {})
      },
      body: JSON.stringify(body)
    }).then(handleResponse),
};
