import Link from "next/link"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Edit, Eye } from "lucide-react";

const statusMap = {
  PENDING: { label: "Pending", variant: "secondary" },
  IN_REVIEW: { label: "In Review", variant: "default" },
  INTERVIEW: { label: "Interview", variant: "default" },
  ACCEPTED: { label: "Accepted", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

export const RecentApplicationsTable = ({ recentApplications }) => {

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Candidate</TableHead>
            <TableHead>Job Position</TableHead>
            <TableHead>Organization</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead>Applied Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recentApplications?.map((application) => (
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
              <TableCell>{application.job?.title}</TableCell>
              <TableCell>{application.job?.organization}</TableCell>
              <TableCell className="text-center">
                <Badge
                  variant={statusMap[application.status].variant}
                  className="capitalize"
                >
                  {statusMap[application.status].label}
                </Badge>
              </TableCell>
              <TableCell>
                {application.appliedDate}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/dashboard/applications/${application.id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};