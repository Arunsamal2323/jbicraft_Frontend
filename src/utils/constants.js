export const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'JBI CRAFT'

/** Backend MAX_CART_ITEM_QUANTITY default. Stock is still enforced server-side. */
export const MAX_QTY_PER_LINE = 10

export const SORT_OPTIONS = [
  { value: '', label: 'Recommended' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Customer rating' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'name', label: 'Name (A–Z)' },
]

export const PRICE_BRACKETS = [
  { id: 'u1000', label: 'Under ₹1,000', min: '', max: '999.99' },
  { id: '1000-3000', label: '₹1,000 – ₹3,000', min: '1000', max: '3000' },
  { id: '3000-5000', label: '₹3,000 – ₹5,000', min: '3000', max: '5000' },
  { id: 'o5000', label: 'Over ₹5,000', min: '5000', max: '' },
]

export const RATING_OPTIONS = [4, 3, 2]
export const DISCOUNT_OPTIONS = [10, 20, 30, 40]

export const ORDER_STATUS = {
  PENDING: { label: 'Pending payment', tone: 'amber' },
  CONFIRMED: { label: 'Confirmed', tone: 'blue' },
  PROCESSING: { label: 'Processing', tone: 'blue' },
  PACKED: { label: 'Packed', tone: 'blue' },
  SHIPPED: { label: 'Shipped', tone: 'indigo' },
  OUT_FOR_DELIVERY: { label: 'Out for delivery', tone: 'indigo' },
  DELIVERED: { label: 'Delivered', tone: 'green' },
  CANCELLED: { label: 'Cancelled', tone: 'red' },
  RETURN_REQUESTED: { label: 'Return requested', tone: 'amber' },
  RETURN_APPROVED: { label: 'Return approved', tone: 'blue' },
  RETURN_REJECTED: { label: 'Return rejected', tone: 'red' },
  RETURNED: { label: 'Returned', tone: 'stone' },
  REFUNDED: { label: 'Refunded', tone: 'stone' },
}

export const PAYMENT_STATUS = {
  PENDING: { label: 'Payment pending', tone: 'amber' },
  PAID: { label: 'Paid', tone: 'green' },
  FAILED: { label: 'Payment failed', tone: 'red' },
  REFUNDED: { label: 'Refunded', tone: 'stone' },
  PARTIALLY_REFUNDED: { label: 'Partially refunded', tone: 'stone' },
}

/** Fulfilment journey shown as a progress tracker on the order page. */
export const ORDER_PROGRESS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED']

export const ORDER_FILTERS = [
  { value: '', label: 'All orders' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export const PAYMENT_PROVIDERS = {
  RAZORPAY: { label: 'Razorpay', description: 'UPI, cards, net banking & wallets' },
  CASHFREE: { label: 'Cashfree', description: 'UPI, cards, net banking & pay later' },
  COD: { label: 'Cash on Delivery', description: 'Pay in cash when your order arrives' },
}

export const ADDRESS_TYPES = [
  { value: 'HOME', label: 'Home' },
  { value: 'WORK', label: 'Work' },
  { value: 'OTHER', label: 'Other' },
]

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
]
