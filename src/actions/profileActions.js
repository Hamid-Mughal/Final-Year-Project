"use server"

import { prisma } from "@/lib/db";
import bcryptjs from "bcryptjs"
import { candidateUpdateOwnProfileSchema, OrganizationProfileCompletionSchema, ProfileCompletionSchema, profileSchema, profileUpdateSchema } from "@/lib/zod";
import { revalidatePath } from "next/cache";
import { authenticatedAction } from "@/lib/action";
import { UTApi } from "uploadthing/server";
const utapi = new UTApi();

export const createUserWithProfile = async (formData) => {

    return authenticatedAction(async (user) => {
        try {
            let parsedCredentials = profileSchema.safeParse(formData);
            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }

            const {
                name,
                email,
                password,
                phone,
                role,
                status,
                location,
                headline,
                linkedInUrl,
                githubUrl,
                personalWebsite,
                bio,
                skills,
                education,
                experience,
            } = formData;


            // check if the email is already taken
            const existingUser = await prisma.user.findUnique({
                where: {
                    email,
                },
            });

            if (existingUser) {
                return { success: false, message: "User with this email is already registered." };
            }

            // hash the password
            const hashedPassword = await bcryptjs.hash(password, 10);

            const newUser = await prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    role: role,
                    status: status,
                },
            });


            const profile = await prisma.profile.create({
                data: {
                    phone: phone,
                    location: location,
                    headline: headline,
                    linkedInUrl: linkedInUrl,
                    githubUrl: githubUrl,
                    personalWebsite: personalWebsite,
                    bio: bio,
                    isProfileCompleted: true,
                    user: {
                        connect: {
                            id: newUser?.id
                        }
                    },
                    skills: {
                        create: skills.map(skill => ({
                            name: skill
                        }))
                    },
                    education: {
                        create: education.map(edu => ({
                            degree: edu.degree,
                            institution: edu.institution,
                            year: edu.year,
                        }))
                    },
                    experience: {
                        create: experience.map(exp => ({
                            title: exp.title,
                            company: exp.company,
                            duration: exp.duration,
                            description: exp.description
                        }))
                    },
                }
            })


            return { success: true, message: "Profile Created Successfully" }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }

    }, ["ADMIN"])


}



export const getAllFilterOptionsForUsers = async () => {

    return authenticatedAction(async (user) => {

        try {
            const [statuses] = await Promise.all([
                prisma.user.findMany({
                    where: { role: "CANDIDATE" },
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
    }, ["ADMIN"])


};


export const AllCandidatesProfile = async ({ page = 1, limit = 5, filters = {} } = {}) => {

    return authenticatedAction(async (user) => {
        const skip = (page - 1) * limit;

        const { search, ...restFilters } = filters;
        const where = { role: "CANDIDATE", ...restFilters };

        //  add a mode insensitive for mongodb in the search means after contains

        if (search) {
            where.OR = [
                { name: { contains: search, } },
                { email: { contains: search, } },
                { profile: { location: { contains: search } } },
            ];
        }



        try {
            const [users, total] = await Promise.all([
                prisma.user.findMany({
                    where,
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        status: true,
                        createdAt: true,
                        _count: {
                            select: {
                                applications: true
                            }
                        },
                        profile: {
                            select: {
                                location: true,
                                phone: true,
                                skills: {
                                    select: {
                                        name: true
                                    }
                                }
                            }
                        }
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: "desc" }
                }),
                prisma.user.count({ where })
            ])
            return {
                success: true, data: { users, total }, message: "Users fetched successfully"
            }

        } catch (error) {
            console.error(error);
            return { success: false, message: "Failed to fetch users." }
        }

    }, ["ADMIN"])

}


export const deleteCandidate = async (userId) => {

    return authenticatedAction(async (user) => {
        try {
            // Find the user to be deleted.
            // We MUST include both the profile and applications to find every possible resume key.
            const userToDelete = await prisma.user.findUnique({
                where: {
                    id: userId,
                    role: "CANDIDATE"
                },
                include: {
                    // This will get the candidate's primary, self-uploaded resume key.
                    profile: {
                        select: { resumeKey: true }
                    },
                    // This handles the edge case where an admin or org owner applied on the
                    // candidate's behalf, attaching a specific resume to that application.
                    applications: {
                        select: { resumeKey: true }
                    }
                }
            });

            if (!userToDelete) {
                return { success: true, message: "User not found or is not a candidate." };
            }

            //  Create a single list of all resume keys to be deleted.
            const keysToDelete = [];

            // Add the key from the main profile, if it exists.
            if (userToDelete.profile?.resumeKey) {
                keysToDelete.push(userToDelete.profile.resumeKey);
            }

            // Loop through all applications and add any keys found there.
            userToDelete.applications.forEach(app => {
                if (app.resumeKey) {
                    keysToDelete.push(app.resumeKey);
                }
            });

            // Using a Set removes any duplicates, just in case.
            const uniqueKeys = [...new Set(keysToDelete)];

            // Delete the files from Uploadthing BEFORE touching the database.
            if (uniqueKeys.length > 0) {
                await utapi.deleteFiles(uniqueKeys);
            }

            // Now, delete the user from the database.
            const deletedUser = await prisma.user.delete({
                where: {
                    id: userId,
                }
            });

            return {
                success: true,
                data: deletedUser,
                message: "Candidate and all their associated data and files have been successfully deleted."
            };

        } catch (error) {
            console.error(`Error deleting candidate ${userId}:`, error);
            return { success: false, message: "An unexpected error occurred while deleting the user." };
        }
    }, ["ADMIN"])

}


export const fetchUserProfileDetails = async (userId) => {

    return authenticatedAction(async (user) => {

        try {

            const userWithProfile = await prisma.user.findUnique({
                where: {
                    id: userId,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    status: true,
                    createdAt: true,
                    profile: {
                        select: {
                            location: true,
                            phone: true,
                            headline: true,
                            linkedInUrl: true,
                            githubUrl: true,
                            personalWebsite: true,
                            bio: true,
                            skills: {
                                select: {
                                    name: true
                                }
                            },
                            education: {
                                select: {
                                    degree: true,
                                    institution: true,
                                    year: true,
                                }
                            },
                            experience: {
                                select: {
                                    title: true,
                                    company: true,
                                    duration: true,
                                    description: true,
                                }
                            }
                        }
                    },
                    applications: {
                        select: {
                            id: true,
                            createdAt: true,
                            status: true,
                            job: {
                                select: {
                                    title: true,
                                    organizationName: true
                                }
                            }
                        }
                    }
                }

            })
            return { success: true, data: userWithProfile, message: "User fetched successfully" }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }

    }, ["ADMIN"])


}

export const checkProfileCompletionByRole = async () => {

    return authenticatedAction(async (user) => {
        try {

            const isCandidate = user?.role === "CANDIDATE";

            const isCompletedProfile = isCandidate ? await prisma.user.findUnique({
                where: {
                    id: user?.id
                },
                select: {
                    profile: {
                        select: {
                            isProfileCompleted: true,
                        }
                    }
                }
            }) : await prisma.organization.findUnique({
                where: {
                    id: user?.organizationId
                },
                select: {
                    profile: {
                        select: {
                            isProfileCompleted: true,
                        }
                    }
                }
            })

            return { success: true, data: isCompletedProfile, message: "Data fetched Successfully" }
        } catch (error) {
            return { success: false, message: "Error while fetching the data." }

        }

    }, ["ADMIN", "ORGANIZATION_OWNER", "CANDIDATE"])


}

export const updateUserProfileData = async (formData, userId, resumeUrl, resumeKey,) => {

    return authenticatedAction(async (user) => {

        const {
            name,
            email,
            role,
            status,
            phone,
            location,
            headline,
            linkedInUrl,
            githubUrl,
            personalWebsite,
            bio,
            skills,
            education,
            experience,
        } = formData;

        try {

            const isAdmin = user?.role === "ADMIN";

            let parsedCredentials;
            parsedCredentials = isAdmin ? profileUpdateSchema.safeParse(formData) : candidateUpdateOwnProfileSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }



            const updatedUser = await prisma.user.update({
                where: {
                    id: userId,
                },
                data: {
                    name,
                    email,
                    ...(isAdmin && { role, status }),
                    profile: {
                        upsert: {
                            update: {
                                phone,
                                location,
                                headline,
                                linkedInUrl,
                                githubUrl,
                                personalWebsite,
                                ...(!isAdmin && {
                                    resumeUrl,
                                    resumeKey,
                                }),
                                bio,
                                skills: {
                                    deleteMany: {},
                                    create: skills.map(skill => ({
                                        name: skill
                                    }))
                                },
                                education: {
                                    deleteMany: {},
                                    create: education.map(edu => ({
                                        degree: edu.degree,
                                        institution: edu.institution,
                                        year: edu.year,
                                    }))
                                },
                                experience: {
                                    deleteMany: {},
                                    create: experience.map(exp => ({
                                        title: exp.title,
                                        company: exp.company,
                                        duration: exp.duration,
                                        description: exp.description
                                    }))
                                }
                            },
                            create: {
                                phone,
                                location,
                                headline,
                                linkedInUrl,
                                githubUrl,
                                personalWebsite,
                                ...(!isAdmin && {
                                    resumeUrl,
                                    resumeKey,
                                }),
                                bio,
                                skills: {
                                    create: skills.map(skill => ({
                                        name: skill
                                    }))
                                },
                                education: {
                                    create: education.map(edu => ({
                                        degree: edu.degree,
                                        institution: edu.institution,
                                        year: edu.year,
                                    }))
                                },
                                experience: {
                                    create: experience.map(exp => ({
                                        title: exp.title,
                                        company: exp.company,
                                        duration: exp.duration,
                                        description: exp.description
                                    }))
                                }
                            },
                        }
                    }
                },

            })

            if (!isAdmin) {
                revalidatePath("/profile");
            }

            return { success: true, data: updatedUser, message: "Profile Updated Successfully" }

        } catch (error) {

            console.error(error);
            return { success: false, message: "Error Occured while updating the profile" }
        }
    }, ["ADMIN", "CANDIDATE"])


}

export const completeUserProfile = async (formData, resumeUrl, resumeKey) => {

    return authenticatedAction(async (user) => {

        const {
            phone,
            location,
            headline,
            linkedInUrl,
            githubUrl,
            personalWebsite,
            bio,
            skills,
            education,
            experience,
        } = formData;



        try {
            let parsedCredentials;
            parsedCredentials = ProfileCompletionSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }
            const updatedUser = await prisma.user.update({
                where: {
                    id: user?.id,
                },
                data: {
                    profile: {
                        create: {
                            phone,
                            location,
                            headline,
                            linkedInUrl,
                            githubUrl,
                            personalWebsite,
                            resumeUrl,
                            resumeKey,
                            bio,
                            isProfileCompleted: true,
                            skills: {
                                create: skills.map(skill => ({
                                    name: skill
                                }))
                            },
                            education: {
                                create: education.map(edu => ({
                                    degree: edu.degree,
                                    institution: edu.institution,
                                    year: edu.year,
                                }))
                            },
                            experience: {
                                create: experience.map(exp => ({
                                    title: exp.title,
                                    company: exp.company,
                                    duration: exp.duration,
                                    description: exp.description
                                }))
                            }
                        },
                    }
                },

            })


            return { success: true, data: updatedUser, message: "Profile Completed Successfully" }

        } catch (error) {

            console.error(error);
            return { success: false, message: "Error Occured while completing the profile" }
        }
    }, ["CANDIDATE"])



}

export const completeOrganizationProfile = async (formData) => {


    return authenticatedAction(async (user) => {

        const {
            industry,
            description,
            location,
            website
        } = formData;



        try {
            let parsedCredentials;
            parsedCredentials = OrganizationProfileCompletionSchema.safeParse(formData);

            if (!parsedCredentials?.success) {
                console.error("Invalid credentials", parsedCredentials?.error);
                return null;
            }

            const organization = await prisma.organization.update({
                where: {
                    id: user?.organizationId,
                },
                data: {
                    profile: {
                        create: {
                            industry,
                            description,
                            location,
                            website,
                            isProfileCompleted: true
                        },
                    }
                },

            })

            return { success: true, data: organization, message: "Profile Completed Successfully" }

        } catch (error) {

            console.error(error);
            return { success: false, message: "Error Occured while completing the profile" }
        }

    }, ["ORGANIZATION_OWNER"])


}

export const getProfileByRole = async () => {

    return authenticatedAction(async (user) => {
        try {
            let profile;
            if (user?.role === "CANDIDATE") {
                profile = await prisma.user.findUnique({
                    where: {
                        id: user?.id
                    },
                    select: {
                        name: true,
                        email: true,
                        profile: {
                            select: {
                                bio: true,
                                phone: true,
                                location: true,
                                headline: true,
                                linkedInUrl: true,
                                githubUrl: true,
                                personalWebsite: true,
                                resumeUrl: true,
                                resumeKey: true,
                                isProfileCompleted: true,
                                skills: {
                                    select: {
                                        name: true,
                                    }
                                },
                                education: {
                                    select: {
                                        degree: true,
                                        institution: true,
                                        year: true,
                                    }
                                },
                                experience: {
                                    select: {
                                        title: true,
                                        company: true,
                                        duration: true,
                                        description: true,
                                    }
                                }
                            }
                        },
                        applications: {
                            select: {
                                id: true,
                                status: true,
                                createdAt: true,
                                job: {
                                    select: {
                                        id: true,
                                        title: true,
                                        organizationName: true,
                                        location: true,

                                    }
                                },
                                user: {
                                    select: {
                                        id: true
                                    }
                                }
                            }
                        }
                    }
                })
            }

            return { success: true, data: profile, message: "Profile fetched successfully." }

        } catch (error) {
            return { success: false, message: "An unexpected error occurred." }
        }

    }, ["CANDIDATE"])

};


export const deleteResumeFileFromProfile = async (fileKey) => {

    return authenticatedAction(async (user) => {
        try {
            // Security Check: Verify file ownership before deleting
            let canDelete = false;

            if (user.role === "CANDIDATE") {
                // A candidate can only delete their own resume.
                var profile = await prisma.profile.findFirst({
                    where: {
                        userId: user.id,
                        resumeKey: fileKey
                    }
                });
                if (profile) canDelete = true;
            }

            if (!canDelete) {
                return { success: false, message: "Forbidden: You do not have permission to delete this file." };
            }

            try {
                await utapi.deleteFiles(fileKey);

                await prisma.profile.update({
                    where: {
                        id: profile.id
                    },
                    data: {
                        resumeKey: null,
                        resumeUrl: null
                    }
                });
                return { success: true, message: "File Removed successfully." };
            } catch (error) {
                console.error("UploadThing deletion error:", error);
                return { success: false, message: "Failed to delete file" };
            }



        } catch (error) {
            console.error(error);
            return { success: false, message: "An unexpected error occured." }
        }
    }, ["CANDIDATE"])
}