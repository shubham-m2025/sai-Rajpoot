from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'sai-rajput-sweet-secret-key-2024')
security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class MenuItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    name_hindi: Optional[str] = None
    price: float
    category: str  # sweets, food, fast_food
    description: Optional[str] = None
    image: Optional[str] = None
    available: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MenuItemCreate(BaseModel):
    name: str
    name_hindi: Optional[str] = None
    price: float
    category: str
    description: Optional[str] = None
    image: Optional[str] = None
    available: bool = True

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    name_hindi: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    available: Optional[bool] = None

class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    customer_phone: str
    customer_address: Optional[str] = None
    items: List[OrderItem]
    total_amount: float
    status: str = "pending"  # pending, confirmed, preparing, delivered, cancelled
    order_type: str = "delivery"  # delivery, pickup
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_address: Optional[str] = None
    items: List[OrderItem]
    total_amount: float
    order_type: str = "delivery"
    notes: Optional[str] = None

class AdminLogin(BaseModel):
    username: str
    password: str

class AdminResponse(BaseModel):
    token: str
    username: str

class GalleryImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    url: str
    title: str
    category: str  # sweets, interior, kitchen
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GalleryImageCreate(BaseModel):
    url: str
    title: str
    category: str

# ============ AUTH HELPER ============

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ MENU ROUTES ============

@api_router.get("/menu", response_model=List[MenuItem])
async def get_menu_items(category: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    items = await db.menu_items.find(query, {"_id": 0}).to_list(1000)
    for item in items:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    return items

@api_router.get("/menu/{item_id}", response_model=MenuItem)
async def get_menu_item(item_id: str):
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    if isinstance(item.get('created_at'), str):
        item['created_at'] = datetime.fromisoformat(item['created_at'])
    return item

@api_router.post("/menu", response_model=MenuItem)
async def create_menu_item(item: MenuItemCreate, _: dict = Depends(verify_token)):
    menu_item = MenuItem(**item.model_dump())
    doc = menu_item.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.menu_items.insert_one(doc)
    return menu_item

@api_router.put("/menu/{item_id}", response_model=MenuItem)
async def update_menu_item(item_id: str, updates: MenuItemUpdate, _: dict = Depends(verify_token)):
    update_data = {k: v for k, v in updates.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No updates provided")
    result = await db.menu_items.update_one({"id": item_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Menu item not found")
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    if isinstance(item.get('created_at'), str):
        item['created_at'] = datetime.fromisoformat(item['created_at'])
    return item

@api_router.delete("/menu/{item_id}")
async def delete_menu_item(item_id: str, _: dict = Depends(verify_token)):
    result = await db.menu_items.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return {"message": "Menu item deleted successfully"}

# ============ ORDER ROUTES ============

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate):
    order_obj = Order(**order.model_dump())
    doc = order_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.orders.insert_one(doc)
    return order_obj

@api_router.get("/orders", response_model=List[Order])
async def get_orders(_: dict = Depends(verify_token)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for order in orders:
        if isinstance(order.get('created_at'), str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, _: dict = Depends(verify_token)):
    valid_statuses = ["pending", "confirmed", "preparing", "delivered", "cancelled"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    result = await db.orders.update_one({"id": order_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order status updated"}

# ============ ADMIN AUTH ============

@api_router.post("/admin/login", response_model=AdminResponse)
async def admin_login(credentials: AdminLogin):
    admin = await db.admins.find_one({"username": credentials.username}, {"_id": 0})
    if not admin:
        # Create default admin if none exists
        if credentials.username == "admin" and credentials.password == "admin123":
            hashed = bcrypt.hashpw("admin123".encode(), bcrypt.gensalt()).decode()
            await db.admins.insert_one({"username": "admin", "password": hashed})
            token = jwt.encode({"username": "admin", "exp": datetime.now(timezone.utc).timestamp() + 86400}, JWT_SECRET)
            return AdminResponse(token=token, username="admin")
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.checkpw(credentials.password.encode(), admin['password'].encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = jwt.encode({"username": admin['username'], "exp": datetime.now(timezone.utc).timestamp() + 86400}, JWT_SECRET)
    return AdminResponse(token=token, username=admin['username'])

# ============ GALLERY ROUTES ============

@api_router.get("/gallery", response_model=List[GalleryImage])
async def get_gallery_images(category: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    images = await db.gallery.find(query, {"_id": 0}).to_list(100)
    for img in images:
        if isinstance(img.get('created_at'), str):
            img['created_at'] = datetime.fromisoformat(img['created_at'])
    return images

@api_router.post("/gallery", response_model=GalleryImage)
async def create_gallery_image(image: GalleryImageCreate, _: dict = Depends(verify_token)):
    gallery_img = GalleryImage(**image.model_dump())
    doc = gallery_img.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.gallery.insert_one(doc)
    return gallery_img

@api_router.delete("/gallery/{image_id}")
async def delete_gallery_image(image_id: str, _: dict = Depends(verify_token)):
    result = await db.gallery.delete_one({"id": image_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Image not found")
    return {"message": "Image deleted successfully"}

# ============ SEED DATA ============

@api_router.post("/seed")
async def seed_data():
    # Check if data already exists
    existing = await db.menu_items.count_documents({})
    if existing > 0:
        return {"message": "Data already seeded"}
    
    # Seed menu items
    menu_items = [
        # Sweets
        {"name": "Laddu", "name_hindi": "लड्डू", "price": 40, "category": "sweets", "description": "Pure Desi Ghee Besan Laddu", "image": "https://images.unsplash.com/photo-1666190077557-a80cbb0d5d49?w=400", "available": True},
        {"name": "Barfi", "name_hindi": "बर्फी", "price": 50, "category": "sweets", "description": "Kaju Barfi made with premium cashews", "image": "https://images.unsplash.com/photo-1590577976322-3d2d6e2130d5?w=400", "available": True},
        {"name": "Jalebi", "name_hindi": "जलेबी", "price": 35, "category": "sweets", "description": "Crispy golden Jalebi soaked in sugar syrup", "image": "https://images.unsplash.com/photo-1695568181363-af5c78f4d059?w=400", "available": True},
        {"name": "Rasgulla", "name_hindi": "रसगुल्ला", "price": 30, "category": "sweets", "description": "Soft spongy Rasgulla in sweet syrup", "image": "https://images.unsplash.com/photo-1601303516534-127d79cc6dbe?w=400", "available": True},
        {"name": "Gulab Jamun", "name_hindi": "गुलाब जामुन", "price": 35, "category": "sweets", "description": "Deep-fried milk balls in rose syrup", "image": "https://images.unsplash.com/photo-1666191375441-9c1f9dbf4db0?w=400", "available": True},
        {"name": "Peda", "name_hindi": "पेड़ा", "price": 45, "category": "sweets", "description": "Traditional milk-based sweet", "image": "https://images.unsplash.com/photo-1605197161470-5f0d4f5a6e6a?w=400", "available": True},
        # Food
        {"name": "Paneer Sabji", "name_hindi": "पनीर सब्जी", "price": 120, "category": "food", "description": "Rich and creamy paneer curry", "image": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400", "available": True},
        {"name": "Veg Biryani", "name_hindi": "वेज बिरयानी", "price": 150, "category": "food", "description": "Aromatic basmati rice with vegetables and spices", "image": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400", "available": True},
        {"name": "Special Thali", "name_hindi": "स्पेशल थाली", "price": 180, "category": "food", "description": "Complete meal with dal, sabji, roti, rice, sweet", "image": "https://images.pexels.com/photos/8818667/pexels-photo-8818667.jpeg?w=400", "available": True},
        {"name": "Dal Makhani", "name_hindi": "दाल मखनी", "price": 100, "category": "food", "description": "Creamy black lentils cooked overnight", "image": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400", "available": True},
        {"name": "Chole Bhature", "name_hindi": "छोले भटूरे", "price": 90, "category": "food", "description": "Spiced chickpeas with fluffy fried bread", "image": "https://images.unsplash.com/photo-1626132647523-66c6d4636f85?w=400", "available": True},
        # Fast Food
        {"name": "Veg Burger", "name_hindi": "वेज बर्गर", "price": 60, "category": "fast_food", "description": "Crispy patty with fresh vegetables", "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", "available": True},
        {"name": "Veg Pizza", "name_hindi": "वेज पिज्जा", "price": 150, "category": "fast_food", "description": "Loaded with cheese and veggies", "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", "available": True},
        {"name": "French Fries", "name_hindi": "फ्रेंच फ्राइज", "price": 50, "category": "fast_food", "description": "Crispy golden fries with seasoning", "image": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400", "available": True},
        {"name": "Samosa", "name_hindi": "समोसा", "price": 15, "category": "fast_food", "description": "Crispy pastry with spiced potato filling", "image": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400", "available": True},
    ]
    
    for item in menu_items:
        menu_obj = MenuItem(**item)
        doc = menu_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.menu_items.insert_one(doc)
    
    # Seed gallery
    gallery_images = [
        {"url": "https://images.unsplash.com/photo-1695568181363-af5c78f4d059?w=600", "title": "Jalebi & Sweets", "category": "sweets"},
        {"url": "https://images.unsplash.com/photo-1590577976322-3d2d6e2130d5?w=600", "title": "Barfi Collection", "category": "sweets"},
        {"url": "https://images.unsplash.com/photo-1666190077557-a80cbb0d5d49?w=600", "title": "Laddu Special", "category": "sweets"},
        {"url": "https://images.pexels.com/photos/8818667/pexels-photo-8818667.jpeg?w=600", "title": "Special Thali", "category": "kitchen"},
        {"url": "https://images.pexels.com/photos/29850004/pexels-photo-29850004.jpeg?w=600", "title": "Restaurant Interior", "category": "interior"},
        {"url": "https://images.pexels.com/photos/8887020/pexels-photo-8887020.jpeg?w=600", "title": "Kitchen Area", "category": "kitchen"},
    ]
    
    for img in gallery_images:
        gallery_obj = GalleryImage(**img)
        doc = gallery_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.gallery.insert_one(doc)
    
    return {"message": "Data seeded successfully"}

# ============ ROOT ============

@api_router.get("/")
async def root():
    return {"message": "Sai Rajput Sweet & Restaurant API"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
