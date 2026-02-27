# prompts.py — Builds the structured lesson plan prompt

def build_prompt(topic, grade, style, difficulty):
    return f"""
You are an expert teacher. Create a structured 40-minute lesson plan for the following:

- Topic: {topic}
- Grade: {grade}
- Teaching Style: {style}
- Difficulty: {difficulty}

Your response MUST follow this exact structure:

1. OBJECTIVES
   - List 2-3 clear learning objectives.

2. WARM-UP (5 minutes)
   - A short activity or question to engage students.

3. EXPLANATION (15 minutes)
   - Clear explanation of the topic with examples.

4. ACTIVITY (10 minutes)
   - A hands-on or group activity related to the topic.

5. QUIZ (5 minutes)
   - 3 short questions to assess understanding.

6. DIFFERENTIATION
   - How to support struggling students.
   - How to challenge advanced students.

Keep the language appropriate for Grade {grade} students.
"""
