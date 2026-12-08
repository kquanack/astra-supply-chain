
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from auth import router as auth_router
from shipments import router as shipments_router

app = FastAPI(
    title="ASTRA Supply Chain API",
    description="Backend services for the ASTRA Supply Chain Intelligence Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(auth_router)
app.include_router(shipments_router)


@app.get("/")
def home():
    return {
        "platform": "ASTRA",
        "message": "ASTRA Supply Chain API is running",
        "status": "online",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ASTRA Backend",
        "version": "1.0.0",
    }
