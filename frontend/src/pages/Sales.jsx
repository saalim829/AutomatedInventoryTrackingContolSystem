import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSales, getSaleByBill } from '../services/api';
import { Plus, Eye, Search } from 'lucide-react';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [billSearch, setBillSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      const data = await getSales(100);
      setSales(data.sales);
    } catch (error) {
      console.error('Error loading sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewSale = async (sale) => {
    try {
      const data = await getSaleByBill(sale.bill_number);
      setSelectedSale(data.sale);
      setShowModal(true);
    } catch (error) {
      console.error('Error loading sale details:', error);
      alert('Failed to load sale details');
    }
  };

  const handleBillSearch = async () => {
    if (!billSearch.trim()) {
      loadSales();
      return;
    }

    try {
      const data = await getSaleByBill(billSearch);
      if (data.sale) {
        setSales([data.sale]);
      } else {
        alert('Bill not found');
        loadSales();
      }
    } catch (error) {
      alert('Bill not found');
      loadSales();
    }
  };

  const printBill = () => {
    window.print();
  };

  if (loading) {
    return <div className="loading">Loading sales...</div>;
  }

  return (
    <div className="container">
      <div className="flex-between" style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Sales</h1>
        <button 
          className="btn btn-success" 
          onClick={() => navigate('/create-sale')}
        >
          <Plus size={20} style={{ marginRight: '5px' }} />
          New Sale
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Search by bill number..."
            value={billSearch}
            onChange={(e) => setBillSearch(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleBillSearch()}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" onClick={handleBillSearch}>
            <Search size={20} />
          </button>
        </div>
      </div>

      {/* Sales Table */}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Bill Number</th>
              <th>Customer</th>
              <th>Employee</th>
              <th>Total Amount</th>
              <th>Payment Method</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td style={{ fontWeight: 'bold' }}>{sale.bill_number}</td>
                <td>{sale.customer_name}</td>
                <td>{sale.employee_name}</td>
                <td style={{ fontWeight: 'bold', color: '#10b981' }}>
                  ${parseFloat(sale.total_amount).toFixed(2)}
                </td>
                <td style={{ textTransform: 'uppercase' }}>{sale.payment_method}</td>
                <td>{new Date(sale.created_at).toLocaleString()}</td>
                <td>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => viewSale(sale)}
                    style={{ padding: '5px 15px' }}
                  >
                    <Eye size={16} style={{ marginRight: '5px' }} />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sale Details Modal */}
      {showModal && selectedSale && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Sale Details</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>

            <div id="bill-content">
              {/* Bill Header */}
              <div style={{ 
                textAlign: 'center', 
                borderBottom: '2px solid #000', 
                paddingBottom: '15px',
                marginBottom: '15px'
              }}>
                <h1 style={{ fontSize: '24px', marginBottom: '5px' }}>Inventory Management System</h1>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>Sales Invoice</p>
              </div>

              {/* Bill Info */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '20px',
                marginBottom: '20px'
              }}>
                <div>
                  <p><strong>Bill Number:</strong> {selectedSale.bill_number}</p>
                  <p><strong>Date:</strong> {new Date(selectedSale.created_at).toLocaleString()}</p>
                  <p><strong>Employee:</strong> {selectedSale.employee_name}</p>
                </div>
                <div>
                  <p><strong>Customer:</strong> {selectedSale.customer_name}</p>
                  {selectedSale.customer_phone && (
                    <p><strong>Phone:</strong> {selectedSale.customer_phone}</p>
                  )}
                  <p><strong>Payment:</strong> {selectedSale.payment_method.toUpperCase()}</p>
                </div>
              </div>

              {/* Items Table */}
              <table style={{ marginBottom: '20px' }}>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Product ID</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSale.items?.map((item, index) => (
                    <tr key={index}>
                      <td>{item.product_name}</td>
                      <td>{item.product_id}</td>
                      <td>${parseFloat(item.price).toFixed(2)}</td>
                      <td>{item.quantity}</td>
                      <td>${parseFloat(item.subtotal).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Total */}
              <div style={{ 
                textAlign: 'right',
                borderTop: '2px solid #000',
                paddingTop: '15px'
              }}>
                <p style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  Total: ${parseFloat(selectedSale.total_amount).toFixed(2)}
                </p>
              </div>

              <div style={{ 
                marginTop: '30px',
                textAlign: 'center',
                fontSize: '14px',
                color: '#6b7280'
              }}>
                <p>Thank you for your business!</p>
              </div>
            </div>

            <div className="flex-end" style={{ marginTop: '20px' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
              <button 
                className="btn btn-primary" 
                onClick={printBill}
              >
                Print Bill
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #bill-content, #bill-content * {
            visibility: visible;
          }
          #bill-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default Sales;
