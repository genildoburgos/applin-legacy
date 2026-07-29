#!/usr/bin/env python3
import os
import re
import urllib.request
import urllib.parse
import json
from PIL import Image

# API Keys
PEXELS_API_KEY = "f0Csfr1Ula4bEs0vm3d4re7vfZGlsFa1zXwU4Vzgka3ZhUKExLTmtprl"
PIXABAY_API_KEY = "32004574-7b0aa0b4c80fbe27b035f66a5"

# Directories
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOG_CONTENT_DIR = os.path.join(PROJECT_ROOT, "src", "content", "blog")
PUBLIC_IMAGES_DIR = os.path.join(PROJECT_ROOT, "public", "images", "blog", "articles")

# Query mappings to ensure relevant professional business/office photos
KEYWORD_MAPPINGS = {
    "administrative-assistant-resume": "administrative assistant office",
    "ai-resume-writing": "artificial intelligence computer",
    "ats-resume-basics": "resume document review",
    "career-change-resume": "career change path",
    "career-gap-resume": "workplace career gap",
    "driver-resume": "truck delivery driver",
    "electrician-resume": "electrician working wires",
    "english-resume": "english business document",
    "first-job-resume": "student graduate interview",
    "general-services-resume": "janitor cleaning office",
    "gupy-resume-screening": "online job application screen",
    "informal-work-resume": "handyman freelancer working",
    "internship-resume": "intern student working desk",
    "junior-developer-resume": "programmer coding developer software",
    "long-experience-resume": "business meeting strategy leader",
    "older-worker-resume": "senior businessman working",
    "return-to-work-resume": "businesswoman back to office",
    "self-employed-resume": "creative freelancer home office",
    "simple-professional-resume": "minimalist business resume"
}

def fetch_from_pexels(query):
    print(f"Searching Pexels for: '{query}'")
    url = f"https://api.pexels.com/v1/search?query={urllib.parse.quote(query)}&per_page=5"
    req = urllib.request.Request(url)
    req.add_header("Authorization", PEXELS_API_KEY)
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            if data.get("photos"):
                photo = data["photos"][0]
                # Try large2x first, then original
                img_url = photo["src"].get("large2x") or photo["src"].get("original")
                alt_text = photo.get("alt", query)
                return img_url, alt_text
    except Exception as e:
        print(f"Pexels search failed for '{query}': {e}")
    return None, None

def fetch_from_pixabay(query):
    print(f"Searching Pixabay for: '{query}'")
    url = f"https://pixabay.com/api/?key={PIXABAY_API_KEY}&q={urllib.parse.quote(query)}&image_type=photo&per_page=3"
    try:
        with urllib.request.urlopen(url) as response:
            data = json.loads(response.read().decode())
            if data.get("hits"):
                hit = data["hits"][0]
                img_url = hit.get("largeImageURL") or hit.get("webformatURL")
                alt_text = hit.get("tags", query)
                return img_url, alt_text
    except Exception as e:
        print(f"Pixabay search failed for '{query}': {e}")
    return None, None

def download_image(url):
    print(f"Downloading from: {url}")
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as response:
            return response.read()
    except Exception as e:
        print(f"Failed to download image: {e}")
        return None

def crop_and_resize(img_path, output_path, target_width, target_height):
    with Image.open(img_path) as img:
        # Convert grayscale or RGBA to RGB
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        orig_width, orig_height = img.size
        
        # Calculate scaling factor
        scale_x = target_width / orig_width
        scale_y = target_height / orig_height
        scale = max(scale_x, scale_y)
        
        new_width = int(round(orig_width * scale))
        new_height = int(round(orig_height * scale))
        
        # Resize first to fit dimensions
        resized_img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
        
        # Crop centered
        left = (new_width - target_width) / 2
        top = (new_height - target_height) / 2
        right = left + target_width
        bottom = top + target_height
        
        cropped_img = resized_img.crop((int(left), int(top), int(right), int(bottom)))
        
        # Save as WebP
        cropped_img.save(output_path, "WEBP", quality=85)
        print(f"Saved optimized image to {output_path} ({target_width}x{target_height})")

def process_article(article_id):
    query = KEYWORD_MAPPINGS.get(article_id, article_id.replace("-", " "))
    
    # Try Pexels first, then Pixabay
    img_url, alt_text = fetch_from_pexels(query)
    if not img_url:
        img_url, alt_text = fetch_from_pixabay(query)
        
    if not img_url:
        print(f"Could not find any images for: {article_id}")
        return
        
    img_data = download_image(img_url)
    if not img_data:
        return
        
    # Write to a temp file
    temp_filename = f"temp_{article_id}.jpg"
    with open(temp_filename, "wb") as f:
        f.write(img_data)
        
    # Target directory
    dest_dir = os.path.join(PUBLIC_IMAGES_DIR, article_id)
    os.makedirs(dest_dir, exist_ok=True)
    
    # Output filepaths
    horizontal_path = os.path.join(dest_dir, "cover-horizontal.webp")
    square_path = os.path.join(dest_dir, "cover-square.webp")
    
    try:
        # Crop and resize to 1200x630
        crop_and_resize(temp_filename, horizontal_path, 1200, 630)
        # Crop and resize to 1080x1080
        crop_and_resize(temp_filename, square_path, 1080, 1080)
    except Exception as e:
        print(f"Error processing images for {article_id}: {e}")
    finally:
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

def main():
    print("Starting Blog Image Downloader...")
    
    # List all subfolders in src/content/blog
    articles = []
    for entry in os.scandir(BLOG_CONTENT_DIR):
        if entry.is_dir() and os.path.exists(os.path.join(entry.path, "manifest.ts")):
            articles.append(entry.name)
            
    print(f"Found {len(articles)} blog articles to process.")
    
    for article in sorted(articles):
        print(f"\n--- Processing: {article} ---")
        process_article(article)
        
    print("\nImage processing completed successfully.")

if __name__ == "__main__":
    main()
