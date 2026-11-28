from sqlalchemy import BigInteger, String, Text, Boolean, SmallInteger, Integer, Float, DateTime, ForeignKey, Index, CheckConstraint, func, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import mapped_column, relationship
from app.db.base import Base

class Lookup:
    id = mapped_column(BigInteger, primary_key=True)
    code = mapped_column(String(50), unique=True, nullable=False)
    name = mapped_column(String(100), nullable=False)

class Timestamped:
    created_at = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

class Role(Lookup, Base):
    __tablename__ = 'roles'

class Category(Lookup, Base):
    __tablename__ = 'categories'
    description = mapped_column(Text)
    is_active = mapped_column(Boolean, server_default=text('true'), nullable=False)

class Priority(Lookup, Base):
    __tablename__ = 'priorities'
    level = mapped_column(SmallInteger, nullable=False, unique=True)
    __table_args__ = (CheckConstraint('level BETWEEN 1 AND 4'),)

class Status(Lookup, Base):
    __tablename__ = 'statuses'

class User(Timestamped, Base):
    __tablename__ = 'users'
    id = mapped_column(BigInteger, primary_key=True)
    role_id = mapped_column(ForeignKey('roles.id'), nullable=False)
    email = mapped_column(String(255), unique=True, nullable=False)
    full_name = mapped_column(String(150), nullable=False)
    password_hash = mapped_column(String(255), nullable=False)
    is_active = mapped_column(Boolean, server_default=text('true'), nullable=False)
    role = relationship(Role)

class Request(Timestamped, Base):
    __tablename__ = 'requests'
    id = mapped_column(BigInteger, primary_key=True)
    user_id = mapped_column(ForeignKey('users.id'), nullable=False)
    category_id = mapped_column(ForeignKey('categories.id'), index=True)
    priority_id = mapped_column(ForeignKey('priorities.id'), index=True)
    status_id = mapped_column(ForeignKey('statuses.id'), nullable=False, index=True)
    title = mapped_column(String(255), nullable=False)
    text = mapped_column(Text, nullable=False)
    requires_review = mapped_column(Boolean, server_default='true', nullable=False)
    user = relationship(User)
    category = relationship(Category)
    priority = relationship(Priority)
    status = relationship(Status)
    __table_args__ = (Index('ix_requests_user_created', 'user_id', 'created_at'), Index('ix_requests_created', 'created_at'), CheckConstraint('char_length(text) BETWEEN 1 AND 5000'))

class ClassificationResult(Base):
    __tablename__ = 'classification_results'
    id = mapped_column(BigInteger, primary_key=True)
    request_id = mapped_column(ForeignKey('requests.id'), nullable=False)
    predicted_category_id = mapped_column(ForeignKey('categories.id'))
    predicted_priority_id = mapped_column(ForeignKey('priorities.id'))
    confidence = mapped_column(Float)
    probabilities = mapped_column(JSONB, nullable=False)
    priority_score = mapped_column(Integer, nullable=False)
    matched_rules = mapped_column(JSONB, nullable=False)
    requires_review = mapped_column(Boolean, nullable=False)
    model_version = mapped_column(String(50), nullable=False)
    processing_time_ms = mapped_column(Float, nullable=False)
    created_at = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    __table_args__ = (Index('ix_results_request_created', 'request_id', 'created_at'), CheckConstraint('confidence BETWEEN 0 AND 1'))

class RequestHistory(Base):
    __tablename__ = 'request_history'
    id = mapped_column(BigInteger, primary_key=True)
    request_id = mapped_column(ForeignKey('requests.id'), nullable=False)
    user_id = mapped_column(ForeignKey('users.id'), nullable=False)
    field_name = mapped_column(String(50), nullable=False)
    old_value = mapped_column(Text)
    new_value = mapped_column(Text)
    created_at = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    __table_args__ = (Index('ix_history_request_created', 'request_id', 'created_at'),)
