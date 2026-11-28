import pytest
import jwt
from app.core.security import hash_password, verify_password, create_token, decode_token
from app.ml.preprocessing import preprocess_text
from app.ml.priority import calculate_priority
from app.ml.classifier import classify_request
from app.services.classification_service import classification_service

@pytest.mark.parametrize('text,expected', [('  ПРИВІТ!!!  ','привіт'),('Об’єкт','об\'єкт'),('https://example.com','url_token'),('a@example.com','email_token'),('Не працює 123','не працює 123')])
def test_preprocess(text,expected):
    assert preprocess_text(text)==expected

@pytest.mark.parametrize('text,score,priority', [('Хтось вкрав мій акаунт',10,'critical'),('Не можу оплатити замовлення терміново вже кілька днів',9,'high'),('Потрібна допомога негайно',2,'medium'),('Це триває тривалий час',2,'medium'),('Це незначна помилка',1,'low'),('Де переглянути перелік послуг',0,'low'),('Подвійне списання коштів та грошей',5,'high'),('Сервер не працює',10,'critical')])
def test_priority(text,score,priority):
    r=calculate_priority('',text)
    assert (r['priority_score'],r['predicted_priority'])==(score,priority)

def test_short():
    assert calculate_priority('','Невідомо')['requires_review']

def test_password():
    h=hash_password('TestOnly2026!')
    assert h.startswith('$argon2id$')
    assert verify_password('TestOnly2026!',h)
    assert not verify_password('wrong',h)
    assert not verify_password('wrong','invalid')

def test_token():
    assert decode_token(create_token(42))==42
    with pytest.raises(jwt.InvalidTokenError):
        decode_token('invalid')

def test_model():
    r=classify_request('Проблема оплати','Не можу здійснити оплату замовлення')
    assert r['predicted_category']=='billing'
    assert len(r['probabilities'])==7
    assert sum(r['probabilities'].values())==pytest.approx(1)
    assert 0<=r['confidence']<=1

def test_service():
    r=classification_service.analyze('Злам акаунта','Хтось вкрав мій акаунт')
    assert r['predicted_priority']=='critical'
    assert r['processing_time_ms']>=0
