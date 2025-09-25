"use server"

import { authenticatedAction } from "@/lib/action";
import { prisma } from "@/lib/db";
import { jobSchema } from "@/lib/zod";
import { UTApi } from "uploadthing/server";
const utapi = new UTApi();


export const getJobsByRole = async ({ limit = 5, page = 1, filters = {} } = {}) => {

    return authenticatedAction(async (user) => {
        const skip = (page - 1) * limit;

        const { search, ...restFilters } = filters;
        const where = {
            ...(user.role !== "ADMIN" && { organizationId: user.organizationId }),
            ...restFilters
        };


        //  add a mode insensitive for mongodb in the search means after contains

        if (search) {
            where.OR = [
                { title: { contains: search, } },
                { organizationName: { contains: search, } },
                { location: { contains: search } }
            ];
        }


        try {
            const [jobs, total] = await Promise.all([
                prisma.job.findMany({
                    where,
                    include: {
                        _count: {
                            select: { applications: true }
                        }
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: "desc" }
                }),
                prisma.job.count({ where })
            ]);



            return { success: true, data: { jobs, total } }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }
    })

}


export const activeJobCountByRole = async () => {

    return authenticatedAction(async (user) => {
        try {

            const totalJobs = await prisma.job.count({
                where: user?.role === "ADMIN" ? {
                    status: "ACTIVE"
                } : {
                    organizationId: user?.organizationId || undefined,
                    status: "ACTIVE"
                },
            });

            return { success: true, data: totalJobs, message: "Total Jobs counted" }

        } catch (error) {
            return { success: false, message: "An unexpected error occured." }

        }
    })
};


export const getAllFilterOptionsForJobs = async () => {

    return authenticatedAction(async (user) => {
        const where = {
            ...(user.role === "CANDIDATE" && { status: "ACTIVE" })
        }

        try {
            const [locations, jobTypes, categories, experienceLevels, statuses] = await Promise.all([
                prisma.job.findMany({
                    where,
                    select: { location: true },
                    distinct: ['location']
                }),
                prisma.job.findMany({
                    where,
                    select: { type: true },
                    distinct: ['type']
                }),
                prisma.job.findMany({
                    where,
                    select: { category: true },
                    distinct: ['category']
                }),
                prisma.job.findMany({
                    where,
                    select: { experienceLevel: true },
                    distinct: ['experienceLevel']
                }),
                prisma.job.findMany({
                    where,
                    select: { status: true },
                    distinct: ['status']
                }),
            ]);

            return {
                success: true,
                data: {
                    locations: locations.map(item => item.location),
                    jobTypes: jobTypes.map(item => item.type),
                    categories: categories.map(item => item.category),
                    experienceLevels: experienceLevels.map(item => item.experienceLevel),
                    statuses: statuses.map(item => item.status)
                }
            }
        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occurred." };
        }
    })
};


export const getAllJobsForCandidate = async ({ page = 1, limit = 5, filters = {} } = {}) => {


    const skip = (page - 1) * limit;

    const { search, ...restFilters } = filters;
    const where = { status: "ACTIVE", ...restFilters };

    // Server-side search: apply OR condition 

    //  add a mode insensitive for mongodb in the search means after contains

    if (search) {
        where.OR = [
            { title: { contains: search, } },
            { description: { contains: search, } },
            { organizationName: { contains: search } }
        ];
    }


    try {
        const [jobs, total] = await Promise.all([
            prisma.job.findMany({
                where,
                select: {
                    id: true,
                    title: true,
                    organizationName: true,
                    location: true,
                    experienceLevel: true,
                    category: true,
                    type: true,
                    salaryMin: true,
                    salaryMax: true,
                    description: true,
                    createdAt: true,
                },
                skip: skip,
                take: limit,
                orderBy: { createdAt: "desc" },

            }),
            prisma.job.count({ where }),

        ]);

        return { success: true, data: { jobs, total } }

    } catch (error) {
        console.error(error);
        return { success: false, message: "An Unexpected error occured." }
    }
}



export const getSingleJobDetails = async (jobId) => {

    try {
        const job = await prisma.job.findUnique({
            where: {
                id: jobId,
            },
        })
        return { success: true, data: job }

    } catch (error) {
        console.error(error);
        return { success: false, message: "An Unexpected error occured." }
    }
}


export const createJob = async (formData, orgId) => {

    return authenticatedAction(async (user) => {
        try {

            let parsedCredentials;
            parsedCredentials = jobSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return { success: false, message: "Invalid data provided for the job." };
            }


            let targetOrganizationId;

            if (user.role === "ADMIN") {
                if (!orgId) {
                    return { success: false, message: "Admin must select an organization to create a job for." };
                }
                targetOrganizationId = orgId;
            } else {
                targetOrganizationId = user.organizationId;
            }

            const job = await prisma.job.create({
                data: {
                    ...formData,
                    organization: {
                        connect: {
                            id: targetOrganizationId
                        }
                    },
                    creator: {
                        connect: {
                            id: user?.id
                        }
                    }
                },

            })

            return { success: true, data: job, message: "Job Created Successfully" }

        } catch (error) {

            console.error(error);
            return { success: false, message: "An unexpected error occured" }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])

}

export const fetchJobDetails = async (jobId) => {

    return authenticatedAction(async (user) => {
        try {
            const job = await prisma.job.findUnique({
                where: {
                    id: jobId,
                },
                include: {
                    applications: true
                }

            })
            return { success: true, data: job }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])

}


export const updateJob = async (formData, jobId) => {

    return authenticatedAction(async (user) => {
        try {

            let parsedCredentials;
            parsedCredentials = jobSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }

            const job = await prisma.job.update({

                where: {
                    id: jobId,
                },
                data: {
                    ...formData,
                },

            })

            return { success: true, data: job, message: "Job Updated Successfully" }

        } catch (error) {

            console.error(error);
            return { success: false, message: "Error Occured while updating the job" }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])
}

export const updateJobStatus = async (updatedStatus, jobId) => {

    return authenticatedAction(async (user) => {
        try {
            if (!updatedStatus) {
                return { success: false, message: "Status is required" }
            }
            const job = await prisma.job.update({

                where: {
                    id: jobId,
                },
                data: {
                    status: updatedStatus,
                },

            })

            return { success: true, data: job, message: "Status Updated Successfully" }

        } catch (error) {

            console.error(error);
            return { success: false, message: "Error Occured while updating the status" }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"]);

}

export const deleteJob = async (jobId) => {

    return authenticatedAction(async (user) => {
        try {

            // First, find the job to verify ownership
            const job = await prisma.job.findUnique({
                where: { id: jobId },
                select: { organizationId: true, title: true } 
            });

            if (!job) {
                return { success: true, message: "Job already deleted." };
            }

            // Specific authorization check
            if (user.role !== "ADMIN" && (user.role !== "ORGANIZATION_OWNER" || job.organizationId !== user.organizationId)) {
                return { success: false, message: "Forbidden: You do not have permission to delete this job." };
            }

            // Find all resume keys associated with the job's applications.
            const applicationsToDelete = await prisma.jobApplication.findMany({
                where: {
                    jobId: jobId,
                    resumeKey: { not: null }, //  only select ones with a file
                },
                select: {
                    resumeKey: true,
                },
            });

            const resumeKeys = applicationsToDelete.map(app => app.resumeKey).filter(Boolean);

            // Delete the files from Uploadthing FIRST.
            if (resumeKeys.length > 0) {
                await utapi.deleteFiles(resumeKeys);
            }

            //  Use a transaction to delete all related database records.
            // This ensures data integrity.
            const transactionResult = await prisma.$transaction([
                // Delete Grandchildren: Interviews linked to the job's applications
                prisma.interview.deleteMany({
                    where: { application: { jobId: jobId } },
                }),
                // Delete Children: The Job Applications themselves
                prisma.jobApplication.deleteMany({
                    where: { jobId: jobId },
                }),
                // Finally, delete the Parent: The Job
                prisma.job.delete({
                    where: { id: jobId },
                }),
            ]);

            // The result of the final operation in the transaction is the deleted job object
            const deletedJob = transactionResult[transactionResult.length - 1];

            return {
                success: true,
                data: deletedJob, // Return the deleted job for UI updates
                message: `Job "${deletedJob.title}" and all its applications have been deleted.`
            };

        } catch (error) {
            console.error("Error deleting job:", error);
            return { success: false, message: "An unexpected error occurred while deleting the job." };
        }

    }, ["ADMIN", "ORGANIZATION_OWNER"])
}