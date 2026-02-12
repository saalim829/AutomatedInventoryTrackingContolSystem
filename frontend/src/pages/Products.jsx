import React, { useState, useEffect } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct, searchProducts } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash2, Search } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    product_id: '',
    name: '',
    category: '',
    description: '',
    price: '',
    quantity: '',
    min_stock: '10'
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data.products);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    
    if (term.trim()) {
      try {
        const data = await searchProducts(term);
        setProducts(data.products);
      } catch (error) {
        console.error('Error searching:', error);
      }
    } else {
      loadProducts();
    }
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        product_id: product.product_id,
        name: product.name,
        category: product.category,
        description: product.description || '',
        price: product.price,
        quantity: product.quantity,
        min_stock: product.min_stock
      });
    } else {
      setEditingProduct(null);
      setFormData({
        product_id: '',
        name: '',
        category: '',
        description: '',
        price: '',
        quantity: '',
        min_stock: '10'
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare data with proper type conversion
      const productData = {
        name: formData.name,
        category: formData.category,
        description: formData.description,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        min_stock: parseInt(formData.min_stock)
      };

      // Add product_id only for new products
      if (!editingProduct) {
        productData.product_id = formData.product_id;
      }

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
      } else {
        await createProduct(productData);
      }
      loadProducts();
      closeModal();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product: ' + (error.message || 'Unknown error'));
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        const result = await deleteProduct(productId);
        if (result.success) {
          alert('Product deleted successfully!');
          loadProducts();
        } else {
          // Check if it's a foreign key constraint error
          if (result.message && result.message.includes('foreign key constraint')) {
            alert('Cannot delete this product because it has been used in sales transactions.\n\nTo remove it from the active inventory, you can set its quantity to 0.');
          } else {
            alert('Failed to delete product: ' + (result.message || 'Unknown error'));
          }
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        // Check if error message contains foreign key constraint info
        const errorMsg = error.message || error.toString();
        if (errorMsg.includes('foreign key constraint') || errorMsg.includes('Cannot delete or update a parent row')) {
          alert('❌ Cannot Delete Product\n\nThis product has been used in previous sales and cannot be deleted.\n\n💡 Suggestion: Set the quantity to 0 to mark it as unavailable.');
        } else {
          alert('Failed to delete product: ' + errorMsg);
        }
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="container">
      <div className="flex-between" style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Products</h1>
        {isAdmin() && (
          <button className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={20} style={{ marginRight: '5px' }} />
            Add Product
          </button>
        )}
      </div>

      {/* Search */}
      <div className="card">
        <div className="input-group">
          <input
            type="text"
            placeholder="Search products by name, category, or ID..."
            value={searchTerm}
            onChange={handleSearch}
            style={{ paddingLeft: '40px' }}
          />
          <Search 
            size={20} 
            style={{ 
              position: 'absolute', 
              left: '30px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#6b7280'
            }} 
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Product ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Min Stock</th>
              {isAdmin() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.product_id}</td>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td>${parseFloat(product.price).toFixed(2)}</td>
                <td style={{ 
                  color: product.quantity <= product.min_stock ? '#ef4444' : 'inherit',
                  fontWeight: product.quantity <= product.min_stock ? 'bold' : 'normal'
                }}>
                  {product.quantity}
                </td>
                <td>{product.min_stock}</td>
                {isAdmin() && (
                  <td>
                    <div className="flex">
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => openModal(product)}
                        style={{ padding: '5px 10px' }}
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        className="btn btn-danger" 
                        onClick={() => handleDelete(product.id)}
                        style={{ padding: '5px 10px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
              <button className="close-btn" onClick={closeModal}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Product ID</label>
                <input
                  type="text"
                  value={formData.product_id}
                  onChange={(e) => setFormData({...formData, product_id: e.target.value})}
                  required
                  disabled={editingProduct}
                />
              </div>

              <div className="input-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                />
              </div>

              <div className="input-group">
                <label>Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Quantity</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Minimum Stock</label>
                <input
                  type="number"
                  value={formData.min_stock}
                  onChange={(e) => setFormData({...formData, min_stock: e.target.value})}
                  required
                />
              </div>

              <div className="flex-end">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
