import { Role } from '@prisma/client';
export declare class RegisterDto {
    email: string;
    password: string;
    name: string;
    role: Role;
    country: string;
    companyName?: string;
    bio?: string;
    skills?: string[];
    walletAddress?: string;
    portfolioUrl?: string;
}
