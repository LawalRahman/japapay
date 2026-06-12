"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProfile(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                country: true,
                createdAt: true,
                freelancerProfile: true,
                clientProfile: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async updateProfile(userId, role, dto) {
        return this.prisma.$transaction(async (tx) => {
            const updateUserData = {};
            if (dto.name)
                updateUserData.name = dto.name;
            if (dto.country)
                updateUserData.country = dto.country;
            if (Object.keys(updateUserData).length > 0) {
                await tx.user.update({
                    where: { id: userId },
                    data: updateUserData,
                });
            }
            if (role === client_1.Role.FREELANCER) {
                const updateFreelancerData = {};
                if (dto.bio !== undefined)
                    updateFreelancerData.bio = dto.bio;
                if (dto.skills !== undefined)
                    updateFreelancerData.skills = dto.skills;
                if (dto.walletAddress !== undefined)
                    updateFreelancerData.walletAddress = dto.walletAddress;
                if (dto.portfolioUrl !== undefined)
                    updateFreelancerData.portfolioUrl = dto.portfolioUrl;
                await tx.freelancerProfile.update({
                    where: { userId },
                    data: updateFreelancerData,
                });
            }
            else if (role === client_1.Role.CLIENT) {
                const updateClientData = {};
                if (dto.companyName)
                    updateClientData.companyName = dto.companyName;
                await tx.clientProfile.update({
                    where: { userId },
                    data: updateClientData,
                });
            }
            return tx.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    country: true,
                    freelancerProfile: true,
                    clientProfile: true,
                },
            });
        });
    }
    async getAllUsers() {
        return this.prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                country: true,
                createdAt: true,
                freelancerProfile: true,
                clientProfile: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map