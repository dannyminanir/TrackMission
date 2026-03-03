import React from "react";
import { Link } from "react-router-dom";

const Hero: React.FC = () => {
  return (
    <section className="relative w-full font-bold overflow-hidden pt-28 pb-16 sm:pb-24">
      {/* Background image */}
      {/* <div
        className="absolute inset-0 w-full h-full bg-cover bg-center"
        style={{ backgroundImage: "url('/Rectangle51.jpg')" }}
      ></div> */}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-D9D9D9"></div>

      {/* Content */}
      <div className="relative max-w-6xl mx-auto px-4 flex flex-col lg:flex-row items-center justify-between gap-10">
        {/* Left text */}
        <div className="flex flex-col gap-6 text-center lg:text-left">
          <div className="flex flex-col gap-4">
            <p className="text-gray-800 text-3xl sm:text-4xl lg:text-6xl leading-tight">
              Your Missions,
              <br />
              Streamlined from <br />
              <span className="bg-gradient-to-r from-[#4D8FFA]/70 to-[#11A677]/70 bg-clip-text text-transparent">
                Start to Approval.
              </span>
            </p>
            <p className="text-gray-800 text-sm sm:text-base max-w-xl mx-auto lg:mx-0">
              From request to mission expenses. All in one smooth, automated flow.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 sm:gap-5 mt-4">
            <Link
              to="/apply"
              className="bg-primaryColor-700 text-white rounded-lg px-6 py-2 text-sm sm:text-base text-center"
            >
              Get Started
            </Link>
            <button className="bg-accent-400 text-white rounded-lg px-6 py-2 text-sm sm:text-base">
              Request Demo
            </button>
          </div>
        </div>

        {/* Right images stacked */}
        <div className="relative w-full max-w-md mt-8 lg:mt-0">
          <img
            src="/Group40.png"
            alt="Mission preview background"
            className="w-full h-auto border-gray-50"
          />
          <img
            src="/Frame400.png"
            alt="Mission preview overlay"
            className="absolute w-2/3 sm:w-1/2 -bottom-6 right-4 border-gray-50 z-10"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
