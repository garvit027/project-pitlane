// src/services/web3Service.js
import { ethers } from 'ethers';

class Web3Service {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.token = localStorage.getItem('f1_token');
    this.network = 'sepolia';
  }

  async init() {
    if (window.ethereum) {
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      
      // Check if we're on Sepolia
      const network = await this.provider.getNetwork();
      if (network.chainId !== 11155111n) {
        await this.switchToSepolia();
      }
      
      return true;
    }
    return false;
  }

  // Enhanced Practice Lap with Tenderly Simulation
  async practiceLap(transaction) {
    try {
      const userAddress = await this.signer.getAddress();
      
      console.log('🔍 Starting Practice Lap simulation...');
      
      // First, let's create and sign a simulation transaction
      const simulationTx = {
        to: transaction.to,
        data: transaction.data,
        value: transaction.value || '0x0',
        from: userAddress,
        gasLimit: 8000000, // High gas for simulation
        gasPrice: '0x0', // Free for simulation
        nonce: await this.provider.getTransactionCount(userAddress)
      };

      // Sign the transaction for Tenderly
      const signedTx = await this.signer.signTransaction(simulationTx);
      
      console.log('📊 Sending to Tenderly for simulation...');

      // Send to your Tenderly simulation endpoint
      const response = await fetch('http://localhost:3001/api/simulate-tx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify({
          to: transaction.to,
          data: transaction.data,
          from: userAddress,
          signedTx: signedTx // Send the signed transaction for Tenderly
        })
      });

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(`Practice lap failed: ${result.error || result.message}`);
      }

      console.log('✅ Practice lap successful:', result);
      return result;

    } catch (error) {
      console.error('Practice lap failed:', error);
      throw error;
    }
  }

  // Enhanced Express Lane with pre-validated transaction
  async expressLane(transaction, simulationResult) {
    try {
      // Use gas estimate from simulation if available
      if (simulationResult.gasUsed) {
        transaction.gasLimit = simulationResult.gasUsed * 12n / 10n; // 20% buffer
      } else {
        const gasEstimate = await this.provider.estimateGas(transaction);
        transaction.gasLimit = gasEstimate;
      }

      // Get current fee data
      const feeData = await this.provider.getFeeData();
      transaction.maxFeePerGas = feeData.maxFeePerGas;
      transaction.maxPriorityFeePerGas = feeData.maxPriorityFeePerGas;
      transaction.chainId = 11155111n; // Sepolia
      transaction.type = 2; // EIP-1559

      // Sign the actual transaction
      const signedTx = await this.signer.signTransaction(transaction);
      
      console.log('🛣️ Sending to Express Lane (Flashbots)...');

      const response = await fetch('http://localhost:3001/api/express-lane', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify({ signedTx })
      });

      const result = await response.json();
      
      if (result.error) {
        throw new Error(result.error);
      }

      return result;
    } catch (error) {
      console.error('Express lane failed:', error);
      throw error;
    }
  }

  // Complete Secure Purchase Flow with Enhanced Simulation
  async purchaseTicketSecure(ticketData, onStatusUpdate) {
    console.log('🚀 Starting secure ticket purchase with Tenderly simulation...');

    // Step 1: Practice Lap with Tenderly
    if (onStatusUpdate) onStatusUpdate('Running Tenderly simulation...');
    
    const simulation = await this.practiceLap(ticketData.transaction);
    
    if (!simulation.success) {
      throw new Error(`Practice lap failed: ${simulation.message}`);
    }

    // Step 2: Show simulation results to user
    if (onStatusUpdate) onStatusUpdate('Simulation successful! Preparing for Express Lane...');

    // Step 3: Express Lane with Flashbots
    if (onStatusUpdate) onStatusUpdate('Entering Flashbots Express Lane...');
    
    const result = await this.expressLane(ticketData.transaction, simulation);
    
    console.log('✅ Purchase complete:', result);
    return { ...result, simulation };
  }

  // Check Tenderly status
  async checkTenderlyStatus() {
    try {
      const response = await fetch('http://localhost:3001/health/tenderly');
      const status = await response.json();
      return status;
    } catch (error) {
      return { ok: false, detail: 'Cannot reach Tenderly service' };
    }
  }

  // Network switching methods remain the same...
  async switchToSepolia() {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }],
      });
      return true;
    } catch (error) {
      if (error.code === 4902) {
        return await this.addSepoliaNetwork();
      }
      throw error;
    }
  }

  async addSepoliaNetwork() {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: '0xaa36a7',
        chainName: 'Sepolia Testnet',
        rpcUrls: ['https://sepolia.infura.io/v3/'],
        blockExplorerUrls: ['https://sepolia.etherscan.io'],
        nativeCurrency: {
          name: 'Sepolia ETH',
          symbol: 'ETH',
          decimals: 18
        }
      }]
    });
    return true;
  }
}

export default new Web3Service();