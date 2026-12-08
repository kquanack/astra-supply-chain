
from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from database import get_db
from auth import get_current_user
from models import Shipment, ShipmentLeg, User


router = APIRouter(prefix="/api/shipments", tags=["Shipments"])


# -------------------------
# Request schemas
# -------------------------

class ShipmentLegCreate(BaseModel):
    leg_number: int = Field(ge=1)
    transport_mode: Literal["Air", "Marine"]
    origin: str = Field(min_length=2, max_length=150)
    destination: str = Field(min_length=2, max_length=150)
    carrier_name: str | None = None
    tracking_reference: str | None = None
    status: str = "Planned"
    departure_at: datetime | None = None
    arrival_at: datetime | None = None


class ShipmentCreate(BaseModel):
    shipment_number: str = Field(min_length=2, max_length=50)
    description: str = Field(min_length=2, max_length=255)
    origin: str = Field(min_length=2, max_length=150)
    destination: str = Field(min_length=2, max_length=150)
    status: str = "Planned"
    estimated_delivery: datetime | None = None
    cargo_weight_kg: float | None = Field(default=None, gt=0)
    cargo_value: float | None = Field(default=None, ge=0)
    currency: str = Field(default="USD", min_length=3, max_length=3)
    notes: str | None = None
    legs: list[ShipmentLegCreate] = Field(min_length=1)


class ShipmentUpdate(BaseModel):
    description: str | None = Field(default=None, min_length=2, max_length=255)
    origin: str | None = Field(default=None, min_length=2, max_length=150)
    destination: str | None = Field(default=None, min_length=2, max_length=150)
    status: str | None = None
    estimated_delivery: datetime | None = None
    cargo_weight_kg: float | None = Field(default=None, gt=0)
    cargo_value: float | None = Field(default=None, ge=0)
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    notes: str | None = None


# -------------------------
# Response schemas
# -------------------------

class ShipmentLegResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    leg_number: int
    transport_mode: str
    origin: str
    destination: str
    carrier_name: str | None
    tracking_reference: str | None
    status: str
    departure_at: datetime | None
    arrival_at: datetime | None


class ShipmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    shipment_number: str
    description: str
    origin: str
    destination: str
    status: str
    estimated_delivery: datetime | None
    cargo_weight_kg: float | None
    cargo_value: float | None
    currency: str
    notes: str | None
    customer_id: int
    created_at: datetime
    legs: list[ShipmentLegResponse]


# -------------------------
# Helper: customer ownership
# -------------------------

def get_customer_shipment(
    shipment_id: int,
    customer_id: int,
    db: Session,
):
    shipment = db.scalar(
        select(Shipment)
        .options(selectinload(Shipment.legs))
        .where(
            Shipment.id == shipment_id,
            Shipment.customer_id == customer_id,
        )
    )

    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shipment not found",
        )

    return shipment


# -------------------------
# Create shipment
# -------------------------

@router.post(
    "",
    response_model=ShipmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_shipment(
    data: ShipmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = db.scalar(
        select(Shipment).where(
            Shipment.shipment_number == data.shipment_number
        )
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Shipment number already exists",
        )

    leg_numbers = [leg.leg_number for leg in data.legs]

    if len(leg_numbers) != len(set(leg_numbers)):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Leg numbers must be unique",
        )

    if sorted(leg_numbers) != list(range(1, len(leg_numbers) + 1)):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Leg numbers must start at 1 and be consecutive",
        )

    shipment = Shipment(
        shipment_number=data.shipment_number,
        description=data.description,
        origin=data.origin,
        destination=data.destination,
        status=data.status,
        estimated_delivery=data.estimated_delivery,
        cargo_weight_kg=data.cargo_weight_kg,
        cargo_value=data.cargo_value,
        currency=data.currency.upper(),
        notes=data.notes,
        customer_id=current_user.customer_id,
    )

    shipment.legs = [
        ShipmentLeg(**leg.model_dump())
        for leg in data.legs
    ]

    db.add(shipment)
    db.commit()

    return get_customer_shipment(
        shipment.id,
        current_user.customer_id,
        db,
    )


# -------------------------
# List customer shipments
# -------------------------

@router.get("", response_model=list[ShipmentResponse])
def list_shipments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    shipments = db.scalars(
        select(Shipment)
        .options(selectinload(Shipment.legs))
        .where(Shipment.customer_id == current_user.customer_id)
        .order_by(Shipment.created_at.desc())
    ).all()

    return shipments


# -------------------------
# Get individual shipment
# -------------------------

@router.get("/{shipment_id}", response_model=ShipmentResponse)
def get_shipment(
    shipment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_customer_shipment(
        shipment_id,
        current_user.customer_id,
        db,
    )


# -------------------------
# Update shipment
# -------------------------

@router.put("/{shipment_id}", response_model=ShipmentResponse)
def update_shipment(
    shipment_id: int,
    data: ShipmentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    shipment = get_customer_shipment(
        shipment_id,
        current_user.customer_id,
        db,
    )

    updates = data.model_dump(exclude_unset=True)

    if "currency" in updates and updates["currency"] is not None:
        updates["currency"] = updates["currency"].upper()

    for field, value in updates.items():
        setattr(shipment, field, value)

    db.commit()

    return get_customer_shipment(
        shipment.id,
        current_user.customer_id,
        db,
    )


# -------------------------
# Delete shipment
# -------------------------

@router.delete("/{shipment_id}")
def delete_shipment(
    shipment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    shipment = get_customer_shipment(
        shipment_id,
        current_user.customer_id,
        db,
    )

    db.delete(shipment)
    db.commit()

    return {
        "message": "Shipment deleted successfully",
        "shipment_id": shipment_id,
    }
