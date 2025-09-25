import { Quote } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import Image from "next/image";

const testimonials = [
  {
    name: "John Smith",
    role: "HR Director",
    company: "Tech Solutions Inc.",
    testimonial: "This platform has revolutionized our hiring process. We've reduced our time-to-hire by 50% while making better decisions.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&h=300",
  },
  {
    name: "Lisa Chen",
    role: "Talent Acquisition Manager",
    company: "Global Innovations",
    testimonial: "The collaborative features and analytics have made our interview process so much more efficient and data-driven.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&h=300",
  },
  {
    name: "David Martinez",
    role: "CEO",
    company: "StartUp Hub",
    testimonial: "As a fast-growing startup, having a reliable interview platform has been crucial. This tool has exceeded our expectations.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&h=300",
  },
  {
    name: "John Doe",
    role: "Talent Acquisition Manager",
    company: "Global Innovations",
    testimonial: "The collaborative features and analytics have made our interview process so much more efficient and data-driven.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&h=300",
  },
];

const TestimonialSection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16  translate-y-8 animate-in"
          style={{
            animationDelay: "0.2s",
            animationFillMode: "forwards",
            animationTimingFunction: "ease-out",
            animationName: "slideUp",
          }}>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">What Our Clients Say</h2>
          <p className="mt-4 text-lg text-gray-600">
            Don not just take our word for it
          </p>
        </div>

        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full max-w-5xl mx-auto"
        >
          <CarouselContent>
            {testimonials.map((testimonial, index) => (
              <CarouselItem key={testimonial.name} className="md:basis-1/2 lg:basis-1/3">
                <div className="p-2">
                  <Card className="h-full">
                    <CardContent className="p-6 flex flex-col h-full">
                      <Quote className="w-8 h-8 text-blue-600 mb-4" />
                      <p className="text-gray-600 mb-6 flex-grow">{testimonial.testimonial}</p>
                      <div className="flex items-center">
                        <Image
                          src={testimonial.image}
                          alt={testimonial.name}
                          className="w-12 h-12 rounded-full object-cover mr-4"
                          width={48}
                          height={48}
                        />
                        <div>
                          <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                          <p className="text-sm text-gray-600">{testimonial.role}</p>
                          <p className="text-sm text-blue-600">{testimonial.company}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex" />
          <CarouselNext className="hidden md:flex" />
        </Carousel>
      </div>
    </section>
  );
};

export default TestimonialSection;
