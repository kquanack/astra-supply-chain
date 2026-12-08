
from database import Base, engine
import models

def create_tables():
    print("Creating ASTRA database tables...")

    Base.metadata.create_all(bind=engine)

    print("ASTRA database tables created successfully!")

    for table_name in Base.metadata.tables:
        print(f"Table ready: {table_name}")


if __name__ == "__main__":
    create_tables()
