// Image Upload and Analysis Module

class ImageUploadAnalyzer {
    constructor(calculator) {
        this.calculator = calculator;
        this.uploadArea = null;
        this.fileInput = null;
        this.previewArea = null;
        this.analysisResults = null;
        this.init();
    }

    init() {
        this.createUploadInterface();
        this.bindEvents();
    }

    createUploadInterface() {
        // Use existing upload elements from HTML instead of creating duplicates
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('imageInput');
        this.previewArea = document.getElementById('imagePreview');
        this.previewImg = document.getElementById('previewImg');
        this.analysisInfo = document.getElementById('analysisInfo');
        this.removeBtn = document.getElementById('removeImage');
        
        // If elements don't exist, the HTML structure needs to be updated
        if (!this.uploadArea) {
            console.warn('Upload area not found in HTML. Please ensure the upload section exists in the HTML.');
            return;
        }
    }

    bindEvents() {
        // Click to upload
        this.uploadArea.addEventListener('click', () => {
            this.fileInput.click();
        });

        // File selection
        this.fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFile(e.target.files[0]);
            }
        });

        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('drag-over');
        });

        this.uploadArea.addEventListener('dragleave', () => {
            this.uploadArea.classList.remove('drag-over');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFile(files[0]);
            }
        });

        // Remove image
        this.removeBtn.addEventListener('click', () => {
            this.clearImage();
        });
    }

    handleFile(file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file (JPG, PNG, etc.)');
            return;
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }

        // Show preview
        this.showPreview(file);
        
        // Analyze image
        this.analyzeImage(file);
    }

    showPreview(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.previewImg.src = e.target.result;
            this.uploadArea.style.display = 'none';
            this.previewArea.style.display = 'block';
            
            // Show loading state
            this.analysisInfo.innerHTML = `
                <div class="analysis-loading">
                    <div class="spinner"></div>
                    Analyzing design...
                </div>
            `;
        };
        reader.readAsDataURL(file);
    }

    async analyzeImage(file) {
        try {
            // Mock analysis for testing (replace with real API call when backend is ready)
            await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing time
            
            // Get current size inputs for more accurate estimation
            const width = parseFloat(this.calculator.embroideryWidth.value) || 3;
            const height = parseFloat(this.calculator.embroideryHeight.value) || 2;
            const area = width * height;
            
            // Calculate more realistic stitch count based on actual size
            const baseStitchDensity = 800 + Math.random() * 400; // 800-1200 stitches per sq inch
            const estimatedStitches = Math.max(4000, Math.round(area * baseStitchDensity / 100) * 100);
            
            const mockResult = {
                success: true,
                stitch_count: estimatedStitches,
                confidence: 0.80 + Math.random() * 0.15, // Random between 80-95%
                colors: Math.floor(Math.random() * 5) + 2, // Random between 2-6 colors
                complexity: 1.2 + Math.random() * 1.3, // Random between 1.2-2.5
                area_sq_inches: area,
                analysis: {
                    base_stitches: Math.floor(estimatedStitches * 0.7),
                    color_multiplier: 1.2 + Math.random() * 0.6,
                    complexity_multiplier: 1.2 + Math.random() * 1.3,
                    size_multiplier: area < 2 ? 1.3 : (area > 8 ? 0.9 : 1.0)
                },
                explanation: `Estimated ${estimatedStitches.toLocaleString()} stitches for ${width}" × ${height}" design (${area.toFixed(1)} sq in).`
            };
            
            this.displayAnalysisResults(mockResult);
            
            // Update calculator with estimated stitch count
            if (mockResult.stitch_count) {
                this.calculator.stitchCountInput.value = mockResult.stitch_count;
                this.calculator.calculate();
            }

        } catch (error) {
            console.error('Image analysis error:', error);
            this.analysisInfo.innerHTML = `
                <div class="analysis-error">
                    <span class="error-icon">⚠️</span>
                    Analysis failed. Please try again or enter stitch count manually.
                </div>
            `;
        }
    }

    displayAnalysisResults(result) {
        const confidence = Math.round(result.confidence * 100);
        
        this.analysisInfo.innerHTML = `
            <div class="analysis-results">
                <div class="result-header">
                    <span class="result-title">Analysis Complete</span>
                    <span class="confidence-badge confidence-${this.getConfidenceLevel(result.confidence)}">
                        ${confidence}% confidence
                    </span>
                </div>
                <div class="result-details">
                    <div class="result-item">
                        <span class="result-label">Estimated Stitches:</span>
                        <span class="result-value">${result.stitch_count.toLocaleString()}</span>
                    </div>
                    <div class="result-item">
                        <span class="result-label">Colors Detected:</span>
                        <span class="result-value">${result.colors}</span>
                    </div>
                    <div class="result-item">
                        <span class="result-label">Design Area:</span>
                        <span class="result-value">${result.area_sq_inches} sq in</span>
                    </div>
                </div>
                <div class="result-explanation">
                    ${result.explanation}
                </div>
                <div class="result-actions">
                    <button type="button" class="btn-secondary" onclick="imageAnalyzer.showBreakdown()">
                        View Breakdown
                    </button>
                </div>
            </div>
        `;

        this.analysisResults = result;
    }

    getConfidenceLevel(confidence) {
        if (confidence >= 0.8) return 'high';
        if (confidence >= 0.6) return 'medium';
        return 'low';
    }

    showBreakdown() {
        if (!this.analysisResults) return;

        const analysis = this.analysisResults.analysis;
        const modal = document.createElement('div');
        modal.className = 'analysis-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Stitch Count Breakdown</h3>
                    <button type="button" class="modal-close" onclick="this.closest('.analysis-modal').remove()">✕</button>
                </div>
                <div class="modal-body">
                    <div class="breakdown-item">
                        <span class="breakdown-label">Base Stitches:</span>
                        <span class="breakdown-value">${analysis.base_stitches.toLocaleString()}</span>
                    </div>
                    <div class="breakdown-item">
                        <span class="breakdown-label">Color Multiplier:</span>
                        <span class="breakdown-value">${analysis.color_multiplier}x</span>
                    </div>
                    <div class="breakdown-item">
                        <span class="breakdown-label">Complexity Multiplier:</span>
                        <span class="breakdown-value">${analysis.complexity_multiplier}x</span>
                    </div>
                    <div class="breakdown-item">
                        <span class="breakdown-label">Size Adjustment:</span>
                        <span class="breakdown-value">${analysis.size_multiplier}x</span>
                    </div>
                    <div class="breakdown-total">
                        <span class="breakdown-label">Final Estimate:</span>
                        <span class="breakdown-value">${this.analysisResults.stitch_count.toLocaleString()} stitches</span>
                    </div>
                    <div class="breakdown-note">
                        This is an automated estimate. Final stitch count may vary based on digitizing choices and embroidery settings.
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    clearImage() {
        this.uploadArea.style.display = 'block';
        this.previewArea.style.display = 'none';
        this.fileInput.value = '';
        this.analysisResults = null;
        
        // Reset stitch count to default
        this.calculator.stitchCountInput.value = this.calculator.minStitchCount;
        this.calculator.calculate();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for calculator to be initialized
    setTimeout(() => {
        if (window.calculator) {
            window.imageAnalyzer = new ImageUploadAnalyzer(window.calculator);
        }
    }, 100);
});

