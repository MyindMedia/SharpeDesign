class EmbroideryCalculator {
    constructor() {
        this.pricingTiers = [
            { min: 1, max: 3, price: 15.00 },
            { min: 4, max: 6, price: 12.00 },
            { min: 7, max: 12, price: 10.00 },
            { min: 13, max: 24, price: 8.00 },
            { min: 25, max: 36, price: 7.00 },
            { min: 37, max: 48, price: 6.00 },
            { min: 49, max: Infinity, price: 5.50 }
        ];

        this.addons = {
            patchSewing: 2.00,
            multiColor: 0.50,
            bulkyItems: 0.50,
            backpacksTotes: 2.50,
            baggingService: 0.50,
            namesNumbers: 6.00
        };

        this.minStitchCount = 6000;
        this.stitchSurchargeRate = 0.50; // per 1K stitches above minimum

        this.initializeElements();
        this.bindEvents();
        this.calculate();
    }

    initializeElements() {
        // Input elements
        this.quantityInput = document.getElementById('quantity');
        this.embroideryWidth = document.getElementById('embroideryWidth');
        this.embroideryHeight = document.getElementById('embroideryHeight');
        this.stitchCountInput = document.getElementById('stitchCount');
        
        this.checkboxes = {
            patchSewing: document.getElementById('patchSewing'),
            multiColor: document.getElementById('multiColor'),
            bulkyItems: document.getElementById('bulkyItems'),
            backpacksTotes: document.getElementById('backpacksTotes'),
            baggingService: document.getElementById('baggingService'),
            namesNumbers: document.getElementById('namesNumbers')
        };
        
        // Price display elements
        this.priceElements = {
            quantityTier: document.querySelector('.quantity-tier'),
            basePrice: document.querySelector('.base-price'),
            stitchSurcharge: document.querySelector('.stitch-surcharge'),
            additionalServices: document.querySelector('.additional-services'),
            subtotal: document.querySelector('.subtotal'),
            totalCost: document.querySelector('.total-cost')
        };
        
        // Button elements
        this.resetBtn = document.getElementById('resetBtn');
        this.orderBtn = document.getElementById('orderBtn');
    }

    bindEvents() {
        // Input change events
        this.quantityInput.addEventListener('input', () => this.calculate());
        this.embroideryWidth.addEventListener('input', () => this.onSizeChange());
        this.embroideryHeight.addEventListener('input', () => this.onSizeChange());
        this.stitchCountInput.addEventListener('input', () => this.calculate());
        
        // Checkbox events
        Object.values(this.checkboxes).forEach(checkbox => {
            if (checkbox) {
                checkbox.addEventListener('change', () => this.calculate());
            }
        });
        
        // Button events
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.reset());
        }
        
        if (this.orderBtn) {
            this.orderBtn.addEventListener('click', () => this.placeOrder());
        }
    }

    onSizeChange() {
        // Calculate estimated stitch count based on size
        const width = parseFloat(this.embroideryWidth.value) || 3;
        const height = parseFloat(this.embroideryHeight.value) || 2;
        
        const estimatedStitches = this.calculateStitchCountFromSize(width, height);
        
        // Update stitch count input with estimated value
        this.stitchCountInput.value = estimatedStitches;
        
        // Recalculate pricing
        this.calculate();
    }

    calculateStitchCountFromSize(width, height) {
        // Calculate area in square inches
        const area = width * height;
        
        // Base stitch density (stitches per square inch)
        // Varies by design complexity - using medium complexity as default
        let stitchDensity = 1000; // stitches per sq inch
        
        // Adjust density based on size
        if (area < 1.0) {
            stitchDensity = 1500; // Small designs need higher density
        } else if (area < 3.0) {
            stitchDensity = 1200; // Medium designs
        } else if (area > 10.0) {
            stitchDensity = 800; // Large designs can use lower density
        }
        
        // Calculate base stitches
        let estimatedStitches = area * stitchDensity;
        
        // Apply minimum stitch count
        estimatedStitches = Math.max(estimatedStitches, this.minStitchCount);
        
        // Round to nearest 100
        return Math.round(estimatedStitches / 100) * 100;
    }

    calculate() {
        const quantity = parseInt(this.quantityInput.value) || 1;
        const stitchCount = parseInt(this.stitchCountInput.value) || this.minStitchCount;
        
        // Get pricing tier
        const tier = this.getPricingTier(quantity);
        const basePrice = tier.price;
        
        // Calculate stitch surcharge
        const excessStitches = Math.max(0, stitchCount - this.minStitchCount);
        const stitchSurcharge = (excessStitches / 1000) * this.stitchSurchargeRate;
        
        // Calculate addon costs
        const addonCost = this.calculateAddons();
        
        // Calculate totals
        const subtotalPerPiece = basePrice + stitchSurcharge + addonCost;
        const totalCost = subtotalPerPiece * quantity;
        
        // Update display
        this.updateDisplay({
            quantity,
            tier: this.getTierDisplay(quantity),
            basePrice,
            stitchSurcharge,
            addonCost,
            subtotalPerPiece,
            totalCost
        });
    }

    getPricingTier(quantity) {
        return this.pricingTiers.find(tier => quantity >= tier.min && quantity <= tier.max) || this.pricingTiers[0];
    }

    getTierDisplay(quantity) {
        if (quantity >= 1 && quantity <= 3) return '1-3 pieces';
        if (quantity >= 4 && quantity <= 6) return '4-6 pieces';
        if (quantity >= 7 && quantity <= 12) return '7-12 pieces';
        if (quantity >= 13 && quantity <= 24) return '13-24 pieces';
        if (quantity >= 25 && quantity <= 36) return '25-36 pieces';
        if (quantity >= 37 && quantity <= 48) return '37-48 pieces';
        return '49+ pieces';
    }

    calculateAddons() {
        let total = 0;
        Object.keys(this.checkboxes).forEach(key => {
            if (this.checkboxes[key] && this.checkboxes[key].checked) {
                total += this.addons[key] || 0;
            }
        });
        return total;
    }

    updateDisplay(data) {
        // Update quantity tier
        if (this.priceElements.quantityTier) {
            this.priceElements.quantityTier.textContent = data.tier;
        }
        
        // Update price breakdown
        if (this.priceElements.basePrice) {
            this.priceElements.basePrice.textContent = `$${data.basePrice.toFixed(2)}`;
        }
        
        if (this.priceElements.stitchSurcharge) {
            this.priceElements.stitchSurcharge.textContent = `$${data.stitchSurcharge.toFixed(2)}`;
        }
        
        if (this.priceElements.additionalServices) {
            this.priceElements.additionalServices.textContent = `$${data.addonCost.toFixed(2)}`;
        }
        
        if (this.priceElements.subtotal) {
            this.priceElements.subtotal.textContent = `$${data.subtotalPerPiece.toFixed(2)}`;
        }
        
        if (this.priceElements.totalCost) {
            this.priceElements.totalCost.textContent = `$${data.totalCost.toFixed(2)}`;
        }
        
        // Update size calculation display
        this.updateSizeDisplay();
    }

    updateSizeDisplay() {
        const width = parseFloat(this.embroideryWidth.value) || 3;
        const height = parseFloat(this.embroideryHeight.value) || 2;
        const area = width * height;
        
        // Find or create size calculation display
        let sizeDisplay = document.querySelector('.size-calculation');
        if (!sizeDisplay) {
            sizeDisplay = document.createElement('div');
            sizeDisplay.className = 'size-calculation';
            this.embroideryHeight.parentNode.parentNode.appendChild(sizeDisplay);
        }
        
        sizeDisplay.innerHTML = `
            <span class="size-area">Design Area: ${area.toFixed(2)} square inches</span>
            <br>
            <small>Estimated ${this.calculateStitchCountFromSize(width, height).toLocaleString()} stitches for this size</small>
        `;
    }

    reset() {
        // Reset all inputs to defaults
        this.quantityInput.value = 1;
        this.embroideryWidth.value = 3;
        this.embroideryHeight.value = 2;
        this.stitchCountInput.value = this.minStitchCount;
        
        // Uncheck all checkboxes
        Object.values(this.checkboxes).forEach(checkbox => {
            if (checkbox) checkbox.checked = false;
        });
        
        // Recalculate
        this.calculate();
    }

    placeOrder() {
        const orderData = this.getOrderData();
        
        // Here you would integrate with your payment system
        console.log('Order data:', orderData);
        
        // For now, show an alert
        alert('Order functionality will be integrated with your payment system.');
    }

    getOrderData() {
        const quantity = parseInt(this.quantityInput.value) || 1;
        const width = parseFloat(this.embroideryWidth.value) || 3;
        const height = parseFloat(this.embroideryHeight.value) || 2;
        const stitchCount = parseInt(this.stitchCountInput.value) || this.minStitchCount;
        
        const selectedAddons = [];
        Object.keys(this.checkboxes).forEach(key => {
            if (this.checkboxes[key] && this.checkboxes[key].checked) {
                selectedAddons.push(key);
            }
        });
        
        const tier = this.getPricingTier(quantity);
        const basePrice = tier.price;
        const stitchSurcharge = Math.max(0, stitchCount - this.minStitchCount) / 1000 * this.stitchSurchargeRate;
        const addonCost = this.calculateAddons();
        const subtotalPerPiece = basePrice + stitchSurcharge + addonCost;
        const totalCost = subtotalPerPiece * quantity;
        
        return {
            quantity,
            embroiderySize: {
                width,
                height,
                area: width * height
            },
            stitchCount,
            selectedAddons,
            pricing: {
                basePrice,
                stitchSurcharge,
                addonCost,
                subtotalPerPiece,
                totalCost
            }
        };
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.calculator = new EmbroideryCalculator();
});

