import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.24",
  networks: {
    xlayerTestnet: {
      url: process.env.NEXT_PUBLIC_RPC_URL || "https://testrpc.xlayer.tech",
      chainId: Number(process.env.NEXT_PUBLIC_CHAIN_ID || 1952),
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : [],
    },
  },
};
export default config;
