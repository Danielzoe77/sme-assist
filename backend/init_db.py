
from database import Base, engine
import models

def initialize_database():
    print("Connecting to PostgreSQL...")

    Base.metadata.create_all(bind=engine)

    print("Database initialization completed.")
    print("Created tables:")

    for table_name in Base.metadata.tables:
        print(f"- {table_name}")


if __name__ == "__main__":
    initialize_database()
