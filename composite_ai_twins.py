from PIL import Image, ImageFilter, ImageEnhance, ImageOps

def create_ai_twins():
    # Load original AI generated hero images
    fubao = Image.open('public/assets/fubao.jpg').convert('RGBA')
    aibao = Image.open('public/assets/aibao.jpg').convert('RGBA')

    width, height = 1024, 1024

    # Use aibao's beautiful bamboo forest as base background
    bg = aibao.copy()

    # Create a soft blur background layer
    bg_blur = bg.filter(ImageFilter.GaussianBlur(12))

    # Crop panda figure from fubao.jpg (center area: 150 to 900)
    # Fu Bao panda is centered around (512, 512)
    panda_crop = fubao.crop((120, 140, 904, 924)) # size 784x784

    # Create smooth radial alpha mask for seamless blending
    mask = Image.new('L', panda_crop.size, 0)
    for x in range(mask.width):
        for y in range(mask.height):
            # Calculate distance from center
            dx = (x - mask.width / 2) / (mask.width / 2)
            dy = (y - mask.height / 2) / (mask.height / 2)
            dist = (dx**2 + dy**2)**0.5
            if dist < 0.65:
                val = 255
            elif dist < 0.95:
                val = int(255 * (1 - (dist - 0.65) / 0.3))
            else:
                val = 0
            mask.putpixel((x, y), val)

    mask = mask.filter(ImageFilter.GaussianBlur(8))
    panda_crop.putalpha(mask)

    # 1. Left Twin Cub (Hui Bao - 輝寶)
    left_twin = panda_crop.resize((620, 620), Image.Resampling.LANCZOS)
    # Position left twin
    bg_blur.paste(left_twin, (60, 320), left_twin)

    # 2. Right Twin Cub (Rui Bao - 睿寶)
    right_twin = panda_crop.resize((640, 640), Image.Resampling.LANCZOS)
    # Slightly alter tint / contrast for right twin so they look like two individuals
    right_twin_flipped = ImageOps.mirror(right_twin)

    # Position right twin cuddling next to left twin
    bg_blur.paste(right_twin_flipped, (360, 280), right_twin_flipped)

    # Blend top foreground elements from fubao.jpg (bamboo leaves in front)
    fg_leaves = fubao.crop((50, 750, 974, 1024))
    fg_mask = Image.new('L', fg_leaves.size, 200)
    fg_leaves.putalpha(fg_mask)
    bg_blur.paste(fg_leaves, (25, 750), fg_leaves)

    # Color enhance to match exact fubao style
    final_img = bg_blur.convert('RGB')
    enhancer = ImageEnhance.Color(final_img)
    final_img = enhancer.enhance(1.05)

    final_img.save('public/assets/twins.jpg', quality=95)
    print('Created composite public/assets/twins.jpg directly from AI hero art!')

def create_ai_yard():
    aibao = Image.open('public/assets/aibao.jpg').convert('RGBA')
    lebao = Image.open('public/assets/lebao.jpg').convert('RGBA')

    # Blend aibao and lebao backgrounds for Family Yard
    yard_bg = Image.blend(aibao, lebao, 0.4).convert('RGB')
    yard_bg.save('public/assets/yard.jpg', quality=95)
    print('Created composite public/assets/yard.jpg!')

if __name__ == '__main__':
    create_ai_twins()
    create_ai_yard()
