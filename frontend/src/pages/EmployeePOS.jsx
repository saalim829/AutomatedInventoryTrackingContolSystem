import React, { useState, useEffect } from 'react';
import { getProducts, createSale, searchProducts } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Search, Plus, Minus, Trash2, Receipt } from 'lucide-react';

const EmployeePOS = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showBill, setShowBill] = useState(false);
  const [lastBill, setLastBill] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data.products.filter(p => p.quantity > 0));
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const handleSearch = async (term) => {
    setSearchTerm(term);
    if (term.trim()) {
      try {
        const data = await searchProducts(term);
        setProducts(data.products.filter(p => p.quantity > 0));
      } catch (error) {
        console.error('Error searching:', error);
      }
    } else {
      loadProducts();
    }
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product_id === product.id);
    
    if (existingItem) {
      if (existingItem.quantity < product.quantity) {
        setCart(cart.map(item =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ));
      } else {
        alert('Insufficient stock!');
      }
    } else {
      setCart([...cart, {
        product_id: product.id,
        name: product.name,
        price: parseFloat(product.price),
        quantity: 1,
        max_quantity: product.quantity
      }]);
    }
  };

  const updateQuantity = (productId, change) => {
    setCart(cart.map(item => {
      if (item.product_id === productId) {
        const newQty = item.quantity + change;
        if (newQty <= 0) return null;
        if (newQty > item.max_quantity) {
          alert('Insufficient stock!');
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Cart is empty!');
      return;
    }

    if (!customerName.trim()) {
      alert('Please enter customer name!');
      return;
    }

    try {
      const saleData = {
        customer_name: customerName,
        customer_phone: customerPhone,
        payment_method: paymentMethod,
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price
        }))
      };

      const result = await createSale(saleData);
      
      if (result.success) {
        setLastBill({
          bill_number: result.bill_number,
          total: result.total_amount,
          customer: customerName,
          phone: customerPhone,
          payment: paymentMethod,
          items: cart,
          date: new Date().toLocaleString()
        });
        setShowBill(true);
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        loadProducts();
      }
    } catch (error) {
      alert('Failed to create sale');
    }
  };

  const printBill = () => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 80px)', backgroundColor: '#f5f5f5' }}>
      {/* Left Panel - Products List */}
      <div style={{ width: '400px', padding: '20px', overflowY: 'auto', backgroundColor: '#f5f5f5', marginRight: '20px' }}>
        {/* Search Bar */}
        <div style={{ marginBottom: '20px', position: 'sticky', top: 0, backgroundColor: '#f5f5f5', paddingBottom: '10px', zIndex: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 12px 12px 45px',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
          </div>
        </div>

        {/* Products Vertical List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => addToCart(product)}
              style={{
                backgroundColor: 'white',
                padding: '15px',
                borderRadius: '8px',
                cursor: 'pointer',
                border: '2px solid #e5e7eb',
                transition: 'all 0.2s',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#10b981';
                e.currentTarget.style.backgroundColor = '#f0fdf4';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.backgroundColor = 'white';
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '4px' }}>{product.name}</div>
                <div style={{ color: '#6b7280', fontSize: '13px' }}>{product.category}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981' }}>
                  ${parseFloat(product.price).toFixed(2)}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                  Stock: {product.quantity}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Middle Panel - Cart & Checkout */}
      <div style={{ flex: 1, minWidth: '420px', maxWidth: '760px', backgroundColor: 'white', borderLeft: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column' }}>
        {/* Cart Header */}
        <div style={{ padding: '20px', borderBottom: '2px solid rgb(229, 231, 235)', backgroundColor: 'rgb(37, 33, 33)', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingCart size={24} />
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0 }}>Cart ({cart.length} items)</h2>
          </div>
        </div>

        {/* Cart Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
          {cart.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280', marginTop: '50px' }}>Cart is empty</p>
          ) : (
            cart.map((item) => (
              <div key={item.product_id} style={{ 
                backgroundColor: '#f0fdf4', 
                padding: '12px', 
                borderRadius: '6px', 
                marginBottom: '10px',
                border: '1px solid #d1fae5'
              }}>
                <div style={{ fontWeight: '600', marginBottom: '8px', fontSize: '14px' }}>{item.name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ fontSize: '13px', color: '#6b7280' }}>
                    ${item.price.toFixed(2)} × {item.quantity}
                  </div>
                  <div style={{ fontWeight: 'bold', color: '#10b981', fontSize: '16px' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => updateQuantity(item.product_id, -1)} style={{ ...quantityBtnStyle, padding: '6px 10px' }}>
                    <Minus size={12} />
                  </button>
                  <span style={{ padding: '6px 12px', backgroundColor: 'white', borderRadius: '4px', fontWeight: 'bold', fontSize: '14px', border: '1px solid #d1fae5' }}>
                    {item.quantity}
                  </span>
                  <button onClick={() => updateQuantity(item.product_id, 1)} style={{ ...quantityBtnStyle, padding: '6px 10px' }}>
                    <Plus size={12} />
                  </button>
                  <button onClick={() => removeFromCart(item.product_id)} style={{ ...quantityBtnStyle, backgroundColor: '#ef4444', marginLeft: 'auto', padding: '6px 10px' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Customer Info & Checkout */}
        <div style={{ padding: '20px', borderTop: '2px solid #e5e7eb', backgroundColor: 'white' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
            <input
              type="text"
              placeholder="Customer Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              style={inputStyle}
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={inputStyle}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
            </select>
          </div>
          
          <div style={{ backgroundColor: '#10b981', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '28px', fontWeight: 'bold', color: 'white' }}>
              <span>TOTAL:</span>
              <span>${calculateTotal().toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: cart.length === 0 ? 'rgba(17, 19, 18, 0.35)' : 'rgb(17, 19, 18)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: cart.length === 0 ? 'none' : 'rgba(16, 185, 129, 0.3) 0px 4px 6px'
            }}
          >
            <Receipt size={22} />
            COMPLETE SALE
          </button>
        </div>
      </div>

      {/* Right Panel removed: calculator was removed and middle panel now expands */}

      {/* Calculator removed */}

      {/* Bill Modal */}
      {showBill && lastBill && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Sale Complete!</h2>
              <button className="close-btn" onClick={() => setShowBill(false)}>&times;</button>
            </div>

            <div id="bill-print">
              <div style={{ textAlign: 'center', borderBottom: '2px solid #000', paddingBottom: '15px', marginBottom: '20px' }}>
                <h1 style={{ fontSize: '28px', marginBottom: '5px' }}>INVOICE</h1>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>Inventory Management System</p>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <p><strong>Bill No:</strong> {lastBill.bill_number}</p>
                <p><strong>Date:</strong> {lastBill.date}</p>
                <p><strong>Customer:</strong> {lastBill.customer}</p>
                {lastBill.phone && <p><strong>Phone:</strong> {lastBill.phone}</p>}
                <p><strong>Payment:</strong> {lastBill.payment.toUpperCase()}</p>
              </div>

              <table style={{ width: '100%', marginBottom: '20px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #000' }}>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Item</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>Qty</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>Price</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {lastBill.items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '10px' }}>{item.name}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{item.quantity}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>${item.price.toFixed(2)}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ borderTop: '2px solid #000', paddingTop: '15px', textAlign: 'right' }}>
                <h2 style={{ fontSize: '28px', fontWeight: 'bold' }}>Total: ${lastBill.total.toFixed(2)}</h2>
              </div>

              <div style={{ textAlign: 'center', marginTop: '30px', fontSize: '14px', color: '#6b7280' }}>
                <p>Thank you for your business!</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="btn btn-primary" onClick={printBill} style={{ flex: 1 }}>
                Print Bill
              </button>
              <button className="btn btn-secondary" onClick={() => setShowBill(false)} style={{ flex: 1 }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #bill-print, #bill-print * { visibility: visible; }
          #bill-print { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '10px',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '14px'
};

const quantityBtnStyle = {
  padding: '8px 12px',
  backgroundColor: '#10b981',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer'
};

export default EmployeePOS;
