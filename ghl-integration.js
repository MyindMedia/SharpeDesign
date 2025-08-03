/**
 * Go High Level Integration Module
 * Handles lead capture, contact creation, and opportunity management
 */

class GHLIntegration {
    constructor() {
        this.config = {
            apiBaseUrl: 'https://rest.gohighlevel.com/v1',
            webhookUrl: '', // Set from config or GHL page
            locationId: '', // Your GHL location ID
            apiKey: '', // Your GHL API key
            pipelineId: '', // Your sales pipeline ID
            stageId: '' // Initial stage for new opportunities
        };
        
        this.init();
    }

    init() {
        // Load configuration from hidden inputs or config
        this.loadConfiguration();
        
        // Bind events
        this.bindEvents();
        
        // Check for existing GHL contact data
        this.checkExistingContact();
    }

    loadConfiguration() {
        // Load from hidden inputs (set by GHL page)
        const webhookUrl = document.getElementById('ghl-webhook-url')?.value;
        if (webhookUrl) {
            this.config.webhookUrl = webhookUrl;
        }

        // Load from global config if available
        if (typeof GHL_CONFIG !== 'undefined') {
            Object.assign(this.config, GHL_CONFIG);
        }
    }

    bindEvents() {
        // Get Quote button - captures lead information
        const getQuoteBtn = document.getElementById('getQuoteBtn');
        if (getQuoteBtn) {
            getQuoteBtn.addEventListener('click', () => this.handleGetQuote());
        }

        // Place Order button - creates opportunity
        const orderBtn = document.getElementById('orderBtn');
        if (orderBtn) {
            orderBtn.addEventListener('click', () => this.handlePlaceOrder());
        }
    }

    checkExistingContact() {
        // Check if we're in a GHL environment with existing contact data
        const urlParams = new URLSearchParams(window.location.search);
        const contactId = urlParams.get('contact_id') || document.getElementById('ghl-contact-id')?.value;
        
        if (contactId) {
            this.prefillContactInfo(contactId);
        }
    }

    async prefillContactInfo(contactId) {
        try {
            // In a real implementation, you would fetch contact data from GHL API
            // For now, we'll simulate this with localStorage or URL parameters
            const contactData = this.getContactDataFromURL();
            
            if (contactData) {
                document.getElementById('customerName').value = contactData.name || '';
                document.getElementById('customerEmail').value = contactData.email || '';
                document.getElementById('customerPhone').value = contactData.phone || '';
            }
        } catch (error) {
            console.error('Error prefilling contact info:', error);
        }
    }

    getContactDataFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return {
            name: urlParams.get('name') || '',
            email: urlParams.get('email') || '',
            phone: urlParams.get('phone') || ''
        };
    }

    async handleGetQuote() {
        try {
            // Show customer info section
            this.showCustomerInfoSection();
            
            // Scroll to customer info section
            document.getElementById('customerInfoSection').scrollIntoView({ 
                behavior: 'smooth' 
            });
            
            // Change button to show next step
            const getQuoteBtn = document.getElementById('getQuoteBtn');
            getQuoteBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            getQuoteBtn.disabled = true;
            
            // Simulate processing time
            setTimeout(() => {
                getQuoteBtn.style.display = 'none';
                document.getElementById('orderBtn').style.display = 'inline-flex';
            }, 1500);
            
        } catch (error) {
            console.error('Error handling get quote:', error);
            this.showError('Failed to process quote request. Please try again.');
        }
    }

    showCustomerInfoSection() {
        const section = document.getElementById('customerInfoSection');
        if (section) {
            section.style.display = 'block';
            section.classList.add('fade-in');
        }
    }

    async handlePlaceOrder() {
        try {
            // Validate customer information
            if (!this.validateCustomerInfo()) {
                return;
            }

            // Collect all order data
            const orderData = this.collectOrderData();
            
            // Create or update contact in GHL
            const contactId = await this.createOrUpdateContact(orderData.customer);
            
            // Create opportunity in GHL
            const opportunityId = await this.createOpportunity(contactId, orderData);
            
            // Send to webhook if configured
            if (this.config.webhookUrl) {
                await this.sendWebhookData(orderData, contactId, opportunityId);
            }
            
            // Proceed to payment
            this.proceedToPayment(orderData);
            
        } catch (error) {
            console.error('Error placing order:', error);
            this.showError('Failed to process order. Please try again.');
        }
    }

    validateCustomerInfo() {
        const name = document.getElementById('customerName').value.trim();
        const email = document.getElementById('customerEmail').value.trim();
        
        if (!name) {
            this.showError('Please enter your full name.');
            document.getElementById('customerName').focus();
            return false;
        }
        
        if (!email || !this.isValidEmail(email)) {
            this.showError('Please enter a valid email address.');
            document.getElementById('customerEmail').focus();
            return false;
        }
        
        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    collectOrderData() {
        // Get calculator data
        const calculatorData = window.calculator ? window.calculator.getOrderData() : {};
        
        // Get customer data
        const customerData = {
            name: document.getElementById('customerName').value.trim(),
            email: document.getElementById('customerEmail').value.trim(),
            phone: document.getElementById('customerPhone').value.trim(),
            projectDescription: document.getElementById('projectDescription').value.trim()
        };
        
        // Combine all data
        return {
            customer: customerData,
            embroidery: calculatorData,
            timestamp: new Date().toISOString(),
            source: 'embroidery-calculator'
        };
    }

    async createOrUpdateContact(customerData) {
        try {
            // In a real implementation, this would call GHL API
            // For now, we'll simulate with a webhook or form submission
            
            const contactData = {
                firstName: customerData.name.split(' ')[0],
                lastName: customerData.name.split(' ').slice(1).join(' '),
                email: customerData.email,
                phone: customerData.phone,
                source: 'Embroidery Calculator',
                tags: ['embroidery-lead', 'calculator-generated']
            };
            
            // Simulate API call
            console.log('Creating/updating contact:', contactData);
            
            // Return simulated contact ID
            return 'contact_' + Date.now();
            
        } catch (error) {
            console.error('Error creating contact:', error);
            throw error;
        }
    }

    async createOpportunity(contactId, orderData) {
        try {
            const opportunityData = {
                contactId: contactId,
                pipelineId: this.config.pipelineId,
                stageId: this.config.stageId,
                title: `Embroidery Order - ${orderData.customer.name}`,
                monetaryValue: orderData.embroidery.pricing?.totalCost || 0,
                source: 'Embroidery Calculator',
                notes: this.formatOrderNotes(orderData)
            };
            
            // Simulate API call
            console.log('Creating opportunity:', opportunityData);
            
            // Return simulated opportunity ID
            return 'opportunity_' + Date.now();
            
        } catch (error) {
            console.error('Error creating opportunity:', error);
            throw error;
        }
    }

    formatOrderNotes(orderData) {
        const { embroidery, customer } = orderData;
        
        let notes = `Embroidery Calculator Order\n\n`;
        notes += `Quantity: ${embroidery.quantity}\n`;
        notes += `Size: ${embroidery.embroiderySize?.width}" × ${embroidery.embroiderySize?.height}"\n`;
        notes += `Area: ${embroidery.embroiderySize?.area?.toFixed(2)} sq in\n`;
        notes += `Stitch Count: ${embroidery.stitchCount?.toLocaleString()}\n`;
        notes += `Total Cost: $${embroidery.pricing?.totalCost?.toFixed(2)}\n\n`;
        
        if (embroidery.selectedAddons?.length > 0) {
            notes += `Additional Services:\n`;
            embroidery.selectedAddons.forEach(addon => {
                notes += `- ${addon}\n`;
            });
            notes += `\n`;
        }
        
        if (customer.projectDescription) {
            notes += `Project Description:\n${customer.projectDescription}\n\n`;
        }
        
        notes += `Generated: ${new Date().toLocaleString()}`;
        
        return notes;
    }

    async sendWebhookData(orderData, contactId, opportunityId) {
        try {
            const webhookData = {
                ...orderData,
                contactId,
                opportunityId,
                event: 'embroidery_order_created'
            };
            
            const response = await fetch(this.config.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(webhookData)
            });
            
            if (!response.ok) {
                throw new Error(`Webhook failed: ${response.status}`);
            }
            
            console.log('Webhook sent successfully');
            
        } catch (error) {
            console.error('Error sending webhook:', error);
            // Don't throw - webhook failure shouldn't stop the order process
        }
    }

    proceedToPayment(orderData) {
        // Trigger payment processing
        if (window.paymentIntegration) {
            window.paymentIntegration.processPayment(orderData);
        } else {
            console.error('Payment integration not available');
            this.showError('Payment system not available. Please contact us directly.');
        }
    }

    showError(message) {
        // Create or update error display
        let errorDiv = document.getElementById('ghl-error-message');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.id = 'ghl-error-message';
            errorDiv.className = 'error-message';
            errorDiv.style.cssText = `
                background: #fee;
                border: 1px solid #fcc;
                color: #c33;
                padding: 1rem;
                border-radius: 8px;
                margin: 1rem 0;
                font-weight: 500;
            `;
            
            // Insert before action buttons
            const actionButtons = document.querySelector('.action-buttons');
            if (actionButtons) {
                actionButtons.parentNode.insertBefore(errorDiv, actionButtons);
            }
        }
        
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }

    // Utility method for GHL page integration
    static initializeFromGHL(config = {}) {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                window.ghlIntegration = new GHLIntegration();
                if (config) {
                    Object.assign(window.ghlIntegration.config, config);
                }
            });
        } else {
            window.ghlIntegration = new GHLIntegration();
            if (config) {
                Object.assign(window.ghlIntegration.config, config);
            }
        }
    }
}

// Auto-initialize if not in iframe
if (window.self === window.top) {
    GHLIntegration.initializeFromGHL();
}

// Export for use in other scripts
window.GHLIntegration = GHLIntegration;

