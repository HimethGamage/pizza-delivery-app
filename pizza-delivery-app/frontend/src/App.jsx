import { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './Login';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [size, setSize] = useState('Medium');
  const [crust, setCrust] = useState('Thin');
  const [toppings, setToppings] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [animateOrder, setAnimateOrder] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(storedUser);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleLoginSuccess = (username) => {
    setUser(username);
  };

  const handleCheckbox = (topping) => {
    if (toppings.includes(topping)) {
      setToppings(toppings.filter(t => t !== topping));
    } else {
      setToppings([...toppings, topping]);
    }
  };

  const handleOrder = async () => {
    if (!user) {
        setMessage('Please login to place an order.');
        return;
    }
    setLoading(true);
    setMessage('');
    setAnimateOrder(false);
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post('http://localhost:5000/api/orders', 
        { size, crust, toppings },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('Order placed successfully! Order ID: ' + response.data.newOrder._id);
      setCurrentOrderId(response.data.newOrder._id);
      setAnimateOrder(true);
      setSize('Medium');
      setCrust('Thin');
      setToppings([]);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error placing order. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const pizzaPrices = {
      Small: 8,
      Medium: 10,
      Large: 12,
      Thin: 0,
      Thick: 1,
      'Stuffed Crust': 2,
  };
  const toppingPrice = 1.5;

  const totalPrice = pizzaPrices[size] + pizzaPrices[crust] + (toppings.length * toppingPrice);

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
            <h1>🍕 Pizza Builder Pro</h1>
            <div className="user-info">
                <span>Welcome, {user}</span>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
        </div>
      </header>

      <main className="main-content">
        <div className="builder-panel">
          <div className="builder-section">
            <h3>1. Select Size</h3>
            <div className="radio-group">
              {['Small', 'Medium', 'Large'].map((s) => (
                <label key={s} className={`radio-label ${size === s ? 'selected' : ''}`}>
                  <input type="radio" name="size" value={s} checked={size === s} onChange={(e) => setSize(e.target.value)} />
                  {s} <span>+${pizzaPrices[s]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="builder-section">
            <h3>2. Select Crust</h3>
            <div className="radio-group">
              {['Thin', 'Thick', 'Stuffed Crust'].map((c) => (
                <label key={c} className={`radio-label ${crust === c ? 'selected' : ''}`}>
                  <input type="radio" name="crust" value={c} checked={crust === c} onChange={(e) => setCrust(e.target.value)} />
                  {c} <span>+${pizzaPrices[c]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="builder-section">
            <h3>3. Choose Toppings</h3>
            <div className="checkbox-group">
              {['Cheese', 'Mushroom', 'Pepperoni', 'Olives', 'Onions', 'Bacon', 'Peppers'].map((t) => (
                <label key={t} className={`checkbox-label ${toppings.includes(t) ? 'selected' : ''}`}>
                  <input type="checkbox" checked={toppings.includes(t)} onChange={() => handleCheckbox(t)} />
                  {t} <span>+${toppingPrice}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className={`order-summary ${animateOrder ? 'order-animate' : ''}`}>
          <h2>Order Summary</h2>
          <div className="summary-details">
              <p><strong>Size:</strong> {size} (${pizzaPrices[size]})</p>
              <p><strong>Crust:</strong> {crust} (${pizzaPrices[crust]})</p>
              <p><strong>Toppings ({toppings.length}):</strong></p>
              <ul>
                {toppings.length === 0 && <li>No toppings selected</li>}
                {toppings.map(t => <li key={t}>{t} (${toppingPrice})</li>)}
              </ul>
              <hr />
              <p className="total-price"><strong>Total Price:</strong> ${totalPrice.toFixed(2)}</p>
          </div>
          <button onClick={handleOrder} className="order-btn" disabled={loading}>
            {loading ? 'Placing Order...' : 'Place My Order'}
          </button>
          {message && <p className={`order-message ${animateOrder ? 'success' : ''}`}>{message}</p>}
        </div>
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 Pizza Builder Pro. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;