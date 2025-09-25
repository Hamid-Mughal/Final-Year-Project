import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const About = () => {
  return (
    <>
      <div className="min-h-screen bg-white pt-16">
        {/* Hero Section */}
        <section className="px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-b from-purple-50 to-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-6 animate-fade-in">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900">
                About GetRemotely
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We are revolutionizing remote hiring through AI-powered interviews and intelligent candidate evaluation.
              </p>
            </div>
          </div>
        </section>

        {/* Company Story */}
        <section className="px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div
                className="opacity-0 translate-y-8 animate-in"
                style={{
                  animationDelay: "0.2s",
                  animationFillMode: "forwards",
                  animationTimingFunction: "ease-out",
                  animationName: "slideUp",
                }}
              >
                <Image
                  src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&h=900&q=80"
                  alt="AI Interview"
                  className="w-full h-auto rounded-lg shadow-lg"
                  width={500}
                  height={500}
                />
              </div>
              <div
                className="opacity-0 translate-y-8 animate-in"
                style={{
                  animationDelay: "0.4s",
                  animationFillMode: "forwards",
                  animationTimingFunction: "ease-out",
                  animationName: "slideUp",
                }}
              >
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
                <p className="text-lg text-gray-600 mb-6">
                  GetRemotely was born from a vision to transform the remote hiring landscape. In an era where remote work has become the norm, we recognized the need for a more efficient, fair, and AI-driven approach to hiring.
                </p>
                <p className="text-lg text-gray-600 mb-6">
                  We have built a platform that combines cutting-edge AI technology with a deep understanding of remote work dynamics. Our AI-powered interviews ensure unbiased evaluations while our comprehensive profiles and job management tools create a seamless experience for both employers and candidates.
                </p>
                <p className="text-lg text-gray-600">
                  Today, we are proud to be at the forefront of remote hiring innovation, helping organizations find the best talent globally while ensuring every candidate gets a fair opportunity.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Mission and Values */}
        <section className="px-4 sm:px-6 lg:px-8 py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission & Values</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We believe in creating a world where talent meets opportunity through fair, effective interviews.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  title: "Innovation",
                  description: "Pioneering AI-driven remote hiring solutions",
                  delay: "0.2s",
                },
                {
                  title: "Fairness",
                  description: "Ensuring unbiased candidate evaluation",
                  delay: "0.3s",
                },
                {
                  title: "Efficiency",
                  description: "Streamlining the remote hiring process",
                  delay: "0.4s",
                },
                {
                  title: "Accessibility",
                  description: "Making remote opportunities available to all",
                  delay: "0.5s",
                },
                {
                  title: "Transparency",
                  description: "Keeping candidates informed at every step",
                  delay: "0.6s",
                },
                {
                  title: "Excellence",
                  description: "Delivering the best matches for remote positions",
                  delay: "0.7s",
                },
              ].map((value, index) => (
                <div
                  key={index}
                  className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 opacity-0 translate-y-8 animate-in"
                  style={{
                    animationDelay: value.delay,
                    animationFillMode: "forwards",
                    animationTimingFunction: "ease-out",
                    animationName: "slideUp",
                  }}
                >
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Join Us CTA */}
        <section className="px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-4xl mx-auto text-center opacity-0 translate-y-8 animate-in"
            style={{
              animationDelay: "0.2s",
              animationFillMode: "forwards",
              animationTimingFunction: "ease-out",
              animationName: "slideUp",
            }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
              Join Our Journey
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              We are always looking for talented individuals who share our passion for transforming the interview experience.
            </p>
            <Link href={"/jobs"}>
              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                View Open Positions <ArrowRight className="ml-2" />
              </Button>
            </Link>

          </div>
        </section>
      </div>
    </>
  );
};

export default About;
