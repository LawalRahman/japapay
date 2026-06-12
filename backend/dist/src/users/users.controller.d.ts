import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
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
    updateProfile(req: any, updateDto: UpdateProfileDto): Promise<{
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
