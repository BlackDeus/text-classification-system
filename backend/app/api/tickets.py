from datetime import datetime
from time import perf_counter
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.dependencies import current_user, require_roles
from app.models import User, Request, Category, Priority, Status, ClassificationResult, RequestHistory
from app.services.classification_service import classification_service
from app.ml.priority import calculate_priority

router = APIRouter(tags=['Tickets'])
staff = require_roles('operator', 'admin')

class TicketCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    text: str = Field(min_length=1, max_length=5000)

    @field_validator('title', 'text')
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError('Поле не може бути порожнім')
        return value

class Change(BaseModel):
    code: str = Field(min_length=1, max_length=50)

class Reclassify(BaseModel):
    apply: bool = False

def lookup(db, model, code):
    if code is None:
        return None
    obj = db.scalar(select(model).where(model.code == code))
    if obj is None or (model is Category and not obj.is_active):
        raise HTTPException(422, 'Невідомий або неактивний код')
    return obj

def get_ticket(db, user, ticket_id, lock=False):
    stmt = select(Request).where(Request.id == ticket_id)
    if user.role.code == 'user':
        stmt = stmt.where(Request.user_id == user.id)
    if lock:
        stmt = stmt.with_for_update()
    ticket = db.scalar(stmt)
    if ticket is None:
        raise HTTPException(404, 'Звернення не знайдено')
    return ticket

def code(obj):
    return obj.code if obj else None

def result_data(db, result):
    if result is None:
        return None
    return dict(id=result.id, predicted_category=code(db.get(Category,result.predicted_category_id)) if result.predicted_category_id else None, predicted_priority=code(db.get(Priority,result.predicted_priority_id)) if result.predicted_priority_id else None, confidence=result.confidence, probabilities=result.probabilities, priority_score=result.priority_score, matched_rules=result.matched_rules, requires_review=result.requires_review, model_version=result.model_version, processing_time_ms=result.processing_time_ms, created_at=result.created_at)

def ticket_data(db, ticket, detail=False):
    data = dict(id=ticket.id, user_id=ticket.user_id, title=ticket.title, text=ticket.text, category=code(ticket.category), priority=code(ticket.priority), status=code(ticket.status), requires_review=ticket.requires_review, created_at=ticket.created_at, updated_at=ticket.updated_at)
    if detail:
        results = db.scalars(select(ClassificationResult).where(ClassificationResult.request_id == ticket.id).order_by(ClassificationResult.id.desc())).all()
        data['classification'] = result_data(db, results[0]) if results else None
        data['classification_results'] = [result_data(db, r) for r in results]
    return data

def analyze(db, ticket):
    start = perf_counter()
    try:
        data = classification_service.analyze(ticket.title, ticket.text)
    except Exception:
        data = {**calculate_priority(ticket.title, ticket.text), 'predicted_category': None, 'confidence': None, 'probabilities': {}, 'requires_review': True, 'model_version': 'unavailable', 'processing_time_ms': (perf_counter()-start)*1000}
    category = lookup(db, Category, data['predicted_category'])
    priority = lookup(db, Priority, data['predicted_priority'])
    result = ClassificationResult(request_id=ticket.id, predicted_category_id=category.id if category else None, predicted_priority_id=priority.id if priority else None, confidence=data['confidence'], probabilities=data['probabilities'], priority_score=data['priority_score'], matched_rules=data['matched_rules'], requires_review=data['requires_review'], model_version=data['model_version'], processing_time_ms=data['processing_time_ms'])
    db.add(result)
    return result

def change(db, ticket, user, field, value):
    old = getattr(ticket, field)
    old_code, new_code = code(old), code(value)
    if old_code != new_code:
        db.add(RequestHistory(request_id=ticket.id, user_id=user.id, field_name=field, old_value=old_code, new_value=new_code))
        setattr(ticket, field, value)

@router.post('/tickets', status_code=201)
def create_ticket(body: TicketCreate, db: Session=Depends(get_db), user: User=Depends(current_user)):
    ticket = Request(user_id=user.id, title=body.title, text=body.text, status_id=lookup(db, Status, 'new').id, requires_review=True)
    db.add(ticket)
    db.flush()
    result = analyze(db, ticket)
    ticket.category_id = result.predicted_category_id
    ticket.priority_id = result.predicted_priority_id
    ticket.requires_review = result.requires_review
    db.commit()
    db.refresh(ticket)
    return ticket_data(db, ticket, True)

@router.get('/tickets')
def list_tickets(search: str='', category: str|None=None, priority: str|None=None, status: str|None=None, date_from: datetime|None=None, date_to: datetime|None=None, page: int=Query(1,ge=1), page_size: int=Query(20,ge=1,le=100), sort_by: str='created_at', sort_order: str='desc', requires_review: bool|None=None, db: Session=Depends(get_db), user: User=Depends(current_user)):
    stmt = select(Request)
    if user.role.code == 'user':
        stmt = stmt.where(Request.user_id == user.id)
    if search.strip():
        stmt = stmt.where(or_(Request.title.icontains(search.strip(), autoescape=True), Request.text.icontains(search.strip(), autoescape=True)))
    for value, model, column in [(category,Category,Request.category_id),(priority,Priority,Request.priority_id),(status,Status,Request.status_id)]:
        if value is not None:
            stmt = stmt.where(column == lookup(db,model,value).id)
    if date_from is not None: stmt = stmt.where(Request.created_at >= date_from)
    if date_to is not None: stmt = stmt.where(Request.created_at <= date_to)
    if requires_review is not None: stmt = stmt.where(Request.requires_review == requires_review)
    columns = {'created_at':Request.created_at,'updated_at':Request.updated_at,'id':Request.id,'title':Request.title,'priority':Request.priority_id}
    if sort_by not in columns or sort_order not in ('asc','desc'):
        raise HTTPException(422,'Невідомий параметр сортування')
    total = db.scalar(select(func.count()).select_from(stmt.subquery()))
    col = columns[sort_by]
    rows = db.scalars(stmt.order_by(col.desc() if sort_order=='desc' else col.asc(), Request.id.desc()).offset((page-1)*page_size).limit(page_size)).all()
    return dict(items=[ticket_data(db,t) for t in rows],total=total,page=page,page_size=page_size)

@router.get('/tickets/{ticket_id}')
def detail(ticket_id: int, db: Session=Depends(get_db), user: User=Depends(current_user)):
    return ticket_data(db,get_ticket(db,user,ticket_id),True)

def update_field(db,user,ticket_id,body,field,model):
    ticket = get_ticket(db,user,ticket_id,True)
    change(db,ticket,user,field,lookup(db,model,body.code))
    db.commit()
    db.refresh(ticket)
    return ticket_data(db,ticket,True)

@router.patch('/tickets/{ticket_id}/status')
def update_status(ticket_id:int,body:Change,db:Session=Depends(get_db),user:User=Depends(staff)):
    return update_field(db,user,ticket_id,body,'status',Status)

@router.patch('/tickets/{ticket_id}/category')
def update_category(ticket_id:int,body:Change,db:Session=Depends(get_db),user:User=Depends(staff)):
    return update_field(db,user,ticket_id,body,'category',Category)

@router.patch('/tickets/{ticket_id}/priority')
def update_priority(ticket_id:int,body:Change,db:Session=Depends(get_db),user:User=Depends(staff)):
    return update_field(db,user,ticket_id,body,'priority',Priority)

@router.get('/tickets/{ticket_id}/history')
def history(ticket_id:int,db:Session=Depends(get_db),user:User=Depends(current_user)):
    get_ticket(db,user,ticket_id)
    rows = db.scalars(select(RequestHistory).where(RequestHistory.request_id==ticket_id).order_by(RequestHistory.id.desc())).all()
    return [dict(id=r.id,user_id=r.user_id,field_name=r.field_name,old_value=r.old_value,new_value=r.new_value,created_at=r.created_at) for r in rows]

@router.post('/tickets/{ticket_id}/classify')
def reclassify(ticket_id:int,body:Reclassify,db:Session=Depends(get_db),user:User=Depends(staff)):
    ticket=get_ticket(db,user,ticket_id,True)
    result=analyze(db,ticket)
    if body.apply:
        if result.predicted_category_id is not None:
            change(db,ticket,user,'category',db.get(Category,result.predicted_category_id))
        if result.predicted_priority_id is not None:
            change(db,ticket,user,'priority',db.get(Priority,result.predicted_priority_id))
        ticket.requires_review=result.requires_review
    db.commit()
    db.refresh(ticket)
    return ticket_data(db,ticket,True)

@router.get('/categories')
def categories(db:Session=Depends(get_db),user:User=Depends(current_user)):
    return [dict(id=c.id,code=c.code,name=c.name) for c in db.scalars(select(Category).where(Category.is_active.is_(True)).order_by(Category.id))]
