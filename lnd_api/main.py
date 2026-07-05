from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models, schemas, crud
from database import engine, get_db

# Create all tables in the database
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Allow React to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- AUTHENTICATION ---
@app.post("/register")
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    return crud.create_user(db, user)

@app.post("/login")
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = crud.authenticate_user(db, user)
    if not db_user:
        raise HTTPException(status_code=400, detail="Invalid credentials")
    return {"id": db_user.id, "username": db_user.username, "role": db_user.role}

# --- REQUESTS (Manager & Admin) ---
@app.post("/requests")
def create_request(req: schemas.RequestCreate, db: Session = Depends(get_db)):
    return crud.create_request(db, req)

@app.get("/requests")
def get_requests(db: Session = Depends(get_db)):
    return crud.get_requests(db)

@app.put("/requests/{request_id}")
def update_request(request_id: int, req: schemas.RequestCreate, db: Session = Depends(get_db)):
    updated_req = crud.update_request(db, request_id, req)
    if not updated_req:
        raise HTTPException(status_code=404, detail="Request not found")
    return updated_req

@app.delete("/requests/{request_id}")
def delete_request(request_id: int, db: Session = Depends(get_db)):
    db_req = db.query(models.RequestForm).filter(models.RequestForm.id == request_id).first()
    if db_req:
        db.delete(db_req)
        db.commit()
        return {"message": "Request deleted"}
    raise HTTPException(status_code=404, detail="Request not found")

# --- COURSES (Admin) ---
@app.post("/courses")
def create_course(course: schemas.CourseCreate, db: Session = Depends(get_db)):
    return crud.create_course(db, course)

@app.get("/courses")
def get_all_courses(db: Session = Depends(get_db)):
    return db.query(models.Course).all()

@app.put("/courses/{course_id}")
def update_course(course_id: int, course_update: schemas.CourseCreate, db: Session = Depends(get_db)):
    db_course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if db_course:
        db_course.name = course_update.name
        db_course.description = course_update.description
        db_course.duration = course_update.duration
        db_course.resource_link = course_update.resource_link
        db.commit()
        return db_course
    raise HTTPException(status_code=404, detail="Course not found")

# --- ASSIGNMENTS (Admin & Employee) ---
@app.post("/assignments")
def assign_course(assignment: schemas.AssignmentCreate, db: Session = Depends(get_db)):
    return crud.assign_course(db, assignment)

@app.get("/assignments")
def get_all_assignments(db: Session = Depends(get_db)):
    return crud.get_all_assignments(db)

@app.get("/assignments/{employee_id}")
def get_employee_assignments(employee_id: int, db: Session = Depends(get_db)):
    return crud.get_employee_assignments(db, employee_id)

@app.put("/assignments/{assignment_id}/progress")
def update_assignment_progress(assignment_id: int, percentage: int, db: Session = Depends(get_db)):
    # This calls the function you already wrote in crud.py!
    updated_assignment = crud.update_progress(db, assignment_id, percentage)
    if not updated_assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return updated_assignment

@app.delete("/assignments/{assignment_id}")
def delete_assignment(assignment_id: int, db: Session = Depends(get_db)):
    success = crud.delete_assignment(db, assignment_id)
    if not success:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return {"message": "Assignment successfully deleted"}

# --- FEEDBACK (Employee) ---
@app.post("/feedback")
def submit_feedback(feedback: schemas.FeedbackCreate, db: Session = Depends(get_db)):
    return crud.submit_feedback(db, feedback)

@app.get("/feedback")
def get_all_feedback(db: Session = Depends(get_db)):
    return db.query(models.Feedback).all()

@app.delete("/feedback/{feedback_id}")
def delete_feedback(feedback_id: int, db: Session = Depends(get_db)):
    # Find the feedback in the database
    db_feedback = db.query(models.Feedback).filter(models.Feedback.id == feedback_id).first()
    
    if not db_feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")
    
    # Delete it and save the changes
    db.delete(db_feedback)
    db.commit()
    return {"message": "Feedback deleted successfully"}