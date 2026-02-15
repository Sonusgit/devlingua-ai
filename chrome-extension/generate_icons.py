#!/usr/bin/env python3
"""
Simple Icon Generator for DevLingua AI Chrome Extension
Creates basic placeholder icons if PIL/Pillow is available
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    PIL_AVAILABLE = True
except ImportError:
    PIL_AVAILABLE = False
    print("⚠️  Pillow not installed. Install with: pip install Pillow")

import os

def create_simple_icon(size, output_path):
    """Create a simple colored icon with text"""
    if not PIL_AVAILABLE:
        print(f"❌ Cannot create {output_path} - Pillow not installed")
        return False
    
    # Create image with gradient-like background
    img = Image.new('RGB', (size, size), color='#0f172a')
    draw = ImageDraw.Draw(img)
    
    # Draw circles for brain icon effect
    center = size // 2
    
    # Outer circle (green)
    draw.ellipse(
        [size*0.2, size*0.2, size*0.8, size*0.8],
        fill='#00ff88',
        outline='#00d4ff',
        width=max(1, size//16)
    )
    
    # Inner circle (darker)
    draw.ellipse(
        [size*0.35, size*0.35, size*0.65, size*0.65],
        fill='#0f172a',
        outline='#00ff88',
        width=max(1, size//20)
    )
    
    # Try to add text
    try:
        # Try to use a font
        try:
            font = ImageFont.truetype("arial.ttf", size//4)
        except:
            font = ImageFont.load_default()
        
        text = "AI"
        # Get text size
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        
        # Center text
        x = (size - text_width) // 2
        y = (size - text_height) // 2
        
        draw.text((x, y), text, fill='#00ff88', font=font)
    except:
        pass  # Skip text if font issues
    
    # Save
    img.save(output_path, 'PNG')
    print(f"✅ Created: {output_path}")
    return True

def main():
    print("🎨 DevLingua AI Icon Generator")
    print("=" * 50)
    
    # Get script directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    if not PIL_AVAILABLE:
        print("\n📦 To generate icons, install Pillow:")
        print("   pip install Pillow")
        print("\n💡 Or manually create icons:")
        print("   1. Use any image (square)")
        print("   2. Resize to 128x128, 48x48, 16x16")
        print("   3. Save as PNG")
        print("   4. Name: icon16.png, icon48.png, icon128.png")
        return
    
    # Create icons
    sizes = [16, 48, 128]
    success_count = 0
    
    for size in sizes:
        output_path = os.path.join(script_dir, f'icon{size}.png')
        if create_simple_icon(size, output_path):
            success_count += 1
    
    print("=" * 50)
    print(f"✅ Created {success_count}/{len(sizes)} icons")
    
    if success_count == len(sizes):
        print("\n🎉 All icons created successfully!")
        print("📁 Location:", script_dir)
        print("\n🔄 Next steps:")
        print("   1. Reload extension in chrome://extensions/")
        print("   2. Icons should now appear!")
    else:
        print("\n⚠️  Some icons failed to create")

if __name__ == "__main__":
    main()