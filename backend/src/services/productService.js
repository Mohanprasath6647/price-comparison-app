import axios from 'axios';

export const searchProducts = async (query) => {

  try {

    // REAL PRODUCT API
    if (process.env.SERPAPI_KEY) {

      const response = await axios.get(
        'https://serpapi.com/search.json',
        {
          params: {
            engine: 'google_shopping',
            q: query,
            gl: 'in',
            hl: 'en',
            api_key: process.env.SERPAPI_KEY
          },
          timeout: 15000
        }
      );

      const results = response.data.shopping_results || [];

      return results.slice(0, 20).map((item, index) => ({

        productId:
          item.product_id ||
          `${item.title}-${index}`,

        title:
          item.title ||
          `${query} Product`,

        price:
          item.price ||
          'Price not available',

        rating:
          item.rating?.toString() ||
          '4.5',

        reviews:
          item.reviews?.toString() ||
          '1000',

        source:
          item.source ||
          'Online Store',

        link:
          item.link ||
          item.product_link ||
          `https://www.google.com/search?q=${encodeURIComponent(query)}&udm=28`,

        image:
          item.thumbnail ||
          `https://tse1.mm.bing.net/th?q=${encodeURIComponent(query + ' product ' + (index + 1))}&w=600&h=400`

      }));
    }

    // DEMO PRODUCTS - 10 ITEMS
    return Array.from({ length: 10 }, (_, index) => ({

      productId:
        `${index + 1}`,

      title:
        `${query} Model ${index + 1}`,

      price:
        `₹${Math.floor(Math.random() * 50000) + 10000}`,

      rating:
        (Math.random() * 1 + 4).toFixed(1),

      reviews:
        Math.floor(Math.random() * 10000).toString(),

      source:
        [
          'Amazon',
          'Flipkart',
          'Croma',
          'Reliance Digital',
          'Tata Cliq'
        ][index % 5],

      link:
        `https://www.google.com/search?q=${encodeURIComponent(query)}&udm=28`,

      image:
        `https://tse1.mm.bing.net/th?q=${encodeURIComponent(query + ' product ' + (index + 1))}&w=600&h=400`

    }));

  } catch (error) {

    console.error(
      'Product Search Error:',
      error.message
    );

    return [

      {
        productId:
          'error-1',

        title:
          `${query} Product`,

        price:
          '₹19,999',

        rating:
          '4.5',

        reviews:
          '1200',

        source:
          'Store',

        link:
          `https://www.google.com/search?q=${encodeURIComponent(query)}&udm=28`,

        image:
          `https://tse1.mm.bing.net/th?q=${encodeURIComponent(query + ' product')}&w=600&h=400`
      }

    ];
  }
};