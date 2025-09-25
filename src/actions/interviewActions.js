"use server"

import { authenticatedAction } from "@/lib/action";
import { prisma } from "@/lib/db";

export const CheckInterviewStatus = async (userId, jobId) => {

    return authenticatedAction(async (user) => {
        try {

            let targetUserId;

            if (user.role === "ADMIN" || user.role === "ORGANIZATION_OWNER") {
                targetUserId = userId;
            } else {
                targetUserId = user.id;
            }


            const application = await prisma.jobApplication.findUnique({
                where: { userId_jobId: { userId: targetUserId, jobId } },
                include: { interview: true }
            });

            if (!application) {
                return { success: false, message: "Application not found for the specified user and job." };
            }


            const interviewTaken = !!application?.interview?.completedAt;

            if (interviewTaken) {
                return { success: false, message: "An interview has already been completed for this application." }
            }

            const isIdAvailable = !!application?.interview?.id

            if (isIdAvailable) {
                return { success: true, data: application?.interview?.id }
            }

            const newInterview = await prisma.interview.create({
                data: {
                    applicationId: application.id,
                    userId: application.userId,
                }
            });



            return { success: true, data: newInterview?.id }

        } catch (error) {
            console.error(error);
            return { success: false, message: "An Unexpected error occured." }
        }

    }, ["ADMIN", "ORGANIZATION_OWNER", "CANDIDATE"])

}
