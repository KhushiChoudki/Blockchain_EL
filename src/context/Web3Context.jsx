import { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Web3Context = createContext();

const AMOY_CHAIN_ID = '0x13882'; // 80002

const ABI = [
    {
        "inputs": [
            { "internalType": "uint256", "name": "id", "type": "uint256" },
            { "internalType": "address[]", "name": "yesVoters", "type": "address[]" }
        ],
        "name": "approveCredential",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    { "inputs": [], "stateMutability": "nonpayable", "type": "constructor" },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" },
            { "indexed": false, "internalType": "address[]", "name": "approvers", "type": "address[]" }
        ],
        "name": "CredentialFinalized",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" },
            { "indexed": true, "internalType": "address", "name": "issuer", "type": "address" },
            { "indexed": false, "internalType": "string", "name": "dataHash", "type": "string" }
        ],
        "name": "CredentialIssued",
        "type": "event"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "amount", "type": "uint256" }
        ],
        "name": "depositStake",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
        ],
        "name": "EpochUpdated",
        "type": "event"
    },
    {
        "inputs": [
            { "internalType": "string", "name": "dataHash", "type": "string" }
        ],
        "name": "issueCredential",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "validator", "type": "address" },
            { "internalType": "uint256", "name": "initialRep", "type": "uint256" },
            { "internalType": "uint256", "name": "initialStake", "type": "uint256" }
        ],
        "name": "registerValidator",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "internalType": "address", "name": "validator", "type": "address" },
            { "indexed": false, "internalType": "uint256", "name": "oldRep", "type": "uint256" },
            { "indexed": false, "internalType": "uint256", "name": "newRep", "type": "uint256" }
        ],
        "name": "ReputationUpdated",
        "type": "event"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "validator", "type": "address" },
            { "internalType": "uint256", "name": "slashPercentage", "type": "uint256" }
        ],
        "name": "slashValidator",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "internalType": "address", "name": "validator", "type": "address" },
            { "indexed": false, "internalType": "uint256", "name": "oldStake", "type": "uint256" },
            { "indexed": false, "internalType": "uint256", "name": "newStake", "type": "uint256" }
        ],
        "name": "StakeUpdated",
        "type": "event"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "amount", "type": "uint256" }
        ],
        "name": "withdrawStake",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "credentialId",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "name": "credentials",
        "outputs": [
            { "internalType": "address", "name": "issuer", "type": "address" },
            { "internalType": "bool", "name": "finalized", "type": "bool" },
            { "internalType": "string", "name": "dataHash", "type": "string" },
            { "internalType": "uint256", "name": "finalizedTimestamp", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "validator", "type": "address" }
        ],
        "name": "effectivePower",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "EPOCH_DURATION",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "validator", "type": "address" }
        ],
        "name": "getValidatorInfo",
        "outputs": [
            { "internalType": "uint256", "name": "rep", "type": "uint256" },
            { "internalType": "uint256", "name": "st", "type": "uint256" },
            { "internalType": "uint256", "name": "vp", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "id", "type": "uint256" }
        ],
        "name": "isFinalized",
        "outputs": [
            { "internalType": "bool", "name": "", "type": "bool" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "lastEpochUpdate",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "", "type": "address" }
        ],
        "name": "reputation",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "REPUTATION_DECAY_RATE",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "", "type": "address" }
        ],
        "name": "stake",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "totalVP",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "name": "validators",
        "outputs": [
            { "internalType": "address", "name": "", "type": "address" }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

const CONTRACT_ADDRESS = "0xd9145CCE52D386f254917e481eB44e9943F39138";
const DEPLOYMENT_TX_HASH = "0x0f5cc9002521295461e76f11fd02c7b19e06a20f1e535ee70e61bdca00a5930c";

export const Web3Provider = ({ children }) => {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [contract, setContract] = useState(null);
    const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);

    const checkNetwork = async (prov) => {
        const network = await prov.getNetwork();
        const chainId = "0x" + network.chainId.toString(16);
        setIsCorrectNetwork(chainId === AMOY_CHAIN_ID);
    };

    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const prov = new ethers.BrowserProvider(window.ethereum);
                const accounts = await prov.send("eth_requestAccounts", []);
                const sig = await prov.getSigner();
                const cont = new ethers.Contract(CONTRACT_ADDRESS, ABI, sig);

                setAccount(accounts[0]);
                setProvider(prov);
                setSigner(sig);
                setContract(cont);
                await checkNetwork(prov);
            } catch (error) {
                console.error("Connection failed", error);
            }
        } else {
            alert("Please install MetaMask");
        }
    };

    const switchNetwork = async () => {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: AMOY_CHAIN_ID }],
            });
        } catch (error) {
            if (error.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [
                            {
                                chainId: AMOY_CHAIN_ID,
                                chainName: 'Polygon Amoy Testnet',
                                nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
                                rpcUrls: ['https://rpc-amoy.polygon.technology'],
                                blockExplorerUrls: ['https://amoy.polygonscan.com'],
                            },
                        ],
                    });
                } catch (addError) {
                    console.error(addError);
                }
            }
        }
    };

    useEffect(() => {
        const checkConnection = async () => {
            if (window.ethereum) {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    await connectWallet();
                }
            }
        };
        checkConnection();

        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                setAccount(accounts[0] || null);
            });
            window.ethereum.on('chainChanged', () => {
                window.location.reload();
            });
        }
    }, []);

    return (
        <Web3Context.Provider value={{ account, connectWallet, switchNetwork, isCorrectNetwork, contract, signer, provider }}>
            {children}
        </Web3Context.Provider>
    );
};

export const useWeb3 = () => useContext(Web3Context);
