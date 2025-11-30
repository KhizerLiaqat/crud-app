

const API_BASE_URL = 'http://localhost:3001/api';

export const api = {
  // Authentication API
  login: async (username, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Login failed");
    }
    return response.json();
  },

  // CRUD APIs for Addresses
  getAddresses: async (token) => {
    const response = await fetch(`${API_BASE_URL}/addresses`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to fetch addresses");
    }
    return response.json();
  },

  createAddress: async (addressData, token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(addressData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create address');
      }
      
      return await response.json();
    } catch (error) {
      throw new Error(error.message);
    }
  },

  updateAddress: async (id, address, token) => {
  console.log("Updating address", id, "with token:", token);
  const response = await fetch(`${API_BASE_URL}/addresses/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(address),
  });
  if (!response.ok) {
    const errorText = await response.text();
    console.error("Update failed response:", errorText);
    throw new Error(errorText || "Failed to update address");
  }
  return response.json();
},

  deleteAddress: async (id, token) => {
    const response = await fetch(`${API_BASE_URL}/addresses/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to delete address");
    }
    return response;
  },
};
