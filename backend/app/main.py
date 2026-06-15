from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import timedelta

from .database import engine, Base, get_db
from .config import settings
from .models import User, Analysis
from .schemas import (
    UserCreate, UserOut, Token, 
    AnalysisRequest, AnalysisResponse, AnalysisHistoryOut
)
from .auth import (
    get_password_hash, verify_password, create_access_token, get_current_user
)
from .ai import analyze_code_with_llm

# Initialize Database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CodeMentor AI API",
    description="Backend API for AI-powered DSA interview prep coaching",
    version="1.0.0"
)

# CORS configuration — Bearer tokens in Authorization header (not cookies)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "healthy", "service": "codementor-ai-backend"}

# Auth Endpoints
@app.post("/auth/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    print(f"REGISTER REQUEST: email={user_data.email}")
    db_user = db.query(User).filter(User.email == user_data.email).first()
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    hashed_pwd = get_password_hash(user_data.password)
    new_user = User(email=user_data.email, password_hash=hashed_pwd)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    print(f"REGISTER SUCCESS: user_id={new_user.id}, email={new_user.email}")
    return new_user

@app.post("/auth/token", response_model=Token)
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    print(f"LOGIN REQUEST: email={form_data.username}")
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.email})
    print(f"LOGIN SUCCESS: email={user.email}, token_length={len(access_token)}")
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/auth/me", response_model=UserOut)
def get_me(current_user: Optional[User] = Depends(get_current_user)):
    if current_user:
        print(f"AUTH ME: email={current_user.email}")
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    return current_user

# Analysis Endpoints
@app.post("/analyze", response_model=AnalysisResponse)
def analyze_code(
    request: AnalysisRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not request.code.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Code snippet cannot be empty"
        )
    
    # Process code through AI Service
    try:
        analysis_result = analyze_code_with_llm(request.code, request.language)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )
    
    # Save to history if user is logged in
    if current_user:
        # Convert response model back to dictionary for database JSON field
        result_dict = analysis_result.model_dump()
        new_analysis = Analysis(
            user_id=current_user.id,
            code=request.code,
            language=request.language,
            result_json=result_dict
        )
        db.add(new_analysis)
        db.commit()
    
    return analysis_result

@app.get("/history", response_model=List[AnalysisHistoryOut])
def get_analysis_history(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    return (
        db.query(Analysis)
        .filter(Analysis.user_id == current_user.id)
        .order_by(Analysis.created_at.desc())
        .all()
    )

@app.get("/history/{analysis_id}", response_model=AnalysisHistoryOut)
def get_analysis_detail(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    analysis = (
        db.query(Analysis)
        .filter(Analysis.id == analysis_id, Analysis.user_id == current_user.id)
        .first()
    )
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis record not found"
        )
    
    return analysis

@app.delete("/history/{analysis_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    analysis = (
        db.query(Analysis)
        .filter(Analysis.id == analysis_id, Analysis.user_id == current_user.id)
        .first()
    )
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis record not found"
        )
    
    db.delete(analysis)
    db.commit()
    return
