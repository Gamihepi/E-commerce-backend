import mongoose from 'mongoose';

// Order schema
const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId, // Reference to User model
    ref: 'User',
    required: true,
  },
  products: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId, // Reference to Product model
        ref: 'Product',
        required: true,
      },
      quantity: { type: Number, default: 1, min: 1 },
      price: { type: Number, required: true },    // Price per unit
      discount: { type: Number, default: 0 },     // Discount applied
      finalPrice: { type: Number, required: true } // Price after discount
    },
  ],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true },
  },
  paymentMethod: { type: String, required: true }, // COD, Card, PayPal, etc.
  paymentStatus: { type: String, default: 'Pending' }, // Pending, Completed, Failed
  orderStatus: { 
    type: String, 
    default: 'Processing', // Processing, Shipped, Delivered, Cancelled
    enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled']
  },
  totalAmount: { type: Number, required: true }, // Total amount of the order
  deliveredAt: { type: Date }, // Optional: when order is delivered
}, { timestamps: true });

// Pre-save middleware to calculate totalAmount if not provided
orderSchema.pre('save', function() {
  if (!this.totalAmount) {
    this.totalAmount = this.products.reduce(
      (acc, item) => acc + (item.finalPrice || item.price) * item.quantity,
      0
    );
  }
  
});

export default mongoose.model('Order', orderSchema);
