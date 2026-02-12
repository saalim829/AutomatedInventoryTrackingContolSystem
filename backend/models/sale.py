"""
Sales model for managing sales and bill generation
"""

from config.database import Database
from datetime import datetime
import random
import string


class Sale:
    """Sale model"""
    
    @staticmethod
    def generate_bill_number():
        """Generate unique bill number"""
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        return f"BILL-{timestamp}-{random_str}"
    
    @staticmethod
    def create_sale(user_id, customer_name, customer_phone, payment_method, items):
        """
        Create a new sale
        items: [{"product_id": 1, "quantity": 2, "price": 100}]
        """
        db = Database()
        cursor = db.get_cursor()
        
        try:
            # Calculate total
            total_amount = sum(item['quantity'] * item['price'] for item in items)
            
            # Generate bill number
            bill_number = Sale.generate_bill_number()
            
            # Insert sale
            sale_query = """
                INSERT INTO sales (bill_number, user_id, customer_name, customer_phone, 
                                 total_amount, payment_method)
                VALUES (%s, %s, %s, %s, %s, %s)
            """
            cursor.execute(sale_query, (bill_number, user_id, customer_name, 
                                       customer_phone, total_amount, payment_method))
            sale_id = cursor.lastrowid
            
            # Insert sale items and update stock
            for item in items:
                # Insert sale item
                item_query = """
                    INSERT INTO sale_items (sale_id, product_id, quantity, price, subtotal)
                    VALUES (%s, %s, %s, %s, %s)
                """
                subtotal = item['quantity'] * item['price']
                cursor.execute(item_query, (sale_id, item['product_id'], 
                                           item['quantity'], item['price'], subtotal))
                
                # Update product stock
                cursor.execute("""
                    UPDATE products SET quantity = quantity - %s WHERE id = %s
                """, (item['quantity'], item['product_id']))
                
                # Record in stock history
                cursor.execute("""
                    INSERT INTO stock_history (product_id, user_id, quantity_change, 
                                             transaction_type, notes)
                    VALUES (%s, %s, %s, 'sale', %s)
                """, (item['product_id'], user_id, -item['quantity'], f"Sale: {bill_number}"))
            
            db.connection.commit()
            
            return {
                "success": True, 
                "message": "Sale created successfully",
                "bill_number": bill_number,
                "sale_id": sale_id,
                "total_amount": total_amount
            }
        except Exception as e:
            db.connection.rollback()
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_sale_by_id(sale_id):
        """Get sale details with items"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            # Get sale
            sale_query = """
                SELECT s.*, u.full_name as employee_name
                FROM sales s
                JOIN users u ON s.user_id = u.id
                WHERE s.id = %s
            """
            cursor.execute(sale_query, (sale_id,))
            sale = cursor.fetchone()
            
            if not sale:
                return None
            
            # Get sale items
            items_query = """
                SELECT si.*, p.name as product_name, p.product_id
                FROM sale_items si
                JOIN products p ON si.product_id = p.id
                WHERE si.sale_id = %s
            """
            cursor.execute(items_query, (sale_id,))
            items = cursor.fetchall()
            
            sale['items'] = items
            return sale
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_sale_by_bill_number(bill_number):
        """Get sale by bill number"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            cursor.execute("SELECT id FROM sales WHERE bill_number = %s", (bill_number,))
            result = cursor.fetchone()
            
            if result:
                return Sale.get_sale_by_id(result['id'])
            return None
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_all_sales(limit=100):
        """Get all sales"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = """
                SELECT s.*, u.full_name as employee_name
                FROM sales s
                JOIN users u ON s.user_id = u.id
                ORDER BY s.created_at DESC
                LIMIT %s
            """
            cursor.execute(query, (limit,))
            sales = cursor.fetchall()
            return sales
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_sales_by_date_range(start_date, end_date):
        """Get sales within date range"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = """
                SELECT s.*, u.full_name as employee_name
                FROM sales s
                JOIN users u ON s.user_id = u.id
                WHERE DATE(s.created_at) BETWEEN %s AND %s
                ORDER BY s.created_at DESC
            """
            cursor.execute(query, (start_date, end_date))
            sales = cursor.fetchall()
            return sales
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_sales_report(start_date=None, end_date=None):
        """Get sales report with statistics"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            if start_date and end_date:
                query = """
                    SELECT 
                        COUNT(*) as total_sales,
                        SUM(total_amount) as total_revenue,
                        AVG(total_amount) as avg_sale_amount,
                        MAX(total_amount) as highest_sale,
                        MIN(total_amount) as lowest_sale
                    FROM sales
                    WHERE DATE(created_at) BETWEEN %s AND %s
                """
                cursor.execute(query, (start_date, end_date))
            else:
                query = """
                    SELECT 
                        COUNT(*) as total_sales,
                        SUM(total_amount) as total_revenue,
                        AVG(total_amount) as avg_sale_amount,
                        MAX(total_amount) as highest_sale,
                        MIN(total_amount) as lowest_sale
                    FROM sales
                """
                cursor.execute(query)
            
            report = cursor.fetchone()
            return report
        finally:
            cursor.close()
            db.disconnect()
