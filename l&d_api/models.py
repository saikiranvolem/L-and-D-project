from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password = Column(String)
    role = Column(String)
    email = Column(String, unique=True, index=True)

class RequestForm(Base):
    __tablename__ = "requests"
    id = Column(Integer, primary_key=True, index=True)
    course_name = Column(String)
    description = Column(String)
    duration = Column(Integer)
    status = Column(String, default="PENDING")
    manager_id = Column(Integer, ForeignKey("users.id"))

class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    description = Column(String)
    duration = Column(Integer)
    resource_link = Column(String, nullable=True) # NEW: YouTube Link
    admin_id = Column(Integer, ForeignKey("users.id"))

class CourseAssignment(Base):
    __tablename__ = "assignments"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    employee_id = Column(Integer, ForeignKey("users.id"))
    percentage = Column(Integer, default=0) # NEW: Progress Tracking
    status = Column(String, default="ONGOING")

class Feedback(Base):
    __tablename__ = "feedback"
    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"))
    rating = Column(Integer)
    comment = Column(String)