// TestimonialSection.jsx
import './TestimonialSection.css';

// eslint-disable-next-line react-refresh/only-export-components
export const Testimonials = [
    {
        name: "Shamshad",
        role: "Freelance",
        company: "Self",
        image: "https://api.dicebear.com/9.x/pixel-art/svg?seed=shamshad",
        quote: "As a Freelancer, I need to share large design files with clients securely. CloudShare makes it effortless.",
        rating: 5,
    },
    {
        name: "Sadik",
        role: "Frontend Engineer",
        company: "IBM",
        image: "https://randomuser.me/api/portraits/men/46.jpg",
        quote: "Managing frontend assets using React and Node has never been smoother. The sharing features are top-notch.",
        rating: 4,
    },
    {
        name: "Alex Carey",
        role: "Backend Developer",
        company: "Samsung",
        image: "https://randomuser.me/api/portraits/men/19.jpg",
        quote: "Building APIs with Spring Boot means huge artifacts. CloudShare handles them without breaking a sweat.",
        rating: 2,
    },
    {
        name: "Rabada",
        role: "Project Manager",
        company: "TechSolutions Ltd",
        image: "https://randomuser.me/api/portraits/men/59.jpg",
        quote: "Managing project files across multiple teams used to be chaos. CloudShare brought order to everything.",
        rating: 3,
    },
];

const StarRating = ({ rating }) => (
    <div className="tc-stars">
        {Array.from({ length: 5 }, (_, i) => (
            <svg key={i} className="star" viewBox="0 0 16 16">
                <polygon
                    points="8,1 10.2,6 15.5,6.6 11.5,10.3 12.7,15.5 8,12.7 3.3,15.5 4.5,10.3 0.5,6.6 5.8,6"
                    className={i < rating ? 'star-fill' : 'star-empty'}
                />
            </svg>
        ))}
    </div>
);

const TestimonialCard = ({ name, role, company, image, quote, rating }) => (
    <div className="testimonial-card">
        <span className="tc-quote-mark">"</span>
        <StarRating rating={rating} />
        <p className="tc-quote">"{quote}"</p>
        <div className="tc-divider" />
        <div className="tc-author">
            <img
                className="tc-avatar"
                src={image}
                alt={name}
                onError={(e) => { e.target.style.background = '#1a1a1a'; }}
            />
            <div className="tc-info">
                <div className="tc-name">{name}</div>
                <div className="tc-role">{role}</div>
                <span className="tc-company">{company}</span>
            </div>
        </div>
    </div>
);

const TestimonialSection = () => (
    <section className="testimonials-section">
        <div className="ts-bg-grid" />
        <div className="ts-glow" />

        <div className="ts-header">
            <span className="ts-label">Testimonials</span>
            <div className="ts-bar" />
            <h2 className="ts-title">
                Loved by <span className="ts-accent">Professionals</span>
            </h2>
            <p className="ts-subtitle">See what our users say about CloudShare.</p>
        </div>

        <div className="ts-grid">
            {Testimonials.map((t) => (
                <TestimonialCard key={t.name} {...t} />
            ))}
        </div>
    </section>
);

export default TestimonialSection;