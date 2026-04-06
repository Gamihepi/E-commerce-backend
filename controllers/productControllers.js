import Product from '../models/Product.js';

// Add Review + Rating (User)

export const addProductReview = async (req, res) => {
  const { rating, comment } = req.body;

  const product = await Product.findById(req.params.id);

  if (!product) return res.status(404).json({ message: 'Product not found' });

  // Prevent duplicate reviews by same user
  const alreadyReviewed = product.reviews.find(
    r => r.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    return res.status(400).json({ message: 'You already reviewed this product' });
  }

  const review = {
    user: req.user._id,
    rating: Number(rating),
    comment
  };

  product.reviews.push(review);

  // Recalculate average rating
  product.rating =
    product.reviews.reduce((acc, item) => acc + item.rating, 0) /
    product.reviews.length;

  await product.save();

  res.status(201).json({ message: 'Review added successfully' });
};

// GET products by category (URL param method)
// export const getProductsByCategory = async (req, res) => {
//   try {
//     const category = req.params.category.toLowerCase();

//     const products = await Product.find({
//       category: category
//     });

//     res.json(products);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };


// GET all products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET single product
export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

// CREATE product (Admin)
export const createProduct = async (req, res) => {
  const product = new Product({
    name: req.body.name,
    price: req.body.price,
    discount: req.body.discount || 0,
    image:req.body.image,
    brand: req.body.brand,    
    description: req.body.description,
    details: req.body.details, 
    category: req.body.category.toLowerCase(),
    offers: req.body.offers || [],
    reviews:req.body.reviews || [],
    rating: req.body.rating,
    returnPolicy:req.body.returnPolicy,
    countInStock: req.body.countInStock,
    user: req.user._id,
  });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
};
