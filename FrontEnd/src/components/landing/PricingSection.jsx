import './PricingSection.css';

const plans = [
    {
        name: "Free",
        price: "0",
        period: "forever free",
        description: "Perfect for getting started",
        features: [
            "5 file uploads",
            "Basic file sharing",
            "7-day file retention",
            "Email support",
        ],
        cta: "Get Started",
        highlighted: false,
    },
    {
        name: "Pro",
        price: "500",
        period: "per month",
        description: "For individuals with daily needs",
        features: [
            "500 file uploads",
            "Advanced file sharing",
            "30-day file retention",
            "Priority email support",
            "File analytics",
        ],
        cta: "Go Pro",
        highlighted: true,
    },
    {
        name: "Ultimate",
        price: "2000",
        period: "per month",
        description: "For business and production",
        features: [
            "20,000 file uploads",
            "Unlimited file sharing",
            "Unlimited file retention",
            "24/7 priority support",
            "Advanced analytics",
            "API access",
        ],
        cta: "Get Ultimate",
        highlighted: false,
    },
];

const CheckIcon = () => (
    <span className="pc-check">
        <svg viewBox="0 0 12 12" className="pc-check-svg">
            <polyline points="2,6 5,9 10,3" />
        </svg>
    </span>
);

const PricingSection = () => {
    return (
        <section className="pricing-section">
            <div className="pricing-bg-grid" />
            <div className="pricing-glow" />

            <div className="pricing-header">
                <span className="pricing-label">Pricing</span>
                <div className="pricing-bar" />
                <h2 className="pricing-title">
                    Simple, <span className="pricing-accent">Transparent</span> Pricing
                </h2>
                <p className="pricing-subtitle">
                    Choose a plan that works for you. Upgrade anytime as your needs grow.
                </p>
            </div>

            <div className="pricing-grid">
                {plans.map((plan) => (
                    <div
                        key={plan.name}
                        className={`pricing-card ${plan.highlighted ? 'pricing-card--hot' : ''}`}
                    >
                        {plan.highlighted && (
                            <div className="pricing-badge">Most Popular</div>
                        )}

                        <div className="pc-name">{plan.name}</div>
                        <div className="pc-desc">{plan.description}</div>

                        <div className="pc-price">
                            <span className={`pc-currency ${plan.highlighted ? 'pc-currency--accent' : ''}`}>
                                ₹
                            </span>
                            <span className={`pc-amount ${plan.highlighted ? 'pc-amount--accent' : ''}`}>
                                {plan.price}
                            </span>
                        </div>

                        <div className="pc-period">{plan.period}</div>

                        <div className="pc-divider" />

                        <ul className="pc-features">
                            {plan.features.map((f) => (
                                <li key={f}>
                                    <CheckIcon />
                                    {f}
                                </li>
                            ))}
                        </ul>

                        <button
                            className={`pc-cta ${plan.highlighted ? 'pc-cta--solid' : 'pc-cta--outline'}`}
                        >
                            {plan.cta}
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default PricingSection;