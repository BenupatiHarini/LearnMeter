from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Browser Extension Models
class BrowserData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    participantId: str
    platform: str
    event: str
    mouseActivity: int = Field(default=0)
    keyboardActivity: int = Field(default=0)
    isTabActive: bool = Field(default=True)
    microphoneOn: bool = Field(default=False)
    cameraOn: bool = Field(default=False)
    chatMessages: int = Field(default=0)
    engagementScore: int = Field(default=0)
    lastActivity: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))
    participantsCount: int = Field(default=0)
    timestamp: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))

class BrowserDataCreate(BaseModel):
    participantId: str
    platform: str
    event: str
    mouseActivity: int = Field(default=0)
    keyboardActivity: int = Field(default=0)
    isTabActive: bool = Field(default=True)
    microphoneOn: bool = Field(default=False)
    cameraOn: bool = Field(default=False)
    chatMessages: int = Field(default=0)
    engagementScore: int = Field(default=0)
    lastActivity: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))
    participantsCount: int = Field(default=0)
    timestamp: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))

class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    participantId: str
    platform: str
    totalMessages: int
    newMessage: bool = Field(default=False)
    timestamp: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))

class ChatMessageCreate(BaseModel):
    participantId: str
    platform: str
    totalMessages: int
    newMessage: bool = Field(default=False)
    timestamp: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))

class ParticipantAction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    participantId: str
    platform: str
    action: str
    microphoneState: bool = Field(default=False)
    cameraState: bool = Field(default=False)
    key: str = Field(default="")
    count: int = Field(default=0)
    timestamp: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))

class ParticipantActionCreate(BaseModel):
    participantId: str
    platform: str
    action: str
    microphoneState: bool = Field(default=False)
    cameraState: bool = Field(default=False)
    key: str = Field(default="")
    count: int = Field(default=0)
    timestamp: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
