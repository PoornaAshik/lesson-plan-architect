# 📚 Teacher's Lesson Plan Architect

An AI-powered tool that generates structured 40-minute lesson plans for teachers.

## Project Structure

```
lesson-plan-agent/
├── app.py              # Streamlit UI
├── generator.py        # OpenAI API call
├── prompts.py          # Prompt builder
├── requirements.txt    # Dependencies
├── .env                # API key (never commit this)
└── .gitignore
```

## Setup

1. Clone the repo:
   ```bash
   git clone <your-repo-url>
   cd lesson-plan-agent
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Add your OpenAI API key to `.env`:
   ```
   OPENAI_API_KEY=your_key_here
   ```

4. Run the app:
   ```bash
   streamlit run app.py
   ```

## Features
- Topic input
- Grade dropdown (1–12)
- Teaching style selector
- Difficulty selector
- Structured lesson plan output
- PDF export *(coming soon)*
