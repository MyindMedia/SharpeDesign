/**
 * Configuration for Embroidery Calculator with GHL Integration
 * Update these values with your actual API keys and settings
 */

const CONFIG = {
    business: {
        name: "Sharpe Design",
        phone: "(555) 123-4567", // Update with your actual phone
        email: "info@sharpedesign.com", // Update with your actual email
        website: "https://sharpedesign.com", // Update with your actual website
        tagline: "Professional Custom Embroidery",
        logo: "sharpe-design-logo.png"
    },
    
    // Stripe Configuration
    stripe: {
        stripePublishableKey: "pk_test_your_stripe_publishable_key_here", // Replace with your Stripe publishable key
        successUrl: window.location.origin + "/payment-success",
        cancelUrl: window.location.origin + "/payment-cancelled",
        currency: "usd",
        paymentMethods: ["card"]
    },
    
    // Go High Level Configuration
    ghl: {
        apiBaseUrl: "https://rest.gohighlevel.com/v1",
        locationId: "your_ghl_location_id_here", // Replace with your GHL location ID
        apiKey: "your_ghl_api_key_here", // Replace with your GHL API key
        webhookUrl: "https://your-webhook-url.com/embroidery-order", // Replace with your webhook URL
        
        // Pipeline Configuration
        pipelineId: "your_pipeline_id_here", // Replace with your sales pipeline ID
        stageId: "your_initial_stage_id_here", // Replace with initial stage ID for new opportunities
        
        // Tags to apply to new contacts
        contactTags: ["embroidery-lead", "calculator-generated", "website-lead"],
        
        // Custom fields mapping (optional)
        customFields: {
            stitchCount: "custom_field_stitch_count",
            embroiderySize: "custom_field_embroidery_size",
            projectType: "custom_field_project_type"
        }
    },
    
    // Calculator Settings
    calculator: {
        // Minimum stitch count
        minStitchCount: 6000,
        
        // Stitch surcharge rate (per 1000 stitches above minimum)
        stitchSurchargeRate: 0.50,
        
        // Pricing tiers
        pricingTiers: [
            { min: 1, max: 3, price: 15.00 },
            { min: 4, max: 6, price: 12.00 },
            { min: 7, max: 12, price: 10.00 },
            { min: 13, max: 24, price: 8.00 },
            { min: 25, max: 36, price: 7.00 },
            { min: 37, max: 48, price: 6.00 },
            { min: 49, max: Infinity, price: 5.50 }
        ],
        
        // Add-on services pricing
        addons: {
            patchSewing: 2.00,
            multiColor: 0.50,
            bulkyItems: 0.50,
            backpacksTotes: 2.50,
            baggingService: 0.50,
            namesNumbers: 6.00
        }
    },
    
    // Image Analysis Settings
    imageAnalysis: {
        maxFileSize: 10 * 1024 * 1024, // 10MB
        allowedTypes: ["image/jpeg", "image/png", "image/svg+xml", "image/gif"],
        apiEndpoint: "/api/image/analyze" // Relative to current domain
    },
    
    // Feature Flags
    features: {
        imageUpload: true,
        sizeBasedCalculation: true,
        ghlIntegration: true,
        stripePayments: true,
        webhookNotifications: true
    }
};

// GHL-specific configuration (can be overridden by GHL page settings)
const GHL_CONFIG = {
    // These will be populated by GHL page or URL parameters
    contactId: "",
    opportunityId: "",
    webhookUrl: "",
    
    // Form field mappings for GHL
    fieldMappings: {
        name: "customerName",
        email: "customerEmail", 
        phone: "customerPhone",
        description: "projectDescription"
    }
};

// Payment-specific configuration
const PAYMENT_CONFIG = {
    stripePublishableKey: CONFIG.stripe.stripePublishableKey,
    successUrl: CONFIG.stripe.successUrl,
    cancelUrl: CONFIG.stripe.cancelUrl,
    currency: CONFIG.stripe.currency,
    paymentMethods: CONFIG.stripe.paymentMethods
};

// Export configurations for use in other modules
window.CONFIG = CONFIG;
window.GHL_CONFIG = GHL_CONFIG;
window.PAYMENT_CONFIG = PAYMENT_CONFIG;

// Utility function to update configuration from GHL page
function updateConfigFromGHL(ghlData) {
    if (ghlData.contactId) {
        GHL_CONFIG.contactId = ghlData.contactId;
    }
    
    if (ghlData.opportunityId) {
        GHL_CONFIG.opportunityId = ghlData.opportunityId;
    }
    
    if (ghlData.webhookUrl) {
        GHL_CONFIG.webhookUrl = ghlData.webhookUrl;
    }
    
    // Update hidden form fields
    const contactIdField = document.getElementById('ghl-contact-id');
    if (contactIdField && ghlData.contactId) {
        contactIdField.value = ghlData.contactId;
    }
    
    const opportunityIdField = document.getElementById('ghl-opportunity-id');
    if (opportunityIdField && ghlData.opportunityId) {
        opportunityIdField.value = ghlData.opportunityId;
    }
    
    const webhookUrlField = document.getElementById('ghl-webhook-url');
    if (webhookUrlField && ghlData.webhookUrl) {
        webhookUrlField.value = ghlData.webhookUrl;
    }
}

// Auto-detect GHL environment and update configuration
function detectGHLEnvironment() {
    // Check URL parameters for GHL data
    const urlParams = new URLSearchParams(window.location.search);
    const ghlData = {};
    
    if (urlParams.get('contact_id')) {
        ghlData.contactId = urlParams.get('contact_id');
    }
    
    if (urlParams.get('opportunity_id')) {
        ghlData.opportunityId = urlParams.get('opportunity_id');
    }
    
    if (urlParams.get('webhook_url')) {
        ghlData.webhookUrl = urlParams.get('webhook_url');
    }
    
    // Check for GHL global variables (if available)
    if (typeof window.ghlData !== 'undefined') {
        Object.assign(ghlData, window.ghlData);
    }
    
    // Update configuration if GHL data found
    if (Object.keys(ghlData).length > 0) {
        updateConfigFromGHL(ghlData);
    }
}

// Run GHL detection when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', detectGHLEnvironment);
} else {
    detectGHLEnvironment();
}

// Export utility functions
window.updateConfigFromGHL = updateConfigFromGHL;
window.detectGHLEnvironment = detectGHLEnvironment;

