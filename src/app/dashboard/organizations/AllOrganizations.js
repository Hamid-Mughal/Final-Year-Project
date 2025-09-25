"use client"

import {useEffect, useState } from "react";
import Link from "next/link";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Building,
  Users
} from "lucide-react";
import { toast } from "react-hot-toast";
import { deleteOrganization, getAllOrganizationsWithProfile } from "@/actions/organizationActions";
import { capitalize } from "@/lib/utils";
import Loader from "@/components/Loader";
import { useRouter, useSearchParams } from "next/navigation";
import Pagination from "@/components/common/Pagination";
import { DeleteDialog } from "@/components/common/DeleteDialog";


// Sample data for organizations
// const organizationsData = [
//   {
//     id: "1",
//     name: "TechCorp",
//     industry: "Technology",
//     location: "New York, NY",
//     employees: 250,
//     jobsPosted: 12,
//     status: "active",
//     logo: "https://ui-avatars.com/api/?name=TechCorp&background=0D8ABC&color=fff",
//   },
//   {
//     id: "2",
//     name: "DesignHub",
//     industry: "Design & Creative",
//     location: "San Francisco, CA",
//     employees: 120,
//     jobsPosted: 8,
//     status: "active",
//     logo: "https://ui-avatars.com/api/?name=DesignHub&background=F06292&color=fff",
//   },
//   {
//     id: "3",
//     name: "InnovateCo",
//     industry: "Consulting",
//     location: "Boston, MA",
//     employees: 180,
//     jobsPosted: 15,
//     status: "active",
//     logo: "https://ui-avatars.com/api/?name=InnovateCo&background=FF9800&color=fff",
//   },
//   {
//     id: "4",
//     name: "GrowthInc",
//     industry: "Marketing",
//     location: "Chicago, IL",
//     employees: 75,
//     jobsPosted: 6,
//     status: "inactive",
//     logo: "https://ui-avatars.com/api/?name=GrowthInc&background=4CAF50&color=fff",
//   },
//   {
//     id: "5",
//     name: "CloudTech",
//     industry: "Technology",
//     location: "Austin, TX",
//     employees: 310,
//     jobsPosted: 20,
//     status: "active",
//     logo: "https://ui-avatars.com/api/?name=CloudTech&background=5C6BC0&color=fff",
//   },
// ];

const OrganizationsList = () => {

  const [dataLoaded, setDataLoaded] = useState(false);
  const [organizations, setOrganizations] = useState([]);

  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);


  // Filters
  const searchParams = useSearchParams()
  const router = useRouter()

  const [localSearchTerm, setLocalSearchTerm] = useState("")
  const searchTerm = searchParams.get('search') || '';

  // Pagination
  const currentPage = Number(searchParams.get('page')) || 1
  const [totalValues, setTotalValues] = useState(0);
  const itemsPerPage = 5;



  const updateQuery = (key, value) => {
    const params = new URLSearchParams(searchParams)

    if (value === '') {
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

    const fetchOrganizations = async () => {
      const res = await getAllOrganizationsWithProfile({
        page: currentPage,
        limit: itemsPerPage,
        filters: {
          ...(searchTerm && { search: searchTerm }),
        },


      });

      if (res?.success === true) {
        let fetchedOrganizations = await res?.data?.organizations;
        const formattedData = formatOrganizationData(fetchedOrganizations)
        setOrganizations(formattedData);
        setTotalValues(res?.data?.total);
        setDataLoaded(true);
      }

    }

    fetchOrganizations()

  }, [currentPage, searchTerm])

  const formatOrganizationData = (orgs) => {
    return orgs?.map(org => ({
      id: org.id,
      name: org.name || "N/A",
      industry: org.profile?.industry || "N/A",
      location: org.profile?.location || "N/A",
      jobsPosted: org._count?.jobs ?? 0,
      status: org.status || "",
      logo: org.profile?.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(org.name || "Org")}&background=5C6BC0&color=fff`
    }))
  }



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



  const handleDeleteOrganization = async (id) => {
    try {

      const res = await deleteOrganization(id);

      if (res?.success === true) {
        toast.success(res?.message, { position: "bottom-right" });
        const deletedOrganization = res?.data;

        const filteredData = organizations.filter((org) => {
          return org?.id !== deletedOrganization?.id
        });
        setOrganizations(filteredData);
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
            <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>
            <p className="text-muted-foreground">
              Manage your organizations and their job listings
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard/organizations/create">
              <Plus className="mr-2 h-4 w-4" /> Add Organization
            </Link>
          </Button>
        </div>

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
                updateQuery('search', '');
                setLocalSearchTerm("")
              }}
            >
              Clear
            </Button>
          </div>

        </div>

        {organizations.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Building className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium">No organizations found</h3>
              <p className="text-sm text-gray-500 text-center mt-1 max-w-md">
                We could not find any organizations that match your search criteria. Try adjusting your search or create a new organization.
              </p>
              <Button className="mt-6" asChild>
                <Link href="/dashboard/organizations/create">
                  <Plus className="mr-2 h-4 w-4" /> Add Organization
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[280px]">Organization</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead className="text-center">Posted Jobs</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {organizations.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={org.logo} alt={org.name} />
                          <AvatarFallback>{org.name.slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div className="font-medium">{org.name}</div>
                      </div>
                    </TableCell>
                    <TableCell>{org.industry}</TableCell>
                    <TableCell>{org.location}</TableCell>
                    <TableCell className="text-center">{org.jobsPosted}</TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={org.status === "ACTIVE" ? "success" : "secondary"}
                        className="capitalize"
                      >
                        {capitalize(org.status)}
                      </Badge>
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
                            <Link href={`/dashboard/organizations/${org.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              View details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/organizations/update/${org.id}`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => {
                              document.activeElement?.blur(); // Force dropdown to lose focus
                              openDeleteDialog(org);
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
        {organizations?.length > 0 && <Pagination currentPage={currentPage} updateQuery={updateQuery} totalValues={totalValues} itemsPerPage={itemsPerPage} />
        }

        {selectedItem && (
          <DeleteDialog
            open={dialogOpen}
            setOpen={(open) => {
              if (!open) closeDeleteDialog();
            }}
            id={selectedItem.id}
            name={selectedItem.name}
            dialogSpecificName="organization"
            onDelete={handleDeleteOrganization}
          />
        )}


      </div>
  );
};

export default OrganizationsList;