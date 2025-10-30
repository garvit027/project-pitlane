// pitlane-api/scripts/deploy.js
const hre = require("hardhat"); // Hardhat Runtime Environment

async function main() {
  // Get the ContractFactory. Hardhat knows about your contracts after compilation.
  const F1Ticket = await hre.ethers.getContractFactory("F1Ticket");
  const TicketMarketplace = await hre.ethers.getContractFactory("TicketMarketplace");
  const FanClubNFT = await hre.ethers.getContractFactory("FanClubNFT"); // Added FanClubNFT

  // --- Deploy F1Ticket Contract ---
  console.log("Deploying F1Ticket contract...");
  const f1Ticket = await F1Ticket.deploy();
  // Wait for the deployment transaction to be mined
  await f1Ticket.deployed();
  console.log("✅ F1Ticket NFT contract deployed to:", f1Ticket.address);

  // --- Deploy TicketMarketplace Contract ---
  console.log("\nDeploying TicketMarketplace contract...");
  // Pass the deployed F1Ticket contract's address to the Marketplace constructor
  const ticketMarketplace = await TicketMarketplace.deploy(f1Ticket.address);
  await ticketMarketplace.deployed();
  console.log("✅ TicketMarketplace contract deployed to:", ticketMarketplace.address);

  // --- Deploy FanClubNFT Contracts (Example: Deploy one for each club in config) ---
  // You might deploy these separately or dynamically based on your needs.
  // This example deploys one for 'Ferrari'.
  console.log("\nDeploying FanClubNFT contract (Example: Ferrari)...");
  const ferrariClubNFT = await FanClubNFT.deploy(
      "Ferrari Fan Club Pass", // Name
      "FFCP",                  // Symbol
      "ipfs://YOUR_FERRARI_BASE_URI/" // Base URI for metadata (Update this!)
   );
  await ferrariClubNFT.deployed();
  console.log("✅ FanClubNFT (Ferrari Example) deployed to:", ferrariClubNFT.address);
  // Repeat deployment for other clubs (McLaren, Mercedes, etc.) if needed,
  // or use a factory pattern if deploying many.

  // --- Post-Deployment (Optional but Recommended) ---
  // Example: Grant approval for the Marketplace to transfer F1 Tickets listed by users.
  // This usually happens when a user lists a ticket (they approve the marketplace).
  // However, you might need to set initial approvals or roles depending on your exact logic.

  console.log("\n--- Deployment Summary ---");
  console.log("F1Ticket Address:", f1Ticket.address);
  console.log("TicketMarketplace Address:", ticketMarketplace.address);
  console.log("FanClubNFT (Ferrari Example) Address:", ferrariClubNFT.address);
  console.log("\nRemember to update your .env file with these addresses!");
  console.log("--------------------------");

}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
