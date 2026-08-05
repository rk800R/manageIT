import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

config = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
}

conn = mysql.connector.connect(**config)
cursor = conn.cursor()

with open("../database/schema.sql", "r") as f:
    sql = f.read()

# Split by semicolon and execute each statement
statements = [stmt.strip() for stmt in sql.split(";") if stmt.strip()]
for stmt in statements:
    if stmt:
        cursor.execute(stmt)

conn.commit()
cursor.close()
conn.close()
print("Schema imported successfully")