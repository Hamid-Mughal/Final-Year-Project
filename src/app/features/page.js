"use client"

import { useState } from "react";
import {
  Layout,
  Briefcase,
  Building,
  UserCheck,
  BarChart4,
  Search,
  Calendar,
  UserPlus,
  MessageSquare,
  FileText,
  CheckCircle,
  Bot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import CountUp from 'react-countup';

const Features = () => {

  const [activeTab, setActiveTab] = useState("all");

  const features = [
    {
      title: "AI Interview System",
      description: "Automated interviews with Agentic AI based interviewing system for fair candidate evaluation.",
      icon: <Bot className="h-12 w-12 text-purple-500" />,
      category: "employers"
    },
    {
      title: "Remote Job Posting",
      description: "Easily post and manage remote job opportunities with comprehensive details.",
      icon: <Briefcase className="h-12 w-12 text-green-500" />,
      category: "employers"
    },
    {
      title: "Analytics Dashboard",
      description: "Get insights into your remote hiring process with analytics.",
      icon: <BarChart4 className="h-12 w-12 text-blue-500" />,
      category: "employers"
    },
    {
      title: "Job Search",
      description: "Find your perfect remote role with job search and filtering.",
      icon: <Search className="h-12 w-12 text-red-500" />,
      category: "candidates"
    },
    {
      title: "Application Tracking",
      description: "Track your remote job applications with real-time status updates.",
      icon: <FileText className="h-12 w-12 text-orange-500" />,
      category: "candidates"
    },
    {
      title: "Automated Interviews",
      description: "Complete AI-driven interviews at your convenience, anywhere in the world.",
      icon: <MessageSquare className="h-12 w-12 text-yellow-500" />,
      category: "candidates"
    },
    {
      title: "Profile Builder",
      description: "Create a profile that helps you stand out to employers.",
      icon: <UserPlus className="h-12 w-12 text-pink-500" />,
      category: "candidates"
    },
    {
      title: "Interview Feedback",
      description: "Receive detailed feedback and insights from your AI interviews.",
      icon: <MessageSquare className="h-12 w-12 text-cyan-500" />,
      category: "candidates"
    },

  ];

  const filteredFeatures = activeTab === "all"
    ? features
    : features.filter(feature => feature.category === activeTab || feature.category === "both");

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-24 pb-16">
      <div className="container px-4 mx-auto">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Powerful Features for <span className="text-blue-600">Everyone</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Our platform offers comprehensive tools for both employers and job seekers
            to streamline the hiring process from start to finish.
          </p>
        </div>

        {/* Features tabs */}
        <Tabs
          defaultValue="all"
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full max-w-4xl mx-auto mb-12"
        >
          <div className="flex justify-center mb-8">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="all">All Features</TabsTrigger>
              <TabsTrigger value="employers">For Employers</TabsTrigger>
              <TabsTrigger value="candidates">For Job Seekers</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value={activeTab} className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFeatures.map((feature, index) => (
                <Card key={index} className="border border-gray-200 transition-all duration-200 hover:shadow-md hover:border-blue-200">
                  <CardHeader className="pb-4">
                    <div className="mb-4">{feature.icon}</div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                    {feature.category !== "all" && (
                      <Badge
                        variant="outline"
                        className={`mt-2 ${feature.category === "employers"
                          ? "text-blue-600 border-blue-200 bg-blue-50"
                          : feature.category === "candidates"
                            ? "text-green-600 border-green-200 bg-green-50"
                            : "text-purple-600 border-purple-200 bg-purple-50"
                          }`}
                      >
                        {feature.category === "employers"
                          ? "For Employers"
                          : feature.category === "candidates"
                            ? "For Job Seekers"
                            : "For Everyone"}
                      </Badge>
                    )}
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-600">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* CTA Section */}
        <div className="bg-blue-600 text-white rounded-2xl p-8 md:p-12 mt-16 max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to transform your hiring process?</h2>
              <p className="text-blue-100 mb-6 md:mb-0 max-w-lg">
                Join thousands of companies and job seekers who have streamlined their recruiting and job search experience.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href={"/auth/signup"}>
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                  Sign Up Now
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Statistics Section */}
        <div className="mt-24 text-center">
          <h2 className="text-3xl font-bold mb-12">Trusted by thousands of companies and job seekers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="p-6">
              <p className="text-4xl font-bold text-blue-600 mb-2"><CountUp end={100} enableScrollSpy />+</p>
              <p className="text-gray-600">Companies</p>
            </div>
            <div className="p-6">
              <p className="text-4xl font-bold text-blue-600 mb-2"><CountUp end={5000} enableScrollSpy />+</p>
              <p className="text-gray-600">Job Seekers</p>
            </div>
            <div className="p-6">
              <p className="text-4xl font-bold text-blue-600 mb-2"><CountUp end={1000} enableScrollSpy />+</p>
              <p className="text-gray-600">Jobs Posted</p>
            </div>
            <div className="p-6">
              <p className="text-4xl font-bold text-blue-600 mb-2"><CountUp end={2000} enableScrollSpy />+</p>
              <p className="text-gray-600">Successful Hires</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;