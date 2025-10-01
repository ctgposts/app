from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    role: str  # admin, manager, staff
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: str

class UserLogin(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: User

class Customer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: Optional[EmailStr] = None
    phone: str
    passport_number: Optional[str] = None
    address: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CustomerCreate(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: str
    passport_number: Optional[str] = None
    address: Optional[str] = None

class Ticket(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    airline: str
    route: str
    pnr: str
    supplier_name: str
    supplier_contact: Optional[str] = None
    purchase_price: float
    commission: float
    markup: float
    selling_price: float
    quantity: int
    available_quantity: int
    status: str  # Purchased, Available, Booked, Sold, Cancelled
    purchased_by: str  # user_id
    purchased_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    sold_by: Optional[str] = None
    sold_to_customer: Optional[str] = None
    sold_at: Optional[str] = None
    flight_date: str
    notes: Optional[str] = None

class TicketPurchase(BaseModel):
    airline: str
    route: str
    pnr: str
    supplier_name: str
    supplier_contact: Optional[str] = None
    purchase_price: float
    commission: float
    markup: float
    quantity: int
    flight_date: str
    notes: Optional[str] = None

class TicketSale(BaseModel):
    ticket_id: str
    customer_id: str
    quantity: int
    actual_selling_price: Optional[float] = None

class UmrahPackage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    package_name: str
    package_type: str  # Package, Non-Package
    price: float
    duration_days: int
    departure_date: str
    return_date: str
    hotel_makkah: Optional[str] = None
    hotel_madinah: Optional[str] = None
    transportation: Optional[str] = None
    meals_included: bool = False
    capacity: int
    booked: int = 0
    available: int = 0
    status: str  # Active, Full, Completed, Cancelled
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class UmrahPackageCreate(BaseModel):
    package_name: str
    package_type: str
    price: float
    duration_days: int
    departure_date: str
    return_date: str
    hotel_makkah: Optional[str] = None
    hotel_madinah: Optional[str] = None
    transportation: Optional[str] = None
    meals_included: bool = False
    capacity: int

class PackageBooking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    package_id: str
    customer_id: str
    booked_by: str  # user_id
    booking_date: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    num_people: int
    total_amount: float
    payment_status: str  # Pending, Partial, Paid
    amount_paid: float = 0
    booking_status: str  # Confirmed, Cancelled, Completed
    notes: Optional[str] = None

class PackageBookingCreate(BaseModel):
    package_id: str
    customer_id: str
    num_people: int
    amount_paid: float = 0
    notes: Optional[str] = None

class Visa(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_id: str
    visa_type: str  # Tourist, Business, Umrah
    country: str
    status: str  # Applied, Processing, Approved, Rejected, Delivered
    applied_date: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    applied_by: str  # user_id
    processing_fee: float
    government_fee: float
    total_fee: float
    notes: Optional[str] = None

class VisaCreate(BaseModel):
    customer_id: str
    visa_type: str
    country: str
    processing_fee: float
    government_fee: float
    notes: Optional[str] = None

class Payment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    reference_id: str  # ticket_id, package_booking_id, or visa_id
    reference_type: str  # ticket, package, visa
    customer_id: str
    amount: float
    payment_method: str  # Cash, Card, Bank Transfer
    payment_date: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    received_by: str  # user_id
    notes: Optional[str] = None

class PaymentCreate(BaseModel):
    reference_id: str
    reference_type: str
    customer_id: str
    amount: float
    payment_method: str
    notes: Optional[str] = None

# ============= UTILITY FUNCTIONS =============

def hash_password(password: str) -> str:
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    password_bytes = plain_password.encode('utf-8')
    hashed_bytes = hashed_password.encode('utf-8')
    return bcrypt.checkpw(password_bytes, hashed_bytes)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def require_role(allowed_roles: List[str]):
    async def role_checker(current_user: dict = Depends(get_current_user)):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(status_code=403, detail="Not authorized to perform this action")
        return current_user
    return role_checker

# ============= SEED DATA =============

async def seed_demo_users():
    demo_users = [
        {
            "id": str(uuid.uuid4()),
            "username": "admin",
            "email": "admin@travelagency.com",
            "password": hash_password("admin123"),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "username": "manager",
            "email": "manager@travelagency.com",
            "password": hash_password("manager123"),
            "role": "manager",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "username": "staff",
            "email": "staff@travelagency.com",
            "password": hash_password("staff123"),
            "role": "staff",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for user in demo_users:
        existing = await db.users.find_one({"username": user["username"]})
        if not existing:
            await db.users.insert_one(user)
            logging.info(f"Created demo user: {user['username']}")

# ============= AUTH ROUTES =============

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_login: UserLogin):
    user = await db.users.find_one({"username": user_login.username})
    if not user or not verify_password(user_login.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    access_token = create_access_token({"sub": user["id"], "role": user["role"]})
    user_data = User(**{k: v for k, v in user.items() if k != "password"})
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=user_data
    )

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    return User(**{k: v for k, v in current_user.items() if k != "password"})

# ============= TICKET ROUTES =============

@api_router.post("/tickets/purchase", response_model=Ticket)
async def purchase_ticket(
    ticket_data: TicketPurchase,
    current_user: dict = Depends(require_role(["admin"]))
):
    selling_price = ticket_data.purchase_price + ticket_data.commission + ticket_data.markup
    
    ticket = Ticket(
        airline=ticket_data.airline,
        route=ticket_data.route,
        pnr=ticket_data.pnr,
        supplier_name=ticket_data.supplier_name,
        supplier_contact=ticket_data.supplier_contact,
        purchase_price=ticket_data.purchase_price,
        commission=ticket_data.commission,
        markup=ticket_data.markup,
        selling_price=selling_price,
        quantity=ticket_data.quantity,
        available_quantity=ticket_data.quantity,
        status="Available",
        purchased_by=current_user["id"],
        flight_date=ticket_data.flight_date,
        notes=ticket_data.notes
    )
    
    await db.tickets.insert_one(ticket.dict())
    return ticket

@api_router.get("/tickets", response_model=List[Ticket])
async def get_tickets(
    status: Optional[str] = None,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"airline": {"$regex": search, "$options": "i"}},
            {"route": {"$regex": search, "$options": "i"}},
            {"pnr": {"$regex": search, "$options": "i"}},
            {"supplier_name": {"$regex": search, "$options": "i"}}
        ]
    
    tickets = await db.tickets.find(query).to_list(1000)
    return [Ticket(**ticket) for ticket in tickets]

@api_router.post("/tickets/sell", response_model=Ticket)
async def sell_ticket(
    sale_data: TicketSale,
    current_user: dict = Depends(require_role(["admin", "manager"]))
):
    ticket = await db.tickets.find_one({"id": sale_data.ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    if ticket["status"] not in ["Available", "Booked"]:
        raise HTTPException(status_code=400, detail=f"Cannot sell ticket with status: {ticket['status']}")
    
    if ticket["available_quantity"] < sale_data.quantity:
        raise HTTPException(status_code=400, detail="Not enough tickets available")
    
    customer = await db.customers.find_one({"id": sale_data.customer_id})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    new_available = ticket["available_quantity"] - sale_data.quantity
    new_status = "Sold" if new_available == 0 else "Booked"
    actual_price = sale_data.actual_selling_price if sale_data.actual_selling_price else ticket["selling_price"]
    
    await db.tickets.update_one(
        {"id": sale_data.ticket_id},
        {
            "$set": {
                "available_quantity": new_available,
                "status": new_status,
                "sold_by": current_user["id"],
                "sold_to_customer": sale_data.customer_id,
                "sold_at": datetime.now(timezone.utc).isoformat(),
                "selling_price": actual_price
            }
        }
    )
    
    updated_ticket = await db.tickets.find_one({"id": sale_data.ticket_id})
    return Ticket(**updated_ticket)

@api_router.patch("/tickets/{ticket_id}/cancel")
async def cancel_ticket(
    ticket_id: str,
    current_user: dict = Depends(require_role(["admin"]))
):
    ticket = await db.tickets.find_one({"id": ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    await db.tickets.update_one(
        {"id": ticket_id},
        {"$set": {"status": "Cancelled"}}
    )
    
    return {"message": "Ticket cancelled successfully"}

# ============= CUSTOMER ROUTES =============

@api_router.post("/customers", response_model=Customer)
async def create_customer(
    customer_data: CustomerCreate,
    current_user: dict = Depends(get_current_user)
):
    customer = Customer(**customer_data.dict())
    await db.customers.insert_one(customer.dict())
    return customer

@api_router.get("/customers", response_model=List[Customer])
async def get_customers(
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"phone": {"$regex": search, "$options": "i"}},
            {"passport_number": {"$regex": search, "$options": "i"}}
        ]
    
    customers = await db.customers.find(query).to_list(1000)
    return [Customer(**customer) for customer in customers]

@api_router.get("/customers/{customer_id}", response_model=Customer)
async def get_customer(
    customer_id: str,
    current_user: dict = Depends(get_current_user)
):
    customer = await db.customers.find_one({"id": customer_id})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return Customer(**customer)

@api_router.get("/customers/{customer_id}/history")
async def get_customer_history(
    customer_id: str,
    current_user: dict = Depends(get_current_user)
):
    customer = await db.customers.find_one({"id": customer_id})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    # Get all tickets
    tickets = await db.tickets.find({"sold_to_customer": customer_id}).to_list(100)
    
    # Get all package bookings
    package_bookings = await db.package_bookings.find({"customer_id": customer_id}).to_list(100)
    
    # Get package details
    for booking in package_bookings:
        package = await db.umrah_packages.find_one({"id": booking["package_id"]})
        if package:
            booking["package_name"] = package["package_name"]
            booking["package_type"] = package["package_type"]
    
    # Get all visas
    visas = await db.visas.find({"customer_id": customer_id}).to_list(100)
    
    # Get all payments
    payments = await db.payments.find({"customer_id": customer_id}).to_list(100)
    
    return {
        "customer": Customer(**customer).dict(),
        "tickets": [Ticket(**t).dict() for t in tickets],
        "package_bookings": package_bookings,
        "visas": [Visa(**v).dict() for v in visas],
        "payments": [Payment(**p).dict() for p in payments],
        "total_spent": sum(p.get("amount", 0) for p in payments)
    }

@api_router.put("/customers/{customer_id}", response_model=Customer)
async def update_customer(
    customer_id: str,
    customer_data: CustomerCreate,
    current_user: dict = Depends(get_current_user)
):
    customer = await db.customers.find_one({"id": customer_id})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    await db.customers.update_one(
        {"id": customer_id},
        {"$set": customer_data.dict()}
    )
    
    updated_customer = await db.customers.find_one({"id": customer_id})
    return Customer(**updated_customer)

# ============= UMRAH PACKAGE ROUTES =============

@api_router.post("/umrah-packages", response_model=UmrahPackage)
async def create_umrah_package(
    package_data: UmrahPackageCreate,
    current_user: dict = Depends(require_role(["admin"]))
):
    package = UmrahPackage(
        **package_data.dict(),
        status="Active",
        available=package_data.capacity
    )
    await db.umrah_packages.insert_one(package.dict())
    return package

@api_router.get("/umrah-packages", response_model=List[UmrahPackage])
async def get_umrah_packages(
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    
    packages = await db.umrah_packages.find(query).to_list(1000)
    return [UmrahPackage(**package) for package in packages]

@api_router.post("/umrah-packages/book", response_model=PackageBooking)
async def book_umrah_package(
    booking_data: PackageBookingCreate,
    current_user: dict = Depends(require_role(["admin", "manager", "staff"]))
):
    # Get package
    package = await db.umrah_packages.find_one({"id": booking_data.package_id})
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
    
    if package["status"] != "Active":
        raise HTTPException(status_code=400, detail="Package is not available for booking")
    
    available = package["capacity"] - package["booked"]
    if available < booking_data.num_people:
        raise HTTPException(status_code=400, detail=f"Only {available} slots available")
    
    # Check customer exists
    customer = await db.customers.find_one({"id": booking_data.customer_id})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    # Calculate total
    total_amount = package["price"] * booking_data.num_people
    
    # Determine payment status
    if booking_data.amount_paid >= total_amount:
        payment_status = "Paid"
    elif booking_data.amount_paid > 0:
        payment_status = "Partial"
    else:
        payment_status = "Pending"
    
    # Create booking
    booking = PackageBooking(
        package_id=booking_data.package_id,
        customer_id=booking_data.customer_id,
        booked_by=current_user["id"],
        num_people=booking_data.num_people,
        total_amount=total_amount,
        payment_status=payment_status,
        amount_paid=booking_data.amount_paid,
        booking_status="Confirmed",
        notes=booking_data.notes
    )
    
    await db.package_bookings.insert_one(booking.dict())
    
    # Update package
    new_booked = package["booked"] + booking_data.num_people
    new_available = package["capacity"] - new_booked
    new_status = "Full" if new_available == 0 else "Active"
    
    await db.umrah_packages.update_one(
        {"id": booking_data.package_id},
        {
            "$set": {
                "booked": new_booked,
                "available": new_available,
                "status": new_status
            }
        }
    )
    
    # Record payment if any
    if booking_data.amount_paid > 0:
        payment = Payment(
            reference_id=booking.id,
            reference_type="package",
            customer_id=booking_data.customer_id,
            amount=booking_data.amount_paid,
            payment_method="Cash",
            received_by=current_user["id"],
            notes=f"Initial payment for package booking"
        )
        await db.payments.insert_one(payment.dict())
    
    return booking

@api_router.get("/umrah-packages/bookings")
async def get_package_bookings(
    customer_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if customer_id:
        query["customer_id"] = customer_id
    
    bookings = await db.package_bookings.find(query).to_list(1000)
    
    # Enrich with package and customer details
    for booking in bookings:
        package = await db.umrah_packages.find_one({"id": booking["package_id"]})
        customer = await db.customers.find_one({"id": booking["customer_id"]})
        
        if package:
            booking["package_name"] = package["package_name"]
            booking["package_type"] = package["package_type"]
        if customer:
            booking["customer_name"] = customer["name"]
            booking["customer_phone"] = customer["phone"]
    
    return bookings

# ============= VISA ROUTES =============

@api_router.post("/visas", response_model=Visa)
async def create_visa(
    visa_data: VisaCreate,
    current_user: dict = Depends(get_current_user)
):
    total_fee = visa_data.processing_fee + visa_data.government_fee
    visa = Visa(
        **visa_data.dict(),
        total_fee=total_fee,
        status="Applied",
        applied_by=current_user["id"]
    )
    await db.visas.insert_one(visa.dict())
    return visa

@api_router.get("/visas", response_model=List[Visa])
async def get_visas(
    customer_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if customer_id:
        query["customer_id"] = customer_id
    
    visas = await db.visas.find(query).to_list(1000)
    return [Visa(**visa) for visa in visas]

@api_router.patch("/visas/{visa_id}/status")
async def update_visa_status(
    visa_id: str,
    status: str,
    current_user: dict = Depends(require_role(["admin", "manager", "staff"]))
):
    visa = await db.visas.find_one({"id": visa_id})
    if not visa:
        raise HTTPException(status_code=404, detail="Visa not found")
    
    await db.visas.update_one(
        {"id": visa_id},
        {"$set": {"status": status}}
    )
    
    return {"message": "Visa status updated successfully"}

# ============= PAYMENT ROUTES =============

@api_router.post("/payments", response_model=Payment)
async def record_payment(
    payment_data: PaymentCreate,
    current_user: dict = Depends(get_current_user)
):
    payment = Payment(
        **payment_data.dict(),
        received_by=current_user["id"]
    )
    await db.payments.insert_one(payment.dict())
    
    # Update payment status if it's a package booking
    if payment_data.reference_type == "package":
        booking = await db.package_bookings.find_one({"id": payment_data.reference_id})
        if booking:
            new_amount_paid = booking["amount_paid"] + payment_data.amount
            if new_amount_paid >= booking["total_amount"]:
                payment_status = "Paid"
            else:
                payment_status = "Partial"
            
            await db.package_bookings.update_one(
                {"id": payment_data.reference_id},
                {
                    "$set": {
                        "amount_paid": new_amount_paid,
                        "payment_status": payment_status
                    }
                }
            )
    
    return payment

@api_router.get("/payments", response_model=List[Payment])
async def get_payments(
    customer_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if customer_id:
        query["customer_id"] = customer_id
    
    payments = await db.payments.find(query).to_list(1000)
    return [Payment(**payment) for payment in payments]

# ============= DASHBOARD & REPORTS =============

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    total_tickets = await db.tickets.count_documents({})
    available_tickets = await db.tickets.count_documents({"status": "Available"})
    sold_tickets = await db.tickets.count_documents({"status": {"$in": ["Sold", "Booked"]}})
    total_customers = await db.customers.count_documents({})
    total_packages = await db.umrah_packages.count_documents({})
    pending_visas = await db.visas.count_documents({"status": {"$in": ["Applied", "Processing"]}})
    
    # Package bookings
    total_bookings = await db.package_bookings.count_documents({})
    confirmed_bookings = await db.package_bookings.count_documents({"booking_status": "Confirmed"})
    
    # Revenue calculation
    all_payments = await db.payments.find({}).to_list(10000)
    total_revenue = sum(p.get("amount", 0) for p in all_payments)
    
    # Ticket revenue
    sold_ticket_docs = await db.tickets.find({"status": {"$in": ["Sold", "Booked"]}}).to_list(1000)
    ticket_revenue = sum((ticket.get("quantity", 0) - ticket.get("available_quantity", 0)) * ticket.get("selling_price", 0) for ticket in sold_ticket_docs)
    
    # Package revenue
    package_bookings = await db.package_bookings.find({}).to_list(1000)
    package_revenue = sum(b.get("amount_paid", 0) for b in package_bookings)
    
    return {
        "total_tickets": total_tickets,
        "available_tickets": available_tickets,
        "sold_tickets": sold_tickets,
        "total_customers": total_customers,
        "total_packages": total_packages,
        "pending_visas": pending_visas,
        "total_bookings": total_bookings,
        "confirmed_bookings": confirmed_bookings,
        "total_revenue": total_revenue,
        "ticket_revenue": ticket_revenue,
        "package_revenue": package_revenue
    }

@api_router.get("/reports/revenue")
async def get_revenue_report(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: dict = Depends(require_role(["admin", "manager"]))
):
    # Get all tickets sold
    tickets = await db.tickets.find({"status": {"$in": ["Sold", "Booked"]}}).to_list(1000)
    
    ticket_revenue = 0
    ticket_profit = 0
    for ticket in tickets:
        sold_qty = ticket.get("quantity", 0) - ticket.get("available_quantity", 0)
        revenue = sold_qty * ticket.get("selling_price", 0)
        cost = sold_qty * ticket.get("purchase_price", 0)
        profit = revenue - cost
        
        ticket_revenue += revenue
        ticket_profit += profit
    
    # Get all package bookings
    bookings = await db.package_bookings.find({}).to_list(1000)
    package_revenue = sum(b.get("amount_paid", 0) for b in bookings)
    
    # Get all payments
    payments = await db.payments.find({}).to_list(1000)
    
    return {
        "ticket_revenue": ticket_revenue,
        "ticket_profit": ticket_profit,
        "package_revenue": package_revenue,
        "total_revenue": ticket_revenue + package_revenue,
        "total_payments_collected": sum(p.get("amount", 0) for p in payments),
        "total_tickets_sold": len([t for t in tickets if t.get("available_quantity", 0) == 0]),
        "total_packages_booked": len(bookings)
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

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    await seed_demo_users()
    logger.info("Application started and demo users seeded")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
