import Image from "next/image";
import { Card, CardContent } from "./ui/card";

const teamMembers = [
  {
    name: "Sarah Johnson",
    role: "CEO & Founder",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&h=300",
    bio: "Leading innovation in interview technology",
  },
  {
    name: "Michael Chen",
    role: "CTO",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&h=300",
    bio: "Tech visionary with 15+ years experience",
  },
  {
    name: "Emily Rodriguez",
    role: "Head of Product",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&h=300",
    bio: "Driving product strategy and innovation",
  },
];

const TeamSection = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16  translate-y-8 animate-in" 
          style={{
            animationDelay: "0.2s",
            animationFillMode: "forwards",
            animationTimingFunction: "ease-out",
            animationName: "slideUp",
          }}>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">Meet Our Team</h2>
          <p className="mt-4 text-lg text-gray-600">
            The passionate people behind our success
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
            <div
              key={member.name}
              className="translate-y-8 animate-in"
              style={{
                animationDelay: `${0.2 * (index + 1)}s`,
                animationFillMode: "forwards",
                animationTimingFunction: "ease-out",
                animationName: "slideUp",
              }}
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6">
                  <Image
                    src={member.image}
                    alt={member.name}
                    className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                    width={128}
                  height={128}
                  />
                  <h3 className="text-xl font-semibold text-gray-900 text-center">{member.name}</h3>
                  <p className="text-blue-600 text-center mb-2">{member.role}</p>
                  <p className="text-gray-600 text-center">{member.bio}</p>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;