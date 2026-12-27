from PIL import Image, ImageFilter, ImageEnhance, ImageOps, ImageDraw

def build_family_yard_composite():
    width, height = 1024, 1024

    # Load all hero panda images
    fubao = Image.open('public/assets/fubao.jpg').convert('RGBA')
    aibao = Image.open('public/assets/aibao.jpg').convert('RGBA')
    lebao = Image.open('public/assets/lebao.jpg').convert('RGBA')
    twins = Image.open('public/assets/twins.jpg').convert('RGBA')
    simei = Image.open('public/assets/simei.jpg').convert('RGBA')

    # Base Canvas: Start with aibao's lush bamboo forest background
    canvas = aibao.copy()

    # Helper function to crop rounded panda figure with smooth gaussian feathering
    def get_feathered_crop(img, crop_box, target_size, feather_radius=15):
        cropped = img.crop(crop_box).resize(target_size, Image.Resampling.LANCZOS)
        w, h = target_size

        # Radial alpha mask
        mask = Image.new('L', (w, h), 0)
        mask_draw = ImageDraw.Draw(mask)
        mask_draw.ellipse([10, 10, w - 10, h - 10], fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(feather_radius))

        cropped.putalpha(mask)
        return cropped

    # 1. Background: Gentle mother Ai Bao centered at the back (size 500x500 at (262, 100))
    aibao_figure = get_feathered_crop(aibao, (150, 150, 874, 874), (480, 480), 20)
    canvas.paste(aibao_figure, (272, 80), aibao_figure)

    # 2. Top-Right: Fu Bao (Princess on tree/bamboo shelter, size 420x420 at (560, 200))
    fubao_figure = get_feathered_crop(fubao, (140, 140, 884, 884), (420, 420), 18)
    canvas.paste(fubao_figure, (560, 220), fubao_figure)

    # 3. Bottom-Left: Le Bao (Relaxed papa panda lounging, size 440x440 at (20, 360))
    lebao_figure = get_feathered_crop(lebao, (120, 120, 904, 904), (440, 440), 18)
    canvas.paste(lebao_figure, (20, 380), lebao_figure)

    # 4. Bottom-Center/Right: Twin Sisters Rui Bao & Hui Bao (size 400x400 at (380, 520))
    twins_figure = get_feathered_crop(twins, (160, 160, 864, 864), (420, 420), 16)
    canvas.paste(twins_figure, (400, 520), twins_figure)

    # 5. Bottom-Leftmost foreground: Cute Little Sister Simei (size 340x340 at (100, 620))
    simei_figure = get_feathered_crop(simei, (200, 200, 824, 824), (340, 340), 15)
    canvas.paste(simei_figure, (80, 620), simei_figure)

    # 6. Foreground Bamboo Leaves Frame Overlay from fubao.jpg bottom
    fg_leaves = fubao.crop((40, 780, 984, 1024)).resize((1024, 240), Image.Resampling.LANCZOS)
    fg_mask = Image.new('L', (1024, 240), 0)
    fg_draw = ImageDraw.Draw(fg_mask)
    fg_draw.rectangle([0, 80, 1024, 240], fill=230)
    fg_mask = fg_mask.filter(ImageFilter.GaussianBlur(25))
    fg_leaves.putalpha(fg_mask)
    canvas.paste(fg_leaves, (0, 784), fg_leaves)

    # Final color balance & polish
    final_result = canvas.convert('RGB')
    enhancer = ImageEnhance.Color(final_result)
    final_result = enhancer.enhance(1.08)

    final_result.save('public/assets/yard.jpg', quality=95)
    print('Successfully combined all panda family photos into public/assets/yard.jpg!')

if __name__ == '__main__':
    build_family_yard_composite()
