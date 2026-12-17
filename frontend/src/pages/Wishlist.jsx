import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import api from '../api/client.js';
import { ExternalLink, Trash2, Star } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/wishlist');
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    try {
      await api.delete(`/wishlist/${id}`);
      toast.success('Removed from wishlist');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove item');
    }
  };

  return <><Navbar/><main className="container">
    <section className="page-title"><h1>My Wishlist</h1><p>Your saved products and offers.</p></section>
    {loading && <p className="message">Loading wishlist...</p>}
    {error && <p className="error">{error}</p>}
    <div className="grid">{items.map(item => <div className="product-card" key={item._id}>
      <img src={item.image || 'https://placehold.co/600x400?text=Product'} alt={item.title}/>
      <div className="product-body"><p className="source">{item.source}</p><h3>{item.title}</h3>
      <div className="product-meta"><strong>{item.price}</strong><span><Star size={16}/> {item.rating}</span></div>
      <div className="card-actions"><button onClick={()=>remove(item._id)}><Trash2 size={17}/> Remove</button><a href={item.link} target="_blank" rel="noreferrer">View <ExternalLink size={16}/></a></div></div>
    </div>)}</div>
    {!loading && !error && items.length === 0 && <p className="message">No wishlist products yet.</p>}
  </main></>;
}
