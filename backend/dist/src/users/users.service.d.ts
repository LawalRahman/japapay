import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Role } from '@prisma/client';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    getProfile(userId: string): Promise<{
        id: string;
        name: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        country: string;
        createdAt: Date;
        freelancerProfile: {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        } | null;
        clientProfile: {
            id: string;
            userId: string;
            companyName: string;
        } | null;
    }>;
    updateProfile(userId: string, role: Role, dto: UpdateProfileDto): Promise<{
        id: string;
        name: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        country: string;
        freelancerProfile: {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        } | null;
        clientProfile: {
            id: string;
            userId: string;
            companyName: string;
        } | null;
    } | null>;
    getAllUsers(): Promise<{
        id: string;
        name: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        country: string;
        createdAt: Date;
        freelancerProfile: {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        } | null;
        clientProfile: {
            id: string;
            userId: string;
            companyName: string;
        } | null;
    }[]>;
}
