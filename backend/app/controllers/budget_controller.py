import google.generativeai as genai
import os
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Dict
from app.database import get_db
from app.models import models
import json

router = APIRouter(
    prefix="/api/v1/budget",
    tags=["AI Budgeting"]
)

class BudgetRequest(BaseModel):
    constituency_name: str
    constituency_profile: str
    total_budget: float = 50000000
    policy_model: str = "balanced"


POLICY_WEIGHTS = {
    "balanced": [
        ("Road Construction", 0.20, "All-weather rural and urban feeder connectivity.", "Concrete feeder road linking mandis to main highway"),
        ("Education", 0.20, "Balanced investment in school classrooms and labs.", "Smart classrooms and science lab in government high school"),
        ("Health & Sanitation", 0.20, "Equitable primary health center and sanitation upgrades.", "PHC diagnostic equipment and sanitation block"),
        ("Drinking Water", 0.20, "Piped drinking water and overhead storage.", "Solar-powered RO water plant and overhead tank"),
        ("Community Infrastructure", 0.15, "Shared community halls and public assets.", "Gram Panchayat multipurpose community hall"),
        ("Other", 0.05, "Contingency and local civic amenities.", "Solar street lighting in public junctions"),
    ],
    "human_capital": [
        ("Health & Sanitation", 0.35, "Prioritizes primary healthcare clinics, maternal nutrition, and sanitation.", "Upgradation of 8 Primary Health Centers with diagnostic labs"),
        ("Education", 0.35, "Prioritizes government school modernization, digital labs, and girls sanitation.", "Digital classrooms and sanitation complexes in 16 high schools"),
        ("Drinking Water", 0.15, "Safe potable water in schools and anganwadis.", "RO drinking water units across government schools"),
        ("Community Infrastructure", 0.10, "Youth skill-development and women SHG centers.", "Multipurpose skill training center for youth and SHGs"),
        ("Road Construction", 0.05, "Essential access roads to schools and PHCs.", "Approach road to taluk hospital and school cluster"),
    ],
    "water_climate": [
        ("Drinking Water", 0.45, "Targets groundwater recharge, piped tap connectivity, and RO filtration.", "Decentralized solar RO water ATMs and check-dam recharge"),
        ("Road Construction", 0.20, "Drainage-integrated roads to prevent monsoon waterlogging.", "CC road with storm-water drainage and culvert"),
        ("Health & Sanitation", 0.15, "Water-borne disease prevention and rural sanitation.", "Community sanitation complex and waste-water soak pits"),
        ("Education", 0.10, "School rainwater harvesting and water supply.", "Rainwater harvesting and potable water in 12 schools"),
        ("Community Infrastructure", 0.10, "Micro-irrigation and watershed community assets.", "Community micro-irrigation tank and watershed bunds"),
    ],
}

class BudgetItem(BaseModel):
    category: str
    amount: float
    justification: str
    example_project: str

class BudgetResponse(BaseModel):
    optimal_allocation: List[BudgetItem]

@router.post("/generate-optimal", response_model=BudgetResponse)
def generate_optimal_budget(request: BudgetRequest):
    """
    Generates a policy-specific budget allocation for a constituency.
    Uses Gemini when GOOGLE_API_KEY is configured, otherwise deterministic policy weights.
    """
    api_key = os.getenv("GOOGLE_API_KEY")
    if api_key:
        try:
            model = genai.GenerativeModel("gemini-2.0-flash")
            prompt = f"""
            Act as an expert, ethical, and data-driven District Commissioner in India, specializing in the MPLADS program.
            Constituency Profile: {request.constituency_profile}
            Policy Model: {request.policy_model}
            Total Budget: {request.total_budget:,.0f} INR
            Return ONLY a JSON object with key "optimal_allocation" containing objects with:
            category, amount, justification, example_project. Ensure sum equals {request.total_budget}.
            """
            response = model.generate_content(prompt)
            parsed_response = json.loads(response.text.strip().replace("```json", "").replace("```", ""))
            items = parsed_response.get("optimal_allocation", [])
            if items:
                return BudgetResponse(optimal_allocation=items)
        except Exception:
            pass

    weights = POLICY_WEIGHTS.get(request.policy_model, POLICY_WEIGHTS["balanced"])
    return BudgetResponse(
        optimal_allocation=[
            BudgetItem(
                category=cat,
                amount=round(request.total_budget * pct, 2),
                justification=just,
                example_project=f"{proj} ({request.constituency_name})",
            )
            for cat, pct, just, proj in weights
        ]
    )