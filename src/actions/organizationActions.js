"use server"

import { authenticatedAction } from "@/lib/action"
import { prisma } from "@/lib/db"
import { organizationSchema, organizationUpdateSchema } from "@/lib/zod"
import bcryptjs from "bcryptjs"
import { UTApi } from "uploadthing/server";
const utapi = new UTApi();

export const getAllOrganizationsBasicsByRole = async () => {

    return authenticatedAction(async (user) => {
        try {

            const organizations = await prisma.organization.findMany({
                where: user.role === "ADMIN" ? {} : { id: user.organizationId || undefined },
                select: {
                    id: true,
                    name: true,
                }
            })

            return { success: true, data: organizations }


        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])

}

export const organizationCount = async () => {

    return authenticatedAction(async (user) => {
        try {

            const totalOrganizations = await prisma.organization.count({});

            return { success: true, data: totalOrganizations, message: "Total Organization counted" }

        } catch (error) {
            return { success: false, message: "An unexpected error occured." }

        }

    }, ["ADMIN"])

}


export const getAllOrganizationsWithProfile = async ({ page = 1, limit = 5, filters = {} } = {}) => {


    return authenticatedAction(async (user) => {

        const skip = (page - 1) * limit;

        const { search } = filters;
        const where = {};


        //  add a mode insensitive for mongodb in the search means after contains

        if (search) {
            where.OR = [
                { name: { contains: search, } },
                { profile: { industry: { contains: search } } },
                { profile: { location: { contains: search } } },
            ];
        }


        try {
            const [organizations, total] = await Promise.all([
                await prisma.organization.findMany({
                    where,
                    select: {
                        id: true,
                        name: true,
                        status: true,
                        _count: {
                            select: {
                                jobs: true,
                            }
                        },
                        profile: {
                            select: {
                                industry: true,
                                location: true,
                                logoUrl: true,
                            }
                        }
                    },
                    skip: skip,
                    take: limit,
                    orderBy: {
                        createdAt: "desc"
                    }
                }),
                await prisma.organization.count({
                    where
                })
            ]);


            return { success: true, data: { organizations, total } }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }
    }, ["ADMIN"])
};


export const getOrgDataForUpdate = async (orgId) => {

    return authenticatedAction(async (user) => {
        try {
            const organization = await prisma.organization.findUnique({
                where: {
                    id: orgId,
                },
                select: {
                    name: true,
                    user: {
                        select: {
                            email: true,
                            role: true,
                        },
                    },
                    status: true,
                    profile: {
                        select: {

                            location: true,
                            website: true,
                            industry: true,
                            description: true,
                        }

                    }
                }
            }
            )
            return { success: true, data: organization }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }
    }, ["ADMIN"])


}
export const getOrgFullDetails = async (orgId, limit = null) => {

    return authenticatedAction(async (user) => {
        try {
            const organization = await prisma.organization.findUnique({
                where: {
                    id: orgId,
                },
                select: {
                    id: true,
                    name: true,
                    status: true,
                    createdAt: true,
                    profile: {
                        select: {
                            industry: true,
                            location: true,
                            website: true,
                            description: true,
                            logoUrl: true,
                            isProfileCompleted: true,
                        }
                    },
                    jobs: {
                        select: {
                            id: true,
                            title: true,
                            location: true,
                            type: true,
                            createdAt: true,
                            status: true,
                            _count: {
                                select: {
                                    applications: true,
                                }
                            }
                        },
                        ...(limit && { take: limit })
                    }
                }
            }
            )
            return { success: true, data: organization }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }
    }, ["ADMIN", "ORGANIZATION_OWNER"])


}


export const createOrganization = async (formData) => {

    return authenticatedAction(async (user) => {
        try {
            const { name, email, password, taxId, role, status, location, website, industry, description } = formData;

            let parsedCredentials = organizationSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }


            const existingUser = await prisma.user.findUnique({
                where: {
                    email
                }
            });

            if (existingUser) {
                return { success: false, message: "Organization with this email is already registerd" }
            }



            const hashedPassword = await bcryptjs.hash(password, 10)


            // check if the taxid is already taken
            const taxIdExists = await prisma.organization.findUnique({
                where: {
                    taxId: taxId
                }
            })

            if (taxIdExists) {
                return { success: false, message: "This tax ID is already associated with another organization" }
            }

            const newUser = await prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    role,
                },
            });


            const organization = await prisma.organization.create({
                data: {
                    name,
                    taxId,
                    status,
                    user: {
                        connect: {
                            id: newUser?.id,
                        }
                    },
                    profile: {
                        create: {
                            industry,
                            location,
                            website,
                            description,
                            isProfileCompleted: true
                        }
                    }
                }
            })


            return { success: true, message: "Organization created successfully" }
        } catch (error) {
            console.error(error);
            return { success: false, message: "An unexpected error occurred while creating organization" }
        }
    }, ["ADMIN"])



};


export const updateOrganization = async (orgId, formData) => {

    return authenticatedAction(async (user) => {
        const {
            name,
            email,
            role,
            status,
            location,
            website,
            industry,
            description,
        } = formData;

        const isAdmin = user?.role === "ADMIN";

        try {

            let parsedCredentials;
            parsedCredentials = organizationUpdateSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }

            await prisma.organization.update({
                where: {
                    id: orgId,
                },
                data: {
                    name,
                    ...(isAdmin && { status }),
                    user: {
                        update: {
                            email,
                            ...(isAdmin && { role }),
                        }
                    },
                    profile: {
                        upsert: {
                            update: {
                                industry,
                                location,
                                website,
                                description,
                                isProfileCompleted: true

                            },
                            create: {
                                industry,
                                location,
                                website,
                                description,
                                isProfileCompleted: true

                            },

                        }
                    }
                }

            })

            return { success: true, message: "Organization Updated Successfully" }

        } catch (error) {

            console.error(error);
            return { success: false, message: "Error Occured while updating the profile" }
        }

    }, ["ADMIN", "ORGANIZATION_OWNER"])



}



export const deleteOrganization = async (orgId) => {

    return authenticatedAction(async (user) => {
        try {

            // PRE-DELETION - Find all resume keys to delete from Uploadthing.
            const applicationsToDelete = await prisma.jobApplication.findMany({
                where: {
                    job: { organizationId: orgId },
                    resumeKey: { not: null }, // Only get records that have a file
                },
                select: { resumeKey: true },
            });

            const resumeKeys = applicationsToDelete.map(app => app.resumeKey).filter(Boolean); // .filter(Boolean) removes any nulls

            //  PRE-DELETION - Delete the files from the external service first.
            if (resumeKeys.length > 0) {
                await utapi.deleteFiles(resumeKeys);
            }

            //  DATABASE DELETION - Use a transaction for data integrity.
            // The operations are executed in order. Delete from child models first, then move up to the parent.

            const transactionResult = await prisma.$transaction([
                // Delete Grandchildren (Interviews)
                prisma.interview.deleteMany({
                    where: { application: { job: { organizationId: orgId } } },
                }),
                // Delete Children (JobApplications)
                prisma.jobApplication.deleteMany({
                    where: { job: { organizationId: orgId } },
                }),
                // Delete Children (Jobs)
                prisma.job.deleteMany({
                    where: { organizationId: orgId },
                }),
                // Delete Children (OrganizationProfile)
                prisma.organizationProfile.deleteMany({
                    where: { organizationId: orgId },
                }),
                // Finally, delete the Parent (Organization)
                prisma.organization.delete({
                    where: { id: orgId },
                }),
            ]);

            const deletedOrganization = transactionResult[transactionResult.length - 1];

            return { success: true, data: deletedOrganization, message: "Organization and all related data and files have been permanently deleted." };

        } catch (error) {
            console.error("Failed to delete organization:", error);
            return { success: false, message: "An error occurred while deleting the organization." };
        }

    }, ["ADMIN"])
}