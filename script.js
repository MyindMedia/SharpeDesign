// Embroidery Calculator JavaScript

class EmbroideryCalculator {
    constructor() {
        this.pricingTiers = [
            { min: 1, max: 3, price: 15.00 },
            { min: 4, max: 6, price: 12.00 },
            { min: 7, max: 12, price: 10.00 },
            { min: 13, max: 24, price: 8.00 },
            { min: 25, max: 36, price: 7.00 },
            { min: 37, max: 48, price: 6.00 },
            { min: 49, max: Infinity, price: 5.50 } // Updated from $3.00 to $5.50 based on LA market research
        ];

        this.addons = {
            patchSewing: 2.00,
            multiColor: 0.50,
            bulkyItems: 0.50,
            backpacksTotes: 2.50,
            baggingService: 0.50,
            namesNumbers: 6.00 // New service added based on market research
        };

        this.minStitchCount = 6000;
        this.stitchSurchargeRate = 0.50; // per 1K stitches above minimum

        this.initializeElements();
        this.bindEvents();
        this.calculate();
    }

    initializeElements() {
        // Input elements    constructor() {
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
        
        this.priceElements = {
            quantityTier: document.querySelector('.quantity-tier'),
            basePrice: document.querySelector('.base-price'),
            stitchSurcharge: document.querySelector('.stitch-surcharge'),
            additionalServices: document.querySelector('.additional-services'),
            subtotal: document.querySelector('.subtotal'),
            totalCost: document.querySelector('.total-cost')
        };

        this.minStitchCount = 6000;
        this.init();
    }play');
        
        // Button elements
        this.resetBtn = document.getElementById('resetBtn');
        this.orderBtn = document.getElementById('orderBtn');
        
        // Modal elements
        this.orderModal = document.getElementById('orderModal');
        this.closeModal = document.getElementById('closeModal');
        this.cancelOrder = document.getElementById('cancelOrder');
        this.proceedPayment = document.getElementById('proceedPayment');
        this.orderSummaryContent = document.getElementById('orderSummaryContent');
        
        // Customer info elements
        this.customerName = document.getElementById('customerName');
        this.customerEmail = document.getElementById('customerEmail');
        this.customerPhone = document.getElementById('customerPhone');
    }

    bindEvents() {
        // Input change events
        this.quantityInput.addEventListener('input', () => this.calculate());
        this.stitchCountInput.addEventListener('input', () => this.calculate());
        
        // Checkbox change events
        this.patchSewingCheckbox.addEventListener('change', () => this.calculate());
        this.multiColorCheckbox.addEventListener('change', () => this.calculate());
        this.bulkyItemsCheckbox.addEventListener('change', () => this.calculate());
        this.backpacksTotesCheckbox.addEventListener('change', () => this.calculate());
        this.baggingServiceCheckbox.addEventListener('change', () => this.calculate());
        this.namesNumbersCheckbox.addEventListener('change', () => this.calculate());
        
        // Button events
        this.resetBtn.addEventListener('click', () => this.reset());
        this.orderBtn.addEventListener('click', () => this.showOrderModal());
        
        // Modal events
        this.closeModal.addEventListener('click', () => this.hideOrderModal());
        this.cancelOrder.addEventListener('click', () => this.hideOrderModal());
        this.proceedPayment.addEventListener('click', () => this.processOrder());
        
        // Close modal when clicking outside
        this.orderModal.addEventListener('click', (e) => {
            if (e.target === this.orderModal) {
                this.hideOrderModal();
            }
        });
        
        // Input validation
        this.quantityInput.addEventListener('input', (e) => {
            if (e.target.value < 1) e.target.value = 1;
        });
        
        this.stitchCountInput.addEventListener('input', (e) => {
            if (e.target.value < 1000) e.target.value = 1000;
        });
    }

    getPricingTier(quantity) {
        return this.pricingTiers.find(tier => 
            quantity >= tier.min && quantity <= tier.max
        );
    }

    getTierDisplayText(tier) {
        if (tier.max === Infinity) {
            return `${tier.min}+ pieces`;
        }
        return `${tier.min}-${tier.max} pieces`;
    }

    calculateStitchSurcharge(stitchCount) {
        if (stitchCount <= this.minStitchCount) {
            return 0;
        }
        const extraStitches = stitchCount - this.minStitchCount;
        const extraThousands = Math.ceil(extraStitches / 1000);
        return extraThousands * this.stitchSurchargeRate;
    }

    calculateAddons() {
        let total = 0;
        
        if (this.patchSewingCheckbox.checked) {
            total += this.addons.patchSewing;
        }
        if (this.multiColorCheckbox.checked) {
            total += this.addons.multiColor;
        }
        if (this.bulkyItemsCheckbox.checked) {
            total += this.addons.bulkyItems;
        }
        if (this.backpacksTotesCheckbox.checked) {
            total += this.addons.backpacksTotes;
        }
        if (this.baggingServiceCheckbox.checked) {
            total += this.addons.baggingService;
        }
        if (this.namesNumbersCheckbox.checked) {
            total += this.addons.namesNumbers;
        }
        
        return total;
    }

    calculate() {
        const quantity = parseInt(this.quantityInput.value) || 1;
        const stitchCount = parseInt(this.stitchCountInput.value) || this.minStitchCount;
        
        // Get pricing tier
        const tier = this.getPricingTier(quantity);
        const basePrice = tier.price;
        
        // Calculate stitch surcharge
        const stitchSurcharge = this.calculateStitchSurcharge(stitchCount);
        
        // Calculate addons
        const addonsTotal = this.calculateAddons();
        
        // Calculate totals
        const subtotalPerPiece = basePrice + stitchSurcharge + addonsTotal;
        const totalCost = subtotalPerPiece * quantity;
        
        // Update displays
        this.tierDisplay.textContent = this.getTierDisplayText(tier);
        this.basePriceDisplay.textContent = `$${basePrice.toFixed(2)}`;
        this.stitchSurchargeDisplay.textContent = `$${stitchSurcharge.toFixed(2)}`;
        this.addonsDisplay.textContent = `$${addonsTotal.toFixed(2)}`;
        this.subtotalDisplay.textContent = `$${subtotalPerPiece.toFixed(2)}`;
        this.totalDisplay.textContent = `$${totalCost.toFixed(2)}`;
        
        // Add animation effect
        this.animateValueChange(this.totalDisplay);
    }

    animateValueChange(element) {
        element.style.transform = 'scale(1.05)';
        element.style.transition = 'transform 0.2s ease';
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 200);
    }

    reset() {
        // Reset inputs
        this.quantityInput.value = 1;
        this.stitchCountInput.value = this.minStitchCount;
        
        // Reset checkboxes
        this.patchSewingCheckbox.checked = false;
        this.multiColorCheckbox.checked = false;
        this.bulkyItemsCheckbox.checked = false;
        this.backpacksTotesCheckbox.checked = false;
        this.baggingServiceCheckbox.checked = false;
        this.namesNumbersCheckbox.checked = false;
        
        // Recalculate
        this.calculate();
        
        // Add reset animation
        const form = document.querySelector('.calculator-form');
        form.style.animation = 'none';
        setTimeout(() => {
            form.style.animation = 'fadeInUp 0.3s ease';
        }, 10);
    }

    showOrderModal() {
        this.updateOrderSummary();
        this.orderModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    hideOrderModal() {
        this.orderModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Clear customer info
        this.customerName.value = '';
        this.customerEmail.value = '';
        this.customerPhone.value = '';
    }

    updateOrderSummary() {
        const quantity = parseInt(this.quantityInput.value) || 1;
        const stitchCount = parseInt(this.stitchCountInput.value) || this.minStitchCount;
        const tier = this.getPricingTier(quantity);
        const basePrice = tier.price;
        const stitchSurcharge = this.calculateStitchSurcharge(stitchCount);
        const addonsTotal = this.calculateAddons();
        const subtotalPerPiece = basePrice + stitchSurcharge + addonsTotal;
        const totalCost = subtotalPerPiece * quantity;

        let summaryHTML = `
            <div class="order-details">
                <div class="detail-row">
                    <span>Quantity:</span>
                    <span>${quantity} pieces</span>
                </div>
                <div class="detail-row">
                    <span>Stitch Count:</span>
                    <span>${stitchCount.toLocaleString()} stitches</span>
                </div>
                <div class="detail-row">
                    <span>Price Tier:</span>
                    <span>${this.getTierDisplayText(tier)}</span>
                </div>
                <div class="detail-row">
                    <span>Base Price:</span>
                    <span>$${basePrice.toFixed(2)} per piece</span>
                </div>
        `;

        if (stitchSurcharge > 0) {
            summaryHTML += `
                <div class="detail-row">
                    <span>Stitch Surcharge:</span>
                    <span>$${stitchSurcharge.toFixed(2)} per piece</span>
                </div>
            `;
        }

        if (addonsTotal > 0) {
            summaryHTML += `
                <div class="detail-row">
                    <span>Additional Services:</span>
                    <span>$${addonsTotal.toFixed(2)} per piece</span>
                </div>
            `;
        }

        summaryHTML += `
                <div class="detail-row total-row">
                    <span><strong>Total Cost:</strong></span>
                    <span><strong>$${totalCost.toFixed(2)}</strong></span>
                </div>
            </div>
        `;

        this.orderSummaryContent.innerHTML = summaryHTML;
    }

    validateCustomerInfo() {
        const name = this.customerName.value.trim();
        const email = this.customerEmail.value.trim();
        const phone = this.customerPhone.value.trim();

        if (!name) {
            this.showError('Please enter your full name');
            this.customerName.focus();
            return false;
        }

        if (!email || !this.isValidEmail(email)) {
            this.showError('Please enter a valid email address');
            this.customerEmail.focus();
            return false;
        }

        if (!phone) {
            this.showError('Please enter your phone number');
            this.customerPhone.focus();
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showError(message) {
        // Create or update error message
        let errorDiv = document.querySelector('.error-message');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.style.cssText = `
                background: #fee2e2;
                color: #dc2626;
                padding: 12px 16px;
                border-radius: 8px;
                margin-bottom: 15px;
                border: 1px solid #fecaca;
                font-size: 0.9rem;
            `;
            this.orderSummaryContent.parentNode.insertBefore(errorDiv, this.orderSummaryContent.nextSibling);
        }
        
        errorDiv.textContent = message;
        
        // Remove error after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }

    async processOrder() {
        if (!this.validateCustomerInfo()) {
            return;
        }

        // Show loading state
        this.proceedPayment.classList.add('loading');
        this.proceedPayment.textContent = 'Processing...';

        try {
            const orderData = this.getOrderData();
            
            // Here you would integrate with Stripe and GHL API
            // For now, we'll simulate the process
            await this.simulateOrderProcessing(orderData);
            
            // Show success message
            this.showSuccessMessage();
            
        } catch (error) {
            console.error('Order processing error:', error);
            this.showError('There was an error processing your order. Please try again.');
        } finally {
            // Reset button state
            this.proceedPayment.classList.remove('loading');
            this.proceedPayment.innerHTML = '<i class="fas fa-credit-card"></i> Proceed to Payment';
        }
    }

    getOrderData() {
        const quantity = parseInt(this.quantityInput.value) || 1;
        const stitchCount = parseInt(this.stitchCountInput.value) || this.minStitchCount;
        const tier = this.getPricingTier(quantity);
        const basePrice = tier.price;
        const stitchSurcharge = this.calculateStitchSurcharge(stitchCount);
        const addonsTotal = this.calculateAddons();
        const subtotalPerPiece = basePrice + stitchSurcharge + addonsTotal;
        const totalCost = subtotalPerPiece * quantity;

        const selectedAddons = [];
        if (this.patchSewingCheckbox.checked) selectedAddons.push('Patch Sewing');
        if (this.multiColorCheckbox.checked) selectedAddons.push('More than 5 Colors');
        if (this.bulkyItemsCheckbox.checked) selectedAddons.push('Jackets & Bulky Items');
        if (this.backpacksTotesCheckbox.checked) selectedAddons.push('Backpacks & Totes');
        if (this.baggingServiceCheckbox.checked) selectedAddons.push('Bagging Service');
        if (this.namesNumbersCheckbox.checked) selectedAddons.push('Names & Numbers');

        return {
            customer: {
                name: this.customerName.value.trim(),
                email: this.customerEmail.value.trim(),
                phone: this.customerPhone.value.trim()
            },
            order: {
                quantity: quantity,
                stitchCount: stitchCount,
                priceTier: this.getTierDisplayText(tier),
                basePrice: basePrice,
                stitchSurcharge: stitchSurcharge,
                addons: selectedAddons,
                addonsTotal: addonsTotal,
                subtotalPerPiece: subtotalPerPiece,
                totalCost: totalCost
            },
            timestamp: new Date().toISOString()
        };
    }

    async simulateOrderProcessing(orderData) {
        // Simulate API calls
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Log order data (in real implementation, this would go to your backend)
        console.log('Order Data:', orderData);
        
        // In a real implementation, you would:
        // 1. Send order data to your backend
        // 2. Create Stripe payment intent
        // 3. Submit to GHL API
        // 4. Handle payment confirmation
        
        return { success: true, orderId: 'ORD-' + Date.now() };
    }

    showSuccessMessage() {
        const successHTML = `
            <div class="success-message">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>Order Submitted Successfully!</h3>
                <p>Thank you for your order. You will receive a confirmation email shortly.</p>
                <button class="btn btn-primary" onclick="calculator.hideOrderModal()">
                    Close
                </button>
            </div>
        `;
        
        this.orderSummaryContent.parentNode.innerHTML = successHTML;
        
        // Add success styles
        const style = document.createElement('style');
        style.textContent = `
            .success-message {
                text-align: center;
                padding: 30px 20px;
            }
            .success-icon {
                font-size: 3rem;
                color: #10b981;
                margin-bottom: 20px;
            }
            .success-message h3 {
                color: #1f2937;
                margin-bottom: 10px;
            }
            .success-message p {
                color: #6b7280;
                margin-bottom: 25px;
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.calculator = new EmbroideryCalculator();
});

// Additional utility functions for GHL and Stripe integration
class IntegrationManager {
    constructor() {
        this.stripePublicKey = 'pk_test_...'; // Replace with your Stripe public key
        this.ghlApiKey = 'your_ghl_api_key'; // Replace with your GHL API key
        this.ghlLocationId = 'your_location_id'; // Replace with your GHL location ID
    }

    async initializeStripe() {
        // Initialize Stripe (this would be called when implementing payment)
        if (typeof Stripe !== 'undefined') {
            this.stripe = Stripe(this.stripePublicKey);
            return this.stripe;
        }
        throw new Error('Stripe.js not loaded');
    }

    async createStripePaymentIntent(orderData) {
        // Create payment intent via your backend
        const response = await fetch('/create-payment-intent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount: Math.round(orderData.order.totalCost * 100), // Convert to cents
                currency: 'usd',
                metadata: {
                    orderId: orderData.orderId,
                    customerEmail: orderData.customer.email
                }
            })
        });
        
        return await response.json();
    }

    async submitToGHL(orderData) {
        // Submit order to Go High Level
        const ghlData = {
            contact: {
                firstName: orderData.customer.name.split(' ')[0],
                lastName: orderData.customer.name.split(' ').slice(1).join(' '),
                email: orderData.customer.email,
                phone: orderData.customer.phone
            },
            opportunity: {
                title: `Embroidery Order - ${orderData.order.quantity} pieces`,
                value: orderData.order.totalCost,
                status: 'open',
                source: 'Embroidery Calculator'
            },
            customFields: {
                quantity: orderData.order.quantity,
                stitchCount: orderData.order.stitchCount,
                addons: orderData.order.addons.join(', ')
            }
        };

        const response = await fetch(`https://rest.gohighlevel.com/v1/contacts/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.ghlApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(ghlData)
        });

        return await response.json();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EmbroideryCalculator, IntegrationManager };
}

