# Customer Mobile App API Documentation

**Base URL:** `/api/v1`  
**Version:** 1.0.0

---

## Common Response Structure

All API responses follow this standard format:

```json
{
  "success": true/false,
  "message": "Response message",
  "data": { ... },
  "errors": { ... },
  "timestamp": "2025-10-30T10:30:00",
  "requestId": "uuid",
  "version": "1.0.0"
}
```

### Paginated Response Structure

```json
{
  "success": true,
  "data": {
    "content": [...],
    "pagination": {
      "page": 0,
      "size": 20,
      "totalElements": 100,
      "totalPages": 5
    },
    "filters": {}
  }
}
```

### Common Error Codes

- `400` - Bad Request (validation errors, invalid input)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

---

## Authentication & Authorization

### 1. Register New User

**POST** `/auth/register`

**Description:** Register a new customer account

**Request Body:**

```json
{
  "email": "user@example.com",
  "phoneNumber": "9876543210",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": 946684800000,
  "gender": "MALE",
  "referralCode": "REF123",
  "acceptedTerms": true,
  "acceptedPrivacyPolicy": true,
  "marketingOptIn": false
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Registration successful. Please verify your email and phone."
}
```

**Errors:**

- Email already exists
- Phone number already registered
- Invalid phone number format
- Terms not accepted

---

### 2. Generate OTP

**POST** `/auth/generate-otp`

**Description:** Generate OTP for login

**Request Body:**

```json
{
  "phone": "9876543210"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

---

### 3. Login

**POST** `/auth/login`

**Description:** Login with phone and OTP

**Request Body:**

```json
{
  "phone": "9876543210",
  "otp": "123456"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}
```

**Errors:**

- Invalid credentials
- Account not verified
- Account suspended

---

### 4. Refresh Token

**GET** `/auth/refresh?refreshToken={token}`

**Description:** Refresh access token using refresh token

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "accessToken": "new_access_token",
    "refreshToken": "new_refresh_token",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}
```

---

### 5. Logout

**POST** `/auth/logout`

**Headers:** `Authorization: Bearer {token}`

**Description:** Logout from current device

**Response:** `200 OK`

---

### 6. Logout All Devices

**POST** `/auth/logout-all`

**Headers:** `Authorization: Bearer {token}`

**Description:** Logout from all devices

**Response:** `200 OK`

---

### 7. Change Password

**POST** `/auth/change-password`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123",
  "confirmPassword": "newpass123"
}
```

**Response:** `200 OK`

---

### 8. Forgot Password

**POST** `/auth/forgot-password`

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "verificationMethod": "EMAIL",
    "maskedContact": "u***@example.com",
    "expiresIn": 600
  }
}
```

---

### 9. Reset Password

**POST** `/auth/reset-password`

**Request Body:**

```json
{
  "token": "reset_token",
  "newPassword": "newpass123",
  "confirmPassword": "newpass123"
}
```

**Response:** `200 OK`

---

### 10. Verify Email

**POST** `/auth/verify-email?token={verification_token}`

**Description:** Verify email address

**Response:** `200 OK`

---

### 11. Verify Phone

**POST** `/auth/verify-phone?otp={otp}`

**Headers:** `Authorization: Bearer {token}`

**Description:** Verify phone number with OTP

**Response:** `200 OK`

---

### 12. Register Device Token

**POST** `/auth/register-device-token`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "deviceToken": "fcm_device_token",
  "deviceType": "ANDROID",
  "deviceModel": "Samsung Galaxy S21"
}
```

**Response:** `200 OK`

---

## User Profile Management

### 13. Get User Profile

**GET** `/users/profile`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@example.com",
    "phoneNumber": "9876543210",
    "role": "CUSTOMER",
    "dateOfBirth": 946684800000,
    "gender": "MALE",
    "profileImageUrl": "https://...",
    "isActive": true,
    "isEmailVerified": true,
    "isPhoneVerified": true,
    "lastLoginAt": 1698765432000,
    "createdAt": "2025-01-01T00:00:00",
    "updatedAt": "2025-10-30T10:30:00"
  }
}
```

---

### 14. Update User Profile

**PUT** `/users/profile`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": 946684800000,
  "gender": "MALE"
}
```

**Response:** `200 OK` (Returns updated UserProfileResponse)

---

### 15. Upload Profile Image

**POST** `/users/profile/image`

**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`

**Request:** Form data with `file` field

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "imageUrl": "https://storage.../profile.jpg"
  }
}
```

---

### 16. Delete Account

**DELETE** `/users/account`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

---

## Address Management

### 17. Get All Addresses

**GET** `/addresses?page=0&size=20`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK` (Paginated list of addresses)

---

### 18. Get Default Address

**GET** `/addresses/default`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "addr_123",
    "label": "Home",
    "street": "123 Main St",
    "area": "Downtown",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "landmark": "Near Central Park",
    "latitude": 19.076,
    "longitude": 72.8777,
    "type": "HOME",
    "deliveryInstructions": "Ring the bell twice",
    "isDefault": true
  }
}
```

---

### 19. Get Address by ID

**GET** `/addresses/{addressId}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK` (Returns AddressResponse)

---

### 20. Add New Address

**POST** `/addresses`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "label": "Home",
  "street": "123 Main St",
  "area": "Downtown",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "landmark": "Near Central Park",
  "latitude": 19.076,
  "longitude": 72.8777,
  "type": "HOME",
  "deliveryInstructions": "Ring the bell twice",
  "isDefault": true
}
```

**Response:** `201 Created` (Returns AddressResponse)

**Address Types:** `HOME`, `WORK`, `OTHER`

---

### 21. Update Address

**PUT** `/addresses/{addressId}`

**Headers:** `Authorization: Bearer {token}`

**Request Body:** Same as Add Address

**Response:** `200 OK`

---

### 22. Delete Address

**DELETE** `/addresses/{addressId}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

---

### 23. Set Default Address

**POST** `/addresses/{addressId}/set-default`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

---

## Medicine & Pharmacy Discovery

### 24. Search Medicines

**POST** `/medicines/search?page=0&size=20`

**Request Body:**

```json
{
  "q": "paracetamol",
  "categoryId": 1,
  "pharmacyId": 5,
  "minPrice": 10,
  "maxPrice": 500,
  "requiresPrescription": false,
  "sortBy": "price",
  "sortOrder": "asc"
}
```

**Response:** `200 OK` (Paginated list of medicines)

---

### 25. Get Medicine Details

**GET** `/medicines/{medicineId}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Paracetamol",
    "genericName": "Acetaminophen",
    "brandName": "Crocin",
    "manufacturer": "GSK",
    "description": "Pain reliever and fever reducer",
    "composition": "Paracetamol 500mg",
    "indication": "For fever and mild to moderate pain",
    "dosage": "1-2 tablets every 4-6 hours",
    "sideEffects": "Nausea, rash",
    "contraindications": "Liver disease",
    "storageInstructions": "Store below 25°C",
    "type": "TABLET",
    "requiresPrescription": false,
    "imageUrl": "https://...",
    "imageGallery": ["https://..."],
    "strength": "500mg",
    "form": "TABLET",
    "rating": 4.5,
    "totalReviews": 120,
    "orderCount": 500,
    "isPopular": true,
    "isBestseller": true,
    "categoryId": 1,
    "pharmacyId": 5
  }
}
```

---

### 26. Get Medicine Variants

**GET** `/medicines/{medicineId}/variants?page=0&size=20`

**Response:** `200 OK` (Paginated list of variants with pricing and stock)

---

### 27. Get Medicine Variant Details

**GET** `/medicines/variants/{variantId}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "medicineId": 1,
    "variantName": "Strip of 10 tablets",
    "packSize": "10",
    "packType": "STRIP",
    "mrp": 50.0,
    "sellingPrice": 45.0,
    "discount": 10.0,
    "stockQuantity": 100,
    "isAvailable": true,
    "sku": "MED001-10",
    "batchNumber": "BATCH123",
    "expiryDate": 1735689600000,
    "manufacturingDate": 1672531200000
  }
}
```

---

### 28. Search Pharmacies

**POST** `/pharmacies/search?page=0&size=20`

**Request Body:**

```json
{
  "q": "Apollo",
  "pincode": "400001",
  "latitude": 19.076,
  "longitude": 72.8777,
  "radiusKm": 5,
  "isOpen": true,
  "minRating": 4.0
}
```

**Response:** `200 OK` (Paginated list of pharmacies)

---

### 29. Get Nearby Pharmacies

**GET** `/pharmacies/nearby?latitude=19.0760&longitude=72.8777&radiusKm=10&page=0&size=20`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "name": "Apollo Pharmacy",
        "licenseNumber": "LIC123",
        "phone": "9876543210",
        "email": "apollo@example.com",
        "address": "123 Main St, Mumbai",
        "latitude": 19.0760,
        "longitude": 72.8777,
        "distance": 2.5,
        "isOpen": true,
        "rating": 4.5,
        "totalRatings": 200,
        "openingTime": "08:00",
        "closingTime": "22:00",
        "isVerified": true,
        "deliveryAvailable": true,
        "minOrderAmount": 100.0,
        "deliveryFee": 30.0,
        "freeDeliveryThreshold": 500.0
      }
    ],
    "pagination": {...}
  }
}
```

---

### 30. Get Pharmacy Details

**GET** `/pharmacies/{pharmacyId}`

**Response:** `200 OK` (Returns detailed pharmacy information)

---

### 31. Get Pharmacy Products

**GET** `/pharmacies/{pharmacyId}/products?page=0&size=50&categoryId=1&search=paracetamol`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "pharmacyId": 1,
    "pharmacyName": "Apollo Pharmacy",
    "totalProducts": 150,
    "categories": [...],
    "products": [
      {
        "medicine": {...},
        "variants": [...]
      }
    ],
    "pagination": {...}
  }
}
```

---

### 32. Get Pharmacy Products with Offers

**GET** `/pharmacies/{pharmacyId}/products-and-offers?page=0&size=20&categoryId=1&search=paracetamol`

**Response:** `200 OK` (Returns products with active offers)

---

## Universal Search

### 33. Universal Search

**POST** `/search`

**Request Body:**

```json
{
  "q": "paracetamol",
  "type": "ALL",
  "latitude": 19.076,
  "longitude": 72.8777,
  "limit": 10
}
```

**Types:** `ALL`, `MEDICINE`, `PHARMACY`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "medicines": [...],
    "pharmacies": [...],
    "totalResults": 25
  }
}
```

---

### 34. Get Search Suggestions

**GET** `/search/suggestions?query=para&type=MEDICINE`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": ["Paracetamol", "Paracetamol 500mg", "Paracetamol Syrup", "Paracip"]
}
```

---

### 35. Get Trending Searches

**GET** `/search/trending`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": ["Paracetamol", "Vitamin D", "Hand Sanitizer", "Face Mask"]
}
```

---

## Cart Management

### 36. Get Cart by ID

**GET** `/cart/{cartId}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "userId": 1,
    "pharmacyId": 5,
    "items": [
      {
        "id": 1,
        "medicineVariantId": 10,
        "medicineName": "Paracetamol",
        "medicineImage": "https://...",
        "variantName": "Strip of 10",
        "pharmacyId": 5,
        "pharmacyName": "Apollo Pharmacy",
        "quantity": 2,
        "mrp": 50.0,
        "sellingPrice": 45.0,
        "totalMrp": 100.0,
        "totalPrice": 90.0,
        "discount": 10.0,
        "totalDiscount": 10.0,
        "gstRate": 12.0,
        "gstAmount": 10.8,
        "itemFinalAmount": 100.8,
        "savings": 10.0,
        "stockQuantity": 100,
        "isAvailable": true,
        "addedAt": "2025-10-30T10:00:00"
      }
    ],
    "subtotal": 90.0,
    "totalMrp": 100.0,
    "totalDiscount": 10.0,
    "totalQuantity": 2,
    "couponCode": "SAVE10",
    "couponDiscount": 9.0,
    "gstAmount": 10.8,
    "gstRate": 12.0,
    "deliveryCharge": 30.0,
    "minOrderAmount": 100.0,
    "freeDeliveryThreshold": 500.0,
    "isFreeDeliveryEligible": false,
    "finalAmount": 121.8,
    "totalSavings": 19.0,
    "createdAt": "2025-10-30T09:00:00",
    "updatedAt": "2025-10-30T10:30:00"
  }
}
```

---

### 37. Get All User Carts

**GET** `/cart/user/all`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK` (List of all carts for different pharmacies)

---

### 38. Add Item to Cart

**POST** `/cart/add`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "medicineVariantId": 10,
  "quantity": 2
}
```

**Response:** `200 OK` (Returns updated CartResponse)

**Errors:**

- Medicine variant not found
- Insufficient stock
- Medicine not available

---

### 39. Update Cart Item

**PUT** `/cart/update`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "cartItemId": 1,
  "quantity": 3
}
```

**Response:** `200 OK` (Returns updated CartResponse)

---

### 40. Remove Item from Cart

**DELETE** `/cart/remove`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "cartItemId": 1
}
```

**Response:** `200 OK` (Returns updated CartResponse)

---

### 41. Clear Cart

**DELETE** `/cart`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

---

### 42. Apply Coupon to Cart

**POST** `/cart/apply`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "cartId": 1,
  "couponCode": "SAVE10"
}
```

**Response:** `200 OK` (Returns updated CartResponse with coupon applied)

**Errors:**

- Invalid coupon code
- Coupon expired
- Minimum order amount not met
- Coupon not applicable to pharmacy

---

### 43. Remove Coupon from Cart

**DELETE** `/cart/remove/{cartId}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK` (Returns updated CartResponse)

---

### 44. Validate Cart

**POST** `/cart/validate/{cartId}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "isValid": true,
    "errors": [],
    "warnings": ["Item 'Paracetamol' has only 5 units left in stock"]
  }
}
```

---

## Coupon Management

### 45. Get Active Coupons

**GET** `/coupons/active?page=0&size=20`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "code": "SAVE10",
        "title": "Save 10% on all orders",
        "description": "Get 10% off on orders above ₹500",
        "discountType": "PERCENTAGE",
        "discountValue": 10.0,
        "maxDiscount": 100.0,
        "minOrderAmount": 500.0,
        "validFrom": 1698765432000,
        "validUntil": 1730301432000,
        "usageLimit": 1000,
        "usageCount": 250,
        "userUsageLimit": 1,
        "isActive": true,
        "applicablePharmacies": [1, 2, 3],
        "applicableCategories": []
      }
    ],
    "pagination": {...}
  }
}
```

**Discount Types:** `PERCENTAGE`, `FIXED_AMOUNT`

---

### 46. Get Coupon by Code

**GET** `/coupons/code/{code}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK` (Returns CouponResponse)

---

### 47. Validate Coupon

**POST** `/coupons/validate`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "couponCode": "SAVE10",
  "cartId": 1,
  "orderAmount": 600.0
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "isValid": true,
    "discountAmount": 60.0,
    "finalAmount": 540.0,
    "message": "Coupon applied successfully"
  }
}
```

---

## Offers

### 48. Get Active Offers

**GET** `/offers/active?pharmacyId=1&categoryId=2&medicineId=5`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Buy 2 Get 1 Free",
      "description": "Buy 2 strips and get 1 free",
      "offerType": "BUY_X_GET_Y",
      "discountType": "PERCENTAGE",
      "discountValue": 33.33,
      "validFrom": 1698765432000,
      "validUntil": 1730301432000,
      "isActive": true,
      "pharmacyId": 1,
      "applicableMedicines": [5, 6, 7],
      "imageUrl": "https://..."
    }
  ]
}
```

**Offer Types:** `BUY_X_GET_Y`, `FLAT_DISCOUNT`, `PERCENTAGE_DISCOUNT`, `COMBO_OFFER`

---

### 49. Get Featured Offers

**GET** `/offers/featured?limit=10`

**Response:** `200 OK` (List of featured offers)

---

### 50. Get Offer Details

**GET** `/offers/{offerId}`

**Response:** `200 OK` (Returns OfferResponse)

---

## Order Management

### 51. Checkout

**POST** `/orders/checkout`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "cartId": 1,
  "deliveryAddressId": "addr_123",
  "deliverySlot": "10:00-12:00",
  "deliveryInstructions": "Call before delivery",
  "specialInstructions": "Handle with care"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "orderId": "ORD123456",
    "orderNumber": "ORD123456",
    "razorpayOrderId": "order_xyz123",
    "amount": 540.0,
    "currency": "INR",
    "receipt": "receipt_123",
    "status": "CREATED"
  }
}
```

**Errors:**

- Cart is empty
- Address not found
- Pharmacy not serviceable at address
- Minimum order amount not met
- Items out of stock

---

### 52. Verify Payment

**POST** `/orders/verify-payment`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "razorpayOrderId": "order_xyz123",
  "razorpayPaymentId": "pay_abc456",
  "razorpaySignature": "signature_hash"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "orderNumber": "ORD123456",
    "status": "CONFIRMED",
    "paymentStatus": "PAID",
    "message": "Order placed successfully"
  }
}
```

**Errors:**

- Invalid payment signature
- Payment verification failed
- Order already processed

---

### 53. Get My Orders

**GET** `/orders/my?page=0&size=20&status=CONFIRMED`

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**

- `status` (optional): Filter by order status

**Order Statuses:** `PENDING`, `CONFIRMED`, `PREPARING`, `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`, `FAILED`

**Response:** `200 OK` (Paginated list of orders)

---

### 54. Get Order Details

**GET** `/orders/{orderNumber}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "ord_123",
    "orderNumber": "ORD123456",
    "userId": 1,
    "pharmacyId": 5,
    "pharmacyName": "Apollo Pharmacy",
    "pharmacyAddress": "123 Main St, Mumbai",
    "pharmacyPhone": "9876543210",
    "deliveryAddressId": "addr_123",
    "deliveryAddress": "456 Home St, Mumbai",
    "subtotal": 500.0,
    "totalMrp": 600.0,
    "totalDiscount": 100.0,
    "deliveryFee": 30.0,
    "packagingFee": 10.0,
    "cgst": 27.0,
    "sgst": 27.0,
    "totalTax": 54.0,
    "couponDiscount": 50.0,
    "offerDiscount": 20.0,
    "totalSavings": 170.0,
    "totalAmount": 540.0,
    "totalQuantity": 5,
    "couponCode": "SAVE10",
    "paymentMethod": "RAZORPAY",
    "paymentStatus": "PAID",
    "paymentTransactionId": "pay_abc456",
    "status": "CONFIRMED",
    "orderDate": 1698765432000,
    "confirmedAt": 1698765500000,
    "estimatedDeliveryTime": 30,
    "deliverySlot": "10:00-12:00",
    "deliveryInstructions": "Call before delivery",
    "specialInstructions": "Handle with care",
    "items": [
      {
        "id": 1,
        "medicineVariantId": 10,
        "medicineName": "Paracetamol",
        "medicineImage": "https://...",
        "variantName": "Strip of 10",
        "manufacturer": "GSK",
        "quantity": 2,
        "mrp": 50.0,
        "sellingPrice": 45.0,
        "totalMrp": 100.0,
        "totalSellingPrice": 90.0,
        "discount": 10.0,
        "totalDiscount": 10.0,
        "prescriptionRequired": false
      }
    ],
    "createdAt": 1698765432000,
    "updatedAt": 1698765500000
  }
}
```

---

### 55. Cancel Order

**POST** `/orders/{orderNumber}/cancel`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "reason": "Changed my mind",
  "notes": "Will order later"
}
```

**Response:** `200 OK`

**Errors:**

- Order cannot be cancelled (already shipped/delivered)
- Order not found
- Cancellation window expired

---

### 56. Reorder

**POST** `/orders/{orderNumber}/reorder`

**Headers:** `Authorization: Bearer {token}`

**Description:** Creates a new cart with items from a previous order

**Response:** `200 OK` (Returns new OrderResponse)

**Errors:**

- Some items no longer available
- Pharmacy closed
- Items out of stock

---

## Order Tracking

### 57. Track Order Status

Use **Get Order Details** (endpoint #54) to track order status. The response includes:

- `status`: Current order status
- `orderDate`: When order was placed
- `confirmedAt`: When pharmacy confirmed
- `preparedAt`: When order was prepared
- `pickedUpAt`: When delivery agent picked up
- `deliveredAt`: When order was delivered
- `estimatedDeliveryTime`: Estimated time in minutes
- `deliveryAgentName`: Delivery agent name
- `deliveryAgentPhone`: Delivery agent contact

**Order Status Flow:**

1. `PENDING` - Order created, awaiting payment
2. `CONFIRMED` - Payment successful, pharmacy notified
3. `PREPARING` - Pharmacy is preparing the order
4. `READY_FOR_PICKUP` - Order ready for delivery agent
5. `OUT_FOR_DELIVERY` - Delivery agent picked up order
6. `DELIVERED` - Order delivered successfully
7. `CANCELLED` - Order cancelled
8. `FAILED` - Order failed

---

## Notifications

### 58. Get Notifications

**GET** `/notifications?page=0&size=20&unreadOnly=true`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "title": "Order Confirmed",
        "message": "Your order ORD123456 has been confirmed",
        "type": "ORDER_UPDATE",
        "priority": "HIGH",
        "isRead": false,
        "data": {
          "orderId": "ORD123456",
          "status": "CONFIRMED"
        },
        "createdAt": "2025-10-30T10:30:00"
      }
    ],
    "pagination": {...}
  }
}
```

**Notification Types:** `ORDER_UPDATE`, `DELIVERY_UPDATE`, `PROMOTION`, `SYSTEM`, `PAYMENT`

**Priority Levels:** `LOW`, `MEDIUM`, `HIGH`, `URGENT`

---

### 59. Get Unread Count

**GET** `/notifications/unread-count`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": 5
}
```

---

### 60. Mark Notifications as Read

**POST** `/notifications/mark-read`

**Headers:** `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "notificationIds": [1, 2, 3]
}
```

**Response:** `200 OK`

---

### 61. Mark All Notifications as Read

**POST** `/notifications/mark-all-read`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

---

### 62. Delete Notification

**DELETE** `/notifications/{notificationId}`

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`

---

## Delivery Information

### 63. Calculate Delivery Fare

**GET** `/delivery/fare/calculate?pickupLatitude=19.0760&pickupLongitude=72.8777&deliveryLatitude=19.0860&deliveryLongitude=72.8877&zoneId=1`

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "distance": 2.5,
    "baseFare": 20.0,
    "distanceFare": 10.0,
    "totalFare": 30.0,
    "estimatedTime": 15,
    "currency": "INR"
  }
}
```

---

## Additional Features

### 64. Get Medicine Categories

**GET** `/medicines/categories?page=0&size=50`

**Response:** `200 OK` (Paginated list of medicine categories)

---

### 65. Get Medicines by Category

**GET** `/medicines/categories/{categoryId}?page=0&size=20`

**Response:** `200 OK` (Paginated list of medicines in category)

---

## Error Response Examples

### Validation Error (400)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "phoneNumber": "Phone number must be a valid 10-digit Indian number",
    "email": "Email should be valid"
  },
  "timestamp": "2025-10-30T10:30:00",
  "requestId": "uuid"
}
```

### Unauthorized (401)

```json
{
  "success": false,
  "message": "Authentication required",
  "timestamp": "2025-10-30T10:30:00",
  "requestId": "uuid"
}
```

### Not Found (404)

```json
{
  "success": false,
  "message": "Order not found",
  "timestamp": "2025-10-30T10:30:00",
  "requestId": "uuid"
}
```

### Server Error (500)

```json
{
  "success": false,
  "message": "Internal server error",
  "timestamp": "2025-10-30T10:30:00",
  "requestId": "uuid"
}
```

---

## Best Practices for Mobile App

1. **Authentication:**

   - Store access token securely (Keychain/Keystore)
   - Implement automatic token refresh
   - Handle 401 errors by redirecting to login

2. **Error Handling:**

   - Display user-friendly error messages
   - Implement retry logic for network failures
   - Log errors with requestId for debugging

3. **Performance:**

   - Implement pagination for lists
   - Cache frequently accessed data
   - Use appropriate page sizes (20 for lists, 50 for categories)

4. **User Experience:**

   - Show loading indicators during API calls
   - Implement pull-to-refresh for lists
   - Handle offline scenarios gracefully
   - Show order status updates in real-time

5. **Notifications:**

   - Register device token after login
   - Handle push notifications for order updates
   - Update notification badge count

6. **Order Flow:**
   - Validate cart before checkout
   - Handle payment failures gracefully
   - Show clear order status updates
   - Enable order tracking

---

**End of Customer API Documentation**
