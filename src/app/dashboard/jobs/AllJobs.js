"use client"

import {useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  ArrowUpDown,
  MoreHorizontal,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Briefcase,
  Filter
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useSession } from "next-auth/react";
import { getJobsByRole, deleteJob, getAllFilterOptionsForJobs } from "@/actions/jobActions";
import { capitalize } from "@/lib/utils";
import Loader from "@/components/Loader";
import { useRouter, useSearchParams } from "next/navigation";
import Pagination from "@/components/common/Pagination";
import { DeleteDialog } from "@/components/common/DeleteDialog";

// Sample data for jobs
// const jobsData = [
//   {
//     id: "1",
//     title: "Senior Software Engineer",
//     organizationName: "TechCorp",
//     location: "New York, NY",
//     type: "Full-time",
//     experienceLevel: "Senior",
//     category: "Engineering",
//     applications: 24,
//     status: "ACTIVE",
//     postedDate: "2023-04-10",
//   },
//   {
//     id: "2",
//     title: "UX Designer",
//     organizationName: "DesignHub",
//     location: "San Francisco, CA",
//     type: "Full-time",
//     experienceLevel: "Mid-level",
//     category: "Design",
//     applications: 18,
//     status: "ACTIVE",
//     postedDate: "2023-04-12",
//   },
//   {
//     id: "3",
//     title: "Product Manager",
//     organizationName: "InnovateCo",
//     location: "Remote",
//     type: "Full-time",
//     experienceLevel: "Senior",
//     category: "Product",
//     applications: 32,
//     status: "ACTIVE",
//     postedDate: "2023-04-15",
//   },
//   {
//     id: "4",
//     title: "Marketing Specialist",
//     organizationName: "GrowthInc",
//     location: "Chicago, IL",
//     type: "Contract",
//     experienceLevel: "Entry-level",
//     category: "Marketing",
//     applications: 15,
//     status: "closed",
//     postedDate: "2023-04-05",
//   },
//   {
//     id: "5",
//     title: "DevOps Engineer",
//     organizationName: "CloudTech",
//     location: "Austin, TX",
//     type: "Full-time",
//     experienceLevel: "Mid-level",
//     category: "Engineering",
//     applications: 11,
//     status: "ACTIVE",
//     postedDate: "2023-04-18",
//   },
//   {
//     id: "6",
//     title: "Sales Representative",
//     organizationName: "SalesPro",
//     location: "Miami, FL",
//     type: "Full-time",
//     experienceLevel: "Entry-level",
//     category: "Sales",
//     applications: 9,
//     status: "ACTIVE",
//     postedDate: "2023-04-20",
//   },
//   {
//     id: "7",
//     title: "Data Scientist",
//     organizationName: "DataCorp",
//     location: "Boston, MA",
//     type: "Full-time",
//     experienceLevel: "Senior",
//     category: "Data",
//     applications: 20,
//     status: "ACTIVE",
//     postedDate: "2023-04-17",
//   },
//   {
//     id: "8",
//     title: "Content Writer",
//     organizationName: "ContentHub",
//     location: "Remote",
//     type: "Part-time",
//     experienceLevel: "Mid-level",
//     category: "Content",
//     applications: 7,
//     status: "ACTIVE",
//     postedDate: "2023-04-19",
//   },
// ];


const JobsList = () => {

  const { data: session, } = useSession();
  const [jobs, setJobs] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState("postedDate");
  const [sortOrder, setSortOrder] = useState("desc");

  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);



  // Filters dropdown data
  const [statuses, setStatuses] = useState([]);
  const [jobTypes, setJobTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [experienceLevels, setExperienceLevels] = useState([]);



  // Filters
  const searchParams = useSearchParams()
  const router = useRouter()

  const [localSearchTerm, setLocalSearchTerm] = useState("")
  const searchTerm = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'All Statuses'
  const jobType = searchParams.get('jobType') || 'All Types'
  const category = searchParams.get('category') || 'All Categories'
  const experience = searchParams.get('experience') || 'All Experience'


  // Pagination
  const currentPage = Number(searchParams.get('page')) || 1
  const [totalValues, setTotalValues] = useState(0);
  const itemsPerPage = 5;


  const updateQuery = (key, value) => {
    const params = new URLSearchParams(searchParams)

    if (value === '' || value === "All Statuses" || value === 'All Types' || value === 'All Categories' || value === 'All Experience') {
      params.delete(key)
    } else {
      params.set(key, value)
    }

    // Reset to page 1 when search changes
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

        const statusesData = res?.data?.statuses;
        const jobTypesData = res?.data?.jobTypes;
        const categoriesData = res?.data?.categories;
        const experienceLevelsData = res?.data?.experienceLevels;

        setStatuses(["All Statuses", ...statusesData])
        setJobTypes(["All Types", ...jobTypesData]);
        setCategories(["All Categories", ...categoriesData]);
        setExperienceLevels(["All Experience", ...experienceLevelsData]);
      }
    }

    if (session?.user) fetchAllFilter();

  }, [session])


  useEffect(() => {


    const fetchJobs = async () => {
      const res = await getJobsByRole({
        limit: itemsPerPage,
        page: currentPage,
        filters: {
          ...(searchTerm && { search: searchTerm }),
          ...(status !== "All Statuses" && { status }),
          ...(jobType !== "All Types" && { type: jobType }),
          ...(category !== "All Categories" && { category }),
          ...(experience !== "All Experience" && { experienceLevel: experience }),
        },
      });
      if (res.success === true) {
        let fetchedJobs = await res?.data?.jobs;
        const formattedData = formatJobsData(fetchedJobs)
        setJobs(formattedData);
        setTotalValues(res?.data?.total)
        setDataLoaded(true)
      }

    }
    if (session?.user) fetchJobs();


  }, [session, searchTerm, jobType, category, experience, currentPage, status])


  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };


  const openDeleteDialog = (value) => {
    setSelectedItem(value);
    setTimeout(() => {
      setDialogOpen(true);
    }, 50); // Slight delay to allow dropdown to close
  };

  const closeDeleteDialog = () => {
    setDialogOpen(false);
    setTimeout(() => {
      setSelectedItem(null);
    }, 100); // Delay reset to prevent re-render during focus cleanup
  };


  const handleDeleteJob = async (id) => {

    try {

      const res = await deleteJob(id);

      if (res?.success === true) {
        toast.success(res?.message, { position: "bottom-right" });
        const deletedJob = res?.data;
        const filteredJobs = jobs.filter((job) => {
          return job?.id !== deletedJob?.id
        });
        setJobs(filteredJobs);
      }

    } catch (error) {
      console.error(error);
      toast.error(res?.message, { position: "bottom-right" });
    }

  };


  const formatJobsData = (jobsData) => {

    return jobsData.map((job) => ({
      id: job.id,
      title: job.title || "N/A",
      organizationName: job.organizationName || "N/A",
      location: job.location || "N/A",
      type: job.type || "Remote",
      experienceLevel: job.experienceLevel || "N/A",
      category: job.category || "N/A",
      applications: job._count?.applications ?? 0,
      status: job.status || "",
      postedDate: new Date(job.createdAt).toLocaleDateString(),
    }))

  }


  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }

  return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
            <p className="text-muted-foreground">
              Manage your job listings and applications
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard/jobs/create">
              <Plus className="mr-2 h-4 w-4" /> Create Job
            </Link>
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-start">
          <div className="w-full md:w-64 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center">
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Job Status</label>
                  <select
                    className="w-full p-2 border rounded-md text-sm"
                    value={status}
                    onChange={(e) => updateQuery("status", e.target.value)}
                  >
                    {statuses.map(type => (
                      <option key={type} value={type}>{capitalize(type)}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Job Type</label>
                  <select
                    className="w-full p-2 border rounded-md text-sm"
                    value={jobType}
                    onChange={(e) => updateQuery("jobType", e.target.value)}
                  >
                    {jobTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <select
                    className="w-full p-2 border rounded-md text-sm"
                    value={category}
                    onChange={(e) => updateQuery("category", e.target.value)}
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Experience Level</label>
                  <select
                    className="w-full p-2 border rounded-md text-sm"
                    value={experience}
                    onChange={(e) => updateQuery("experience", e.target.value)}
                  >
                    {experienceLevels.map(exp => (
                      <option key={exp} value={exp}>{capitalize(exp)}</option>
                    ))}
                  </select>
                </div>

                <Button
                  variant="outline"
                  className="w-full mt-2"
                  onClick={() => {
                    router.push("/dashboard/jobs");
                    setLocalSearchTerm("")

                  }}
                >
                  Reset Filters
                </Button>
              </CardContent>
            </Card>

            {/* <Card>
            <CardHeader>
              <CardTitle className="text-base">Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total Jobs</span>
                <span className="font-medium">{totalValues}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Active Jobs</span>
                <span className="font-medium">{jobs.filter(job => job.status === "ACTIVE").length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total Applications</span>
                <span className="font-medium">{jobs.reduce((acc, job) => acc + job.applications, 0)}</span>
              </div>
            </CardContent>
          </Card> */}
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex items-center ">
              <div className="relative w-full ">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Search Title, Organization Name, Locatoins..."
                  value={localSearchTerm}
                  onChange={(e) => setLocalSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearch();
                    }
                  }}

                  className="w-full pl-9"
                />
              </div>
              <div className="flex items-center ml-2 space-x-1">
                <Button
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-l-md"
                  onClick={handleSearch}
                >
                  <Search className=" text-white-400" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    router.push("/dashboard/jobs")
                    setLocalSearchTerm("")
                  }}
                >
                  Clear
                </Button>
              </div>

            </div>


            {jobs.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium">No jobs found</h3>
                  <p className="text-sm text-gray-500 text-center mt-1 max-w-md">
                    We could not find any jobs matching your criteria. Try adjusting your filters or create a new job.
                  </p>
                  <Button className="mt-6" asChild>
                    <Link href="/dashboard/jobs/create">
                      <Plus className="mr-2 h-4 w-4" /> Create Job
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]">
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("title")}
                          className="px-0 font-medium"
                        >
                          Job Title
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead>Organization</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-center">Applications</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("postedDate")}
                          className="px-0 font-medium"
                        >
                          Posted Date
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-medium">{job.title}</TableCell>
                        <TableCell>{job.organizationName}</TableCell>
                        <TableCell>{job.location}</TableCell>
                        <TableCell>{job.type}</TableCell>
                        {/* <TableCell className="text-center">{job.applications}</TableCell> */}
                        <TableCell className="text-center">{job.applications}</TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant={job.status === "ACTIVE" ? "success" : "secondary"}
                            className="capitalize"
                          >
                            {job.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {job.postedDate}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/jobs/${job.id}`}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/jobs/update/${job.id}`}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => {
                                  document.activeElement?.blur(); // Force dropdown to lose focus
                                  openDeleteDialog(job);
                                }}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
        {jobs?.length > 0 && <Pagination currentPage={currentPage} updateQuery={updateQuery} totalValues={totalValues} itemsPerPage={itemsPerPage} />
        }

        {selectedItem && (
          <DeleteDialog
            open={dialogOpen}
            setOpen={(open) => {
              if (!open) closeDeleteDialog();
            }}
            id={selectedItem.id}
            name={selectedItem.title}
            dialogSpecificName="job"
            onDelete={handleDeleteJob}
          />
        )}

      </div>
  );
};

export default JobsList;
