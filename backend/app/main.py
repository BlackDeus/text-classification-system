from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.core.config import settings
from app.db.session import engine
from app.api.auth import router as auth_router
from app.ml.classifier import load_model
from app.api.tickets import router as tickets_router
from app.api.admin import router as admin_router

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app):
    try:
        load_model()
        app.state.model_ready = True
    except Exception:
        logger.error('ML model unavailable')
        app.state.model_ready = False
    yield

app = FastAPI(title='Text Classification System', version='1.0.0', lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False, allow_methods=['GET','POST','PATCH','OPTIONS'], allow_headers=['Authorization','Content-Type'])
app.include_router(auth_router, prefix='/api/v1')
app.include_router(tickets_router, prefix='/api/v1')
app.include_router(admin_router, prefix='/api/v1')

@app.get('/api/v1/health', tags=['System'])
def health():
    try:
        with engine.connect() as connection:
            connection.execute(text('SELECT 1'))
    except Exception:
        raise HTTPException(503, 'Database unavailable')
    return {'status': 'ok' if app.state.model_ready else 'degraded', 'database': 'ok', 'model': 'ready' if app.state.model_ready else 'unavailable'}
