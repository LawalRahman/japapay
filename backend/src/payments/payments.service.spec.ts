import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../prisma/prisma.service';
import { StellarService } from '../stellar/stellar.service';
import { Role, InvoiceStatus, EscrowStatus } from '@prisma/client';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let prisma: PrismaService;
  let stellar: StellarService;

  const mockPrisma = {
    invoice: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    escrow: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    transaction: {
      create: jest.fn(),
    },
    notification: {
      create: jest.fn(),
    },
    $transaction: jest.fn((cb) => cb(mockPrisma)),
  };

  const mockStellar = {
    verifyDirectPayment: jest.fn(),
    verifyEscrowFunding: jest.fn(),
    getEscrowWalletAddress: jest.fn().mockReturnValue('GDESCROWWALLET123'),
    releaseEscrow: jest.fn(),
    getEscrowSenderWallet: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: StellarService, useValue: mockStellar },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
    prisma = module.get<PrismaService>(PrismaService);
    stellar = module.get<StellarService>(StellarService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('verifyPayment', () => {
    it('should throw NotFoundException if invoice not found', async () => {
      mockPrisma.invoice.findUnique.mockResolvedValue(null);

      await expect(
        service.verifyPayment('user-1', Role.CLIENT, {
          invoiceId: 'invalid-id',
          transactionHash: 'hash-1',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if invoice already paid', async () => {
      mockPrisma.invoice.findUnique.mockResolvedValue({
        id: 'invoice-1',
        status: InvoiceStatus.PAID,
        amount: 100,
        invoiceNumber: 'INV-1',
        freelancer: { walletAddress: 'wallet-1' },
      });

      await expect(
        service.verifyPayment('user-1', Role.CLIENT, {
          invoiceId: 'invoice-1',
          transactionHash: 'hash-1',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('disputeEscrow', () => {
    it('should dispute escrow successfully if user is authorized and status is FUNDED', async () => {
      mockPrisma.invoice.findUnique.mockResolvedValue({
        id: 'invoice-1',
        invoiceNumber: 'INV-1',
        client: { userId: 'client-user-id' },
        freelancer: { userId: 'freelancer-user-id' },
        escrow: { status: EscrowStatus.FUNDED },
      });

      mockPrisma.escrow.update.mockResolvedValue({ status: EscrowStatus.DISPUTED });

      const result = await service.disputeEscrow('client-user-id', Role.CLIENT, 'invoice-1');
      expect(result.status).toBe(EscrowStatus.DISPUTED);
    });

    it('should throw ForbiddenException if user is unauthorized', async () => {
      mockPrisma.invoice.findUnique.mockResolvedValue({
        id: 'invoice-1',
        client: { userId: 'client-user-id' },
        freelancer: { userId: 'freelancer-user-id' },
        escrow: { status: EscrowStatus.FUNDED },
      });

      await expect(
        service.disputeEscrow('some-other-user', Role.CLIENT, 'invoice-1'),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
