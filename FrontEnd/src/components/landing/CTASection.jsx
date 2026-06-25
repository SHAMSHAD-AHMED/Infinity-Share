import './CTASection.css';

const CTASection = ({ openSignUp }) => {
    return (
        <section className="cta-section">
            <div className="cta-container">
                <div className="cta-content">
                    <div className="cta-text">
                        <h2 className="cta-title">
                            <span>Ready to get started?</span>
                            <span className="cta-highlight">
                                Create your account today.
                            </span>
                        </h2>
                    </div>

                    <div className="cta-button-wrap">
                        <button className="btn-primary" onClick={() => openSignUp()}>
                            Sign up for free
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTASection;