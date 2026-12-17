import { searchProducts } from '../services/productService.js';
import SearchHistory from '../models/SearchHistory.js';

export const search = async (req, res) => {

  const { q } = req.query;

  if (!q) {
    return res.status(400).json({
      message: 'Search query is required'
    });
  }

  try {

    // SAVE SEARCH HISTORY
    if (req.user?._id) {

      await SearchHistory.create({

        user: req.user._id,

        keyword: q

      });
    }

    // SEARCH PRODUCTS
    const products =
      await searchProducts(q);

    res.json({

      query: q,

      count: products.length,

      products

    });

  } catch (error) {

    res.status(500).json({

      message:
        'Product search failed',

      error:
        error.message

    });
  }
};