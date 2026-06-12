import { OnModuleInit } from '@nestjs/common';
export declare class StellarService implements OnModuleInit {
    private readonly logger;
    private server;
    private networkPassphrase;
    private escrowKeypair;
    private isSimulationMode;
    onModuleInit(): void;
    private setupEscrowWallet;
    private generateTemporaryEscrowWallet;
    getEscrowWalletAddress(): string;
    verifyDirectPayment(transactionHash: string, freelancerWallet: string, expectedAmount: number, invoiceNumber: string): Promise<boolean>;
    verifyEscrowFunding(transactionHash: string, expectedAmount: number, invoiceNumber: string): Promise<{
        success: boolean;
        senderWallet: string;
    }>;
    releaseEscrow(freelancerWallet: string, amount: number, invoiceNumber: string): Promise<string>;
}
