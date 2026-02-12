"""
Main Flask application for Inventory Management System
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from config.database import init_database
from models.user import User
from models.product import Product
from models.sale import Sale
from functools import wraps
import jwt
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-change-this')


# Authentication decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'success': False, 'message': 'Token is missing'}), 401
        
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.get_user_by_id(data['user_id'])
        except:
            return jsonify({'success': False, 'message': 'Token is invalid'}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated


def admin_required(f):
    @wraps(f)
    def decorated(current_user, *args, **kwargs):
        if current_user['role'] != 'admin':
            return jsonify({'success': False, 'message': 'Admin access required'}), 403
        return f(current_user, *args, **kwargs)
    return decorated


# ============== Authentication Routes ==============

@app.route('/api/auth/login', methods=['POST'])
def login():
    """User login"""
    data = request.json
    if not data:
        return jsonify({'success': False, 'message': 'Invalid request'}), 400
    
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'success': False, 'message': 'Username and password required'}), 400
    
    result = User.authenticate(username, password)
    
    if result['success']:
        # Generate JWT token
        token = jwt.encode({
            'user_id': result['user']['id'],
            'exp': datetime.utcnow() + timedelta(days=1)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        
        return jsonify({
            'success': True,
            'token': token,
            'user': result['user']
        }), 200
    else:
        return jsonify(result), 401


@app.route('/api/auth/register', methods=['POST'])
@token_required
@admin_required
def register(current_user):
    """Register new user (admin only)"""
    data = request.json
    if not data:
        return jsonify({'success': False, 'message': 'Invalid request'}), 400
    
    required_fields = ['username', 'password', 'full_name', 'email', 'role']
    if not all(field in data for field in required_fields):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
    
    result = User.create_user(
        data['username'],
        data['password'],
        data['full_name'],
        data['email'],
        data['role']
    )
    
    return jsonify(result), 201 if result['success'] else 400


# ============== User Routes ==============

@app.route('/api/users', methods=['GET'])
@token_required
@admin_required
def get_users(current_user):
    """Get all users (admin only)"""
    users = User.get_all_users()
    return jsonify({'success': True, 'users': users}), 200


@app.route('/api/users/<int:user_id>', methods=['PUT'])
@token_required
@admin_required
def update_user(current_user, user_id):
    """Update user (admin only)"""
    data = request.json
    if not data:
        return jsonify({'success': False, 'message': 'Invalid request'}), 400
    
    result = User.update_user(user_id, **data)
    return jsonify(result), 200 if result['success'] else 400


@app.route('/api/users/<int:user_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_user(current_user, user_id):
    """Delete user (admin only)"""
    result = User.delete_user(user_id)
    return jsonify(result), 200 if result['success'] else 400


# ============== Product Routes ==============

@app.route('/api/products', methods=['GET'])
@token_required
def get_products(current_user):
    """Get all products"""
    products = Product.get_all_products()
    return jsonify({'success': True, 'products': products}), 200


@app.route('/api/products/<int:product_id>', methods=['GET'])
@token_required
def get_product(current_user, product_id):
    """Get product by ID"""
    product = Product.get_product_by_id(product_id)
    if product:
        return jsonify({'success': True, 'product': product}), 200
    return jsonify({'success': False, 'message': 'Product not found'}), 404


@app.route('/api/products', methods=['POST'])
@token_required
@admin_required
def create_product(current_user):
    """Create new product (admin only)"""
    data = request.json
    if not data:
        return jsonify({'success': False, 'message': 'Invalid request'}), 400
    
    required_fields = ['product_id', 'name', 'category', 'price', 'quantity']
    if not all(field in data for field in required_fields):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
    
    result = Product.create_product(
        data['product_id'],
        data['name'],
        data['category'],
        data['price'],
        data['quantity'],
        data.get('description', ''),
        data.get('min_stock', 10)
    )
    
    return jsonify(result), 201 if result['success'] else 400


@app.route('/api/products/<int:product_id>', methods=['PUT'])
@token_required
@admin_required
def update_product(current_user, product_id):
    """Update product (admin only)"""
    data = request.json
    if not data:
        return jsonify({'success': False, 'message': 'Invalid request'}), 400
    
    result = Product.update_product(product_id, **data)
    return jsonify(result), 200 if result['success'] else 400


@app.route('/api/products/<int:product_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_product(current_user, product_id):
    """Delete product (admin only)"""
    result = Product.delete_product(product_id)
    return jsonify(result), 200 if result['success'] else 400


@app.route('/api/products/search', methods=['GET'])
@token_required
def search_products(current_user):
    """Search products"""
    keyword = request.args.get('q', '')
    products = Product.search_products(keyword)
    return jsonify({'success': True, 'products': products}), 200


@app.route('/api/products/low-stock', methods=['GET'])
@token_required
def get_low_stock(current_user):
    """Get low stock products"""
    products = Product.get_low_stock_products()
    return jsonify({'success': True, 'products': products}), 200


@app.route('/api/products/<int:product_id>/stock', methods=['PUT'])
@token_required
def update_stock(current_user, product_id):
    """Update product stock"""
    data = request.json
    if not data:
        return jsonify({'success': False, 'message': 'Invalid request'}), 400
    
    if 'quantity_change' not in data or 'transaction_type' not in data:
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
    
    result = Product.update_stock(
        product_id,
        data['quantity_change'],
        current_user['id'],
        data['transaction_type'],
        data.get('notes', '')
    )
    
    return jsonify(result), 200 if result['success'] else 400


# ============== Sales Routes ==============

@app.route('/api/sales', methods=['POST'])
@token_required
def create_sale(current_user):
    """Create new sale"""
    data = request.json
    if not data:
        return jsonify({'success': False, 'message': 'Invalid request'}), 400
    
    required_fields = ['customer_name', 'payment_method', 'items']
    if not all(field in data for field in required_fields):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
    
    result = Sale.create_sale(
        current_user['id'],
        data['customer_name'],
        data.get('customer_phone', ''),
        data['payment_method'],
        data['items']
    )
    
    return jsonify(result), 201 if result['success'] else 400


@app.route('/api/sales', methods=['GET'])
@token_required
def get_sales(current_user):
    """Get all sales"""
    limit = request.args.get('limit', 100, type=int)
    sales = Sale.get_all_sales(limit)
    return jsonify({'success': True, 'sales': sales}), 200


@app.route('/api/sales/<int:sale_id>', methods=['GET'])
@token_required
def get_sale(current_user, sale_id):
    """Get sale by ID"""
    sale = Sale.get_sale_by_id(sale_id)
    if sale:
        return jsonify({'success': True, 'sale': sale}), 200
    return jsonify({'success': False, 'message': 'Sale not found'}), 404


@app.route('/api/sales/bill/<bill_number>', methods=['GET'])
@token_required
def get_sale_by_bill(current_user, bill_number):
    """Get sale by bill number"""
    sale = Sale.get_sale_by_bill_number(bill_number)
    if sale:
        return jsonify({'success': True, 'sale': sale}), 200
    return jsonify({'success': False, 'message': 'Sale not found'}), 404


@app.route('/api/sales/date-range', methods=['GET'])
@token_required
def get_sales_by_date(current_user):
    """Get sales by date range"""
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    if not start_date or not end_date:
        return jsonify({'success': False, 'message': 'Start and end dates required'}), 400
    
    sales = Sale.get_sales_by_date_range(start_date, end_date)
    return jsonify({'success': True, 'sales': sales}), 200


@app.route('/api/sales/report', methods=['GET'])
@token_required
def get_sales_report(current_user):
    """Get sales report"""
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    report = Sale.get_sales_report(start_date, end_date)
    return jsonify({'success': True, 'report': report}), 200


# ============== Dashboard Route ==============

@app.route('/api/dashboard', methods=['GET'])
@token_required
def get_dashboard(current_user):
    """Get dashboard statistics"""
    products = Product.get_all_products()
    low_stock = Product.get_low_stock_products()
    sales_report = Sale.get_sales_report()
    
    total_products = len(products)
    # Calculate total stock value
    total_stock_value = 0.0
    for p in products:
        price = float(p['price']) if p['price'] is not None else 0.0  # type: ignore
        quantity = int(p['quantity']) if p['quantity'] is not None else 0  # type: ignore
        total_stock_value += price * quantity
    
    # Extract sales data safely
    total_sales = 0
    total_revenue = 0.0
    if sales_report:
        total_sales = sales_report['total_sales'] if sales_report['total_sales'] is not None else 0  # type: ignore
        total_revenue = float(sales_report['total_revenue']) if sales_report['total_revenue'] is not None else 0.0  # type: ignore
    
    return jsonify({
        'success': True,
        'stats': {
            'total_products': total_products,
            'low_stock_count': len(low_stock),
            'total_stock_value': total_stock_value,
            'total_sales': total_sales,
            'total_revenue': total_revenue
        }
    }), 200


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'Inventory Management API'}), 200


if __name__ == '__main__':
    # Initialize database
    init_database()
    
    # Run app
    app.run(debug=True, host='0.0.0.0', port=5000)
