import mongoose from 'mongoose';

// Common return policy
const commonReturnPolicy = "15 days return policy, terms and conditions apply";

// Unified product schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  brand: { type: String, required: true },
  discount: { type: Number, default: 0 },
  category:{type:String},
  image: { type: String },
  description: { type: String },

  // Flexible details object
  details: {
    type: mongoose.Schema.Types.Mixed, 
    required: true,
    /* Example for different categories:
      Fashion: { material: String, fit: String, sleeve: String, sizes: [String] }
      Electronics: { storage: String, ram: String, battery: String, color: [String] }
      Shoes: { material: String, sole: String, sizes: [Number], color: [String] }
      Bags: { material: String, capacity: String, color: [String], weight: String }
      Accessories: { material: String, waterResistant: String, color: [String], weight: String }
    */
  },

  // Array of review objects
reviews: [
  {
    user: { type: String, ref: 'User', required: true },
    // rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  }
],
rating: { type: Number, default: 0 },
offers: { type: [String], default: [] },
returnPolicy: {
    days: { type: Number },
  type: { type: String },
  conditions: [{ type: String }]
}
}, { timestamps: true });

// Optional virtual field to calculate final price
productSchema.virtual('finalPrice').get(function() {
  return this.price - (this.price * this.discount / 100);
});

export default mongoose.model('Product', productSchema);
