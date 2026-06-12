import { Test, TestingModule } from '@nestjs/testing';
import { StellarService } from './stellar.service';

describe('StellarService', () => {
  let service: StellarService;

  beforeEach(async () => {
    // Save original env variables
    process.env.STELLAR_NETWORK = 'testnet';
    process.env.NODE_ENV = 'development';

    const module: TestingModule = await Test.createTestingModule({
      providers: [StellarService],
    }).compile();

    service = module.get<StellarService>(StellarService);
    // Explicitly call lifecycle hooks
    service.onModuleInit();
  });

  afterEach(() => {
    delete process.env.STELLAR_NETWORK;
    delete process.env.NODE_ENV;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return escrow wallet public key or PENDING_INITIALIZATION', () => {
    const address = service.getEscrowWalletAddress();
    expect(address).toBeDefined();
    expect(address.length).toBeGreaterThan(10);
  });

  describe('verifyDirectPayment', () => {
    it('should return true for simulated or mock transactions', async () => {
      const result = await service.verifyDirectPayment(
        'mock_tx_hash_123',
        'GBFREELANCERWALLET',
        100,
        'INV-001',
      );
      expect(result).toBe(true);
    });
  });

  describe('verifyEscrowFunding', () => {
    it('should return success and mock sender wallet for mock transactions', async () => {
      const result = await service.verifyEscrowFunding(
        'mock_escrow_tx_hash_123',
        150,
        'INV-002',
      );
      expect(result.success).toBe(true);
      expect(result.senderWallet).toBeDefined();
      expect(result.senderWallet.startsWith('GD')).toBe(true);
    });
  });

  describe('releaseEscrow', () => {
    it('should return mock release transaction hash in simulation mode', async () => {
      // Force simulation mode
      const result = await service.releaseEscrow(
        'GBFREELANCERWALLET',
        200,
        'INV-003',
      );
      expect(result).toBeDefined();
      expect(result.startsWith('mock_')).toBe(true);
    });
  });

  describe('getEscrowSenderWallet', () => {
    it('should return dummy sender wallet in simulation mode', async () => {
      const result = await service.getEscrowSenderWallet('INV-004');
      expect(result).toBeDefined();
      expect(result.startsWith('GD')).toBe(true);
    });
  });
});
