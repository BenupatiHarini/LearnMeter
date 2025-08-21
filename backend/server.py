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

# Browser Extension Endpoints
@api_router.post("/browser-data", response_model=BrowserData)
async def create_browser_data(input: BrowserDataCreate):
    browser_data_dict = input.dict()
    browser_data_obj = BrowserData(**browser_data_dict)
    _ = await db.browser_data.insert_one(browser_data_obj.dict())
    return browser_data_obj

@api_router.get("/browser-data", response_model=List[BrowserData])
async def get_browser_data(participantId: str = None, platform: str = None, limit: int = 1000):
    filter_dict = {}
    if participantId:
        filter_dict["participantId"] = participantId
    if platform:
        filter_dict["platform"] = platform
    
    browser_data = await db.browser_data.find(filter_dict).sort("timestamp", -1).to_list(limit)
    return [BrowserData(**data) for data in browser_data]

@api_router.post("/chat-message", response_model=ChatMessage)
async def create_chat_message(input: ChatMessageCreate):
    chat_message_dict = input.dict()
    chat_message_obj = ChatMessage(**chat_message_dict)
    _ = await db.chat_messages.insert_one(chat_message_obj.dict())
    return chat_message_obj

@api_router.get("/chat-message", response_model=List[ChatMessage])
async def get_chat_messages(participantId: str = None, platform: str = None, limit: int = 1000):
    filter_dict = {}
    if participantId:
        filter_dict["participantId"] = participantId
    if platform:
        filter_dict["platform"] = platform
    
    chat_messages = await db.chat_messages.find(filter_dict).sort("timestamp", -1).to_list(limit)
    return [ChatMessage(**message) for message in chat_messages]

@api_router.post("/participant-action", response_model=ParticipantAction)
async def create_participant_action(input: ParticipantActionCreate):
    participant_action_dict = input.dict()
    participant_action_obj = ParticipantAction(**participant_action_dict)
    _ = await db.participant_actions.insert_one(participant_action_obj.dict())
    return participant_action_obj

@api_router.get("/participant-action", response_model=List[ParticipantAction])
async def get_participant_actions(participantId: str = None, platform: str = None, action: str = None, limit: int = 1000):
    filter_dict = {}
    if participantId:
        filter_dict["participantId"] = participantId
    if platform:
        filter_dict["platform"] = platform
    if action:
        filter_dict["action"] = action
    
    participant_actions = await db.participant_actions.find(filter_dict).sort("timestamp", -1).to_list(limit)
    return [ParticipantAction(**action) for action in participant_actions]

# Engagement Analytics Endpoints
@api_router.get("/engagement-summary")
async def get_engagement_summary(participantId: str = None, platform: str = None):
    """Get engagement summary for a participant or platform"""
    filter_dict = {}
    if participantId:
        filter_dict["participantId"] = participantId
    if platform:
        filter_dict["platform"] = platform
    
    # Get latest engagement data
    browser_data_raw = await db.browser_data.find(filter_dict).sort("timestamp", -1).to_list(100)
    
    if not browser_data_raw:
        return {"message": "No engagement data found", "data": []}
    
    # Convert to BrowserData objects to handle serialization
    browser_data = []
    for data in browser_data_raw:
        # Remove MongoDB ObjectId
        data.pop('_id', None)
        browser_data.append(data)
    
    # Calculate averages
    total_records = len(browser_data)
    avg_engagement = sum(data.get("engagementScore", 0) for data in browser_data) / total_records
    avg_mouse_activity = sum(data.get("mouseActivity", 0) for data in browser_data) / total_records
    avg_keyboard_activity = sum(data.get("keyboardActivity", 0) for data in browser_data) / total_records
    
    # Count active sessions (where tab was active)
    active_sessions = sum(1 for data in browser_data if data.get("isTabActive", False))
    active_percentage = (active_sessions / total_records) * 100
    
    return {
        "summary": {
            "totalRecords": total_records,
            "averageEngagement": round(avg_engagement, 2),
            "averageMouseActivity": round(avg_mouse_activity, 2),
            "averageKeyboardActivity": round(avg_keyboard_activity, 2),
            "activeSessionPercentage": round(active_percentage, 2),
        },
        "data": browser_data[:10]  # Return latest 10 records
    }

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
