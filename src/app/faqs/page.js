"use client"

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

const FAQs = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const faqCategories = [
    { id: "all", label: "All FAQs" },
    { id: "general", label: "General" },
    { id: "employers", label: "For Employers" },
    { id: "candidates", label: "For Job Seekers" },
    { id: "ai", label: "AI Interviews" },
    { id: "technical", label: "Technical" }
  ];

  const faqItems = [
    {
      question: "How do AI interviews work?",
      answer: "Our AI conducts text-based interviews using natural language processing. It asks relevant questions based on the job requirements and evaluates responses using advanced algorithms to ensure fair assessment.",
      category: "ai"
    },
    {
      question: "Is it free to create a candidate profile?",
      answer: "Yes, creating a candidate profile is completely free. You can create your profile, take AI interviews, and apply to remote positions without any charges.",
      category: "candidates"
    },
    {
      question: "How does GetRemotely ensure fair evaluation?",
      answer: "Our AI is designed to evaluate candidates based purely on their responses and qualifications, eliminating human bias. The system uses standardized criteria for all candidates.",
      category: "ai"
    },
    {
      question: "Can I edit my job posting after it's published?",
      answer: "Yes, you can edit your remote job posting at any time. Simply go to your dashboard, find the job listing you want to edit, and click on the 'Edit' button.",
      category: "employers"
    },
    {
      question: "How long do job postings stay active?",
      answer: "Remote job postings remain active for 30 days by default. You can always extend or renew your job posting from your dashboard.",
      category: "employers"
    },
    {
      question: "What happens after the AI interview?",
      answer: "After completing the AI interview, your responses are evaluated automatically. You'll receive feedback and if shortlisted, you'll be notified for the next steps in the hiring process.",
      category: "candidates"
    },
    {
      question: "Can I retake an AI interview?",
      answer: "Each position allows one AI interview attempt to ensure fairness. However, you can practice with our sample interviews to get comfortable with the format.",
      category: "ai"
    },
    {
      question: "How do I prepare for an AI interview?",
      answer: "We recommend reviewing the job requirements carefully, ensuring a stable internet connection, and finding a quiet space. Our system will guide you through the process step by step.",
      category: "ai"
    },
    {
      question: "Do you offer refunds?",
      answer: "We offer a 7-day money-back guarantee for all new employer subscriptions. If you're not satisfied with our service, please contact our support team within 7 days of your purchase.",
      category: "pricing"
    },
    {
      question: "Is my data secure?",
      answer: "Yes, we take data security very seriously. We use industry-standard encryption and security measures to protect your personal and interview data.",
      category: "technical"
    },
    {
      question: "How do I reset my password?",
      answer: "To reset your password, click on the 'Forgot Password' link on the login page. Enter your email address, and we'll send you instructions to reset your password.",
      category: "technical"
    },
    {
      question: "How can I contact support?",
      answer: "You can contact our support team by clicking on the 'Support' link in the footer, or by emailing support@getremotely.com. Our team is available Monday to Friday, 9am to 6pm EST.",
      category: "general"
    },
    {
      question: "Can I delete my account?",
      answer: "Yes, you can delete your account from your account settings. Please note that this action is irreversible and all your data will be permanently deleted.",
      category: "general"
    }
  ];

  // Filter FAQs based on search query and selected category
  const filteredFAQs = faqItems.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeTab === "all" || faq.category === activeTab;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h1>
          <p className="text-lg text-gray-600">
            Find answers to common questions about our platform. If you can not find what you are looking for, feel free to contact our support team.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input 
              type="text"
              placeholder="Search for questions..."
              className="pl-10 py-6 text-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setSearchQuery("")}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* FAQ Categories */}
        <div className="max-w-4xl mx-auto mb-10">
          <Tabs 
            value={activeTab} 
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="w-full flex flex-wrap justify-start mb-8 bg-transparent h-auto gap-2">
              {faqCategories.map((category) => (
                <TabsTrigger 
                  key={category.id} 
                  value={category.id}
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-4 py-2 rounded-full"
                >
                  {category.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={activeTab} className="mt-0">
              {filteredFAQs.length > 0 ? (
                <Accordion type="single" collapsible className="w-full space-y-4">
                  {filteredFAQs.map((faq, index) => (
                    <AccordionItem 
                      key={index} 
                      value={`item-${index}`}
                      className="border border-gray-200 rounded-lg overflow-hidden shadow-sm"
                    >
                      <AccordionTrigger className="px-6 py-4 hover:bg-gray-50 text-left font-medium text-lg">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="px-6 py-4 bg-white text-gray-600">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="text-center py-12">
                  <h3 className="text-xl font-medium text-gray-700 mb-2">No results found</h3>
                  <p className="text-gray-500 mb-6">We could not find any FAQs matching your search.</p>
                  <Button onClick={() => setSearchQuery("")}>Clear Search</Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Still have questions section */}
        <div className="max-w-4xl mx-auto mt-16 bg-white rounded-xl shadow-md overflow-hidden">
          <div className="md:flex">
            <div className="md:flex-1 p-8">
              <div className="uppercase tracking-wide text-sm text-blue-600 font-semibold">Still have questions?</div>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">Get in touch with our support team</h2>
              <p className="mt-2 text-gray-600">
                Our support team is here to help you with any questions or issues you might have. 
                We typically respond within 24 hours on business days.
              </p>
              <div className="mt-6">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Contact Support
                </Button>
              </div>
            </div>
            <div className="md:flex-1 md:flex md:flex-col justify-between p-8 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <div>
                <h3 className="text-xl font-semibold mb-2">Contact Information</h3>
                <p className="mb-4">Our support team is available Monday to Friday, 9am to 6pm EST.</p>
                <div className="space-y-2">
                  <p className="flex items-center">
                    <span className="mr-2">Email:</span>
                    <a href="mailto:support@getremotely.com" className="underline">support@getremotely.com</a>
                  </p>
                  <p className="flex items-center">
                    <span className="mr-2">Phone:</span>
                    <a href="tel:+11234567890" className="underline">+92 (303) 5383338</a>
                  </p>
                </div>
              </div>
              <div className="mt-6 md:mt-0">
                <p className="text-sm text-blue-100">
                  For sales inquiries, please contact 
                  <a href="mailto:sales@getremotely.com" className="underline ml-1">sales@getremotely.com</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQs;
