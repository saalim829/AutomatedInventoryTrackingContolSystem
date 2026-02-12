"""
Product model for inventory management
"""

from config.database import Database


class Product:
    """Product model"""
    
    @staticmethod
    def create_product(product_id, name, category, price, quantity, description="", min_stock=10):
        """Create a new product"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = """
                INSERT INTO products (product_id, name, category, description, price, quantity, min_stock)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """
            cursor.execute(query, (product_id, name, category, description, price, quantity, min_stock))
            db.connection.commit()  # type: ignore
            
            return {"success": True, "message": "Product created successfully", "id": cursor.lastrowid}
        except Exception as e:
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_all_products():
        """Get all products"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "SELECT * FROM products ORDER BY name"
            cursor.execute(query)
            products = cursor.fetchall()
            return products
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_product_by_id(product_id):
        """Get product by ID"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "SELECT * FROM products WHERE id = %s"
            cursor.execute(query, (product_id,))
            product = cursor.fetchone()
            return product
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def update_product(product_id, **kwargs):
        """Update product details"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            allowed_fields = ['name', 'category', 'description', 'price', 'quantity', 'min_stock']
            updates = []
            values = []
            
            for key, value in kwargs.items():
                if key in allowed_fields:
                    updates.append(f"{key} = %s")
                    values.append(value)
            
            if not updates:
                return {"success": False, "message": "No valid fields to update"}
            
            values.append(product_id)
            query = f"UPDATE products SET {', '.join(updates)} WHERE id = %s"
            cursor.execute(query, values)
            db.connection.commit()  # type: ignore
            
            return {"success": True, "message": "Product updated successfully"}
        except Exception as e:
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def delete_product(product_id):
        """Delete product"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "DELETE FROM products WHERE id = %s"
            cursor.execute(query, (product_id,))
            db.connection.commit()  # type: ignore
            
            return {"success": True, "message": "Product deleted successfully"}
        except Exception as e:
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def update_stock(product_id, quantity_change, user_id, transaction_type, notes=""):
        """Update product stock"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            # Get current quantity
            cursor.execute("SELECT quantity FROM products WHERE id = %s", (product_id,))
            result = cursor.fetchone()
            
            if not result:
                return {"success": False, "message": "Product not found"}
            
            new_quantity = result['quantity'] + quantity_change  # type: ignore
            
            if new_quantity < 0:
                return {"success": False, "message": "Insufficient stock"}
            
            # Update product quantity
            cursor.execute("UPDATE products SET quantity = %s WHERE id = %s", (new_quantity, product_id))
            
            # Record in stock history
            history_query = """
                INSERT INTO stock_history (product_id, user_id, quantity_change, transaction_type, notes)
                VALUES (%s, %s, %s, %s, %s)
            """
            cursor.execute(history_query, (product_id, user_id, quantity_change, transaction_type, notes))
            
            db.connection.commit()  # type: ignore
            
            return {"success": True, "message": "Stock updated successfully", "new_quantity": new_quantity}
        except Exception as e:
            db.connection.rollback()  # type: ignore
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_low_stock_products():
        """Get products with low stock"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "SELECT * FROM products WHERE quantity <= min_stock ORDER BY quantity"
            cursor.execute(query)
            products = cursor.fetchall()
            return products
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def search_products(keyword):
        """Search products by name or category"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = """
                SELECT * FROM products 
                WHERE name LIKE %s OR category LIKE %s OR product_id LIKE %s
                ORDER BY name
            """
            search_term = f"%{keyword}%"
            cursor.execute(query, (search_term, search_term, search_term))
            products = cursor.fetchall()
            return products
        finally:
            cursor.close()
            db.disconnect()
