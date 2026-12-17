import SearchHistory from '../models/SearchHistory.js';

export const addHistory = async (req, res) => {
  const { keyword } = req.body;

  if (!keyword) {
    return res.status(400).json({ message: 'Keyword required' });
  }

  const item = await SearchHistory.create({
    user: req.user._id,
    keyword
  });

  res.status(201).json(item);
};

export const getHistory = async (req, res) => {
  const items = await SearchHistory.find({
    user: req.user._id
  })
    .sort({ createdAt: -1 })
    .limit(20);

  res.json(items);
};

export const clearHistory = async (req, res) => {
  await SearchHistory.deleteMany({
    user: req.user._id
  });

  res.json({ message: 'Search history cleared' });
};

export const deleteHistoryItem = async (req, res) => {
  const result = await SearchHistory.deleteOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (result.deletedCount === 0) {
    return res.status(404).json({ message: 'History item not found' });
  }

  res.json({ message: 'Search history item deleted' });
};

