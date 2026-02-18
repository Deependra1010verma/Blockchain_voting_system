import { ethers } from "hardhat";

async function main() {
    const candidateNames = ["Alice", "Bob", "Charlie", "David"];

    console.log("Deploying Voting contract with candidates:", candidateNames);

    const Voting = await ethers.getContractFactory("Voting");
    const voting = await Voting.deploy(candidateNames);

    await voting.waitForDeployment();

    const address = await voting.getAddress();
    console.log(`Voting contract deployed to: ${address}`);
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
