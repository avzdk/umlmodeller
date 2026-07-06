from typing import Generator
from sqlmodel import SQLModel, Session, create_engine

from app.config import settings

# Create SQLite engine with connection args for thread safety
engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False},
    echo=False
)


def init_db() -> None:
    """Initialize database by creating all tables."""
    SQLModel.metadata.create_all(engine)


def get_session() -> Generator[Session, None, None]:
    """FastAPI dependency for getting a database session."""
    with Session(engine) as session:
        yield session
