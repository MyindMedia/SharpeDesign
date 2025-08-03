/**
 * Payment Integration Module
 * Handles Stripe payment processing and GHL integration
 */

class PaymentIntegration {
    constructor() {
        this.stripe = null;
        this.config = {
            stripePublishableKey: '', // Set from config
            successUrl: window.location.origin + '/payment-success',
            cancelUrl: window.location.origin + '/payment-cancelled',
            currency: 'usd',
            paymentMethods: ['card']
        };
        
        this.init();
    }

    async init() {
        try {
            // Load configuration
            this.loadConfiguration();
            
            // Initialize Stripe if key is available
            if (this.config.stripePublishableKey) {
                await this.initializeStripe();
            }
            
        } catch (error) {
            console.error('Error initializing payment integration:', error);
        }
    }

    loadConfiguration() {
        // Load from global config if available
        if (typeof PAYMENT_CONFIG !== 'undefined') {
            Object.assign(this.config, PAYMENT_CONFIG);
        }
        
        // Load from CONFIG if available
        if (typeof CONFIG !== 'undefined' && CONFIG.stripe) {
            Object.assign(this.config, CONFIG.stripe);
        }
    }

    async initializeStripe() {
        try {
            // Load Stripe.js if not already loaded
            if (!window.Stripe) {
                await this.loadStripeJS();
            }
            
            // Initialize Stripe instance
            this.stripe = Stripe(this.config.stripePublishableKey);
            
            console.log('Stripe initialized successfully');
            
        } catch (error) {
            console.error('Error initializing Stripe:', error);
            throw error;
        }
    }

    loadStripeJS() {
        return new Promise((resolve, reject) => {
            if (window.Stripe) {
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = 'https://js.stripe.com/v3/';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    async processPayment(orderData) {
        try {
            if (!this.stripe) {
                throw new Error('Stripe not initialized');
            }
            
            // Show loading state
            this.showPaymentLoading();
            
            // Create checkout session
            const sessionData = await this.createCheckoutSession(orderData);
            
            // Redirect to Stripe Checkout
            const { error } = await this.stripe.redirectToCheckout({
                sessionId: sessionData.sessionId
            });
            
            if (error) {
                throw error;
            }
            
        } catch (error) {
            console.error('Payment processing error:', error);
            this.showPaymentError(error.message);
        }
    }

    async createCheckoutSession(orderData) {
        try {
            // Prepare line items for Stripe
            const lineItems = this.prepareLineItems(orderData);
            
            // Prepare customer data
            const customerData = {
                customer_email: orderData.customer.email,
                customer_name: orderData.customer.name,
                customer_phone: orderData.customer.phone
            };
            
            // Prepare metadata
            const metadata = {
                order_type: 'embroidery',
                quantity: orderData.embroidery.quantity?.toString() || '1',
                stitch_count: orderData.embroidery.stitchCount?.toString() || '6000',
                embroidery_width: orderData.embroidery.embroiderySize?.width?.toString() || '3',
                embroidery_height: orderData.embroidery.embroiderySize?.height?.toString() || '2',
                customer_name: orderData.customer.name,
                customer_phone: orderData.customer.phone || '',
                project_description: orderData.customer.projectDescription || '',
                ghl_contact_id: orderData.contactId || '',
                ghl_opportunity_id: orderData.opportunityId || ''
            };
            
            // Create session data
            const sessionRequest = {
                payment_method_types: this.config.paymentMethods,
                line_items: lineItems,
                mode: 'payment',
                success_url: this.config.successUrl + '?session_id={CHECKOUT_SESSION_ID}',
                cancel_url: this.config.cancelUrl,
                customer_email: customerData.customer_email,
                metadata: metadata,
                billing_address_collection: 'required',
                shipping_address_collection: {
                    allowed_countries: ['US', 'CA']
                }
            };
            
            // In a real implementation, this would call your backend
            // For now, we'll simulate the session creation
            const sessionId = 'cs_test_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            
            // Store order data for success page
            this.storeOrderData(sessionId, orderData);
            
            return { sessionId };
            
        } catch (error) {
            console.error('Error creating checkout session:', error);
            throw error;
        }
    }

    prepareLineItems(orderData) {
        const { embroidery } = orderData;
        const lineItems = [];
        
        // Main embroidery service
        const mainItem = {
            price_data: {
                currency: this.config.currency,
                product_data: {
                    name: 'Custom Embroidery Service',
                    description: this.formatEmbroideryDescription(embroidery),
                    images: [] // Add product images if available
                },
                unit_amount: Math.round((embroidery.pricing?.subtotalPerPiece || 15) * 100) // Convert to cents
            },
            quantity: embroidery.quantity || 1
        };
        
        lineItems.push(mainItem);
        
        // Add individual addon items if needed for detailed breakdown
        if (embroidery.selectedAddons && embroidery.selectedAddons.length > 0) {
            // For simplicity, we'll include addons in the main item description
            // In a more complex setup, you could create separate line items for each addon
        }
        
        return lineItems;
    }

    formatEmbroideryDescription(embroidery) {
        let description = `Custom embroidery service\n`;
        description += `Size: ${embroidery.embroiderySize?.width || 3}" × ${embroidery.embroiderySize?.height || 2}"\n`;
        description += `Stitch count: ${(embroidery.stitchCount || 6000).toLocaleString()}\n`;
        
        if (embroidery.selectedAddons && embroidery.selectedAddons.length > 0) {
            description += `Additional services: ${embroidery.selectedAddons.join(', ')}\n`;
        }
        
        return description;
    }

    storeOrderData(sessionId, orderData) {
        try {
            // Store in localStorage for success page retrieval
            const storageData = {
                sessionId,
                orderData,
                timestamp: Date.now()
            };
            
            localStorage.setItem('embroidery_order_' + sessionId, JSON.stringify(storageData));
            
            // Clean up old stored orders (older than 24 hours)
            this.cleanupOldOrders();
            
        } catch (error) {
            console.error('Error storing order data:', error);
        }
    }

    cleanupOldOrders() {
        try {
            const cutoffTime = Date.now() - (24 * 60 * 60 * 1000); // 24 hours ago
            
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const key = localStorage.key(i);
                if (key && key.startsWith('embroidery_order_')) {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (data.timestamp < cutoffTime) {
                        localStorage.removeItem(key);
                    }
                }
            }
        } catch (error) {
            console.error('Error cleaning up old orders:', error);
        }
    }

    showPaymentLoading() {
        const orderBtn = document.getElementById('orderBtn');
        if (orderBtn) {
            orderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Payment...';
            orderBtn.disabled = true;
        }
        
        // Show overlay
        this.showPaymentOverlay('Processing your payment...');
    }

    showPaymentError(message) {
        // Reset button
        const orderBtn = document.getElementById('orderBtn');
        if (orderBtn) {
            orderBtn.innerHTML = '<i class="fas fa-credit-card"></i> Place Order';
            orderBtn.disabled = false;
        }
        
        // Hide overlay
        this.hidePaymentOverlay();
        
        // Show error message
        this.showError('Payment Error: ' + message);
    }

    showPaymentOverlay(message) {
        let overlay = document.getElementById('payment-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'payment-overlay';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                color: white;
                font-size: 1.2rem;
                font-weight: 500;
            `;
            document.body.appendChild(overlay);
        }
        
        overlay.innerHTML = `
            <div style="text-align: center;">
                <div style="margin-bottom: 1rem;">
                    <i class="fas fa-spinner fa-spin" style="font-size: 2rem;"></i>
                </div>
                <div>${message}</div>
            </div>
        `;
        overlay.style.display = 'flex';
    }

    hidePaymentOverlay() {
        const overlay = document.getElementById('payment-overlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }

    showError(message) {
        // Use GHL integration error display if available
        if (window.ghlIntegration) {
            window.ghlIntegration.showError(message);
        } else {
            alert(message);
        }
    }

    // Method to handle successful payment (for success page)
    static handlePaymentSuccess(sessionId) {
        try {
            // Retrieve order data
            const storageKey = 'embroidery_order_' + sessionId;
            const storedData = localStorage.getItem(storageKey);
            
            if (storedData) {
                const orderData = JSON.parse(storedData);
                
                // Update GHL opportunity status
                if (window.ghlIntegration && orderData.orderData.opportunityId) {
                    window.ghlIntegration.updateOpportunityStatus(
                        orderData.orderData.opportunityId, 
                        'won'
                    );
                }
                
                // Clean up stored data
                localStorage.removeItem(storageKey);
                
                return orderData.orderData;
            }
            
        } catch (error) {
            console.error('Error handling payment success:', error);
        }
        
        return null;
    }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', function() {
    window.paymentIntegration = new PaymentIntegration();
});

// Export for use in other scripts
window.PaymentIntegration = PaymentIntegration;

