"use client"

import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Briefcase,
  MapPin,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import Link from "next/link";
import { getAllFilterOptionsForJobs, getAllJobsForCandidate } from "@/actions/jobActions";
import Loader from "@/components/Loader";
import Pagination from "@/components/common/Pagination";
import { useSearchParams, useRouter } from 'next/navigation'
import { useSession } from "next-auth/react";


// Job data - in a real app, this would come from an API
// const jobsData = [
//   {
//     id: 1,
//     title: "Senior Frontend Developer",
//     company: "InterviewPro",
//     location: "San Francisco, CA",
//     type: "Full-time",
//     category: "Engineering",
//     experience: "3-5 years",
//     salary: "$120,000 - $150,000",
//     posted: "2 days ago",
//     description: "We're looking for a Senior Frontend Developer to join our growing team...",
//     featured: true,
//   },
//   {
//     id: 2,
//     title: "Product Manager",
//     company: "InterviewPro",
//     location: "New York, NY",
//     type: "Full-time",
//     category: "Product",
//     experience: "5+ years",
//     salary: "$130,000 - $160,000",
//     posted: "1 week ago",
//     description: "Join our product team to help shape the future of interview technology...",
//     featured: true,
//   },
//   {
//     id: 3,
//     title: "UX/UI Designer",
//     company: "InterviewPro",
//     location: "Remote",
//     type: "Full-time",
//     category: "Design",
//     experience: "2-4 years",
//     salary: "$90,000 - $120,000",
//     posted: "3 days ago",
//     description: "We're seeking a talented designer to create exceptional user experiences...",
//     featured: false,
//   },
//   {
//     id: 4,
//     title: "Backend Engineer",
//     company: "InterviewPro",
//     location: "Austin, TX",
//     type: "Full-time",
//     category: "Engineering",
//     experience: "3-6 years",
//     salary: "$125,000 - $155,000",
//     posted: "5 days ago",
//     description: "Help us build scalable backend systems and APIs...",
//     featured: false,
//   },
//   {
//     id: 5,
//     title: "DevOps Engineer",
//     company: "InterviewPro",
//     location: "Chicago, IL",
//     type: "Full-time",
//     category: "Engineering",
//     experience: "4+ years",
//     salary: "$130,000 - $160,000",
//     posted: "1 day ago",
//     description: "Join our DevOps team to build and maintain our cloud infrastructure...",
//     featured: false,
//   },
//   {
//     id: 6,
//     title: "Marketing Specialist",
//     company: "InterviewPro",
//     location: "Remote",
//     type: "Part-time",
//     category: "Marketing",
//     experience: "2-3 years",
//     salary: "$70,000 - $90,000",
//     posted: "2 weeks ago",
//     description: "Help us spread the word about our innovative interview platform...",
//     featured: false,
//   },
//   {
//     id: 7,
//     title: "Customer Success Manager",
//     company: "InterviewPro",
//     location: "Boston, MA",
//     type: "Full-time",
//     category: "Customer Support",
//     experience: "3+ years",
//     salary: "$80,000 - $100,000",
//     posted: "4 days ago",
//     description: "Work directly with our customers to ensure they get the most value...",
//     featured: false,
//   },
//   {
//     id: 8,
//     title: "Data Scientist",
//     company: "InterviewPro",
//     location: "Seattle, WA",
//     type: "Full-time",
//     category: "Data",
//     experience: "5+ years",
//     salary: "$140,000 - $170,000",
//     posted: "3 days ago",
//     description: "Use data to help us improve our interview recommendations and analytics...",
//     featured: true,
//   },
// ];

// Filter options

const Jobs = () => {

  const { data: session } = useSession();
  const [dataLoaded, setDataLoaded] = useState(false);
  const [jobsData, setJobsData] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Filters dropdown data
  const [locations, setLocations] = useState([]);
  const [jobTypes, setJobTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [experienceLevels, setExperienceLevels] = useState([]);

  // Filters
  const searchParams = useSearchParams()
  const router = useRouter()

  const [localSearchTerm, setLocalSearchTerm] = useState("")
  const searchTerm = searchParams.get('search') || ''
  const location = searchParams.get('location') || 'All Locations'
  const jobType = searchParams.get('jobType') || 'All Types'
  const category = searchParams.get('category') || 'All Categories'
  const experience = searchParams.get('experience') || 'All Experience'

  // Pagination
  const currentPage = Number(searchParams.get('page')) || 1
  const [totalValues, setTotalValues] = useState(0);
  const itemsPerPage = 5;



  const updateQuery = (key, value) => {
    const params = new URLSearchParams(searchParams)

    if (value === '' || value === 'All Locations' || value === 'All Types' || value === 'All Categories' || value === 'All Experience') {
      params.delete(key)  // Remove from URL if default
    } else {
      params.set(key, value)
    }

    // Reset to page 1 when filters/search changes
    if (key !== 'page') {
      params.set('page', '1')
    }

    router.push(`?${params.toString()}`)
  }


  //  Handle Search Button Click or Enter Key
  const handleSearch = () => {
    updateQuery('search', localSearchTerm);
  };

  useEffect(() => {

    const fetchAllFilter = async () => {
      const res = await getAllFilterOptionsForJobs()
      if (res?.success) {

        const locationsData = res?.data?.locations;
        const jobTypesData = res?.data?.jobTypes;
        const categoriesData = res?.data?.categories;
        const experienceLevelsData = res?.data?.experienceLevels;

        setLocations(["All Locations", ...locationsData]);
        setJobTypes(["All Types", ...jobTypesData]);
        setCategories(["All Categories", ...categoriesData]);
        setExperienceLevels(["All Experience", ...experienceLevelsData]);
      }
    }

    if (session?.user) fetchAllFilter()
  }, [session])


  useEffect(() => {
    const fetchAllJobs = async () => {
      const res = await getAllJobsForCandidate({
        page: currentPage,
        limit: itemsPerPage,
        filters: {
          ...(searchTerm && { search: searchTerm }),
          ...(location !== "All Locations" && { location }),
          ...(jobType !== "All Types" && { type: jobType }),
          ...(category !== "All Categories" && { category }),
          ...(experience !== "All Experience" && { experienceLevel: experience }),
        },


      });

      if (res.success) {
        const formattedData = formatJobsData(res.data?.jobs);
        setJobsData(formattedData);
        setTotalValues(res?.data?.total);
        setDataLoaded(true);
      }
    };
    fetchAllJobs();
  }, [currentPage, searchTerm, location, jobType, category, experience]);





  const formatJobsData = (jobs) => {
    return jobs.map(job => ({
      id: job?.id,
      title: job?.title,
      company: job?.organizationName,
      location: job?.location,
      type: job?.type,
      category: job?.category,
      experience: job?.experienceLevel,
      salary: `$${job?.salaryMin} - $${job?.salaryMax}`,
      posted: job?.createdAt.toLocaleDateString(),
      description: job?.description,
    }))
  }

  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 pt-16">
        {/* Hero Section */}
        <section className="px-4 sm:px-6 lg:px-8 py-16 bg-gradient-to-b from-blue-50 to-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-6 animate-fade-in">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900">
                Find Your Dream Job
              </h1>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                Join our team and help revolutionize the interview process
              </p>

              {/* Search Bar */}
              <div className="max-w-3xl mx-auto mt-8 relative">
                <div className="flex">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Search jobs, keywords, companies..."
                      className="pl-10 pr-4 py-3 w-full rounded-l-md border-r-0 focus-visible:ring-blue-600"
                      value={localSearchTerm}
                      onChange={(e) => setLocalSearchTerm(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSearch();
                        }
                      }}
                    />
                  </div>
                  <div className="flex space-x-1 ml-2">
                    <Button
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-l-md"
                      onClick={handleSearch}
                    >
                      <Search className=" text-white-400" />
                    </Button>

                    <Button
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => setShowFilters(!showFilters)}
                    >
                      <Filter className="h-4 w-4" />
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => {
                        router.push("/jobs");
                        setLocalSearchTerm("")
                      }}
                    >
                      Clear Filters
                    </Button>


                  </div>

                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filters Section */}
        <section className={`px-4 sm:px-6 lg:px-8 py-4 border-b border-gray-200 bg-white transition-all duration-300 ${showFilters ? 'opacity-100 max-h-96' : 'opacity-0 max-h-0 overflow-hidden'}`}>
          <div className="max-w-7xl mx-auto mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <Select value={location} onValueChange={(value) => updateQuery("location", value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Filter by location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                <Select value={jobType} onValueChange={(value) => updateQuery("jobType", value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Filter by job type" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <Select value={category} onValueChange={(value) => updateQuery("category", value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Experience</label>
                <Select value={experience} onValueChange={(value) => updateQuery("experience", value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Filter by experience" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map((exp) => (
                      <SelectItem key={exp} value={exp}>{exp}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </section>

        {/* Jobs List */}
        <section className="px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {totalValues} {totalValues === 1 ? 'Job' : 'Jobs'} Available
              </h2>
            </div>

            <div className="space-y-6">
              {jobsData?.length > 0 ? (
                jobsData.map((job, index) => (
                  <div
                    key={job.id}
                    className="opacity-0 translate-y-8 animate-in"
                    style={{
                      animationDelay: `${0.1 * (index + 1)}s`,
                      animationFillMode: "forwards",
                      animationTimingFunction: "ease-out",
                      animationName: "slideUp",
                    }}
                  >
                    <Card className={`overflow-hidden hover:shadow-md transition-all`}>
                      <CardContent className="p-0">
                        <Link href={`/jobs/${job.id}`} className="block p-6">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center">
                                <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                                {/* {job?.featured && (
                                  <Badge className="ml-2 bg-blue-600 text-white">Featured</Badge>
                                )} */}
                              </div>
                              <p className="text-blue-600 font-medium mt-1">{job.company}</p>

                              <div className="flex flex-wrap gap-4 mt-4">
                                <div className="flex items-center text-gray-600">
                                  <MapPin className="mr-1 h-4 w-4" />
                                  <span>{job.location}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                  <Briefcase className="mr-1 h-4 w-4" />
                                  <span>{job.type}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                  <Clock className="mr-1 h-4 w-4" />
                                  <span>Posted {job.posted}</span>
                                </div>
                              </div>

                              <div className="mt-4">
                                <Badge variant="outline" className="mr-2">{job.category}</Badge>
                                <Badge variant="outline" className="mr-2">{job.experience}</Badge>
                                <Badge variant="outline">{job.salary}</Badge>
                              </div>
                            </div>

                            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                              View Job
                            </Button>
                          </div>
                        </Link>
                      </CardContent>
                    </Card>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-xl text-gray-600">No jobs found matching your criteria.</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      router.push("/jobs");
                      setLocalSearchTerm("")
                    }}
                  >
                    Reset Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <Pagination currentPage={currentPage} updateQuery={updateQuery} totalValues={totalValues} itemsPerPage={itemsPerPage} />

    </>
  );
};

export default Jobs;