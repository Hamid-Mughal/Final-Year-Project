import { sendVerificationEmail } from "./emailVerificationTemplate";
import { otpTemplate } from "./otpTemplate";
import { statusUpdateTemplate } from "./statusUpdationEmailTemplate";


export const emailTemplates = {
    statusUpdate: statusUpdateTemplate,
    otpTemplate: otpTemplate,
    emailVericationTemplate: sendVerificationEmail
}