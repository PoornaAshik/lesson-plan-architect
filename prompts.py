# prompts.py — Builds the structured lesson plan prompt

def build_prompt(topic, grade, style, difficulty):
    return f"""
You are an expert teacher and curriculum designer. Create a complete structured 40-minute lesson plan:

- Topic: {topic}
- Grade: {grade}
- Teaching Style: {style}
- Difficulty: {difficulty}

Your response MUST follow this EXACT structure with ALL sections:

## 🎯 LEARNING OBJECTIVES
- List 3 clear, measurable learning objectives using action verbs (e.g., "Students will be able to...")
- Align objectives with standard curriculum expectations for Grade {grade}

## 🔥 WARM-UP (5 minutes)
- One engaging question or short activity to activate prior knowledge
- Explain how it connects to the topic

## 📖 EXPLANATION (15 minutes)
- Clear, structured explanation of {topic} with 2-3 real-world examples
- Key vocabulary or concepts to introduce
- Teaching method: {style}

## 🎨 ACTIVITIES (10 minutes) — Provide 3 VARIED activity options:
- Activity 1 (Individual): A solo task for independent learners
- Activity 2 (Group): A collaborative exercise for teamwork
- Activity 3 (Creative): A hands-on or project-based task

## 📝 QUIZ (5 minutes) — 3 questions of varying difficulty:
- Easy: A basic recall question
- Medium: A comprehension or application question
- Hard: A critical thinking or analysis question

## 🌍 CURRICULUM ALIGNMENT
- National/standard curriculum reference this lesson supports
- Subject area and learning domain
- Skills developed: (e.g., critical thinking, problem solving, communication)

## 🤝 DIFFERENTIATION STRATEGIES
- For struggling students: 2 specific support strategies
- For advanced students: 2 specific extension/challenge strategies
- For English language learners: 1 strategy

## 📋 TEACHER CUSTOMIZATION GUIDE
- How to adjust this plan for shorter (30 min) or longer (60 min) sessions
- Suggested homework or follow-up activity
- Materials/resources needed

Keep all language appropriate for Grade {grade} students. Be specific and practical.
"""

def build_image_prompt(topic, objectives, grade, curriculum, activities):
    return f"""
Generate a set of educational images to complement a 40-minute lesson plan. The images should align with the following lesson plan details:

**Lesson Topic:** {topic}

**Learning Objectives:** {objectives}

**Target Audience:** Grade {grade} students

**Curriculum Alignment:** {curriculum}

**Activity Variety:** {activities}

**Image Requirements:**
- Number of Images: 3-5 images
- Style: Clear, colorful, and age-appropriate illustrations suitable for Grade {grade}
- Content: Include diagrams, labeled visuals, and real-world examples
- Format: High resolution educational illustrations

**Instructions:**
1. Create diagrams that visually explain the key concepts of {topic}
2. Include arrows and labels to show processes or relationships clearly
3. Use vibrant colors and clean design appropriate for the grade level
4. Make images that can be used during the lesson to enhance understanding

**Output:** Generate educational illustration for: {topic}
"""
