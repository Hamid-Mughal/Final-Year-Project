"use client"

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { ArrowUpDown, Edit, Trash2, Eye } from "lucide-react";
import { capitalize } from "@/lib/utils";


export const RecentJobsTable = ({ recentJobs }) => {

    const [sortBy, setSortBy] = useState("postedDate");
    const [sortOrder, setSortOrder] = useState("desc");

    const handleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortBy(column);
            setSortOrder("asc");
        }
    };

    return (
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
                    {recentJobs.map((job) => (
                        <TableRow key={job.id}>
                            <TableCell className="font-medium">{job.title}</TableCell>
                            <TableCell>{job.organizationName}</TableCell>
                            <TableCell>{job.location}</TableCell>
                            <TableCell className="text-center">{job.applications}</TableCell>
                            <TableCell className="text-center">
                                <Badge
                                    variant={job.status === "ACTIVE" ? "success" : "secondary"}
                                    className="capitalize"
                                >
                                    {capitalize(job.status)}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                {job.postedDate}
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link href={`/dashboard/jobs/${job.id}`}>
                                            <Eye className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link href={`/dashboard/jobs/update/${job.id}`}>
                                            <Edit className="h-4 w-4" />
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