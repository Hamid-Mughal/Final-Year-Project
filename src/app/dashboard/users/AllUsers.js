"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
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
  Mail,
  User
} from "lucide-react";
import { toast } from "react-hot-toast"
import { AllCandidatesProfile, deleteCandidate, getAllFilterOptionsForUsers, } from "@/actions/profileActions";
import Loader from "@/components/Loader";
import { useRouter, useSearchParams } from "next/navigation";
import { capitalize } from "@/lib/utils";
import Pagination from "@/components/common/Pagination";
import { DeleteDialog } from "@/components/common/DeleteDialog";

// Mock data for candidates
// const usersData = [
//   {
//     id: "1",
//     name: "Sarah Johnson",
//     email: "sarah.j@example.com",
//     phone: "+1 (555) 123-4567",
//     role: "CANDIDATE",
//     avatar: "https://randomuser.me/api/portraits/women/44.jpg",
//     status: "ACTIVE",
//     joinedDate: "2023-04-15",
//     location: "New York, USA",
//     skills: ["React", "TypeScript", "Node.js"],
//     appliedJobs: 5,
//   },
//   {
//     id: "2",
//     name: "Michael Chen",
//     email: "michael.c@example.com",
//     phone: "+1 (555) 987-6543",
//     role: "CANDIDATE",
//     avatar: "https://randomuser.me/api/portraits/men/32.jpg",
//     status: "ACTIVE",
//     joinedDate: "2023-04-14",
//     location: "San Francisco, USA",
//     skills: ["Python", "Machine Learning", "Data Science"],
//     appliedJobs: 3,
//   },
//   {
//     id: "3",
//     name: "Emily Rodriguez",
//     email: "emily.r@example.com",
//     phone: "+1 (555) 234-5678",
//     role: "CANDIDATE",
//     avatar: "https://randomuser.me/api/portraits/women/67.jpg",
//     status: "INACTIVE",
//     joinedDate: "2023-04-18",
//     location: "Chicago, USA",
//     skills: ["UI/UX Design", "Figma", "Adobe XD"],
//     appliedJobs: 0,
//   },
//   {
//     id: "4",
//     name: "David Kim",
//     email: "david.k@example.com",
//     phone: "+1 (555) 876-5432",
//     role: "CANDIDATE",
//     avatar: "https://randomuser.me/api/portraits/men/85.jpg",
//     status: "ACTIVE",
//     joinedDate: "2023-04-10",
//     location: "Austin, USA",
//     skills: ["Marketing", "SEO", "Content Strategy"],
//     appliedJobs: 2,
//   },
//   {
//     id: "5",
//     name: "Jessica Patel",
//     email: "jessica.p@example.com",
//     phone: "+1 (555) 345-6789",
//     role: "CANDIDATE",
//     avatar: "https://randomuser.me/api/portraits/women/22.jpg",
//     status: "ACTIVE",
//     joinedDate: "2023-04-12",
//     location: "Seattle, USA",
//     skills: ["DevOps", "AWS", "Docker"],
//     appliedJobs: 1,
//   },
//   {
//     id: "6",
//     name: "Robert Johnson",
//     email: "robert.j@example.com",
//     phone: "+1 (555) 456-7890",
//     role: "CANDIDATE",
//     avatar: "https://randomuser.me/api/portraits/men/43.jpg",
//     status: "INACTIVE",
//     joinedDate: "2023-04-20",
//     location: "Denver, USA",
//     skills: ["JavaScript", "React", "Vue"],
//     appliedJobs: 0,
//   },
//   {
//     id: "7",
//     name: "Amanda Lee",
//     email: "amanda.l@example.com",
//     phone: "+1 (555) 567-8901",
//     role: "CANDIDATE",
//     avatar: "https://randomuser.me/api/portraits/women/90.jpg",
//     status: "ACTIVE",
//     joinedDate: "2023-04-16",
//     location: "Boston, USA",
//     skills: ["Data Analysis", "Python", "R"],
//     appliedJobs: 7,
//   },
//   {
//     id: "8",
//     name: "Thomas Wilson",
//     email: "thomas.w@example.com",
//     phone: "+1 (555) 678-9012",
//     role: "candidate",
//     avatar: "https://randomuser.me/api/portraits/men/91.jpg",
//     status: "ACTIVE",
//     joinedDate: "2023-04-17",
//     location: "Miami, USA",
//     skills: ["Sales", "Negotiation", "CRM"],
//     appliedJobs: 4,
//   },
// ];

const statusMap = {
  ACTIVE: { label: "Active", variant: "success" },
  INACTIVE: { label: "Inactive", variant: "secondary" },
  SUSPENDED: { label: "Suspended", variant: "destructive" },
};


const UsersList = () => {

  const [users, setUsers] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);



  //Filters Dropdown data
  const [statuses, setStatuses] = useState([])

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
      params.delete(key)  // Remove from URL if default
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
      const res = await getAllFilterOptionsForUsers()
      if (res?.success) {
        const statusesData = res?.data?.statuses;
        setStatuses(["All Statuses", ...statusesData])
      }
    }

    fetchAllFilter();

  }, [])



  useEffect(() => {
    const fetchUsers = async () => {
      const res = await AllCandidatesProfile({
        limit: itemsPerPage,
        page: currentPage,
        filters: {
          ...(searchTerm && { search: searchTerm }),
          ...(status !== "All Statuses" && { status }),
        },
      })

      if (res?.success === true) {
        let fetchedUsers = await res?.data?.users;
        const formattedUsers = formatUserData(fetchedUsers);
        setUsers(formattedUsers);
        setTotalValues(res?.data?.total);
        setDataLoaded(true)
      } else {
        toast.error(res?.message, { position: "bottom-right" })
      }
    }

    fetchUsers();

  }, [currentPage, searchTerm, status]);


  const formatUserData = (usersData) => {
    const formattedUsers = usersData?.map(user => ({
      id: user.id,
      name: user.name || "N/A",
      email: user.email || "N/A",
      phone: user.profile?.phone || "N/A",
      role: user.role || "",
      avatar: "https://randomuser.me/api/portraits" || "N/A",
      status: user.status || "",
      joinedDate: user.createdAt.toISOString().split('T')[0] || "N/A",
      location: user.profile?.location || "N/A",
      skills: user.profile?.skills?.map(skill => skill?.name) || [],
      appliedJobs: user._count?.applications ?? 0,

    }))

    return formattedUsers;
  }


  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const openDeleteDialog = (org) => {
    setSelectedItem(org);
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


  const handleDeleteUser = async (userId) => {
    try {

      const res = await deleteCandidate(userId);
      if (res?.success === true) {
        toast.success(res?.message, { position: "bottom-right" });
        const deletedUser = res?.data;

        const filteredUsers = users.filter((user) => {
          return user?.id !== deletedUser?.id
        });
        setUsers(filteredUsers);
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
            <h1 className="text-3xl font-bold tracking-tight">Candidate Users</h1>
            <p className="text-muted-foreground">
              Manage candidate profiles in your system
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard/users/create">
              <Plus className="mr-2 h-4 w-4" /> Create User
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
                    router.push("/dashboard/users")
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
                <span className="text-sm text-gray-500">Total Candidates</span>
                <span className="font-medium">{users.length}</span>
              </div>
              {statuses.map(status => (
                <div key={status} className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">{statusMap[status].label}</span>
                  <span className="font-medium">
                    {users.filter(user => user.status === status).length}
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total Applications</span>
                <span className="font-medium">
                  {users.reduce((total, user) => total + user.appliedJobs, 0)}
                </span>
              </div>
            </CardContent>
          </Card> */}
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex items-center py-4">
              <div className="relative w-full ">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Search organizations, industry, locatoins..."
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
                    router.push("/dashboard/users");
                    setLocalSearchTerm("")
                  }}
                >
                  Clear
                </Button>
              </div>

            </div>

            {users.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <User className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium">No users found</h3>
                  <p className="text-sm text-gray-500 text-center mt-1 max-w-md">
                    We could not find any candidate users matching your criteria. Try adjusting your filters.
                  </p>
                  <Button className="mt-6" asChild>
                    <Link href="/dashboard/users/create">
                      <Plus className="mr-2 h-4 w-4" /> Create User
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[250px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("name")}
                            className="px-0 font-medium"
                          >
                            User
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Skills</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("joinedDate")}
                            className="px-0 font-medium"
                          >
                            Joined Date
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("appliedJobs")}
                            className="px-0 font-medium"
                          >
                            Applications
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback>
                                  {user.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="font-medium">{user.name}</span>
                                <span className="text-xs text-gray-500">
                                  {user.email}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{user.location}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {user?.skills?.slice(0, 2)?.map((skill, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                              {user?.skills?.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{user?.skills?.length - 2} more
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant={statusMap[user?.status]?.variant}
                            >
                              {statusMap[user?.status]?.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(user.joinedDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{user.appliedJobs}</TableCell>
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
                                  <Link href={`/dashboard/users/${user.id}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    View details
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link href={`/dashboard/users/update/${user.id}`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit user
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() => {
                                    document.activeElement?.blur(); // Force dropdown to lose focus
                                    openDeleteDialog(user);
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
              </>
            )}
          </div>
        </div>
        {users?.length > 0 && <Pagination currentPage={currentPage} updateQuery={updateQuery} totalValues={totalValues} itemsPerPage={itemsPerPage} />
        }

        {selectedItem && (
          <DeleteDialog
            open={dialogOpen}
            setOpen={(open) => {
              if (!open) closeDeleteDialog();
            }}
            id={selectedItem.id}
            name={selectedItem.name}
            dialogSpecificName="profile"
            onDelete={handleDeleteUser}
          />
        )}

      </div>
  );
};

export default UsersList;