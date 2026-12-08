
from sqlalchemy import text
from database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        print("ASTRA DATABASE CONNECTION SUCCESSFUL")
        print(result.scalar())

except Exception as error:
    print("ASTRA DATABASE CONNECTION FAILED")
    print(error)
