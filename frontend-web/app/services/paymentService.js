// Payment service to interact with the backend API
const API_BASE_URL = 'http://localhost:8080/api';

// Helper function to get user data from localStorage
const getUserData = () => {
  if (typeof window !== 'undefined') {
    const user = localStorage.getItem('user');
    if (user) {
      return JSON.parse(user);
    }
  }
  return null;
};

class PaymentService {
  // Get payments by renter
  static async getPaymentsByRenter(renterId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/payments/renter/${renterId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching payments by renter:', error);
      throw error;
    }
  }

  // Get payments by owner
  static async getPaymentsByOwner(ownerId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/payments/owner/${ownerId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching payments by owner:', error);
      throw error;
    }
  }

  // Get payments by property
  static async getPaymentsByProperty(propertyId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/payments/property/${propertyId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching payments by property:', error);
      throw error;
    }
  }

  // Create a new payment
  static async createPayment(paymentData) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/payments?propertyId=${paymentData.propertyId}&amount=${paymentData.amount}&description=${encodeURIComponent(paymentData.description)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Payment creation failed: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  }
  
  // Create a payment that has already been processed by an external gateway
  static async createProcessedPayment(paymentData, transactionId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/payments/processed?propertyId=${paymentData.propertyId}&amount=${paymentData.amount}&description=${encodeURIComponent(paymentData.description)}&transactionId=${encodeURIComponent(transactionId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Processed payment creation failed: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating processed payment:', error);
      throw error;
    }
  }

  // Update payment status
  static async updatePaymentStatus(paymentId, status, transactionId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/payments/${paymentId}/status?status=${status}&transactionId=${encodeURIComponent(transactionId || '')}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Payment status update failed: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  }

  // Admin methods
  // Get all payments (admin only)
  static async getAllPayments() {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/admin/payments`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch all payments: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching all payments:', error);
      throw error;
    }
  }

  // Get payment by ID (admin only)
  static async getPaymentById(paymentId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/admin/payments/${paymentId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch payment: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching payment by ID:', error);
      throw error;
    }
  }

  // Refund a payment (admin only)
  static async refundPayment(paymentId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/admin/payments/${paymentId}/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to refund payment: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error refunding payment:', error);
      throw error;
    }
  }

  // Delete a payment (admin only)
  static async deletePayment(paymentId) {
    try {
      const userData = getUserData();
      if (!userData) {
        throw new Error("User not authenticated");
      }
      
      const response = await fetch(`${API_BASE_URL}/admin/payments/${paymentId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to delete payment: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting payment:', error);
      throw error;
    }
  }
}

export default PaymentService;