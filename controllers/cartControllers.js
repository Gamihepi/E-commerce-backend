import Cart from "../models/Cart.js";

// Get user's cart items
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.product"); 
    if (!cart) return res.json({ items: [] });
    res.json(cart.items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add product to cart
export const addToCart = async (req, res) => {
  const { productId, quantity } = req.body;

  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
      // Product already in cart, update quantity
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    const updatedCart = await Cart.findById(cart._id).populate("items.product");
    res.status(201).json(updatedCart.items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update quantity by productId
export const updateCartItem = async (req, res) => {
  const { productId } = req.params; 
  const { quantity } = req.body;

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    // Find the item by productId
    const item = cart.items.find(
      (item) => item.product._id.toString() === productId
    );

    if (!item) return res.status(404).json({ message: "Item not found" });

    // Update quantity
    item.quantity = quantity;
    await cart.save();

    // Return updated cart items
    res.json({
      message: `${item.product.name} quantity updated`,
      item: {
        id: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      },
      cartItems: cart.items, 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Remove item by productId
export const removeFromCart = async (req, res) => {
  const { productId } = req.params;

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    // Find item index by product ID
    const itemIndex = cart.items.findIndex(
      (item) => item.product._id.toString() === productId
    );

    if (itemIndex === -1) return res.status(404).json({ message: "Item not found" });

    // Get removed item details
    const removedItem = cart.items[itemIndex];

    // Remove the item
    cart.items.splice(itemIndex, 1);

    await cart.save();

    // Response with removed item info
    res.json({
      id: removedItem.product._id,
      name: removedItem.product.name,
      message: `removed from cart`,
      cartItems: cart.items, 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
