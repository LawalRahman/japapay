import { Test, TestingModule } from '@nestjs/testing';
import { InvoicesService } from './invoices.service';
import { PrismaService } from '../prisma/prisma.service';
import { Role, InvoiceStatus } from '@prisma/client';
import { ForbiddenException, BadRequestException, NotFoundException } from '@nestjs/common';

describe('InvoicesService', () => {
  let service: InvoicesService;
  let prisma: PrismaService;

  const mockPrisma = {
    freelancerProfile: {
      findUnique: jest.fn(),
    },
    clientProfile: {
      findUnique: jest.fn(),
    },
    invoice: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    notification: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvoicesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<InvoicesService>(InvoicesService);
    prisma = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should throw ForbiddenException if user is not a freelancer', async () => {
      mockPrisma.freelancerProfile.findUnique.mockResolvedValue(null);

      await expect(
        service.create('user-1', {
          clientId: 'client-1',
          invoiceNumber: 'INV-1',
          projectName: 'Project 1',
          amount: 100,
          dueDate: new Date().toISOString(),
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException if client profile does not exist', async () => {
      mockPrisma.freelancerProfile.findUnique.mockResolvedValue({ id: 'freelancer-1' });
      mockPrisma.clientProfile.findUnique.mockResolvedValue(null);

      await expect(
        service.create('user-1', {
          clientId: 'client-invalid',
          invoiceNumber: 'INV-1',
          projectName: 'Project 1',
          amount: 100,
          dueDate: new Date().toISOString(),
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if invoice does not exist', async () => {
      mockPrisma.invoice.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne('invalid-id', 'user-1', Role.CLIENT),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user has no role clearance to view invoice', async () => {
      mockPrisma.invoice.findUnique.mockResolvedValue({
        id: 'invoice-1',
        freelancer: { userId: 'freelancer-user-id' },
        client: { userId: 'client-user-id' },
      });

      await expect(
        service.findOne('invoice-1', 'another-user-id', Role.CLIENT),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should return invoice if requester is owner', async () => {
      const invoiceData = {
        id: 'invoice-1',
        freelancer: { userId: 'freelancer-user-id' },
        client: { userId: 'client-user-id' },
      };
      mockPrisma.invoice.findUnique.mockResolvedValue(invoiceData);

      const result = await service.findOne('invoice-1', 'client-user-id', Role.CLIENT);
      expect(result).toEqual(invoiceData);
    });
  });
});
