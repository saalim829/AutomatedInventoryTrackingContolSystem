import React, { useState, useEffect } from 'react';
import { getDashboardStats, getLowStockProducts } from '../services/api';
import { Package, DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsData, lowStockData] = await Promise.all([
        getDashboardStats(),
        getLowStockProducts()
      ]);

      setStats(statsData.stats);
      setLowStock(lowStockData.products);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="container">
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '20px' }}>
        Dashboard
      </h1>

      {/* Stats Grid */}
      <div className="grid">
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3>Total Products</h3>
              <div className="value">{stats?.total_products || 0}</div>
            </div>
            <Package size={40} color="#3b82f6" />
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3>Stock Value</h3>
              <div className="value">${stats?.total_stock_value?.toFixed(2) || '0.00'}</div>
            </div>
            <DollarSign size={40} color="#10b981" />
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3>Low Stock Items</h3>
              <div className="value" style={{ color: '#ef4444' }}>
                {stats?.low_stock_count || 0}
              </div>
            </div>
            <AlertTriangle size={40} color="#ef4444" />
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3>Total Sales</h3>
              <div className="value">{stats?.total_sales || 0}</div>
            </div>
            <TrendingUp size={40} color="#8b5cf6" />
          </div>
        </div>

        <div className="stat-card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3>Total Revenue</h3>
              <div className="value" style={{ color: '#10b981' }}>
                ${stats?.total_revenue?.toFixed(2) || '0.00'}
              </div>
            </div>
            <DollarSign size={40} color="#10b981" />
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '15px' }}>
            ⚠️ Low Stock Alert
          </h2>
          <table>
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Min Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((product) => (
                <tr key={product.id}>
                  <td>{product.product_id}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td style={{ color: '#ef4444', fontWeight: 'bold' }}>
                    {product.quantity}
                  </td>
                  <td>{product.min_stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
