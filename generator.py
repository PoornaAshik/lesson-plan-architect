# generator.py — Supports Gemini and Hugging Face models

import os
from dotenv import load_dotenv

load_dotenv()

def generate_with_gemini(prompt):
    from google import genai
    from dotenv import load_dotenv
    load_dotenv(override=True)  # Force reload .env every time
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise Exception("GEMINI_API_KEY not found. Check your .env file.")
    print(f"🔑 Using Gemini key: {api_key[:10]}...")  # Show first 10 chars for debug
    client = genai.Client(api_key=api_key)
    models = [
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-2.0-flash-lite",
        "gemini-flash-latest",
    ]
    last_error = None
    for model_name in models:
        try:
            print(f"🤖 Trying model: {model_name}")
            response = client.models.generate_content(
                model=model_name,
                contents=prompt
            )
            print(f"✅ Success with: {model_name}")
            return response.text
        except Exception as e:
            print(f"❌ {model_name} failed: {str(e)[:100]}")
            last_error = e
            continue
    raise Exception(f"All Gemini models failed.\n{last_error}")

def generate_with_huggingface(prompt):
    from huggingface_hub import InferenceClient
    api_key = os.getenv("HF_API_KEY")
    if not api_key:
        raise Exception("HF_API_KEY not found. Check your .env file.")
    client = InferenceClient(api_key=api_key)
    completion = client.chat.completions.create(
        model="meta-llama/Meta-Llama-3-8B-Instruct",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1024,
    )
    return completion.choices[0].message.content

def generate_lesson_plan(prompt, model_choice="Gemini"):
    if model_choice == "Gemini":
        try:
            return generate_with_gemini(prompt)
        except Exception as e:
            # Auto-fallback to Hugging Face if Gemini quota exceeded
            if "RESOURCE_EXHAUSTED" in str(e) or "quota" in str(e).lower():
                print("⚠️ Gemini quota exceeded. Falling back to Hugging Face...")
                return "⚠️ **Gemini quota exceeded.** Please switch to **Hugging Face** using the model selector, or wait and try again later.\n\n" + \
                       "**Tip:** The free tier resets daily. You can also use the Hugging Face model in the meantime."
            raise e
    else:
        return generate_with_huggingface(prompt)

def generate_images_with_huggingface(topic, objectives, grade, curriculum, activities):
    """Generate educational images using Hugging Face Stable Diffusion"""
    from huggingface_hub import InferenceClient
    from prompts import build_image_prompt
    
    api_key = os.getenv("HF_API_KEY")
    if not api_key:
        raise Exception("HF_API_KEY not found. Check your .env file.")
    
    # Build the image prompt
    image_prompt = build_image_prompt(topic, objectives, grade, curriculum, activities)
    
    # Simplify prompt for image generation
    simplified_prompt = f"Educational illustration for Grade {grade}: {topic}. Clear, colorful, labeled diagram suitable for students. Professional educational style."
    
    print(f"🎨 Generating images with prompt: {simplified_prompt[:100]}...")
    
    # List of free, publicly available image generation models
    models = [
        "black-forest-labs/FLUX.1-schnell",  # Fast, high-quality
        "stabilityai/stable-diffusion-xl-base-1.0",  # SDXL
        "runwayml/stable-diffusion-v1-5",  # SD 1.5
        "CompVis/stable-diffusion-v1-4",  # SD 1.4
    ]
    
    try:
        client = InferenceClient(api_key=api_key)
        images = []
        
        # Try each model until one works
        for model in models:
            try:
                print(f"🖼️ Trying model: {model}")
                for i in range(3):  # Generate 3 images
                    print(f"🖼️ Generating image {i+1}/3...")
                    image = client.text_to_image(
                        prompt=simplified_prompt,
                        model=model
                    )
                    images.append(image)
                print(f"✅ Successfully generated {len(images)} images with {model}")
                return images
            except Exception as model_error:
                print(f"⚠️ Model {model} failed: {str(model_error)[:100]}")
                continue
        
        # If all models fail, raise error
        raise Exception("All image generation models failed. Please check your HF API key or try again later.")
        
    except Exception as e:
        print(f"❌ Image generation failed: {str(e)[:200]}")
        raise e

def generate_lesson_images(topic, objectives, grade, curriculum, activities, model_choice="Hugging Face"):
    """Main function to generate lesson plan images using Hugging Face"""
    print("🎨 Generating images with Hugging Face...")
    return generate_images_with_huggingface(topic, objectives, grade, curriculum, activities)
