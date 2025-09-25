"use server"

import { prisma } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { emailTemplates } from "@/lib/template";
import { capitalize } from "@/lib/utils";
import { applicationSchema } from "@/lib/zod";
import { authenticatedAction } from "@/lib/action";

import { UTApi } from "uploadthing/server";
const utapi = new UTApi();



export const createApplication = async (formData, resumeUrl, resumeKey) => {

    return authenticatedAction(async (user) => {
        try {

            let parsedCredentials;
            parsedCredentials = applicationSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }

            const { name, email, jobId, coverLetter } = formData;

            let existingApplication;


            const existingUser = await prisma.user.findUnique({
                where: {
                    email: email,
                    role: "CANDIDATE"
                }
            })

            if (existingUser === null) {
                return { success: false, message: "This user has not registered yet" }

            }

            existingApplication = await prisma.jobApplication.findUnique({
                where: {
                    userId_jobId: {
                        userId: existingUser?.id,
                        jobId: jobId
                    }

                }
            });

            if (existingApplication === null) {

                const application = await prisma.jobApplication.create({
                    data: {
                        coverLetter,
                        resumeUrl,
                        resumeKey,
                        createdByRole: user?.role,
                        user: {
                            connect: {
                                id: existingUser !== null && existingUser?.id
                            }
                        },
                        job: {
                            connect: {
                                id: jobId
                            }
                        }
                    }

                })

                return { success: true, data: application, message: "Application Created Successfully" }
            }
            return { success: false, message: "This user has already applied at this job", data: existingApplication }




        } catch (error) {

            console.error(error);
            return { success: false, message: "An unexpected error occured" }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])
}

export const handleCandidateApplicationSubmission = async (jobId) => {


    return authenticatedAction(async (user) => {
        try {

            const existingUser = await prisma.user.findUnique({
                where: {
                    id: user?.id,
                },
                select: {
                    id: true,
                    profile: true
                }

            });

            if (!existingUser?.profile) {
                return { success: false, message: "Please complete your profile before applying at this job." }
            }

            const existingApplication = await prisma.jobApplication.findUnique({
                where: {
                    userId_jobId: {
                        userId: user?.id,
                        jobId: jobId
                    }

                }
            });

            if (!existingApplication) {
                const application = await prisma.jobApplication.create({
                    data: {
                        createdByRole: user?.role,
                        user: {
                            connect: {
                                id: user?.id
                            }
                        },
                        job: {
                            connect: {
                                id: jobId
                            }
                        }
                    }

                })

                return { success: true, data: application, message: "Application Submitted Successfully" }
            }
            return { success: false, message: "You have already applied at this job", data: existingApplication }




        } catch (error) {

            console.error(error);
            return { success: false, message: "An unexpected error occured" }
        }
    }, ["CANDIDATE"])

}



export const getAllFilterOptionsForApplications = async () => {

    return authenticatedAction(async (user) => {
        try {
            const [statuses] = await Promise.all([
                prisma.jobApplication.findMany({
                    select: { status: true },
                    distinct: ['status']
                }),
            ]);

            return {
                success: true,
                data: {
                    statuses: statuses.map(item => item.status)
                }
            }
        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occurred." };
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])

};

export const getAllApplicationsByRole = async ({ limit = 5, page = 1, filters = {} } = {}) => {


    return authenticatedAction(async (user) => {
        const skip = (page - 1) * limit;

        const { search, ...restFilters } = filters;

        // Build the base where condition based on role
        const baseWhere = user.role === "ADMIN"
            ? { ...restFilters }
            : {
                job: { organizationId: user.organizationId },
                ...restFilters
            };

        // Apply server-side search
        if (search) {
            baseWhere.OR = [
                { user: { name: { contains: search } } },
                { job: { title: { contains: search } } },
                { job: { organizationName: { contains: search } } }
            ];
        }

        try {
            const [jobApplications, total] = await Promise.all([
                prisma.jobApplication.findMany({
                    where: baseWhere,
                    include: {
                        user: { select: { name: true, email: true } },
                        job: { select: { title: true, organizationName: true } }
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: "desc" }
                }),
                prisma.jobApplication.count({ where: baseWhere })
            ]);

            return { success: true, data: { jobApplications, total } };

        } catch (error) {
            console.error(error);
            return { success: false, message: "An unexpected error occurred." };
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])
}


export const applicationCountByRole = async () => {

    return authenticatedAction(async (user) => {
        try {

            const totalapplications = await prisma.jobApplication.count({
                where: user?.role === "ADMIN" ? {} : {
                    job: {
                        organizationId: user?.organizationId || undefined,
                    }
                },
            });

            return { success: true, data: totalapplications, message: "Total applications counted" }

        } catch (error) {
            return { success: false, message: "An unexpected error occured." }

        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])
}


export const fetchApplicationDetails = async (applicationId) => {

    return authenticatedAction(async (user) => {
        try {
            const application = await prisma.jobApplication.findUnique({
                where: {
                    id: applicationId
                },
                include: {
                    job: {
                        select: {
                            id: true,
                            title: true,
                            organizationName: true,
                            location: true,
                            type: true,
                            description: true,
                            requirements: true,
                            createdAt: true,
                        },
                    },
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            profile: {
                                select: {
                                    phone: true,
                                    location: true,
                                    skills: true,
                                    resumeUrl: true,
                                }
                            }
                        }
                    },
                    interview :{
                        select : {
                            id : true,
                            feedback : true
                        }
                    }
                }

            })
            return { success: true, data: application }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])
}

export const updateApplicationStatus = async (updatedStatus, applicationId, candidateName, email, jobTitle) => {

    return authenticatedAction(async (user) => {
        try {
            if (!updatedStatus) {
                return { success: false, message: "Status is required" }
            }
            const application = await prisma.jobApplication.update({
                where: {
                    id: applicationId,
                },
                data: {
                    status: updatedStatus,
                },
                select: {
                    status: true
                }
            });

            const { subject, html } = emailTemplates.statusUpdate({
                candidateName,
                jobTitle,
                status: capitalize(updatedStatus)
            });


            const res = await sendMail({
                to: email,
                subject,
                html
            });

            if (!res.success) {
                return { success: false, message: "Error occurred while sending email." }
            }

            return { success: true, data: application, message: `Status Updated Successfully` }

        } catch (error) {

            console.error(error);
            return { success: false, message: "Error Occured while updating the status" }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])
}


export const deleteApplication = async (applicationId) => {

    return authenticatedAction(async (user) => {
        try {
            const application = await prisma.jobApplication.findUnique({
                where: { id: applicationId },
                select: {
                    resumeKey: true,
                    job: {
                        select: { organizationId: true }
                    }
                }
            });

            if (!application) {
                return { success: true, message: "Application already deleted." };
            }

            // Refined Authorization: Deny by default.
            // Only proceed if the user is an Admin OR the user is the Org Owner for this specific application.
            if (user.role !== "ADMIN" && (user.role !== "ORGANIZATION_OWNER" || application.job.organizationId !== user.organizationId)) {
                return { success: false, message: "Forbidden: You do not have permission to delete this application." };
            }

            // Delete file from Uploadthing first.
            if (application.resumeKey) {
                await utapi.deleteFiles(application.resumeKey);
            }

            // Use a transaction to explicitly delete the application and its related interview.
            const transactionResult = await prisma.$transaction([
                // First, delete any child records (the interview)
                prisma.interview.deleteMany({
                    where: { applicationId: applicationId }
                }),

                // Then, delete the application itself
                prisma.jobApplication.delete({
                    where: { id: applicationId }
                })
            ]);

            const deletedApplication = transactionResult[1];

            return { success: true, data: deletedApplication, message: "Application and related interview have been deleted." };

        } catch (error) {
            console.error(`Error deleting application ${applicationId}:`, error);
            return { success: false, message: "An error occurred while deleting the application." };
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])

}

