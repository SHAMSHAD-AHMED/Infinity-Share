
import './FeatureSection.css';


const features = [
    {

        id: 'upload',
        title: 'Easy file upload',
        desc: 'Quickly Upload Your Files with our intuitive drag-drop interface',
        icon: (
            <svg viewBox="0 0 24 24" className="feature-icon">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
        ),
    },
    {
        id: 'storage',
        title: 'Secure storage',
        desc: 'End-to-end encryption keeps your files private and protected at all times.',
        icon: (
            <svg viewBox="0 0 24 24" className="feature-icon">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
        ),
    },
    {
        id: 'sharing',
        title: 'Simple sharing',
        desc: 'Generate shareable links instantly. Set expiry dates and access permissions.',
        icon: (
            <svg viewBox="0 0 24 24" className="feature-icon">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/>
                <circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
        ),
    },
    {
        id: 'credits',
        title: 'Flexible credits',
        desc: 'Pay only for what you use. Top up anytime, roll over unused credits monthly.',
        icon: (
            <svg viewBox="0 0 24 24" className="feature-icon">
                <line x1="12" y1="1" x2="12" y2="23"/>
                <path d="M17 5H9.5a3.5 3.5 0 1 0 0 7h5a3.5 3.5 0 1 1 0 7H6"/>
            </svg>
        ),
    },
    {
        id: 'management',
        title: 'File management',
        desc: 'Organize with folders, tags, and filters. Rename, move, and bulk-delete with ease.',
        icon: (
            <svg viewBox="0 0 24 24" className="feature-icon">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
        ),
    },
    {
        id: 'history',
        title: 'Transaction history',
        desc: 'Full audit trail of uploads, shares, downloads, and credit usage in one dashboard.',
        icon: (
            <svg viewBox="0 0 24 24" className="feature-icon">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
        ),
    },
];

const FeatureSection = () => {
    return (
        <section className="features-section">
            <div className="features-bg-grid" />

            <div className="features-header">
                <span className="features-label">Everything you need</span>
                <div className="features-bar" />
                <h2 className="features-title">
                    Powerful <span className="features-accent">Features</span>
                </h2>
                <p className="features-subtitle">
                    One platform to upload, store, share and manage all your files — simply and securely.
                </p>
            </div>

            <div className="features-grid">
                {features.map((f) => (
                    <div key={f.id} className="feature-card">
                        <div className="feature-icon-wrap">{f.icon}</div>
                        <h3 className="feature-card-title">{f.title}</h3>
                        <p className="feature-card-desc">{f.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FeatureSection;