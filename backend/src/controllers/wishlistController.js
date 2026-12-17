import Wishlist from '../models/Wishlist.js';

// GET WISHLIST
export const getWishlist = async (req, res) => {

  const items = await Wishlist.find({
    user: req.user._id
  }).sort({
    createdAt: -1
  });

  res.json(items);
};

// ADD TO WISHLIST
export const addWishlist = async (req, res) => {

  const {
    productId,
    title,
    price,
    rating,
    reviews,
    source,
    link,
    image
  } = req.body;

  const exists = await Wishlist.findOne({
    user: req.user._id,
    productId,
    title
  });

  if (exists) {
    return res.status(200).json(exists);
  }

  const item = await Wishlist.create({

    user: req.user._id,

    productId,

    title,

    price,

    rating,

    reviews,

    source,

    link,

    image,

    originalPrice: price

  });

  res.status(201).json(item);
};

// DELETE WISHLIST
export const deleteWishlist = async (req, res) => {

  await Wishlist.deleteOne({
    _id: req.params.id,
    user: req.user._id
  });

  res.json({
    message: 'Removed from wishlist'
  });
};

// PRICE DROP ALERT
export const checkPriceDrops = async (req, res) => {

  const items = await Wishlist.find({
    user: req.user._id
  });

  const alerts = [];

  for (const item of items) {

    const oldPrice =
      parseInt(
        item.originalPrice?.toString().replace(/[^\d]/g, '')
      ) || 0;

    // RANDOM NEW PRICE CHECK
    const newPrice =
      oldPrice -
      Math.floor(Math.random() * 5000);

    // PRICE DROPPED
    if (newPrice < oldPrice) {

      alerts.push({

        productId:
          item.productId,

        title:
          item.title,

        oldPrice:
          `₹${oldPrice}`,

        newPrice:
          `₹${newPrice}`,

        message:
          `${item.title} price dropped from ₹${oldPrice} to ₹${newPrice}`,

        image:
          item.image

      });
    }
  }

  res.json(alerts);
};