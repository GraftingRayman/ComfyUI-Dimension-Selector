"""
ComfyUI Custom Node - Visual Dimension Selector
Place this file in: ComfyUI/custom_nodes/dimension_selector/dimension_selector.py
"""

class DimensionSelectorNode:
    """
    A node that allows visual selection of dimensions in the frontend
    and outputs width, height, and latent image
    """
    
    def __init__(self):
        pass
    
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "width": ("INT", {
                    "default": 512,
                    "min": 64,
                    "max": 8192,
                    "step": 64,
                    "display": "number"
                }),
                "height": ("INT", {
                    "default": 512,
                    "min": 64,
                    "max": 8192,
                    "step": 64,
                    "display": "number"
                }),
                "batch_size": ("INT", {
                    "default": 1,
                    "min": 1,
                    "max": 64,
                    "step": 1
                }),
            }
        }
    
    RETURN_TYPES = ("INT", "INT", "LATENT")
    RETURN_NAMES = ("width", "height", "latent")
    FUNCTION = "get_dimensions"
    CATEGORY = "latent"
    
    def get_dimensions(self, width, height, batch_size):
        """
        Returns the selected dimensions and creates a latent image
        """
        # Create latent image (ComfyUI uses latent space dimensions / 8)
        latent = {
            "samples": torch.zeros([batch_size, 4, height // 8, width // 8])
        }
        
        return (width, height, latent)


# Node registration
NODE_CLASS_MAPPINGS = {
    "DimensionSelector": DimensionSelectorNode
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "DimensionSelector": "Dimension Selector 📐"
}

# Required import at the top
import torch