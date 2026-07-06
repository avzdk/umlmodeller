from fastapi import APIRouter, Depends, status
from sqlmodel import Session, select

from app.db import get_session
from app.models import Item, ItemCreate

router = APIRouter(prefix="/items", tags=["items"])


@router.get("")
def list_items(session: Session = Depends(get_session)) -> list[Item]:
    """Get all items from the database."""
    statement = select(Item).order_by(Item.created_at.desc())
    items = session.exec(statement).all()
    return list(items)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_item(item: ItemCreate, session: Session = Depends(get_session)) -> Item:
    """Create a new item in the database."""
    db_item = Item.model_validate(item)
    session.add(db_item)
    session.commit()
    session.refresh(db_item)
    return db_item
