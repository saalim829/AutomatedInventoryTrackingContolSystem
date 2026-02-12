"""
User model for authentication and user management
"""

from config.database import Database
import bcrypt


class User:
    """User model"""
    
    @staticmethod
    def create_user(username, password, full_name, email, role='employee'):
        """Create a new user"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            # Hash password
            hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
            
            query = """
                INSERT INTO users (username, password, full_name, email, role)
                VALUES (%s, %s, %s, %s, %s)
            """
            cursor.execute(query, (username, hashed.decode('utf-8'), full_name, email, role))
            db.connection.commit()
            
            return {"success": True, "message": "User created successfully", "user_id": cursor.lastrowid}
        except Exception as e:
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def authenticate(username, password):
        """Authenticate user"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "SELECT * FROM users WHERE username = %s AND is_active = TRUE"
            cursor.execute(query, (username,))
            user = cursor.fetchone()
            
            if user and bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
                # Remove password from response
                user.pop('password')
                return {"success": True, "user": user}
            else:
                return {"success": False, "message": "Invalid credentials"}
        except Exception as e:
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_user_by_id(user_id):
        """Get user by ID"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "SELECT id, username, full_name, email, role, created_at FROM users WHERE id = %s"
            cursor.execute(query, (user_id,))
            user = cursor.fetchone()
            return user
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def get_all_users():
        """Get all users"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "SELECT id, username, full_name, email, role, is_active, created_at FROM users"
            cursor.execute(query)
            users = cursor.fetchall()
            return users
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def update_user(user_id, **kwargs):
        """Update user details"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            allowed_fields = ['full_name', 'email', 'role', 'is_active']
            updates = []
            values = []
            
            for key, value in kwargs.items():
                if key in allowed_fields:
                    updates.append(f"{key} = %s")
                    values.append(value)
            
            if not updates:
                return {"success": False, "message": "No valid fields to update"}
            
            values.append(user_id)
            query = f"UPDATE users SET {', '.join(updates)} WHERE id = %s"
            cursor.execute(query, values)
            db.connection.commit()
            
            return {"success": True, "message": "User updated successfully"}
        except Exception as e:
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
    
    @staticmethod
    def delete_user(user_id):
        """Soft delete user"""
        db = Database()
        cursor = db.get_cursor()
        
        try:
            query = "UPDATE users SET is_active = FALSE WHERE id = %s"
            cursor.execute(query, (user_id,))
            db.connection.commit()
            
            return {"success": True, "message": "User deleted successfully"}
        except Exception as e:
            return {"success": False, "message": str(e)}
        finally:
            cursor.close()
            db.disconnect()
