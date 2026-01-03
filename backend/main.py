import os
from typing import Any, Dict, List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel

load_dotenv()  # Load environment variables from .env file

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins (good for development)
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Initialize OpenAI Client (Ensure OPENAI_API_KEY is in your environment variables)
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


# Define the exact structure we want from the AI
class MealStats(BaseModel):
    name: str
    carbs: float
    protein: float
    calories: float


class ImageRequest(BaseModel):
    image: str


@app.post("/api/v1/stats", response_model=MealStats)
async def get_meal_stats(request: ImageRequest):  # Changed from 'file' to 'request'
    try:
        # We don't need 'await file.read()' anymore because it's already a string
        base64_image = request.image

        completion = client.beta.chat.completions.parse(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a nutrition assistant. Identify food and provide stats for name, carbs, protein, fats, and calories.",
                },
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Analyze this meal."},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{base64_image}"
                            },
                        },
                    ],
                },
            ],
            response_format=MealStats,
          
        )

        return completion.choices[0].message.parsed

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


class SuggestionsRequest(BaseModel):
    meals: List[Dict[str, Any]]  # Last 7 days of meals
    biomarkers: List[Dict[str, Any]]  # 2 most recent per biomarker type


@app.post("/api/v1/suggestions")
async def get_suggestions(request: SuggestionsRequest):
    try:
        # Format meals and biomarkers for the AI
        meals_summary = "\n".join(
            [
                f"- {meal.get('name', 'Unknown')}: {meal.get('calories', 0)} cal, "
                f"{meal.get('protein', 0)}g protein, {meal.get('carbs', 0)}g carbs "
                f"on {meal.get('meal_date', 'unknown date')}"
                for meal in request.meals
            ]
        )

        biomarkers_summary = "\n".join(
            [
                f"- {bio.get('biomarker_name', 'Unknown')}: {bio.get('value', 0)} "
                f"{bio.get('unit', '')} (ref: {bio.get('reference_range', 'N/A')}) "
                f"on {bio.get('log_date', 'unknown date')}"
                for bio in request.biomarkers
            ]
        )

        completion = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a nutrition and health advisor. Analyze the user's meal history and biomarker data, then provide actionable health and nutrition suggestions. Keep suggestions concise (within 100 words), practical, and evidence-based.",
                },
                {
                    "role": "user",
                    "content": f"""Based on my recent health data, provide nutrition and lifestyle suggestions:

**Recent Meals (Last 7 Days):**
{meals_summary if meals_summary else "No meal data available"}

**Recent Biomarkers:**
{biomarkers_summary if biomarkers_summary else "No biomarker data available"}

Please provide:
1. Overall assessment of my nutrition patterns
2. Specific areas for improvement
3. 3-5 actionable suggestions
4. Any potential concerns based on biomarkers""",
                },
            ],

        )

        return {"suggestions": completion.choices[0].message.content}

    except Exception as e:
        print(f"Suggestions Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=11080)
