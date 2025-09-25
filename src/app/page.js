
import { Button } from "@/components/ui/button";
import {
  ChevronRight, Bot, Globe, UserCheck, ArrowRight, Home, FileText,
} from "lucide-react";
import TeamSection from "@/components/TeamSection";
import TestimonialSection from "@/components/TestimonialSection";
import Link from "next/link";

const HomePage = () => {



  return (
    <>
      <div className="min-h-screen bg-white pt-16">
        {/* Hero Section */}
        <section className="px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-b from-purple-50 to-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-8 animate-fade-in">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900">
                AI-Powered Remote Job Interviews
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Transform your hiring process with AI-driven interviews, automated evaluations, and a dedicated platform for remote opportunities.
              </p>
              <div className="pt-4">
                <Link href="/jobs">
                  <Button
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-full transition-all duration-200 hover:scale-105"
                  >
                    Get Started <ChevronRight className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-4 sm:px-6 lg:px-8 pb-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div
                className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-500 opacity-0 translate-y-8 animate-in"
                style={{
                  animationDelay: "0.2s",
                  animationFillMode: "forwards",
                  animationTimingFunction: "ease-out",
                  animationName: "slideUp",
                }}
              >
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Bot className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">AI-Driven Interviews</h3>
                <p className="text-gray-600">
                  Our AI conducts unbiased interviews and evaluates candidates automatically for fair assessment.
                </p>
              </div>

              {/* Feature 2 */}
              <div
                className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-500 opacity-0 translate-y-8 animate-in"
                style={{
                  animationDelay: "0.4s",
                  animationFillMode: "forwards",
                  animationTimingFunction: "ease-out",
                  animationName: "slideUp",
                }}
              >
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Globe className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Remote-First Platform</h3>
                <p className="text-gray-600">
                  Exclusively focused on remote job opportunities, making it easier to find and manage remote positions.
                </p>
              </div>

              {/* Feature 3 */}
              <div
                className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-500 opacity-0 translate-y-8 animate-in"
                style={{
                  animationDelay: "0.6s",
                  animationFillMode: "forwards",
                  animationTimingFunction: "ease-out",
                  animationName: "slideUp",
                }}
              >
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-orange-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Application Tracking</h3>
                <p className="text-gray-600">
                  Track your remote job applications with real-time status updates.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <TeamSection />

        {/* Testimonial Section */}
        <TestimonialSection />

        {/* CTA Section */}
        <section className="px-4 sm:px-6 lg:px-8 py-20 bg-linear-to-bl from-sky-500 to-indigo-500">
          <div className="max-w-4xl mx-auto text-center opacity-0 translate-y-8 animate-in"
            style={{
              animationDelay: "0.2s",
              animationFillMode: "forwards",
              animationTimingFunction: "ease-out",
              animationName: "slideUp",
            }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
              Ready to Transform Your Remote Hiring Process?
            </h2>
            <p className="text-purple-100 text-lg mb-8">
              Join companies leveraging AI for better remote hiring decisions.
            </p>
            {/* <Button
              size="lg"
              variant="secondary"
              className="bg-white text-blue-600 hover:bg-purple-50 px-8 py-6 text-lg rounded-full"
            >
              Start Free Trial <ArrowRight className="ml-2" />
            </Button> */}
          </div>
        </section>
      </div>
    </>
  );
};

export default HomePage;



