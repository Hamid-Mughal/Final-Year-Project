import { object, string, number, z, array } from "zod"
import { parsePhoneNumberWithError } from "libphonenumber-js";


export const candidateSignInSchema = object({
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required")
        .email("Invalid Email"),

    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters")
});

export const organizationSignInSchema = object({
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required")
        .email("Invalid Email"),

    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters"),
    taxId: string({ required_error: "Tax ID is required" })
        .startsWith("NTN", "Tax ID must start with NTN")
        .max(10, "Tax ID must be 10 characters long")
});

export const adminSignInSchema = object({
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters"),
    accessCode: string({ required_error: "Acess code is required" })
        .length(8, "Access code must be 8 characters long")
})


export const candidateSignUpSchema = object({
    name: string({ required_error: "Name is required" })
        .min(1, "Name is required.")
        .max(50, "Name must be less than 50 characters"),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters"),
})


export const organizationSignUpSchema = object({
    name: string({ required_error: "Name is required" })
        .min(1, "Name is required.")
        .max(50, "Name must be less than 50 characters"),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters"),
    taxId: string({ required_error: "Tax ID is required" })
        .startsWith("NTN", "Tax ID must start with NTN")
        .max(10, "Tax ID must be 10 characters long")
})

export const adminSignUpSchema = object({
    name: string({ required_error: "Name is required" })
        .min(1, "Name is required.")
        .max(50, "Name must be less than 50 characters"),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters"),
    accessCode: string({ required_error: "Acess code is required" })
        .length(8, "Access code must be 8 characters long")
})


export const forgotPasswordSchema = object({
    email: string().email({ message: "Please enter a valid email address" }),

})

export const resetPasswordSchema = object({
    email: string().email({ message: "Please enter a valid email address" }),
    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters")
})

export const jobSchema = object({
    title: string().min(2, { message: "Job title must be at least 2 characters." }),
    organizationName: string().min(2, { message: "Organization is required." }),
    location: string().min(2, { message: "Location is required." }),
    type: string().min(2, { message: "Job type is required." }),
    category: string().min(2, { message: "Category is required." }),
    experienceLevel: string().min(2, { message: "Experience level is required." }),
    salaryMin: z.number().int().nonnegative({ message: "Minimum salary must be a positive number." }),
    salaryMax: z.number().int().nonnegative({ message: "Maximum salary must be a positive number." }),
    description: string().min(10, { message: "Description must be at least 10 characters." }),
    requirements: string().min(10, { message: "Requirements must be at least 10 characters." }),
    benefits: string().min(10, { message: "Benefits must be at least 10 characters." }),
}).refine(
    (data) => data.salaryMin < data.salaryMax,
    {
        message: "Minimum salary must be less than maximum salary",
        path: ["salaryMin"], // the error will point to salaryMin
    }
);

export const applicationSchema = object({
    name: string().min(2, { message: "Candidate name must be at least 2 characters." }),
    email: string().email({ message: "Please enter a valid email address." }),
    // phone: string()
    //     .refine((val) => {
    //         try {
    //             const phoneNumber = parsePhoneNumberWithError(val);
    //             return phoneNumber.isValid();
    //         } catch {
    //             return false;
    //         }
    //     }, {
    //         message: "Please enter a valid phone number",
    //     }),
    jobId: string().min(1, { message: "Please select a job." }),
    coverLetter: string().optional(),
    // notes: string().optional(),
})


export const profileSchema = object({
    name: string({ required_error: "Name is required" })
        .min(1, "Name is required.")
        .max(50, "Name must be less than 50 characters"),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters"),
    phone: string()
        .refine((val) => {
            try {
                const phoneNumber = parsePhoneNumberWithError(val);
                return phoneNumber.isValid();
            } catch {
                return false;
            }
        }, {
            message: "Please enter a valid phone number",
        }),
    role: string(),
    status: string(),
    location: string().min(2, {
        message: "Location must be at least 2 characters.",
    }),
    headline: string().min(2, { message: "Headline must be at least 2 characters." }),
    linkedInUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    githubUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    personalWebsite: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    bio: string().min(10, { message: "Bio must be at least 10 characters." }).max(500, { message: "Bio must not exceed 500 characters." }),

    skills: array(string()),
    education: array(
        object({
            degree: string().min(1, { message: "Degree is required" }),
            institution: string().min(1, { message: "Institution is required" }),
            year: string().min(1, { message: "Year is required" }),
        })
    ),
    experience: array(
        object({
            title: string().min(1, { message: "Title is required" }),
            company: string().min(1, { message: "Company is required" }),
            duration: string().min(1, { message: "Duration is required" }),
            description: string(),
        })
    ),
});


export const profileUpdateSchema = object({
    name: string({ required_error: "Name is required" })
        .min(1, "Name is required.")
        .max(50, "Name must be less than 50 characters"),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    phone: string()
        .refine((val) => {
            try {
                const phoneNumber = parsePhoneNumberWithError(val);
                return phoneNumber.isValid();
            } catch {
                return false;
            }
        }, {
            message: "Please enter a valid phone number",
        }),
    role: string(),
    status: string(),
    location: string().min(2, {
        message: "Location must be at least 2 characters.",
    }),
    headline: string().min(2, { message: "Headline must be at least 2 characters." }),
    linkedInUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    githubUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    personalWebsite: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    bio: string().min(10, { message: "Bio must be at least 10 characters." }).max(500, { message: "Bio must not exceed 500 characters." }),
    skills: array(string()),
    education: array(
        object({
            degree: string().min(1, { message: "Degree is required" }),
            institution: string().min(1, { message: "Institution is required" }),
            year: string().min(1, { message: "Year is required" }),
        })
    ),
    experience: array(
        object({
            title: string().min(1, { message: "Title is required" }),
            company: string().min(1, { message: "Company is required" }),
            duration: string().min(1, { message: "Duration is required" }),
            description: string(),
        })
    ),
});


export const organizationSchema = object({
    name: string().min(2, { message: "Organization name must be at least 2 characters." }),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    password: string({ required_error: "Password is required" })
        .min(1, "Password is required")
        .min(8, "Password must be more than 8 characters")
        .max(32, "Password must be less than 32 characters"),
    taxId: string({ required_error: "Tax ID is required" })
        .startsWith("NTN", "Tax ID must start with NTN")
        .max(10, "Tax ID must be 10 characters long"),
    role: string(),
    status: string(),
    // logoUrl : z.string(),
    location: string().min(2, { message: "Location is required." }),
    website: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    industry: string().min(2, { message: "Industry is required." }),
    description: string().min(10, { message: "Description must be at least 10 characters." }),
})

export const organizationUpdateSchema = object({
    name: string().min(2, { message: "Organization name must be at least 2 characters." }),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    role: string().optional(),
    status: string().optional(),
    // logoUrl : z.string(),
    location: string().min(2, { message: "Location is required." }),
    website: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    industry: string().min(2, { message: "Industry is required." }),
    description: string().min(10, { message: "Description must be at least 10 characters." }),
});



export const candidateUpdateOwnProfileSchema = object({
    name: string({ required_error: "Name is required" })
        .min(1, "Name is required.")
        .max(50, "Name must be less than 50 characters"),
    email: string({ required_error: "Email is required" })
        .min(1, "Email is required.")
        .email("Invalid email"),
    phone: string()
        .refine((val) => {
            try {
                const phoneNumber = parsePhoneNumberWithError(val);
                return phoneNumber.isValid();
            } catch {
                return false;
            }
        }, {
            message: "Please enter a valid phone number",
        }),
    location: string().min(2, {
        message: "Location must be at least 2 characters.",
    }),
    headline: string().min(2, { message: "Headline must be at least 2 characters." }),
    linkedInUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    githubUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    personalWebsite: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    bio: string().min(10, { message: "Bio must be at least 10 characters." }).max(500, { message: "Bio must not exceed 500 characters." }),
    skills: array(string()),
    education: array(
        object({
            degree: string().min(1, { message: "Degree is required" }),
            institution: string().min(1, { message: "Institution is required" }),
            year: string().min(1, { message: "Year is required" }),
        })
    ),
    experience: array(
        object({
            title: string().min(1, { message: "Title is required" }),
            company: string().min(1, { message: "Company is required" }),
            duration: string().min(1, { message: "Duration is required" }),
            description: string(),
        })
    ),
});


export const ProfileCompletionSchema = z.object({
    phone: string()
        .refine((val) => {
            try {
                const phoneNumber = parsePhoneNumberWithError(val);
                return phoneNumber.isValid();
            } catch {
                return false;
            }
        }, {
            message: "Please enter a valid phone number",
        }),
    location: string().min(2, {
        message: "Location must be at least 2 characters.",
    }),
    headline: string().min(2, { message: "Headline must be at least 2 characters." }),
    linkedInUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    githubUrl: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    personalWebsite: string().url({ message: "Please enter a valid URL." }).optional().or(z.literal("")),
    bio: string().min(10, { message: "Bio must be at least 10 characters." }).max(500, { message: "Bio must not exceed 500 characters." }),
    skills: array(string()),
    education: array(
        object({
            degree: string().min(1, { message: "Degree is required" }),
            institution: string().min(1, { message: "Institution is required" }),
            year: string().min(1, { message: "Year is required" }),
        })
    ),
    experience: array(
        object({
            title: string().min(1, { message: "Title is required" }),
            company: string().min(1, { message: "Company is required" }),
            duration: string().min(1, { message: "Duration is required" }),
            description: string(),
        })
    ),
});


export const OrganizationProfileCompletionSchema = z.object({
    industry: string().min(2, "Industry is required"),
    description: string().min(50, "Description must be at least 50 characters."),
    location: string().min(2, "Location is required"),
    website: string().url("Please enter a valid URL"),
});
