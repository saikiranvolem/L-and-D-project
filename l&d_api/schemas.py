from pydantic import BaseModel
from typing import Optional

class UserCreate(BaseModel):
    username: str
    password: str
    email: str
    role: str

class UserLogin(BaseModel):
    username: str
    password: str

class RequestCreate(BaseModel):
    course_name: str
    description: str
    duration: int
    manager_id: int

class CourseCreate(BaseModel):
    name: str
    description: str
    duration: int
    resource_link: Optional[str] = None # NEW: YouTube Link
    admin_id: int
    request_id: Optional[int] = None

class AssignmentCreate(BaseModel):
    course_id: int
    employee_id: int

# NEW: Schema for updating progress
class ProgressUpdate(BaseModel):
    percentage: int

class FeedbackCreate(BaseModel):
    assignment_id: int
    rating: int
    comment: str