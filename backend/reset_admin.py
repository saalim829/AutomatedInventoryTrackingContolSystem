"""
Reset admin password script
Run this if you need to reset the admin password
"""

import mysql.connector
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()

def reset_admin_password():
    """Reset admin password to 'admin123'"""
    try:
        # Connect to database
        conn = mysql.connector.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', ''),
            database=os.getenv('DB_NAME', 'inventory_db')
        )
        cursor = conn.cursor()
        
        # Hash the new password
        new_password = '#admin@123'
        hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
        
        # Update admin password
        cursor.execute("""
            UPDATE users 
            SET password = %s 
            WHERE username = 'admin'
        """, (hashed_password.decode('utf-8'),))
        
        conn.commit()
        
        if cursor.rowcount > 0:
            print("✓ Admin password reset successfully!")
            print("Username: admin")
            print("Password: #admin@123")
        else:
            print("✗ Admin user not found. Creating new admin user...")
            cursor.execute("""
                INSERT INTO users (username, password, full_name, email, role)
                VALUES (%s, %s, %s, %s, %s)
            """, ('admin', hashed_password.decode('utf-8'), 'Administrator', 'admin@inventory.com', 'admin'))
            conn.commit()
            print("✓ Admin user created successfully!")
            print("Username: admin")
            print("Password: #admin@123")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"✗ Error: {e}")

if __name__ == "__main__":
    print("=" * 50)
    print("Admin Password Reset Tool")
    print("=" * 50)
    reset_admin_password()
