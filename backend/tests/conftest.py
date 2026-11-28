import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.db.base import Base
from app.db.seed import DATA
from app.db.session import get_db
from app.models import Priority, User, Role
from app.main import app
from sqlalchemy import select

@pytest.fixture(scope='session')
def engine():
    url = os.environ['TEST_DATABASE_URL']
    from sqlalchemy.engine import make_url
    assert make_url(url).database == 'text_classification_test'
    e = create_engine(url)
    Base.metadata.create_all(e)
    yield e
    Base.metadata.drop_all(e)
    e.dispose()

@pytest.fixture
def client(engine):
    with engine.connect() as conn:
        transaction = conn.begin()
        with Session(bind=conn, join_transaction_mode='create_savepoint') as db:
            for model, rows in DATA.items():
                for i, (code, name) in enumerate(rows, 1):
                    db.add(model(code=code, name=name, **({'level': i} if model is Priority else {})))
            db.commit()
            def override():
                yield db
            app.dependency_overrides[get_db] = override
            try:
                with TestClient(app) as c:
                    yield c, db
            finally:
                app.dependency_overrides.clear()
        transaction.rollback()

@pytest.fixture
def accounts(client):
    c, db = client
    result = {}
    for name, role in [('alice','user'),('bob','user'),('operator','operator'),('admin','admin')]:
        data = dict(email=f'{name}@example.com', password='TestOnly2026!', full_name=name)
        r = c.post('/api/v1/auth/register', json=data)
        assert r.status_code == 201, r.text
        uid = r.json()['id']
        db.get(User, uid).role = db.scalar(select(Role).where(Role.code == role))
        db.commit()
        r = c.post('/api/v1/auth/login', json={k:data[k] for k in ('email','password')})
        assert r.status_code == 200, r.text
        result[name] = (uid, {'Authorization':'Bearer '+r.json()['access_token']})
    return result
