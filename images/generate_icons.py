#!/usr/bin/env python3
"""
Generate PNG icons for the Website Verifier Chrome extension
"""

try:
    from PIL import Image, ImageDraw
    PIL_AVAILABLE = True
except ImportError:
    PIL_AVAILABLE = False
    print("PIL/Pillow not available. Creating simple placeholder icons...")

def create_icon_with_pil(size, filename):
    """Create icon using PIL"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Draw gradient-like background (simplified)
    for y in range(size):
        r = int(102 + (118 - 102) * y / size)
        g = int(126 + (75 - 126) * y / size)
        b = int(234 + (162 - 234) * y / size)
        color = (r, g, b, 255)
        draw.line([(0, y), (size, y)], fill=color)

    # Draw shield shape (simplified)
    scale = size / 128.0
    shield_points = [
        (int(64 * scale), int(25 * scale)),
        (int(40 * scale), int(35 * scale)),
        (int(40 * scale), int(70 * scale)),
        (int(64 * scale), int(103 * scale)),
        (int(88 * scale), int(70 * scale)),
        (int(88 * scale), int(35 * scale)),
    ]
    draw.polygon(shield_points, fill=(255, 255, 255, 230))

    # Draw checkmark
    check_points = [
        (int(56 * scale), int(65 * scale)),
        (int(61 * scale), int(70 * scale)),
        (int(75 * scale), int(52 * scale)),
    ]
    draw.line(check_points, fill=(255, 255, 255, 255), width=max(1, int(4 * scale)))

    img.save(filename, 'PNG')
    print(f"Created {filename}")

def create_simple_icon(size, filename):
    """Create a simple colored square as placeholder"""
    # Create a simple PNG file with basic colors
    img = Image.new('RGB', (size, size), (102, 126, 234))
    draw = ImageDraw.Draw(img)

    # Draw a simple shield/checkmark representation
    # White rectangle in center
    margin = size // 4
    draw.rectangle(
        [margin, margin, size - margin, size - margin],
        fill=(255, 255, 255)
    )

    # Draw checkmark
    center = size // 2
    draw.line(
        [(center - size//8, center), (center - size//16, center + size//8)],
        fill=(102, 126, 234),
        width=max(1, size // 16)
    )
    draw.line(
        [(center - size//16, center + size//8), (center + size//6, center - size//6)],
        fill=(102, 126, 234),
        width=max(1, size // 16)
    )

    img.save(filename, 'PNG')
    print(f"Created {filename}")

def main():
    sizes = [
        (16, 'icon-16.png'),
        (48, 'icon-48.png'),
        (128, 'icon-128.png')
    ]

    if PIL_AVAILABLE:
        for size, filename in sizes:
            create_icon_with_pil(size, filename)
    else:
        print("PIL not available. Install with: pip install Pillow")
        print("Or use the generate-icons.html file in a browser to create icons manually.")
        # Try to create very basic icons anyway
        try:
            from PIL import Image, ImageDraw
            for size, filename in sizes:
                create_simple_icon(size, filename)
        except:
            print("Cannot create icons automatically. Please use generate-icons.html")

if __name__ == '__main__':
    main()
