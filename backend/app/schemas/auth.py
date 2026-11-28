from pydantic import BaseModel, EmailStr, Field, field_validator

class RegisterInput(BaseModel):
    email: EmailStr = Field(max_length=255)
    full_name: str = Field(min_length=2, max_length=150)
    password: str = Field(min_length=8, max_length=128)

    @field_validator('full_name')
    @classmethod
    def clean_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError('Вкажіть ім’я')
        return value

class LoginInput(BaseModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=1, max_length=128)

class UserOutput(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool

class TokenOutput(BaseModel):
    access_token: str
    token_type: str = 'bearer'
