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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsController = void 0;
const common_1 = require("@nestjs/common");
const payments_service_1 = require("./payments.service");
const verify_payment_dto_1 = require("./dto/verify-payment.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const swagger_1 = require("@nestjs/swagger");
let PaymentsController = class PaymentsController {
    paymentsService;
    constructor(paymentsService) {
        this.paymentsService = paymentsService;
    }
    async verifyPayment(req, verifyDto) {
        return this.paymentsService.verifyPayment(req.user.id, req.user.role, verifyDto);
    }
    async createEscrow(req, verifyDto) {
        return this.paymentsService.createEscrow(req.user.id, req.user.role, verifyDto);
    }
    async releaseEscrow(req, invoiceId) {
        return this.paymentsService.releaseEscrow(req.user.id, req.user.role, invoiceId);
    }
    async disputeEscrow(req, invoiceId) {
        return this.paymentsService.disputeEscrow(req.user.id, req.user.role, invoiceId);
    }
    async resolveDispute(req, invoiceId, action) {
        return this.paymentsService.resolveDispute(req.user.id, invoiceId, action);
    }
    async getEscrowAddress() {
        return this.paymentsService.getEscrowAddress();
    }
};
exports.PaymentsController = PaymentsController;
__decorate([
    (0, common_1.Post)('payments/verify'),
    (0, swagger_1.ApiOperation)({ summary: 'Verify direct blockchain payment' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment verified and invoice marked PAID.' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, verify_payment_dto_1.VerifyPaymentDto]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "verifyPayment", null);
__decorate([
    (0, common_1.Post)('escrow/create'),
    (0, swagger_1.ApiOperation)({ summary: 'Log escrow wallet funding' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Escrow status flagged as FUNDED.' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, verify_payment_dto_1.VerifyPaymentDto]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "createEscrow", null);
__decorate([
    (0, common_1.Post)('escrow/release'),
    (0, swagger_1.ApiOperation)({ summary: 'Release escrow funds to freelancer' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Escrow released on-chain and invoice marked PAID.' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)('invoiceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "releaseEscrow", null);
__decorate([
    (0, common_1.Post)('escrow/dispute'),
    (0, swagger_1.ApiOperation)({ summary: 'Dispute escrow project' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Escrow marked DISPUTED.' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)('invoiceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "disputeEscrow", null);
__decorate([
    (0, common_1.Post)('escrow/resolve'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Resolve escrow dispute (Admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dispute resolved.' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)('invoiceId')),
    __param(2, (0, common_1.Body)('action')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "resolveDispute", null);
__decorate([
    (0, common_1.Get)('escrow/address'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current platform escrow wallet address' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Returns Stellar public key.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "getEscrowAddress", null);
exports.PaymentsController = PaymentsController = __decorate([
    (0, swagger_1.ApiTags)('Payments & Escrow'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService])
], PaymentsController);
//# sourceMappingURL=payments.controller.js.map