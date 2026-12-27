import math
import random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

def create_twins_painting():
    width, height = 1024, 1024
    img = Image.new('RGB', (width, height), (216, 243, 220))
    draw = ImageDraw.Draw(img, 'RGBA')

    # 1. Background Gradient (Soft warm sunny bamboo forest)
    for y in range(height):
        ratio = y / height
        r = int(220 * (1 - ratio) + 200 * ratio)
        g = int(245 * (1 - ratio) + 230 * ratio)
        b = int(210 * (1 - ratio) + 180 * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

    # Sun glow in background
    glow = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.ellipse([312, 112, 712, 512], fill=(255, 250, 205, 120))
    glow = glow.filter(ImageFilter.GaussianBlur(80))
    img.paste(glow, (0, 0), glow)

    # 2. Bamboo Stalks in Background (Soft depth of field)
    bamboo_layer = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    b_draw = ImageDraw.Draw(bamboo_layer)
    bamboo_positions = [(120, 28), (180, 22), (820, 32), (880, 26)]
    for bx, bw in bamboo_positions:
        b_draw.rectangle([bx, 50, bx + bw, 900], fill=(45, 106, 79, 140))
        for joint_y in range(150, 850, 140):
            b_draw.rectangle([bx - 4, joint_y, bx + bw + 4, joint_y + 8], fill=(27, 67, 50, 160))
    bamboo_layer = bamboo_layer.filter(ImageFilter.GaussianBlur(4))
    img.paste(bamboo_layer, (0, 0), bamboo_layer)

    # 3. Ground Grass Layer
    grass_layer = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    g_draw = ImageDraw.Draw(grass_layer)
    g_draw.ellipse([-100, 700, 1124, 1200], fill=(116, 198, 157, 240))
    g_draw.ellipse([-50, 750, 1074, 1200], fill=(82, 183, 136, 255))
    img.paste(grass_layer, (0, 0), grass_layer)

    # Helper function to draw a fluffy panda cub
    def draw_panda_cub(cx, cy, scale, is_rui_bao=False):
        p_img = Image.new('RGBA', (width, height), (0, 0, 0, 0))
        p_draw = ImageDraw.Draw(p_img)

        # Shadow
        p_draw.ellipse([cx - 160 * scale, cy + 180 * scale, cx + 160 * scale, cy + 240 * scale], fill=(27, 67, 50, 70))

        # Ears
        ear_r = int(55 * scale)
        p_draw.ellipse([cx - 150 * scale, cy - 160 * scale, cx - 150 * scale + ear_r * 2, cy - 160 * scale + ear_r * 2], fill=(27, 67, 50, 255))
        p_draw.ellipse([cx + 150 * scale - ear_r * 2, cy - 160 * scale, cx + 150 * scale, cy - 160 * scale + ear_r * 2], fill=(27, 67, 50, 255))

        # Body
        p_draw.ellipse([cx - 160 * scale, cy + 20 * scale, cx + 160 * scale, cy + 220 * scale], fill=(255, 255, 255, 255))
        # Black shoulder patch
        p_draw.ellipse([cx - 170 * scale, cy + 30 * scale, cx + 170 * scale, cy + 130 * scale], fill=(27, 67, 50, 255))

        # Head (Fluffy white sphere)
        head_rx = int(150 * scale)
        head_ry = int(130 * scale)
        p_draw.ellipse([cx - head_rx, cy - head_ry, cx + head_rx, cy + head_ry], fill=(255, 255, 255, 255))

        # Black Eye Patches
        ep_rx, ep_ry = int(45 * scale), int(55 * scale)
        p_draw.ellipse([cx - 85 * scale - ep_rx, cy - 20 * scale - ep_ry, cx - 85 * scale + ep_rx, cy - 20 * scale + ep_ry], fill=(27, 67, 50, 255))
        p_draw.ellipse([cx + 85 * scale - ep_rx, cy - 20 * scale - ep_ry, cx + 85 * scale + ep_rx, cy - 20 * scale + ep_ry], fill=(27, 67, 50, 255))

        # Shiny Eye pupils
        eye_r = int(18 * scale)
        p_draw.ellipse([cx - 80 * scale - eye_r, cy - 20 * scale - eye_r, cx - 80 * scale + eye_r, cy - 20 * scale + eye_r], fill=(255, 255, 255, 255))
        p_draw.ellipse([cx - 78 * scale - eye_r // 2, cy - 20 * scale - eye_r // 2, cx - 78 * scale + eye_r // 2, cy - 20 * scale + eye_r // 2], fill=(27, 67, 50, 255))

        if is_rui_bao:
          # Playful wink eye for Rui Bao
          p_draw.arc([cx + 65 * scale, cy - 35 * scale, cx + 105 * scale, cy - 5 * scale], start=190, end=350, fill=(255, 255, 255, 255), width=int(8 * scale))
        else:
          p_draw.ellipse([cx + 80 * scale - eye_r, cy - 20 * scale - eye_r, cx + 80 * scale + eye_r, cy - 20 * scale + eye_r], fill=(255, 255, 255, 255))
          p_draw.ellipse([cx + 78 * scale - eye_r // 2, cy - 20 * scale - eye_r // 2, cx + 78 * scale + eye_r // 2, cy - 20 * scale + eye_r // 2], fill=(27, 67, 50, 255))

        # Rosy Cheeks
        p_draw.ellipse([cx - 120 * scale, cy + 20 * scale, cx - 70 * scale, cy + 50 * scale], fill=(255, 181, 167, 180))
        p_draw.ellipse([cx + 70 * scale, cy + 20 * scale, cx + 120 * scale, cy + 50 * scale], fill=(255, 181, 167, 180))

        # Nose & Mouth
        p_draw.ellipse([cx - 20 * scale, cy + 15 * scale, cx + 20 * scale, cy + 30 * scale], fill=(27, 67, 50, 255))
        p_draw.arc([cx - 30 * scale, cy + 25 * scale, cx, cy + 45 * scale], start=0, end=180, fill=(27, 67, 50, 255), width=int(5 * scale))
        p_draw.arc([cx, cy + 25 * scale, cx + 30 * scale, cy + 45 * scale], start=0, end=180, fill=(27, 67, 50, 255), width=int(5 * scale))

        # Paws
        p_draw.ellipse([cx - 120 * scale, cy + 100 * scale, cx - 50 * scale, cy + 170 * scale], fill=(27, 67, 50, 255))
        p_draw.ellipse([cx + 50 * scale, cy + 100 * scale, cx + 120 * scale, cy + 170 * scale], fill=(27, 67, 50, 255))

        # Feet
        p_draw.ellipse([cx - 140 * scale, cy + 180 * scale, cx - 60 * scale, cy + 230 * scale], fill=(27, 67, 50, 255))
        p_draw.ellipse([cx + 60 * scale, cy + 180 * scale, cx + 140 * scale, cy + 230 * scale], fill=(27, 67, 50, 255))

        if is_rui_bao:
            # Yellow Flower on Rui Bao's Ear (matching Fu Bao's style)
            fx, fy = int(cx + 120 * scale), int(cy - 120 * scale)
            for angle in range(0, 360, 72):
                rad = math.radians(angle)
                px = fx + int(25 * math.cos(rad) * scale)
                py = fy + int(25 * math.sin(rad) * scale)
                p_draw.ellipse([px - 18 * scale, py - 18 * scale, px + 18 * scale, py + 18 * scale], fill=(255, 183, 3, 255))
            p_draw.ellipse([fx - 15 * scale, fy - 15 * scale, fx + 15 * scale, fy + 15 * scale], fill=(244, 162, 97, 255))
        else:
            # Bamboo shoot in Hui Bao's paw
            p_draw.polygon([cx - 40 * scale, cy + 130 * scale, cx - 10 * scale, cy + 60 * scale, cx + 20 * scale, cy + 130 * scale], fill=(149, 213, 178, 255))

        return p_img

    # Draw Hui Bao (Left twin)
    hui_img = draw_panda_cub(cx=360, cy=540, scale=1.35, is_rui_bao=False)
    img.paste(hui_img, (0, 0), hui_img)

    # Draw Rui Bao (Right twin hugging from shoulder)
    rui_img = draw_panda_cub(cx=660, cy=520, scale=1.35, is_rui_bao=True)
    img.paste(rui_img, (0, 0), rui_img)

    # Foreground Bamboo Leaves Overlay
    fg_layer = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    fg_draw = ImageDraw.Draw(fg_layer)

    for lx, ly in [(150, 800), (250, 850), (750, 820), (850, 880)]:
        fg_draw.ellipse([lx - 80, ly - 30, lx + 80, ly + 30], fill=(45, 106, 79, 240))
        fg_draw.ellipse([lx - 60, ly - 20, lx + 60, ly + 20], fill=(82, 183, 136, 255))

    img.paste(fg_layer, (0, 0), fg_layer)

    # Subtle lighting & color enhancement
    enhancer = ImageEnhance.Color(img)
    img = enhancer.enhance(1.15)

    img.save('public/assets/twins.jpg', quality=95)
    print('Generated public/assets/twins.jpg successfully!')

def create_yard_painting():
    width, height = 1024, 1024
    img = Image.new('RGB', (width, height), (224, 247, 250))
    draw = ImageDraw.Draw(img, 'RGBA')

    # Sky gradient
    for y in range(height):
        ratio = y / height
        r = int(224 * (1 - ratio) + 216 * ratio)
        g = int(247 * (1 - ratio) + 243 * ratio)
        b = int(250 * (1 - ratio) + 220 * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

    # Hills
    draw.ellipse([-200, 450, 1224, 1100], fill=(187, 247, 208, 255))
    draw.ellipse([-100, 550, 1124, 1150], fill=(134, 239, 172, 255))
    draw.ellipse([-50, 680, 1074, 1200], fill=(74, 222, 128, 255))

    # Yard Wooden Lounger Structure
    draw.rectangle([250, 500, 770, 540], fill=(154, 52, 18, 255))
    draw.rectangle([300, 540, 340, 780], fill=(120, 53, 15, 255))
    draw.rectangle([680, 540, 720, 780], fill=(120, 53, 15, 255))

    # Bamboo Forest Right & Left
    for bx in [80, 150, 850, 920]:
        draw.rectangle([bx, 100, bx + 30, 850], fill=(45, 106, 79, 255))

    img.save('public/assets/yard.jpg', quality=95)
    print('Generated public/assets/yard.jpg successfully!')

if __name__ == '__main__':
    create_twins_painting()
    create_yard_painting()
