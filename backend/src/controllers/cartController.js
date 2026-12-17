import Cart from '../models/Cart.js';

export const getCart = async (req, res) => {
  const items = await Cart.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(items);
};

export const addCart = async (req, res) => {
  const { productId, title, price, rating, reviews, source, link, image } = req.body;

  const exists = await Cart.findOne({
    user: req.user._id,
    productId
  });

  if (exists) {
    exists.quantity += 1;
    await exists.save();
    return res.json(exists);
  }

  const item = await Cart.create({
    user: req.user._id,
    productId,
    title,
    price,
    rating,
    reviews,
    source,
    link,
    image,
    quantity: 1
  });

  res.status(201).json(item);
};

export const updateCartQty = async (req, res) => {
  const item = await Cart.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!item) {
    return res.status(404).json({ message: 'Cart item not found' });
  }

  item.quantity = req.body.quantity || 1;
  await item.save();

  res.json(item);
};

export const deleteCart = async (req, res) => {
  await Cart.deleteOne({
    _id: req.params.id,
    user: req.user._id
  });

  res.json({ message: 'Removed from cart' });
};