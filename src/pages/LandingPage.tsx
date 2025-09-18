import React from "react";
import HeadLanding from "../LandingPage/HeadLanding";
import Hero from "../LandingPage/Hero";
import Features from "../LandingPage/Features";
import Working from "../LandingPage/Working";
import Feedback from "../LandingPage/Feedback";
import Pricing from "../LandingPage/Pricing";
import Footer from "../LandingPage/Footer";



const LandingPage: React.FC = () => {
  return (
    <div 
      className="relative min-h-screen w-full bg-cover bg-center"
      style={{ backgroundImage: "url('src/assets/Rectangle51.jpg')" }}
    >
      {/* Optional overlay for blur/darkening */}
      <div className="absolute inset-0 bg-primaryColor-10/50 opacity-50 backdrop-blur-sm"></div>

      {/* Content */}
      <div className="relative z-10">
        <HeadLanding />
        <div className="mt-20">
          <Hero />
        </div>
        <Features />
        <Working />
        <Pricing/>
        <Feedback />
        
        <Footer/>
      </div>
    </div>
  )
};

export default LandingPage;
