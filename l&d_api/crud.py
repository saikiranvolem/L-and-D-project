from sqlalchemy.orm import Session
import models, schemas

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(**user.dict())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, user: schemas.UserLogin):
    return db.query(models.User).filter(models.User.username == user.username, models.User.password == user.password).first()

def create_request(db: Session, req: schemas.RequestCreate):
    db_req = models.RequestForm(**req.dict())
    db.add(db_req)
    db.commit()
    db.refresh(db_req)
    return db_req

def get_requests(db: Session):
    return db.query(models.RequestForm).all()

def update_request(db: Session, request_id: int, req_update: schemas.RequestCreate):
    db_req = db.query(models.RequestForm).filter(models.RequestForm.id == request_id).first()
    if db_req:
        db_req.course_name = req_update.course_name
        db_req.description = req_update.description
        db_req.duration = req_update.duration
        db.commit()
        db.refresh(db_req)
        return db_req
    return None

def create_course(db: Session, course: schemas.CourseCreate):
    if course.request_id:
        req = db.query(models.RequestForm).filter(models.RequestForm.id == course.request_id).first()
        if req:
            req.status = "COMPLETED"
    
    # NEW: Added resource_link
    db_course = models.Course(name=course.name, description=course.description, duration=course.duration, admin_id=course.admin_id, resource_link=course.resource_link)
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course

def update_course(db: Session, course_id: int, course: schemas.CourseCreate):
    db_course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if db_course:
        db_course.name = course.name
        db_course.description = course.description
        db_course.duration = course.duration
        db_course.resource_link = course.resource_link  # <--- Here is the magic link saver!
        
        db.commit()
        db.refresh(db_course)
    return db_course

def assign_course(db: Session, assignment: schemas.AssignmentCreate):
    db_assignment = models.CourseAssignment(**assignment.dict())
    db.add(db_assignment)
    db.commit()
    db.refresh(db_assignment)
    return db_assignment

def get_employee_assignments(db: Session, employee_id: int):
    # Fetch assignments for this specific employee
    assignments = db.query(models.CourseAssignment).filter(models.CourseAssignment.employee_id == employee_id).all()
    
    result = []
    for a in assignments:
        # Find the course details for each assignment
        course = db.query(models.Course).filter(models.Course.id == a.course_id).first()
        
        if course:
            result.append({
                "id": a.id, 
                "course_id": a.course_id, 
                "percentage": a.percentage, 
                "status": a.status,
                "course_name": course.name, # Needed for the UI
                "description": course.description, 
                "resource_link": course.resource_link # Needed for the YouTube Player
            })
    return result

def get_all_assignments(db: Session):
    return db.query(models.CourseAssignment).all()

def delete_assignment(db: Session, assignment_id: int):
    db_assignment = db.query(models.CourseAssignment).filter(models.CourseAssignment.id == assignment_id).first()
    if db_assignment:
        db.delete(db_assignment)
        db.commit()
        return True
    return False

# NEW: Update Progress Function
def update_progress(db: Session, assignment_id: int, percentage: int):
    assignment = db.query(models.CourseAssignment).filter(models.CourseAssignment.id == assignment_id).first()
    if assignment:
        assignment.percentage = percentage
        if percentage >= 100:
            assignment.status = "COMPLETED"
        db.commit()
        db.refresh(assignment)
    return assignment

def submit_feedback(db: Session, feedback: schemas.FeedbackCreate):
    db_feedback = models.Feedback(**feedback.dict())
    db.add(db_feedback)
    db.commit()
    return db_feedback