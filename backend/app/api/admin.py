from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models import User, Role, Request, Category, Priority, Status, ClassificationResult, RequestHistory
from app.api.dependencies import current_user, require_roles
from app.api.auth import serialize_user

router = APIRouter(tags=['Administration and statistics'])
admin = require_roles('admin')
staff = require_roles('admin', 'operator')

class RoleChange(BaseModel):
    code: str

class ActiveChange(BaseModel):
    is_active: bool

@router.get('/users')
def users(page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100), db: Session = Depends(get_db), actor: User = Depends(admin)):
    total = db.scalar(select(func.count(User.id)))
    rows = db.scalars(select(User).order_by(User.id).offset((page-1)*page_size).limit(page_size)).all()
    return dict(items=[serialize_user(u) for u in rows], total=total, page=page, page_size=page_size)

def target_user(db, actor, user_id):
    if actor.id == user_id:
        raise HTTPException(409, 'Не можна змінювати власну роль або активність')
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(404, 'Користувача не знайдено')
    return user

@router.patch('/users/{user_id}/role')
def change_role(user_id: int, body: RoleChange, db: Session = Depends(get_db), actor: User = Depends(admin)):
    user = target_user(db, actor, user_id)
    role = db.scalar(select(Role).where(Role.code == body.code))
    if role is None:
        raise HTTPException(422, 'Невідома роль')
    user.role = role
    db.commit()
    return serialize_user(user)

@router.patch('/users/{user_id}/status')
def change_status(user_id: int, body: ActiveChange, db: Session = Depends(get_db), actor: User = Depends(admin)):
    user = target_user(db, actor, user_id)
    user.is_active = body.is_active
    db.commit()
    return serialize_user(user)

@router.get('/statistics')
def statistics(db: Session = Depends(get_db), actor: User = Depends(current_user)):
    scope = select(Request.id)
    if actor.role.code == 'user':
        scope = scope.where(Request.user_id == actor.id)
    condition = Request.id.in_(scope)
    def distribution(model, column):
        rows = db.execute(select(model.code, model.name, func.count(Request.id)).outerjoin(Request, (column == model.id) & condition).group_by(model.id, model.code, model.name).order_by(model.id)).all()
        return [dict(code=c, name=n, count=k) for c,n,k in rows]
    latest = select(func.max(ClassificationResult.id)).where(ClassificationResult.request_id.in_(scope)).group_by(ClassificationResult.request_id)
    day = func.date_trunc('day', Request.created_at)
    trend = db.execute(select(day, func.count(Request.id)).where(condition).group_by(day).order_by(day)).all()
    return dict(total=db.scalar(select(func.count(Request.id)).where(condition)), requires_review=db.scalar(select(func.count(Request.id)).where(condition, Request.requires_review.is_(True))), by_category=distribution(Category, Request.category_id), by_priority=distribution(Priority, Request.priority_id), by_status=distribution(Status, Request.status_id), trend=[dict(date=d.date().isoformat(), count=n) for d,n in trend], mean_confidence=db.scalar(select(func.avg(ClassificationResult.confidence)).where(ClassificationResult.id.in_(latest))), manual_corrections=db.scalar(select(func.count(RequestHistory.id)).where(RequestHistory.request_id.in_(scope), RequestHistory.field_name.in_(['category','priority']))))

@router.patch('/tickets/{ticket_id}/review')
def confirm_review(ticket_id: int, db: Session = Depends(get_db), actor: User = Depends(staff)):
    ticket = db.scalar(select(Request).where(Request.id == ticket_id).with_for_update())
    if ticket is None:
        raise HTTPException(404, 'Звернення не знайдено')
    if ticket.category_id is None or ticket.priority_id is None:
        raise HTTPException(409, 'Спочатку визначте категорію та пріоритет')
    if ticket.requires_review:
        ticket.requires_review = False
        db.add(RequestHistory(request_id=ticket.id, user_id=actor.id, field_name='requires_review', old_value='true', new_value='false'))
        db.commit()
    return dict(id=ticket.id, requires_review=ticket.requires_review)
