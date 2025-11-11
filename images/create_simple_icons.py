#!/usr/bin/env python3
"""
Create simple PNG icon placeholders without external dependencies
"""

import struct
import zlib

def create_simple_png(width, height, filename, color_rgb=(102, 126, 234)):
    """
    Create a simple solid-color PNG file
    """
    def png_chunk(chunk_type, data):
        chunk_data = chunk_type + data
        crc = zlib.crc32(chunk_data) & 0xffffffff
        return struct.pack("!I", len(data)) + chunk_data + struct.pack("!I", crc)

    # PNG signature
    png = b'\x89PNG\r\n\x1a\n'

    # IHDR chunk (image header)
    ihdr = struct.pack("!2I5B", width, height, 8, 2, 0, 0, 0)
    png += png_chunk(b'IHDR', ihdr)

    # IDAT chunk (image data)
    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'  # Filter type
        for x in range(width):
            raw_data += struct.pack("!3B", *color_rgb)

    compressed = zlib.compress(raw_data, 9)
    png += png_chunk(b'IDAT', compressed)

    # IEND chunk
    png += png_chunk(b'IEND', b'')

    with open(filename, 'wb') as f:
        f.write(png)

    print(f"Created {filename} ({width}x{height})")

if __name__ == '__main__':
    # Create icons with the extension's theme color
    create_simple_png(16, 16, 'icon-16.png', (102, 126, 234))
    create_simple_png(48, 48, 'icon-48.png', (102, 126, 234))
    create_simple_png(128, 128, 'icon-128.png', (102, 126, 234))

    print("\nSimple placeholder icons created successfully!")
    print("To create better icons, open generate-icons.html in your browser.")
