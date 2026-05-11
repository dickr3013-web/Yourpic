from PIL import Image
import os
import uuid
from typing import List, Optional, Dict, Any

class SimulationService:
    @staticmethod
    def generate_preview(template_path: str, photo_paths: List[str], attributes: Optional[dict] = None) -> str:
        """
        Generates a preview by overlaying photos on a template.
        attributes can contain:
        - slots: list of {x, y, width, height, rotation} for each photo
        """
        if not os.path.exists(template_path):
            raise FileNotFoundError(f"Template not found: {template_path}")

        template = Image.open(template_path).convert("RGBA")
        
        # Default slot if none provided (center 80%)
        slots: List[Dict[str, Any]] = (attributes or {}).get("slots", [])
        if not slots and photo_paths:
            # Simple centering logic for a single photo if no slots defined
            max_w = int(template.width * 0.8)
            max_h = int(template.height * 0.8)
            slots = [{
                "x": (template.width - max_w) // 2,
                "y": (template.height - max_h) // 2,
                "width": max_w,
                "height": max_h
            }]

        for i, photo_path in enumerate(photo_paths):
            if i >= len(slots):
                break
            
            if not os.path.exists(photo_path):
                continue

            slot = slots[i]
            photo = Image.open(photo_path).convert("RGBA")
            
            # Resize photo to fit slot while maintaining aspect ratio or filling?
            # Let's do thumbnail for now
            photo.thumbnail((slot["width"], slot["height"]), Image.Resampling.LANCZOS)
            
            # Recalculate position to center photo in slot
            x = slot["x"] + (slot["width"] - photo.width) // 2
            y = slot["y"] + (slot["height"] - photo.height) // 2
            
            # Paste photo
            template.paste(photo, (x, y), photo)

        # Save preview
        PREVIEW_DIR = "uploads/previews"
        if not os.path.exists(PREVIEW_DIR):
            os.makedirs(PREVIEW_DIR)
            
        preview_filename = f"preview_{uuid.uuid4().hex}.png"
        preview_path = os.path.join(PREVIEW_DIR, preview_filename)
        template.save(preview_path)
        
        return f"/{preview_path.replace(os.sep, '/')}"
