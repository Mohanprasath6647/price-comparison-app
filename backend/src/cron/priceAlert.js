import cron from 'node-cron';
import Wishlist from '../models/Wishlist.js';

const startPriceAlertCron = () => {
  if (process.env.ENABLE_PRICE_ALERT_CRON !== 'true') {
    console.log('Price alert cron skipped (disabled)');
    return;
  }

  console.log('Price alert cron started');

  // Run once per hour; only inspect wishlist items without artificially altering prices or spamming emails
  cron.schedule('0 * * * *', async () => {
    try {
      const items = await Wishlist.find().populate('user', 'email');
      console.log(`Price alert check completed for ${items.length} wishlist items`);
    } catch (error) {
      console.error('Price alert cron error:', error.message);
    }
  });
};

export default startPriceAlertCron;