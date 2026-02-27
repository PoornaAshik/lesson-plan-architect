# api.py — FastAPI Backend for React Frontend Integration

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import base64
from io import BytesIO
import re
from generator import generate_lesson_plan, generate_lesson_images
from prompts import build_prompt

app = FastAPI(title="Lesson Plan Architect API", version="1.0.0")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Models
class LessonPlanRequest(BaseModel):
    topic: str
    grade: str
    style: str
    difficulty: str
    model_choice: str = "Gemini"
    generate_images: bool = False

# Helper function to parse markdown lesson plan
def parse_lesson_plan(markdown_text: str) -> dict:
    """Parse markdown lesson plan into structured JSON"""
    sections = {
        "learning_objectives": "",
        "materials_required": "",
        "warm_up_activity": "",
        "concept_explanation": "",
        "guided_practice": "",
        "interactive_activity": "",
        "assessment_quiz": "",
        "homework": "",
        "differentiation_strategy": ""
    }
    
    # Split by markdown headers
    lines = markdown_text.split('\n')
    current_section = None
    current_content = []
    
    for line in lines:
        # Check for section headers
        if '## 🎯 LEARNING OBJECTIVES' in line.upper() or 'LEARNING OBJECTIVES' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "learning_objectives"
            current_content = []
        elif '## 📖 EXPLANATION' in line.upper() or 'CONCEPT EXPLANATION' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "concept_explanation"
            current_content = []
        elif '## 🔥 WARM' in line.upper() or 'WARM-UP' in line.upper() or 'WARM UP' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "warm_up_activity"
            current_content = []
        elif '## 🎨 ACTIVITIES' in line.upper() or 'INTERACTIVE ACTIVITY' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "interactive_activity"
            current_content = []
        elif '## 📝 QUIZ' in line.upper() or 'ASSESSMENT' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "assessment_quiz"
            current_content = []
        elif 'DIFFERENTIATION' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "differentiation_strategy"
            current_content = []
        elif 'HOMEWORK' in line.upper() or 'CUSTOMIZATION GUIDE' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "homework"
            current_content = []
        elif 'MATERIALS' in line.upper() or 'RESOURCES NEEDED' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "materials_required"
            current_content = []
        elif 'GUIDED PRACTICE' in line.upper():
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = "guided_practice"
            current_content = []
        elif current_section and line.strip() and not line.startswith('#'):
            current_content.append(line)
    
    # Save last section
    if current_section:
        sections[current_section] = '\n'.join(current_content).strip()
    
    # Fill in missing sections with defaults
    if not sections["materials_required"]:
        sections["materials_required"] = "Whiteboard/Projector, Handouts, Writing materials"
    if not sections["guided_practice"]:
        sections["guided_practice"] = sections["interactive_activity"] if sections["interactive_activity"] else "Practice exercises based on lesson content"
    
    return sections

# Endpoints
@app.get("/")
async def root():
    return {"status": "healthy", "message": "Lesson Plan Architect API is running"}

@app.post("/api/generate-lesson-plan")
async def generate_lesson_plan_endpoint(request: LessonPlanRequest):
    try:
        if not request.topic:
            raise HTTPException(status_code=400, detail="Topic is required")
        
        prompt = build_prompt(request.topic, request.grade, request.style, request.difficulty)
        lesson_plan_markdown = generate_lesson_plan(prompt, request.model_choice)
        
        # Parse markdown to structured JSON
        structured_lesson = parse_lesson_plan(lesson_plan_markdown)
        
        images_base64 = None
        if request.generate_images:
            try:
                images = generate_lesson_images(
                    topic=request.topic,
                    objectives=f"Understanding {request.topic}",
                    grade=request.grade,
                    curriculum=f"Grade {request.grade} curriculum",
                    activities=f"{request.style} approach"
                )
                images_base64 = []
                for img in images:
                    buffered = BytesIO()
                    img.save(buffered, format="PNG")
                    images_base64.append(base64.b64encode(buffered.getvalue()).decode())
            except Exception as e:
                print(f"⚠️ Image generation failed: {e}")
        
        # Return structured response matching React frontend expectations
        return {
            **structured_lesson,
            "images": images_base64,
            "success": True,
            "message": "Lesson plan generated successfully"
        }
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "api_version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
