from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlmodel import Session, select

from app.db import get_session

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check(session: Session = Depends(get_session)) -> JSONResponse:
    """
    Health check endpoint that verifies database connectivity.
    
    Returns:
        200 OK if app and database are healthy
        503 Service Unavailable if database check fails
    """
    try:
        # Execute a simple query to verify DB connection
        session.exec(select(1)).one()
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={"status": "ok", "database": "ok"}
        )
    except Exception as e:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "error", "database": "error", "detail": str(e)}
        )
