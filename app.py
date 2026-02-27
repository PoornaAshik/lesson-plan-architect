# app.py — Streamlit UI

import streamlit as st
from prompts import build_prompt
from generator import generate_lesson_plan

st.set_page_config(page_title="Lesson Plan Architect", page_icon="📚")
st.title("📚 Teacher's Lesson Plan Architect")

topic = st.text_input("Topic", placeholder="e.g. Photosynthesis")
grade = st.selectbox("Grade", [str(i) for i in range(1, 13)])
style = st.selectbox("Teaching Style", ["Lecture", "Inquiry-Based", "Project-Based", "Flipped Classroom"])
difficulty = st.selectbox("Difficulty", ["Easy", "Medium", "Hard"])

if st.button("Generate Lesson Plan"):
    if not topic:
        st.warning("Please enter a topic.")
    else:
        with st.spinner("Generating..."):
            prompt = build_prompt(topic, grade, style, difficulty)
            result = generate_lesson_plan(prompt)
            st.markdown(result)
