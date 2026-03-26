# Razorpay Payment Integration

This document explains the Razorpay payment integration implementation in the PropManagement system.

## Backend Implementation

### 1. RazorpayService
Located at: `backend-web/src/main/java/com/propmanagment/backend/service/RazorpayService.java`

Key features:
- Initializes Razorpay client with credentials from `application.properties`
- Creates orders using Razorpay API
- Verifies payment signatures using Razorpay's verification utility

### 2. RazorpayController
Located at: `backend-web/src/main/java/com/propmanagment/backend/controller/RazorpayController.java`

Endpoints:
- `POST /api/razorpay/create-order` - Creates a new Razorpay order
- `POST /api/razorpay/verify-payment` - Verifies a payment signature

### 3. Configuration
Located at: `backend-web/src/main/resources/application.properties`

Required properties:
```properties
razorpay.key=rzp_test_RhZRyTKvEYbGBl
razorpay.secret=fChmbpXjyZ3rqRaWQEq08qpD
```

## Frontend Implementation

### 1. Payment Page
Located at: `frontend-web/app/razorpay-payment/page.tsx`

Features:
- Loads Razorpay SDK dynamically
- Creates orders via backend API
- Initializes Razorpay payment flow
- Verifies payments via backend API
- Handles success and failure states

### 2. Utility Functions
Located at: `frontend-web/app/utils/razorpay.ts`

Provides helper functions for:
- Loading Razorpay SDK
- Creating orders
- Verifying payments

## Testing

### Test Page
A test page is available at `frontend-web/app/test-payment/page.tsx` to verify the API endpoints are working correctly.

## Common Issues and Solutions

### "Failed to fetch" Error
This error typically occurs due to:

1. **CORS Issues**:
   - Ensure the backend has proper CORS configuration for `http://localhost:3000`
   - Check that the `@CrossOrigin` annotation includes the correct origins

2. **Network Issues**:
   - Verify the backend server is running on `http://localhost:8080`
   - Check that no firewall is blocking the connection

3. **Request Format**:
   - Ensure requests use `application/x-www-form-urlencoded` content type
   - Verify parameter names match what the backend expects

### Payment Verification Failures
If payments are not being verified:

1. Check that all three parameters are being sent correctly:
   - `paymentId`
   - `orderId`
   - `signature`

2. Verify that the Razorpay key and secret in `application.properties` are correct

## How to Use

1. Navigate to `http://localhost:3000/razorpay-payment` to test the payment flow
2. Click "Pay with Razorpay"
3. Complete the payment in the Razorpay checkout modal
4. The system will verify the payment and show success/failure status

## Security Considerations

1. Razorpay keys are stored securely in `application.properties` and not exposed to the frontend
2. Payment verification happens server-side to prevent tampering
3. All communication between frontend and backend uses proper CORS configuration