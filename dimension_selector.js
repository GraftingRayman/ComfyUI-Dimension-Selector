/**
 * ComfyUI Custom Node - Visual Dimension Selector Frontend
 * Place this file in: ComfyUI/custom_nodes/dimension_selector/dimension_selector.js
 */

import { app } from "../../scripts/app.js";

// Define preset dimensions - All Standard Resolutions
const PRESETS = [
    // Square Resolutions
    { name: "Square 512", width: 512, height: 512, type: "square" },
    { name: "Square 768", width: 768, height: 768, type: "square" },
    { name: "Square 1024", width: 1024, height: 1024, type: "square" },
    { name: "Square 2048", width: 2048, height: 2048, type: "square" },
    
    // SD 1.5 Resolutions
    { name: "SD 1.5 Square", width: 512, height: 512, type: "square" },
    { name: "SD 1.5 Portrait", width: 512, height: 768, type: "portrait" },
    { name: "SD 1.5 Landscape", width: 768, height: 512, type: "landscape" },
    { name: "SD 1.5 Wide", width: 912, height: 512, type: "landscape" },
    { name: "SD 1.5 Tall", width: 512, height: 912, type: "portrait" },
    
    // SDXL Resolutions (1024x1024 base)
    { name: "SDXL Square", width: 1024, height: 1024, type: "square" },
    { name: "SDXL Portrait 3:4", width: 896, height: 1152, type: "portrait" },
    { name: "SDXL Portrait 5:8", width: 832, height: 1216, type: "portrait" },
    { name: "SDXL Portrait 9:16", width: 768, height: 1344, type: "portrait" },
    { name: "SDXL Landscape 4:3", width: 1152, height: 896, type: "landscape" },
    { name: "SDXL Landscape 8:5", width: 1216, height: 832, type: "landscape" },
    { name: "SDXL Landscape 16:9", width: 1344, height: 768, type: "landscape" },
    
    // HD Resolutions
    { name: "HD 720p", width: 1280, height: 720, type: "landscape" },
    { name: "HD 1080p", width: 1920, height: 1080, type: "landscape" },
    { name: "HD 1440p (2K)", width: 2560, height: 1440, type: "landscape" },
    { name: "HD 2160p (4K)", width: 3840, height: 2160, type: "landscape" },
    
    // Common Screen Resolutions
    { name: "VGA", width: 640, height: 480, type: "landscape" },
    { name: "SVGA", width: 800, height: 600, type: "landscape" },
    { name: "XGA", width: 1024, height: 768, type: "landscape" },
    { name: "WXGA", width: 1280, height: 800, type: "landscape" },
    { name: "SXGA", width: 1280, height: 1024, type: "portrait" },
    { name: "UXGA", width: 1600, height: 1200, type: "landscape" },
    { name: "WUXGA", width: 1920, height: 1200, type: "landscape" },
    { name: "QXGA", width: 2048, height: 1536, type: "landscape" },
    
    // Social Media Optimized
    { name: "Instagram Square", width: 1080, height: 1080, type: "square" },
    { name: "Instagram Portrait", width: 1080, height: 1350, type: "portrait" },
    { name: "Instagram Story", width: 1080, height: 1920, type: "portrait" },
    { name: "Facebook Post", width: 1200, height: 630, type: "landscape" },
    { name: "Twitter Post", width: 1200, height: 675, type: "landscape" },
    { name: "YouTube Thumbnail", width: 1280, height: 720, type: "landscape" },
    { name: "Pinterest Pin", width: 1000, height: 1500, type: "portrait" },
    
    // Cinema/Video Formats
    { name: "Cinema 2K", width: 2048, height: 1080, type: "landscape" },
    { name: "Cinema 4K", width: 4096, height: 2160, type: "landscape" },
    { name: "Cinema 21:9", width: 2560, height: 1080, type: "landscape" },
    { name: "Anamorphic 2.39:1", width: 2048, height: 858, type: "landscape" },
    
    // Mobile Devices
    { name: "iPhone SE", width: 750, height: 1334, type: "portrait" },
    { name: "iPhone 12/13", width: 1170, height: 2532, type: "portrait" },
    { name: "iPhone 14 Pro Max", width: 1290, height: 2796, type: "portrait" },
    { name: "iPad", width: 1536, height: 2048, type: "portrait" },
    { name: "iPad Pro 11", width: 1668, height: 2388, type: "portrait" },
    { name: "iPad Pro 12.9", width: 2048, height: 2732, type: "portrait" },
    
    // Print Sizes (at 300 DPI)
    { name: "Print 4×6", width: 1800, height: 1200, type: "landscape" },
    { name: "Print 5×7", width: 2100, height: 1500, type: "landscape" },
    { name: "Print 8×10", width: 3000, height: 2400, type: "landscape" },
    { name: "Print A4", width: 2480, height: 3508, type: "portrait" },
    { name: "Print A3", width: 3508, height: 4961, type: "portrait" },
    { name: "Print Letter", width: 2550, height: 3300, type: "portrait" },
    
    // Ultra-wide & Special
    { name: "Ultrawide 21:9", width: 3440, height: 1440, type: "landscape" },
    { name: "Super Ultrawide 32:9", width: 5120, height: 1440, type: "landscape" },
    { name: "Portrait A4", width: 1240, height: 1754, type: "portrait" },
    { name: "Business Card", width: 1050, height: 600, type: "landscape" },
];

app.registerExtension({
    name: "DimensionSelector",
    
    async beforeRegisterNodeDef(nodeType, nodeData, app) {
        if (nodeData.name === "DimensionSelector") {
            
            const onNodeCreated = nodeType.prototype.onNodeCreated;
            nodeType.prototype.onNodeCreated = function() {
                const result = onNodeCreated?.apply(this, arguments);
                
                this.selectedIndex = 0;
                this.filterType = "all"; // "all", "square", "portrait", "landscape"
                this.serialize_widgets = true;
                
                // Get widget references
                this.widthWidget = this.widgets.find(w => w.name === "width");
                this.heightWidget = this.widgets.find(w => w.name === "height");
                this.batchSizeWidget = this.widgets.find(w => w.name === "batch_size");
                
                // Set initial values
                if (this.widthWidget && this.heightWidget) {
                    this.widthWidget.value = PRESETS[0].width;
                    this.heightWidget.value = PRESETS[0].height;
                }
                
                // Set fixed size for the node to ensure all controls are clickable
                this.size = [300, 600]; // Increased height to accommodate all elements
                
                // Compute size to ensure the node is large enough
                this.computeSize();
                
                return result;
            };
            
            // Override computeSize to ensure minimum height
            const originalComputeSize = nodeType.prototype.computeSize;
            nodeType.prototype.computeSize = function(out) {
                const size = originalComputeSize ? originalComputeSize.apply(this, arguments) : out;
                
                // Calculate needed height for all UI elements
                // 3 outputs + 3 inputs (width, height, batch_size) + visual elements
                const minHeight = 600;
                
                if (!size) {
                    this.size = [300, minHeight];
                    return [300, minHeight];
                }
                
                // Ensure minimum height
                if (this.size[1] < minHeight) {
                    this.size[1] = minHeight;
                }
                
                return this.size;
            };
            
            // Custom drawing
            const onDrawForeground = nodeType.prototype.onDrawForeground;
            nodeType.prototype.onDrawForeground = function(ctx) {
                if (this.flags.collapsed) return;
                
                const result = onDrawForeground?.apply(this, arguments);
                
                const margin = 10;
                const rectWidth = this.size[0] - margin * 2;
                const padding = 5;
                
                // Get filtered presets
                const filteredPresets = this.getFilteredPresets();
                const preset = filteredPresets[this.selectedIndex];
                
                // Calculate starting Y position after the inputs (3 outputs + 3 inputs = 6 widgets)
                // Each widget is approximately 30px height
                const startY = 140; // 6 widgets * 30px = 180px
                
                // 1. Draw resolution dimensions text in a fixed box
                const dimBoxY = startY;
                const dimBoxHeight = 30;
                
                // Draw the fixed box for dimensions
                ctx.fillStyle = "rgba(60, 60, 60, 0.9)";
                ctx.strokeStyle = "rgba(100, 150, 255, 0.8)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(margin, dimBoxY, rectWidth, dimBoxHeight, 5);
                ctx.fill();
                ctx.stroke();
                
                // Draw dimensions text in the box
                ctx.fillStyle = "#6af";
                ctx.font = "bold 18px Arial";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(`${preset.width} × ${preset.height}`, 
                            margin + rectWidth / 2, dimBoxY + dimBoxHeight / 2);
                
                // 2. Draw rectangle representation (visual preview) below dimensions
                const previewY = dimBoxY + dimBoxHeight + 120;
                const previewHeight = 80; // Increased height for better visibility
                
                const maxDim = Math.max(preset.width, preset.height);
                const scale = (rectWidth - padding * 2) / maxDim;
                const displayW = preset.width * scale;
                const displayH = preset.height * scale;
                
                const rectX = margin + (rectWidth - displayW) / 2;
                const rectY = previewY + (previewHeight - displayH) / 2;
                
                // Draw preview background
                ctx.fillStyle = "rgba(40, 40, 40, 0.8)";
                ctx.fillRect(margin, previewY, rectWidth, previewHeight);
                
                // Draw dimension rectangle inside preview
                ctx.fillStyle = "rgba(100, 150, 255, 0.9)";
                ctx.strokeStyle = "#6af";
                ctx.lineWidth = 3;
                ctx.fillRect(rectX, rectY, displayW, displayH);
                ctx.strokeRect(rectX, rectY, displayW, displayH);
                
                // 3. Draw preset name below preview
                const nameY = previewY + previewHeight + 5;
                ctx.font = "12px Arial";
                ctx.fillStyle = "#aaa";
                ctx.textBaseline = "top";
                ctx.textAlign = "center";
                ctx.fillText(preset.name, margin + rectWidth / 2, nameY);
                
                // 4. Draw navigation arrows below preset name
                const arrowY = nameY + 150;
                const buttonWidth = 80;
                const buttonHeight = 30;
                const gap = 10;
                const leftBtnX = margin;
                const rightBtnX = this.size[0] - margin - buttonWidth;
                
                // Left button
                ctx.fillStyle = this.selectedIndex > 0 ? "#555" : "#333";
                ctx.fillRect(leftBtnX, arrowY, buttonWidth, buttonHeight);
                ctx.strokeStyle = this.selectedIndex > 0 ? "#888" : "#555";
                ctx.strokeRect(leftBtnX, arrowY, buttonWidth, buttonHeight);
                ctx.fillStyle = this.selectedIndex > 0 ? "#fff" : "#666";
                ctx.font = "16px Arial";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("◄ Prev", leftBtnX + buttonWidth / 2, arrowY + buttonHeight / 2);
                
                // Right button
                ctx.fillStyle = this.selectedIndex < filteredPresets.length - 1 ? "#555" : "#333";
                ctx.fillRect(rightBtnX, arrowY, buttonWidth, buttonHeight);
                ctx.strokeStyle = this.selectedIndex < filteredPresets.length - 1 ? "#888" : "#555";
                ctx.strokeRect(rightBtnX, arrowY, buttonWidth, buttonHeight);
                ctx.fillStyle = this.selectedIndex < filteredPresets.length - 1 ? "#fff" : "#666";
                ctx.fillText("Next ►", rightBtnX + buttonWidth / 2, arrowY + buttonHeight / 2);
                
                // Draw counter
                ctx.fillStyle = "#aaa";
                ctx.font = "12px Arial";
                ctx.fillText(`${this.selectedIndex + 1} / ${filteredPresets.length}`, 
                            this.size[0] / 2, arrowY + buttonHeight / 2);
                
                // 5. Draw filter buttons below navigation
                const filterY = arrowY + buttonHeight + 10;
                const filterBtnWidth = (rectWidth - gap * 3) / 4;
                const filterBtnHeight = 28;
                
                const filters = [
                    { type: "all", label: "All", icon: "▦" },
                    { type: "square", label: "Square", icon: "■" },
                    { type: "portrait", label: "Portrait", icon: "▯" },
                    { type: "landscape", label: "Landscape", icon: "▭" }
                ];
                
                filters.forEach((filter, idx) => {
                    const btnX = margin + (filterBtnWidth + gap) * idx;
                    const isActive = this.filterType === filter.type;
                    
                    // Button background
                    ctx.fillStyle = isActive ? "#4a7ac7" : "#555";
                    ctx.fillRect(btnX, filterY, filterBtnWidth, filterBtnHeight);
                    ctx.strokeStyle = isActive ? "#6a9ae7" : "#888";
                    ctx.strokeRect(btnX, filterY, filterBtnWidth, filterBtnHeight);
                    
                    // Button text
                    ctx.fillStyle = isActive ? "#fff" : "#ccc";
                    ctx.font = "11px Arial";
                    ctx.textAlign = "center";
                    ctx.fillText(`${filter.icon} ${filter.label}`, 
                                btnX + filterBtnWidth / 2, filterY + filterBtnHeight / 2 + 4);
                });
                
                return result;
            };
            
            // Mouse handling
            nodeType.prototype.onMouseDown = function(e, localPos, canvas) {
                const margin = 10;
                const rectWidth = this.size[0] - margin * 2;
                
                // Calculate positions based on drawing code
                // Start after 6 widgets (3 outputs + 3 inputs)
                const startY = 290;
                
                const dimBoxY = startY;
                const dimBoxHeight = 30;
                const previewY = dimBoxY + dimBoxHeight + 10;
                const previewHeight = 80;
                const nameY = previewY + previewHeight + 5;
                const arrowY = nameY + 110;
                
                const buttonWidth = 80;
                const buttonHeight = 30;
                const leftBtnX = margin;
                const rightBtnX = this.size[0] - margin - buttonWidth;
                
                const filteredPresets = this.getFilteredPresets();
                
                // Check left button
                if (localPos[0] >= leftBtnX && localPos[0] <= leftBtnX + buttonWidth &&
                    localPos[1] >= arrowY && localPos[1] <= arrowY + buttonHeight) {
                    if (this.selectedIndex > 0) {
                        this.selectedIndex--;
                        this.updateDimensions();
                        canvas.setDirty(true);
                    }
                    return true;
                }
                
                // Check right button
                if (localPos[0] >= rightBtnX && localPos[0] <= rightBtnX + buttonWidth &&
                    localPos[1] >= arrowY && localPos[1] <= arrowY + buttonHeight) {
                    if (this.selectedIndex < filteredPresets.length - 1) {
                        this.selectedIndex++;
                        this.updateDimensions();
                        canvas.setDirty(true);
                    }
                    return true;
                }
                
                // Check filter buttons
                const filterY = arrowY + buttonHeight + 10;
                const gap = 10;
                const filterBtnWidth = (rectWidth - gap * 3) / 4;
                const filterBtnHeight = 28;
                
                const filters = ["all", "square", "portrait", "landscape"];
                
                filters.forEach((filterType, idx) => {
                    const btnX = margin + (filterBtnWidth + gap) * idx;
                    if (localPos[0] >= btnX && localPos[0] <= btnX + filterBtnWidth &&
                        localPos[1] >= filterY && localPos[1] <= filterY + filterBtnHeight) {
                        if (this.filterType !== filterType) {
                            this.filterType = filterType;
                            this.selectedIndex = 0; // Reset to first item when filter changes
                            this.updateDimensions();
                            canvas.setDirty(true);
                        }
                    }
                });
                
                return false;
            };
            
            nodeType.prototype.getFilteredPresets = function() {
                if (this.filterType === "all") {
                    return PRESETS;
                }
                return PRESETS.filter(preset => preset.type === this.filterType);
            };
            
            nodeType.prototype.updateDimensions = function() {
                const filteredPresets = this.getFilteredPresets();
                const preset = filteredPresets[this.selectedIndex];
                if (this.widthWidget && this.heightWidget) {
                    this.widthWidget.value = preset.width;
                    this.heightWidget.value = preset.height;
                }
            };
        }
    }
});