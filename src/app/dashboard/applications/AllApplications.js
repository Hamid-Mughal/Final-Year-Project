"use client"

import {useEffect, useState } from "react";
import Link from "next/link"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowUpDown,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  FileText,
  Mail
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useSession } from "next-auth/react";
import { deleteApplication, getAllApplicationsByRole, getAllFilterOptionsForApplications } from "@/actions/applicationsActions";
import Loader from "@/components/Loader";
import { useRouter, useSearchParams } from "next/navigation";
import Pagination from "@/components/common/Pagination";
import { capitalize } from "@/lib/utils";
import { DeleteDialog } from "@/components/common/DeleteDialog";

// Sample data for applications
// const applications = [
//   {
//     id: "1",
//     candidate: {
//       name: "Sarah Johnson",
//       email: "sarah.j@example.com",
//       phone: "+1 (555) 123-4567",
//       avatar: "https://randomuser.me/api/portraits/women/44.jpg",
//     },
//     job: {
//       id: "101",
//       title: "Senior Software Engineer",
//       organization: "TechCorp",
//     },
//     appliedDate: "2023-04-15",
//     status: "screening",
//     resume: "/path/to/resume.pdf",
//     coverLetter: "/path/to/coverletter.pdf",
//   },
//   {
//     id: "2",
//     candidate: {
//       name: "Michael Chen",
//       email: "michael.c@example.com",
//       phone: "+1 (555) 987-6543",
//       avatar: "https://randomuser.me/api/portraits/men/32.jpg",
//     },
//     job: {
//       id: "102",
//       title: "UX Designer",
//       organization: "DesignHub",
//     },
//     appliedDate: "2023-04-14",
//     status: "interview",
//     resume: "/path/to/resume.pdf",
//     coverLetter: null,
//   },
//   {
//     id: "3",
//     candidate: {
//       name: "Emily Rodriguez",
//       email: "emily.r@example.com",
//       phone: "+1 (555) 234-5678",
//       avatar: "https://randomuser.me/api/portraits/women/67.jpg",
//     },
//     job: {
//       id: "103",
//       title: "Product Manager",
//       organization: "InnovateCo",
//     },
//     appliedDate: "2023-04-18",
//     status: "applied",
//     resume: "/path/to/resume.pdf",
//     coverLetter: "/path/to/coverletter.pdf",
//   },
//   {
//     id: "4",
//     candidate: {
//       name: "David Kim",
//       email: "david.k@example.com",
//       phone: "+1 (555) 876-5432",
//       avatar: "https://randomuser.me/api/portraits/men/85.jpg",
//     },
//     job: {
//       id: "104",
//       title: "Marketing Specialist",
//       organization: "GrowthInc",
//     },
//     appliedDate: "2023-04-10",
//     status: "rejected",
//     resume: "/path/to/resume.pdf",
//     coverLetter: "/path/to/coverletter.pdf",
//   },
//   {
//     id: "5",
//     candidate: {
//       name: "Jessica Patel",
//       email: "jessica.p@example.com",
//       phone: "+1 (555) 345-6789",
//       avatar: "https://randomuser.me/api/portraits/women/22.jpg",
//     },
//     job: {
//       id: "105",
//       title: "DevOps Engineer",
//       organization: "CloudTech",
//     },
//     appliedDate: "2023-04-12",
//     status: "offer",
//     resume: "/path/to/resume.pdf",
//     coverLetter: null,
//   },
//   {
//     id: "6",
//     candidate: {
//       name: "Robert Johnson",
//       email: "robert.j@example.com",
//       phone: "+1 (555) 456-7890",
//       avatar: "https://randomuser.me/api/portraits/men/43.jpg",
//     },
//     job: {
//       id: "106",
//       title: "Frontend Developer",
//       organization: "WebWorks",
//     },
//     appliedDate: "2023-04-20",
//     status: "applied",
//     resume: "/path/to/resume.pdf",
//     coverLetter: "/path/to/coverletter.pdf",
//   },
//   {
//     id: "7",
//     candidate: {
//       name: "Amanda Lee",
//       email: "amanda.l@example.com",
//       phone: "+1 (555) 567-8901",
//       avatar: "https://randomuser.me/api/portraits/women/90.jpg",
//     },
//     job: {
//       id: "107",
//       title: "Data Scientist",
//       organization: "DataCorp",
//     },
//     appliedDate: "2023-04-16",
//     status: "interview",
//     resume: "/path/to/resume.pdf",
//     coverLetter: "/path/to/coverletter.pdf",
//   },
//   {
//     id: "8",
//     candidate: {
//       name: "Thomas Wilson",
//       email: "thomas.w@example.com",
//       phone: "+1 (555) 678-9012",
//       avatar: "https://randomuser.me/api/portraits/men/91.jpg",
//     },
//     job: {
//       id: "108",
//       title: "Sales Representative",
//       organization: "SalesPro",
//     },
//     appliedDate: "2023-04-17",
//     status: "screening",
//     resume: "/path/to/resume.pdf",
//     coverLetter: null,
//   },
// ];

const statusMap = {
  PENDING: { label: "Pending", variant: "secondary" },
  IN_REVIEW: { label: "In Review", variant: "default" },
  INTERVIEW: { label: "Interview", variant: "default" },
  ACCEPTED: { label: "Accepted", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};


const ApplicationsList = () => {

  const { data: session } = useSession();
  const [dataLoaded, setDataLoaded] = useState(false);

  const [sortBy, setSortBy] = useState("appliedDate");
  const [sortOrder, setSortOrder] = useState("desc");
  const [applications, setApplications] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);


  // Dropdown filters data
  const [statuses, setStatuses] = useState([]);



  // Filters
  const searchParams = useSearchParams()
  const router = useRouter()

  const [localSearchTerm, setLocalSearchTerm] = useState("")
  const searchTerm = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'All Statuses'


  // Pagination
  const currentPage = Number(searchParams.get('page')) || 1
  const [totalValues, setTotalValues] = useState(0);
  const itemsPerPage = 5;


  const updateQuery = (key, value) => {
    const params = new URLSearchParams(searchParams)

    if (value === '' || value === "All Statuses") {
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




  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };


  useEffect(() => {

    const fetchAllFilter = async () => {
      const res = await getAllFilterOptionsForApplications();
      if (res?.success) {
        const statusesData = res?.data?.statuses;
        setStatuses(["All Statuses", ...statusesData])
      }
    }

    fetchAllFilter()
  }, [])


  useEffect(() => {
    const fetchApplications = async () => {
      const res = await getAllApplicationsByRole({
        limit: itemsPerPage,
        page: currentPage,
        filters: {
          ...(searchTerm && { search: searchTerm }),
          ...(status !== "All Statuses" && { status }),
        },
      });


      if (res.success === true) {
        let fetchedApplications = await res?.data?.jobApplications;
        const formattedApplications = formatApplication(fetchedApplications)
        setApplications(formattedApplications);
        setTotalValues(res?.data?.total)
        setDataLoaded(true)
      }
    }


    if (session?.user) fetchApplications();

  }, [session, currentPage, status, searchTerm]);



  const formatApplication = (applications) => {
    return applications.map(application => ({
      id: application.id || "",
      candidate: {
        name: application.user?.name || "",
        email: application.user?.email || "",
      },
      job: {
        id: application.job?.id || "",
        title: application.job?.title || "",
        organization: application.job?.organizationName || "",
      },
      applicationSubmittedBy: application?.createdByRole,
      appliedDate: application.createdAt?.toISOString().split("T")[0] || "",
      status: application.status || "",
    }));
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


  const handleDeleteApplication = async (id) => {

    try {

      const res = await deleteApplication(id);

      if (res?.success === true) {
        toast.success(res?.message, { position: "bottom-right" });
        const deletedApplication = res?.data;

        const filteredData = applications.filter((application) => {
          return application?.id !== deletedApplication?.id
        });
        setApplications(filteredData);
      }

    } catch (error) {
      console.error(error);
      toast.error(res?.message, { position: "bottom-right" });
    }

  };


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
            <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
            <p className="text-muted-foreground">
              Manage and track candidates applying to your jobs
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard/applications/create">
              <Plus className="mr-2 h-4 w-4" /> Create Application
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
                  <label className="text-sm font-medium">Status</label>
                  <select
                    className="w-full p-2 border rounded-md text-sm"
                    value={status}
                    onChange={(e) => updateQuery("status", e.target.value)}
                  >
                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {capitalize(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  variant="outline"
                  className="w-full mt-2"
                  onClick={() => {
                    router.push("/dashboard/applications");
                    setLocalSearchTerm("")
                  }
                  }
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
                <span className="text-sm text-gray-500">Total Applications</span>
                <span className="font-medium">{applications.length}</span>
              </div>
              {statuses.map(status => (
                <div key={status} className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">{statusMap[status].label}</span>
                  <span className="font-medium">
                    {applications.filter(app => app.status === status).length}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card> */}


          </div>
          <div className="flex-1 space-y-4">
            <div className="flex items-center ">
              <div className="relative w-full ">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Search applications by candidate, job, or organization..."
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
                    router.push("/dashboard/applications")
                    setLocalSearchTerm("")
                  }}
                >
                  Clear
                </Button>
              </div>

            </div>

            {applications.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium">No applications found</h3>
                  <p className="text-sm text-gray-500 text-center mt-1 max-w-md">
                    We could not find any applications matching your criteria. Try adjusting your filters.
                  </p>
                  <Button className="mt-6" asChild>
                    <Link href="/dashboard/applications/create">
                      <Plus className="mr-2 h-4 w-4" /> Create Application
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
                          onClick={() => handleSort("candidate.name")}
                          className="px-0 font-medium"
                        >
                          Candidate
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead>Job Position</TableHead>
                      <TableHead>Organization</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("appliedDate")}
                          className="px-0 font-medium"
                        >
                          Applied Date
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.map((application) => (
                      <TableRow key={application.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={application.candidate.avatar} />
                              <AvatarFallback>
                                {application.candidate.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="font-medium">{application.candidate.name}</span>
                              <span className="text-xs text-gray-500">
                                {application.candidate.email}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{application.job.title}</TableCell>
                        <TableCell>{application.job.organization}</TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant={statusMap[application.status].variant}
                            className="capitalize"
                          >
                            {statusMap[application.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(application.appliedDate).toLocaleDateString()}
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
                                <Link href={`/dashboard/applications/${application.id}`}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => {
                                  document.activeElement?.blur(); // Force dropdown to lose focus
                                  openDeleteDialog(application);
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
        {applications?.length > 0 && <Pagination currentPage={currentPage} updateQuery={updateQuery} totalValues={totalValues} itemsPerPage={itemsPerPage} />
        }

        {selectedItem && (
          <DeleteDialog
            open={dialogOpen}
            setOpen={(open) => {
              if (!open) closeDeleteDialog();
            }}
            id={selectedItem.id}
            name={selectedItem.candidate.name}
            dialogSpecificName="application"
            onDelete={handleDeleteApplication}
          />
        )}

      </div>
  );
};

export default ApplicationsList;
