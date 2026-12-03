const hre = require("hardhat");

async function main() {
  const factory = await hre.ethers.getContractFactory("SignalCaseRegistry");
  const c = await factory.deploy();
  await c.waitForDeployment();
  console.log("SignalCaseRegistry deployed to:", await c.getAddress());
  console.log("Set NEXT_PUBLIC_REGISTRY_ADDRESS to this address.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
