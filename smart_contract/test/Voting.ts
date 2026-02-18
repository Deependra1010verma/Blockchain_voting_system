import { expect } from "chai";
import { ethers } from "hardhat";

describe("Voting", function () {
    it("Should initialize with candidates", async function () {
        const candidateNames = ["Alice", "Bob"];
        const Voting = await ethers.getContractFactory("Voting");
        const voting = await Voting.deploy(candidateNames);
        await voting.waitForDeployment();

        const count = await voting.getCandidateCount();
        expect(count).to.equal(2);

        const candidates = await voting.getAllCandidates();
        expect(candidates[0].name).to.equal("Alice");
        expect(candidates[1].name).to.equal("Bob");
    });

    it("Should allow voting and update counts", async function () {
        const candidateNames = ["Alice", "Bob"];
        const Voting = await ethers.getContractFactory("Voting");
        const voting = await Voting.deploy(candidateNames);
        await voting.waitForDeployment();

        await voting.vote(0);
        const candidates = await voting.getAllCandidates();
        expect(candidates[0].voteCount).to.equal(1);
        expect(candidates[1].voteCount).to.equal(0);
    });

    it("Should prevent double voting", async function () {
        const candidateNames = ["Alice", "Bob"];
        const Voting = await ethers.getContractFactory("Voting");
        const voting = await Voting.deploy(candidateNames);
        await voting.waitForDeployment();

        await voting.vote(0);
        await expect(voting.vote(1)).to.be.revertedWith("You have already voted.");
    });
});
