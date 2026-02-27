# app.py — Streamlit UI

import streamlit as st
from prompts import build_prompt
from generator import generate_lesson_plan, generate_lesson_images
from PIL import Image
import io

st.set_page_config(
    page_title="Lesson Plan Architect",
    page_icon="📚",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# ── Custom CSS ────────────────────────────────────────────────────────────────
st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

html, body, [class*="css"] {
    font-family: 'Inter', sans-serif;
}

/* Background */
.stApp {
    background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
    min-height: 100vh;
}

/* Hide default header */
#MainMenu, footer, header { visibility: hidden; }

/* Hero Section */
.hero {
    text-align: center;
    padding: 3rem 1rem 1.5rem;
}
.hero h1 {
    font-size: 3rem;
    font-weight: 700;
    background: linear-gradient(90deg, #a78bfa, #60a5fa, #34d399);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 0.5rem;
}
.hero p {
    color: #94a3b8;
    font-size: 1.1rem;
    font-weight: 300;
}

/* Cards */
.card {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px;
    padding: 2rem;
    backdrop-filter: blur(10px);
    margin-bottom: 1.5rem;
}

/* Section label */
.section-label {
    color: #a78bfa;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-bottom: 1rem;
}

/* Input fields */
div[data-testid="stTextInput"] input {
    background: rgba(255,255,255,0.07) !important;
    border: 1px solid rgba(167,139,250,0.3) !important;
    border-radius: 10px !important;
    color: white !important;
    font-size: 1rem !important;
    padding: 0.75rem 1rem !important;
}
div[data-testid="stTextInput"] input:focus {
    border-color: #a78bfa !important;
    box-shadow: 0 0 0 3px rgba(167,139,250,0.2) !important;
}

/* Selectbox */
div[data-testid="stSelectbox"] > div > div {
    background: rgba(255,255,255,0.07) !important;
    border: 1px solid rgba(167,139,250,0.3) !important;
    border-radius: 10px !important;
    color: white !important;
}

/* Labels */
label, .stSelectbox label, .stTextInput label {
    color: #cbd5e1 !important;
    font-weight: 500 !important;
    font-size: 0.9rem !important;
}

/* Generate button */
div[data-testid="stButton"] > button {
    background: linear-gradient(135deg, #7c3aed, #4f46e5) !important;
    color: white !important;
    font-weight: 600 !important;
    font-size: 1rem !important;
    border: none !important;
    border-radius: 12px !important;
    padding: 0.75rem 2.5rem !important;
    width: 100% !important;
    transition: all 0.3s ease !important;
    letter-spacing: 0.5px !important;
    box-shadow: 0 4px 20px rgba(124,58,237,0.4) !important;
}
div[data-testid="stButton"] > button:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 8px 30px rgba(124,58,237,0.6) !important;
}

/* Output box */
.output-box {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(96,165,250,0.2);
    border-radius: 16px;
    padding: 2rem;
    color: #e2e8f0;
    line-height: 1.8;
    font-size: 0.95rem;
}
.output-box h1, .output-box h2, .output-box h3 {
    color: #a78bfa;
}

/* Divider */
.divider {
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(167,139,250,0.4), transparent);
    margin: 1.5rem 0;
}

/* Badge */
.badge {
    display: inline-block;
    background: rgba(167,139,250,0.15);
    border: 1px solid rgba(167,139,250,0.3);
    color: #a78bfa;
    border-radius: 20px;
    padding: 0.25rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
    margin: 0.2rem;
}

/* Warning */
div[data-testid="stAlert"] {
    background: rgba(251,191,36,0.1) !important;
    border: 1px solid rgba(251,191,36,0.3) !important;
    border-radius: 10px !important;
    color: #fbbf24 !important;
}

/* Spinner text */
.stSpinner > div { color: #a78bfa !important; }
</style>
""", unsafe_allow_html=True)

# ── Hero ──────────────────────────────────────────────────────────────────────
st.markdown("""
<div class="hero">
    <h1>📚 Lesson Plan Architect</h1>
    <p>AI-powered structured lesson plans — crafted for modern educators</p>
</div>
""", unsafe_allow_html=True)

st.markdown('<div class="divider"></div>', unsafe_allow_html=True)

# ── Layout ────────────────────────────────────────────────────────────────────
left, right = st.columns([1, 1.6], gap="large")

with left:
    st.markdown('<div class="card">', unsafe_allow_html=True)
    st.markdown('<div class="section-label">⚙️ Lesson Configuration</div>', unsafe_allow_html=True)

    # ── Model Switcher ──
    model_choice = st.radio(
        "🤖 AI Model",
        ["Gemini", "Hugging Face"],
        horizontal=True,
        help="Gemini is faster and more accurate. Hugging Face is open-source."
    )
    if model_choice == "Gemini":
        st.markdown('<p style="color:#34d399; font-size:0.8rem;">✅ Using Google Gemini 1.5 Flash</p>', unsafe_allow_html=True)
    else:
        st.markdown('<p style="color:#60a5fa; font-size:0.8rem;">✅ Using Meta Llama 3 via Hugging Face</p>', unsafe_allow_html=True)

    st.markdown('<div class="divider"></div>', unsafe_allow_html=True)

    topic = st.text_input("📌 Topic", placeholder="e.g. Photosynthesis, Algebra, World War II")

    col1, col2 = st.columns(2)
    with col1:
        grade = st.selectbox("🎓 Grade", [str(i) for i in range(1, 13)])
    with col2:
        difficulty = st.selectbox("📊 Difficulty", ["Easy", "Medium", "Hard"])

    style = st.selectbox("🎨 Teaching Style", [
        "Lecture",
        "Inquiry-Based",
        "Project-Based",
        "Flipped Classroom",
        "Collaborative Learning",
        "Socratic Method"
    ])

    st.markdown('<div class="divider"></div>', unsafe_allow_html=True)
    
    # ── Image Generation Toggle ──
    generate_images = st.checkbox(
        "🖼️ Generate Educational Images",
        value=False,
        help="Generate 3 AI-powered educational images using Hugging Face FLUX"
    )
    if generate_images:
        st.markdown('<p style="color:#60a5fa; font-size:0.8rem;">✅ Images will be generated using Hugging Face FLUX.1-schnell</p>', unsafe_allow_html=True)

    st.markdown("<br>", unsafe_allow_html=True)
    generate_btn = st.button("✨ Generate Lesson Plan")
    st.markdown('</div>', unsafe_allow_html=True)

    # Info card
    st.markdown("""
    <div class="card">
        <div class="section-label">ℹ️ What You Get</div>
        <p style="color:#94a3b8; font-size:0.85rem; line-height:1.7; margin-bottom:1rem;">
            A complete <strong style="color:#a78bfa;">40-minute lesson plan</strong> including:
        </p>
        <div style="color:#cbd5e1; font-size:0.82rem; line-height:2;">
            ✅ &nbsp;Learning objectives &amp; curriculum alignment<br>
            ✅ &nbsp;Warm-up activity<br>
            ✅ &nbsp;Structured explanation<br>
            ✅ &nbsp;3 varied activity options<br>
            ✅ &nbsp;Quiz (easy → hard)<br>
            ✅ &nbsp;Differentiation strategies<br>
            ✅ &nbsp;Teacher customization guide<br>
            ✅ &nbsp;<strong style="color:#34d399;">Educational images (optional)</strong>
        </div>
        <div style="margin-top:1rem;">
            <span class="badge">📝 Structured</span>
            <span class="badge">🤖 AI-Powered</span>
            <span class="badge">⚡ Instant</span>
            <span class="badge">🎓 Curriculum-Aligned</span>
        </div>
    </div>
    """, unsafe_allow_html=True)

with right:
    st.markdown('<div class="section-label">📄 Generated Lesson Plan</div>', unsafe_allow_html=True)

    if generate_btn:
        if not topic:
            st.warning("⚠️ Please enter a topic before generating.")
        else:
            with st.spinner("🧠 Crafting your lesson plan..."):
                prompt = build_prompt(topic, grade, style, difficulty)
                result = generate_lesson_plan(prompt, model_choice)

            st.markdown(f"""
            <div style="margin-bottom:1rem;">
                <span class="badge">📌 {topic}</span>
                <span class="badge">🎓 Grade {grade}</span>
                <span class="badge">📊 {difficulty}</span>
                <span class="badge">🎨 {style}</span>
            </div>
            """, unsafe_allow_html=True)

            st.markdown(f'<div class="output-box">{result}</div>', unsafe_allow_html=True)

            st.success("✅ Lesson plan generated successfully!")

            # ── Generate Images if enabled ──
            if generate_images:
                st.markdown('<div class="divider"></div>', unsafe_allow_html=True)
                st.markdown('<div class="section-label">🖼️ Educational Images</div>', unsafe_allow_html=True)
                
                try:
                    with st.spinner("🎨 Generating educational images..."):
                        # Extract objectives from result for better image prompts
                        objectives = f"Understanding {topic}"
                        curriculum = f"Grade {grade} curriculum standards"
                        activities = f"{style} teaching approach"
                        
                        images = generate_lesson_images(
                            topic=topic,
                            objectives=objectives,
                            grade=grade,
                            curriculum=curriculum,
                            activities=activities,
                            model_choice="Hugging Face"  # Always use Hugging Face for images
                        )
                        
                        if images:
                            st.markdown(f"""
                            <p style="color:#94a3b8; font-size:0.9rem; margin-bottom:1rem;">
                                Generated {len(images)} educational images for <strong style="color:#a78bfa;">{topic}</strong>
                            </p>
                            """, unsafe_allow_html=True)
                            
                            # Display images in a grid
                            cols = st.columns(3)
                            for idx, img in enumerate(images):
                                with cols[idx % 3]:
                                    st.image(img, caption=f"Image {idx+1}: {topic}", width="stretch")
                            
                            st.success("✅ Educational images generated successfully!")
                        else:
                            st.info("ℹ️ Image generation is currently unavailable. Please try again later.")
                            
                except Exception as e:
                    st.error(f"⚠️ Image generation failed: {str(e)}")
                    st.info("💡 Tip: Images are generated using Hugging Face FLUX. Make sure your HF_API_KEY is valid.")
    else:
        st.markdown("""
        <div class="output-box" style="text-align:center; padding:4rem 2rem;">
            <div style="font-size:3rem; margin-bottom:1rem;">📋</div>
            <p style="color:#64748b; font-size:1rem;">
                Your generated lesson plan will appear here.<br>
                Fill in the details on the left and click <strong style="color:#a78bfa;">Generate</strong>.
            </p>
        </div>
        """, unsafe_allow_html=True)

# ── Footer ────────────────────────────────────────────────────────────────────
st.markdown('<div class="divider"></div>', unsafe_allow_html=True)
st.markdown("""
<p style="text-align:center; color:#475569; font-size:0.8rem;">
    Built with ❤️ using Streamlit · Powered by Hugging Face AI
</p>
""", unsafe_allow_html=True)
