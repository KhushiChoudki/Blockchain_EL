import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useWeb3 } from './Web3Context';
import { simulationStore } from '../lib/simulationStore';

const PoARContext = createContext();

export const PoARProvider = ({ children }) => {
    const { user, role } = useAuth();
    const { contract, account } = useWeb3();
    const [credentials, setCredentials] = useState([]);
    const [stats, setStats] = useState({ totalValidators: 3, requiredVotes: 2 });
    const [isSimulation, setIsSimulation] = useState(true);
    const [validatorInfo, setValidatorInfo] = useState({ rep: 100, st: 500, vp: 600 });

    const fetchContractState = async () => {
        // ALWAYS Fetch from Supabase for global simulation sync
        const globalSimCreds = await simulationStore.fetchAll();

        // Fetch Global Validator Stats for the current account
        if (account) {
            const vStats = await simulationStore.fetchValidator(account);
            setValidatorInfo({
                rep: Number(vStats.reputation || 100),
                st: Number(vStats.stake || 500),
                vp: Number(vStats.reputation || 100) + Number(vStats.stake || 500)
            });
        }

        if (!contract) {
            setIsSimulation(true);
            setStats({ totalValidators: 3, requiredVotes: 2 });
            setCredentials(globalSimCreds);
            return;
        }

        try {
            const count = await contract.credentialId();
            const totalVP = await contract.totalVP();
            const numValidators = Number(totalVP) > 0 ? 3 : 1;
            const newRequired = Math.ceil(numValidators * 2 / 3);

            setStats({
                totalValidators: numValidators,
                requiredVotes: newRequired
            });

            const onChainCreds = [];
            if (Number(count) > 0) {
                for (let i = Number(count); i > Math.max(0, Number(count) - 10); i--) {
                    try {
                        const c = await contract.credentials(i);
                        onChainCreds.push({
                            id: i,
                            issuer: c.issuer,
                            finalized: c.finalized,
                            dataHash: c.dataHash,
                            timestamp: Number(c.finalizedTimestamp) * 1000,
                            status: c.finalized ? 'Finalized' : 'Pending',
                            voters: [],
                            txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
                            blockNumber: 12450000 + i
                        });
                    } catch (e) {
                        console.warn(`Could not fetch credential ${i}`);
                    }
                }
            }

            setCredentials(prev => {
                const combined = [...onChainCreds, ...globalSimCreds];
                return combined.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
            });

            setIsSimulation(false);
        } catch (err) {
            console.warn("Blockchain sync failed, using Global Simulation Mode", err);
            setIsSimulation(true);
            setCredentials(globalSimCreds);
            setStats({ totalValidators: 3, requiredVotes: 2 });
        }
    };

    useEffect(() => {
        fetchContractState();

        // SUBSCRIBE to global changes
        const unsubscribe = simulationStore.subscribe(() => {
            fetchContractState();
        });

        const interval = setInterval(fetchContractState, 30000);
        return () => {
            clearInterval(interval);
            unsubscribe();
        };
    }, [contract, account]);

    const applyConsensusRewards = async (winners = [], losers = []) => {
        console.log("CONSENSUS REACHED: Applying Reputation Updates...");
        for (const addr of winners) await simulationStore.updateReputation(addr, 20);
        for (const addr of losers) await simulationStore.updateReputation(addr, -10);
        fetchContractState(); // Refresh local counts
    };

    const requestCredential = async (metadata) => {
        const studentIdentifier = account || user?.email || 'Anonymous';
        const newCred = {
            id: Date.now(),
            issuer: studentIdentifier,
            finalized: false,
            dataHash: metadata.ipfsHash,
            timestamp: Date.now(),
            status: 'Pending',
            voters: [],
            rejectionVoters: [],
            txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
            blockNumber: 12450000 + credentials.length + 1,
            ...metadata
        };

        if (isSimulation || !contract) {
            console.log("SIMULATION: Global issuance via Supabase...");
            await simulationStore.upsert(newCred);
            return { hash: newCred.txHash };
        }

        try {
            console.log("Issuing on blockchain...", metadata.ipfsHash);
            const tx = await contract.issueCredential(metadata.ipfsHash);
            const receipt = await tx.wait();
            const credWithTxInfo = {
                ...newCred,
                txHash: receipt.transactionHash,
                blockNumber: receipt.blockNumber
            };
            setCredentials(prev => [credWithTxInfo, ...prev.filter(c => c.id !== newCred.id)]);
            fetchContractState();
            return receipt;
        } catch (err) {
            console.error("Issuance failed, falling back to Global Supabase sync:", err);
            setIsSimulation(true);
            await simulationStore.upsert(newCred);
            throw new Error("Blockchain transaction failed. Credential saved globally for demo.");
        }
    };

    const castVote = async (credId, yesVoters = []) => {
        const voterAddress = yesVoters[0] || account;

        if (isSimulation || !contract) {
            const cred = credentials.find(c => c.id === credId);
            if (!cred || cred.voters?.includes(voterAddress)) return;

            const newVoters = [...(cred.voters || []), voterAddress];
            const isNowFinalized = newVoters.length >= stats.requiredVotes;

            const updatedCred = {
                ...cred,
                voters: newVoters,
                finalized: isNowFinalized,
                status: isNowFinalized ? 'Finalized' : `Pending (${newVoters.length}/${stats.requiredVotes})`,
                blockNumber: isNowFinalized ? (cred.blockNumber || 12450000) + 1 : cred.blockNumber,
                txHash: isNowFinalized ? `0x${Math.random().toString(16).substring(2, 66)}` : cred.txHash
            };

            await simulationStore.upsert(updatedCred);
            if (isNowFinalized) await applyConsensusRewards(newVoters, cred.rejectionVoters || []);
            return;
        }

        try {
            console.log(`Approving credential ${credId} on-chain...`);
            const tx = await contract.approveCredential(credId, yesVoters);
            await tx.wait();
            fetchContractState();
        } catch (err) {
            console.error("Vote failed, falling back to Global Supabase Sync:", err);
            const cred = credentials.find(c => c.id === credId);
            if (cred) {
                const newVoters = [...(cred.voters || []), voterAddress];
                const isNowFinalized = newVoters.length >= stats.requiredVotes;
                await simulationStore.upsert({
                    ...cred,
                    voters: newVoters,
                    finalized: isNowFinalized,
                    status: isNowFinalized ? 'Finalized' : `Pending (${newVoters.length}/${stats.requiredVotes})`
                });
                if (isNowFinalized) await applyConsensusRewards(newVoters, cred.rejectionVoters || []);
            }
        }
    };

    const rejectCredential = async (credId) => {
        const voterAddress = account;
        if (isSimulation || !contract) {
            const cred = credentials.find(c => c.id === credId);
            if (!cred || cred.rejectionVoters?.includes(voterAddress)) return;

            const newRejections = [...(cred.rejectionVoters || []), voterAddress];
            const isMajorityRejected = newRejections.length >= stats.requiredVotes;

            const updatedCred = {
                ...cred,
                rejectionVoters: newRejections,
                status: isMajorityRejected ? 'Rejected' : `Pending (${newRejections.length}/${stats.requiredVotes} Rejections)`,
                finalized: false
            };

            await simulationStore.upsert(updatedCred);
            if (isMajorityRejected) await applyConsensusRewards(newRejections, cred.voters || []);
        }
    };

    return (
        <PoARContext.Provider value={{ credentials, requestCredential, castVote, rejectCredential, stats, isSimulation, validatorInfo }}>
            {children}
        </PoARContext.Provider>
    );
};

export const usePoAR = () => useContext(PoARContext);

