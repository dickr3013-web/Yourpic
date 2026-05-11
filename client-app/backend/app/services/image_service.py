import os
import io
from PIL import Image
from fastapi import UploadFile
from typing import Tuple, Optional
import uuid

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

class ImageService:
    @staticmethod
    def get_image_info(image_path: str) -> Tuple[int, int]:
        """Returns (width, height) of the image."""
        with Image.open(image_path) as img:
            return img.size

    @staticmethod
    def is_resolution_sufficient(
        width: int, 
        height: int, 
        target_width_cm: float, 
        target_height_cm: float, 
        dpi: int = 300
    ) -> bool:
        """
        Checks if the image resolution is sufficient for the target size at a given DPI.
        Formula: target_cm / 2.54 * DPI = required_pixels
        """
        required_width = (target_width_cm / 2.54) * dpi
        required_height = (target_height_cm / 2.54) * dpi
        
        return width >= required_width and height >= required_height

    @staticmethod
    async def save_upload(upload_file: UploadFile, optimize: bool = True) -> str:
        """Saves an uploaded file, converts to WebP and optimizes."""
        content = await upload_file.read()
        unique_filename = f"{uuid.uuid4()}.webp"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        with Image.open(io.BytesIO(content)) as img:
            # Convert to WebP with optimization
            if img.mode in ("RGBA", "P"):
                img = img.convert("RGB")
            
            # Basic compression/optimization
            img.save(file_path, "WEBP", quality=80, optimize=True)
            
        return file_path
