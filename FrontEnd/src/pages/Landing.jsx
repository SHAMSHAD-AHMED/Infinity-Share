import HeroSection from "../components/landing/HeroSection.jsx";
import FeaturesSection from "../components/landing/FeaturesSection.jsx";
import PricingSection from "../components/landing/PricingSection.jsx";
import TestimonialSection from "../components/landing/TestimonialSection.jsx";
import CTASection from "../components/landing/CTASection.jsx";
import FooterSection from "../components/landing/FooterSection.jsx";
import {useClerk, useUser} from "@clerk/clerk-react";
import {useNavigate} from "react-router";
import {useEffect} from "react";


const Landing = () => {
    const {openSignIn,openSignUp}=useClerk();
    const {isSignedIn}=useUser();
    const navigate = useNavigate();

    useEffect(()=>{
        if (isSignedIn) {
            navigate("/dashboard");
        }

    },[isSignedIn,navigate])
  return (
      <div className="landing-page" style={{ background: "#0a0a0a" }}>
          <HeroSection openSignIn={openSignIn} openSignUp={openSignUp} />
          <FeaturesSection />
          <PricingSection />
          <TestimonialSection />
          <CTASection openSignUp={openSignUp} />
          <FooterSection />
      </div>
  )
}
export default Landing;