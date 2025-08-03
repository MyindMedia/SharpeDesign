// Enhanced Integration Module for Stripe and Go High Level API

class AdvancedIntegrationManager {
    constructor(config = {}) {
        this.config = {
            stripePublicKey: config.stripePublicKey || 'pk_test_YOUR_STRIPE_PUBLIC_KEY',
            ghlApiKey: config.ghlApiKey || 'YOUR_GHL_API_KEY',
            ghlLocationId: config.ghlLocationId || 'YOUR_GHL_LOCATION_ID',
            backendUrl: config.backendUrl || '/api',
            webhookEndpoint: config.webhookEndpoint || '/webhook/stripe',
            ...config
        };
        
        this.stripe = null;
        this.isInitialized = false;
    }

    async initialize() {
        try {
            await this.loadStripe();
            this.isInitialized = true;
            console.log('Integration Manager initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Integration Manager:', error);
            throw error;
        }
    }

    async loadStripe() {
        // Load Stripe.js dynamically if not already loaded
        if (typeof Stripe === 'undefined') {
            await this.loadScript('https://js.stripe.com/v3/');
        }
        
        this.stripe = Stripe(this.config.stripePublicKey);
        return this.stripe;
    }

    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Stripe Payment Processing
    async createPaymentIntent(orderData) {
        try {
            const response = await fetch(`${this.config.backendUrl}/create-payment-intent`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: Math.round(orderData.order.totalCost * 100), // Convert to cents
                    currency: 'usd',
                    automatic_payment_methods: {
                        enabled: true,
                    },
                    metadata: {
                        orderId: this.generateOrderId(),
                        customerEmail: orderData.customer.email,
                        customerName: orderData.customer.name,
                        quantity: orderData.order.quantity.toString(),
                        stitchCount: orderData.order.stitchCount.toString(),
                        addons: orderData.order.addons.join(', ')
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating payment intent:', error);
            throw new Error('Failed to create payment intent');
        }
    }

    async processPayment(orderData) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            // Create payment intent
            const { client_secret } = await this.createPaymentIntent(orderData);

            // Create payment form elements
            const elements = this.stripe.elements();
            const paymentElement = elements.create('payment');
            
            // Mount payment element to DOM
            const paymentContainer = this.createPaymentContainer();
            paymentElement.mount(paymentContainer);

            // Handle form submission
            return await this.handlePaymentSubmission(elements, client_secret, orderData);

        } catch (error) {
            console.error('Payment processing error:', error);
            throw error;
        }
    }

    createPaymentContainer() {
        // Create payment form container
        const container = document.createElement('div');
        container.id = 'payment-element';
        container.style.cssText = `
            margin: 20px 0;
            padding: 20px;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            background: #f9fafb;
        `;
        
        // Insert into modal
        const modalBody = document.querySelector('.modal-body');
        const customerInfo = document.querySelector('.customer-info');
        modalBody.insertBefore(container, customerInfo.nextSibling);
        
        return '#payment-element';
    }

    async handlePaymentSubmission(elements, clientSecret, orderData) {
        const { error, paymentIntent } = await this.stripe.confirmPayment({
            elements,
            clientSecret,
            confirmParams: {
                return_url: window.location.origin + '/payment-success',
                payment_method_data: {
                    billing_details: {
                        name: orderData.customer.name,
                        email: orderData.customer.email,
                        phone: orderData.customer.phone,
                    }
                }
            },
            redirect: 'if_required'
        });

        if (error) {
            throw new Error(error.message);
        }

        if (paymentIntent.status === 'succeeded') {
            // Payment successful, submit to GHL
            await this.submitToGHL(orderData, paymentIntent.id);
            return { success: true, paymentIntent };
        }

        throw new Error('Payment was not completed');
    }

    // Go High Level API Integration
    async submitToGHL(orderData, paymentIntentId = null) {
        try {
            // First, create or update contact
            const contact = await this.createGHLContact(orderData.customer);
            
            // Then create opportunity
            const opportunity = await this.createGHLOpportunity(contact.id, orderData, paymentIntentId);
            
            // Add custom fields and notes
            await this.addGHLCustomFields(contact.id, orderData);
            
            return { contact, opportunity };
        } catch (error) {
            console.error('GHL submission error:', error);
            throw new Error('Failed to submit to Go High Level');
        }
    }

    async createGHLContact(customerData) {
        const contactData = {
            firstName: customerData.name.split(' ')[0],
            lastName: customerData.name.split(' ').slice(1).join(' ') || '',
            email: customerData.email,
            phone: customerData.phone,
            source: 'Embroidery Calculator',
            tags: ['embroidery-customer', 'calculator-lead']
        };

        const response = await fetch(`https://rest.gohighlevel.com/v1/contacts/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.config.ghlApiKey}`,
                'Content-Type': 'application/json',
                'Version': '2021-07-28'
            },
            body: JSON.stringify(contactData)
        });

        if (!response.ok) {
            // If contact already exists, try to update
            if (response.status === 422) {
                return await this.updateGHLContact(customerData);
            }
            throw new Error(`GHL Contact API error: ${response.status}`);
        }

        return await response.json();
    }

    async updateGHLContact(customerData) {
        // Search for existing contact by email
        const searchResponse = await fetch(
            `https://rest.gohighlevel.com/v1/contacts/search/duplicate?email=${encodeURIComponent(customerData.email)}`,
            {
                headers: {
                    'Authorization': `Bearer ${this.config.ghlApiKey}`,
                    'Version': '2021-07-28'
                }
            }
        );

        if (searchResponse.ok) {
            const searchResult = await searchResponse.json();
            if (searchResult.contacts && searchResult.contacts.length > 0) {
                const contactId = searchResult.contacts[0].id;
                
                // Update existing contact
                const updateResponse = await fetch(`https://rest.gohighlevel.com/v1/contacts/${contactId}`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${this.config.ghlApiKey}`,
                        'Content-Type': 'application/json',
                        'Version': '2021-07-28'
                    },
                    body: JSON.stringify({
                        phone: customerData.phone,
                        tags: ['embroidery-customer', 'calculator-lead']
                    })
                });

                return await updateResponse.json();
            }
        }

        throw new Error('Failed to create or update GHL contact');
    }

    async createGHLOpportunity(contactId, orderData, paymentIntentId) {
        const opportunityData = {
            title: `Embroidery Order - ${orderData.order.quantity} pieces`,
            status: paymentIntentId ? 'won' : 'open',
            value: orderData.order.totalCost,
            source: 'Embroidery Calculator',
            contactId: contactId,
            notes: this.generateOrderNotes(orderData, paymentIntentId)
        };

        const response = await fetch(`https://rest.gohighlevel.com/v1/pipelines/${this.config.ghlLocationId}/opportunities`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.config.ghlApiKey}`,
                'Content-Type': 'application/json',
                'Version': '2021-07-28'
            },
            body: JSON.stringify(opportunityData)
        });

        if (!response.ok) {
            throw new Error(`GHL Opportunity API error: ${response.status}`);
        }

        return await response.json();
    }

    async addGHLCustomFields(contactId, orderData) {
        const customFields = {
            'embroidery_quantity': orderData.order.quantity.toString(),
            'embroidery_stitch_count': orderData.order.stitchCount.toString(),
            'embroidery_addons': orderData.order.addons.join(', '),
            'embroidery_total_cost': orderData.order.totalCost.toString(),
            'embroidery_order_date': new Date().toISOString()
        };

        for (const [field, value] of Object.entries(customFields)) {
            try {
                await fetch(`https://rest.gohighlevel.com/v1/contacts/${contactId}/customFields`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.config.ghlApiKey}`,
                        'Content-Type': 'application/json',
                        'Version': '2021-07-28'
                    },
                    body: JSON.stringify({
                        key: field,
                        value: value
                    })
                });
            } catch (error) {
                console.warn(`Failed to set custom field ${field}:`, error);
            }
        }
    }

    generateOrderNotes(orderData, paymentIntentId) {
        let notes = `Embroidery Order Details:\n\n`;
        notes += `Quantity: ${orderData.order.quantity} pieces\n`;
        notes += `Stitch Count: ${orderData.order.stitchCount.toLocaleString()} stitches\n`;
        notes += `Price Tier: ${orderData.order.priceTier}\n`;
        notes += `Base Price: $${orderData.order.basePrice.toFixed(2)} per piece\n`;
        
        if (orderData.order.stitchSurcharge > 0) {
            notes += `Stitch Surcharge: $${orderData.order.stitchSurcharge.toFixed(2)} per piece\n`;
        }
        
        if (orderData.order.addons.length > 0) {
            notes += `Additional Services: ${orderData.order.addons.join(', ')}\n`;
            notes += `Addons Total: $${orderData.order.addonsTotal.toFixed(2)} per piece\n`;
        }
        
        notes += `\nSubtotal per piece: $${orderData.order.subtotalPerPiece.toFixed(2)}\n`;
        notes += `Total Cost: $${orderData.order.totalCost.toFixed(2)}\n`;
        
        if (paymentIntentId) {
            notes += `\nPayment Status: Paid\n`;
            notes += `Stripe Payment ID: ${paymentIntentId}\n`;
        }
        
        notes += `\nOrder submitted via Embroidery Calculator on ${new Date().toLocaleString()}`;
        
        return notes;
    }

    generateOrderId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 5);
        return `EMB-${timestamp}-${random}`.toUpperCase();
    }

    // Webhook handling for payment confirmations
    async handleStripeWebhook(event) {
        switch (event.type) {
            case 'payment_intent.succeeded':
                await this.handlePaymentSuccess(event.data.object);
                break;
            case 'payment_intent.payment_failed':
                await this.handlePaymentFailure(event.data.object);
                break;
            default:
                console.log(`Unhandled event type: ${event.type}`);
        }
    }

    async handlePaymentSuccess(paymentIntent) {
        try {
            // Update GHL opportunity status to 'won'
            const metadata = paymentIntent.metadata;
            if (metadata.customerEmail) {
                // Find contact and update opportunity
                console.log('Payment succeeded for:', metadata.customerEmail);
                // Additional logic to update GHL records
            }
        } catch (error) {
            console.error('Error handling payment success:', error);
        }
    }

    async handlePaymentFailure(paymentIntent) {
        try {
            // Handle failed payment
            const metadata = paymentIntent.metadata;
            console.log('Payment failed for:', metadata.customerEmail);
            // Additional logic to handle failed payments
        } catch (error) {
            console.error('Error handling payment failure:', error);
        }
    }

    // Utility methods
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    validateConfig() {
        const required = ['stripePublicKey', 'ghlApiKey', 'ghlLocationId'];
        const missing = required.filter(key => !this.config[key] || this.config[key].includes('YOUR_'));
        
        if (missing.length > 0) {
            console.warn('Missing or placeholder configuration:', missing);
            return false;
        }
        
        return true;
    }
}

// Enhanced calculator with full integration
class IntegratedEmbroideryCalculator extends EmbroideryCalculator {
    constructor(integrationConfig = {}) {
        super();
        this.integrationManager = new AdvancedIntegrationManager(integrationConfig);
        this.setupIntegration();
    }

    async setupIntegration() {
        try {
            if (this.integrationManager.validateConfig()) {
                await this.integrationManager.initialize();
                console.log('Integration setup complete');
            } else {
                console.warn('Integration not configured - running in demo mode');
            }
        } catch (error) {
            console.error('Integration setup failed:', error);
        }
    }

    async processOrder() {
        if (!this.validateCustomerInfo()) {
            return;
        }

        this.proceedPayment.classList.add('loading');
        this.proceedPayment.textContent = 'Processing...';

        try {
            const orderData = this.getOrderData();
            
            if (this.integrationManager.isInitialized && this.integrationManager.validateConfig()) {
                // Real integration
                const result = await this.integrationManager.processPayment(orderData);
                this.showSuccessMessage('Payment processed successfully!');
            } else {
                // Demo mode
                await this.simulateOrderProcessing(orderData);
                this.showSuccessMessage('Order submitted successfully! (Demo Mode)');
            }
            
        } catch (error) {
            console.error('Order processing error:', error);
            this.showError(error.message || 'There was an error processing your order. Please try again.');
        } finally {
            this.proceedPayment.classList.remove('loading');
            this.proceedPayment.innerHTML = '<i class="fas fa-credit-card"></i> Proceed to Payment';
        }
    }

    showSuccessMessage(message = 'Order submitted successfully!') {
        const successHTML = `
            <div class="success-message">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>${message}</h3>
                <p>Thank you for your order. You will receive a confirmation email shortly.</p>
                <button class="btn btn-primary" onclick="calculator.hideOrderModal()">
                    Close
                </button>
            </div>
        `;
        
        this.orderSummaryContent.parentNode.innerHTML = successHTML;
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AdvancedIntegrationManager, IntegratedEmbroideryCalculator };
}

// Global initialization with integration
document.addEventListener('DOMContentLoaded', () => {
    // Use configuration from config.js
    const integrationConfig = {
        stripePublicKey: CONFIG.STRIPE_PUBLIC_KEY,
        ghlApiKey: CONFIG.GHL_API_KEY, // Note: This should not be exposed in frontend
        ghlLocationId: CONFIG.GHL_LOCATION_ID,
        backendUrl: CONFIG.API_BASE_URL
    };
    
    // Initialize integrated calculator
    window.calculator = new IntegratedEmbroideryCalculator(integrationConfig);
});

