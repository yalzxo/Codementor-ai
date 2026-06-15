from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# Auth Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: str

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Analysis Detail Schemas
class LineByLineDetail(BaseModel):
    code: str = Field(description="The code snippet or segment being explained")
    purpose: str = Field(description="Purpose of this code snippet in the algorithm")
    why_exists: str = Field(description="Why this specific logic exists and is necessary")
    if_removed: str = Field(description="What would fail or happen if this snippet was removed")

class StepExplanation(BaseModel):
    why: str = Field(description="Why this step happened in the algorithm execution")
    what_changed: str = Field(description="What changed in state, variables, or data structures")
    observation: str = Field(description="Key observation the student should notice at this step")

class DryRunStep(BaseModel):
    step: int = Field(description="Step number of the execution")
    input: str = Field(description="Current state of input variables or data pointers")
    state_changes: str = Field(description="Current state changes (e.g. pointers, windows, stacks, hash maps, queues)")
    intermediate_values: str = Field(description="Intermediate values (e.g., variables, sums, active states)")
    output: str = Field(description="Current output or output state at this step")
    executing_line: Optional[int] = Field(default=None, description="Line number in the source code being executed at this step")
    step_explanation: Optional[StepExplanation] = Field(default=None, description="Educational explanation of this execution step")

class ComplexityDetail(BaseModel):
    time: str = Field(description="Time complexity (e.g., O(N log N))")
    space: str = Field(description="Space complexity (e.g., O(N))")
    explanation: str = Field(description="Detailed derivation and logical explanation of the complexities")

class FollowUpQuestionDetail(BaseModel):
    question: str = Field(description="An expected interviewer question")
    answer: str = Field(description="A strategic answer detailing trade-offs or solutions")

class PatternDetection(BaseModel):
    name: str = Field(description="Primary algorithm pattern detected (e.g., Sliding Window, Two Pointers, Hash Map)")
    confidence: int = Field(description="Confidence score 0-100 for the detected pattern")
    explanation: str = Field(description="Why this pattern was detected based on the code structure and approach")

# Core AI Analysis Result Schema
class AnalysisResponse(BaseModel):
    algorithm_pattern: Optional[PatternDetection] = Field(default=None, description="Detected primary algorithmic pattern with confidence")
    intuition: str = Field(description="Problem goal, core observation, main idea, and why the solution works (beginner-friendly)")
    thought_process: str = Field(description="Brute Force -> Observation -> Optimization -> Final Approach progression teaching discovery")
    line_by_line: List[LineByLineDetail] = Field(description="Line-by-line logical break-down focusing on logic rather than basic syntax")
    dry_run: List[DryRunStep] = Field(description="Step-by-step state and execution walkthrough (pointer/stack/queue/map states)")
    complexity: ComplexityDetail = Field(description="Complexity breakdown with derivation details")
    interview_explanation: str = Field(description="Concise 1-2 min verbal pitch explanation covering approach, key observation, data structures, and complexity")
    follow_up_questions: List[FollowUpQuestionDetail] = Field(description="5-10 likely follow-up questions and strategic answers")

class AnalysisRequest(BaseModel):
    code: str
    language: str

class AnalysisHistoryOut(BaseModel):
    id: int
    language: str
    code: str
    created_at: datetime
    result: AnalysisResponse = Field(alias="result_json")

    class Config:
        from_attributes = True
        populate_by_name = True
