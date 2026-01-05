from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json, os
from datetime import datetime

app = FastAPI(title="Chat API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    chat_id: str
    text: str
    sender: str = "user"

@app.post("/api/chat/{chat_id}/message")
async def send_message(chat_id: str, msg: Message):
    os.makedirs("data", exist_ok=True)
    file_path = f"data/{chat_id}.json"
    
    data = {"messages": []}
    if os.path.exists(file_path):
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
    
    data["messages"].append({
        "id": len(data["messages"])+1,
        "text": msg.text,
        "sender": msg.sender,
        "timestamp": datetime.now().isoformat()
    })
    
    bot_reply = f"🤖: {msg.text}"
    data["messages"].append({
        "id": len(data["messages"])+1,
        "text": bot_reply,
        "sender": "bot",
        "timestamp": datetime.now().isoformat()
    })
    
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)
    
    return {"response": bot_reply}

@app.get("/")
async def root():
    return {"message": "Backend Ready on port 3001!"}
