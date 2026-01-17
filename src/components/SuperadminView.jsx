import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWeb3 } from '../context/Web3Context';
import { ShieldCheck, UserCheck, Search, CheckCircle, XCircle, PlusCircle, Wallet, Award } from 'lucide-react';

export const SuperadminView = () => {
    const { pendingRequests, approveAdmin, rejectAdmin } = useAuth();
    const { contract } = useWeb3();
    const [searchTerm, setSearchTerm] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [newValidator, setNewValidator] = useState({
        address: '',
        initialRep: '100',
        initialStake: '500'
    });

    const filteredRequests = pendingRequests.filter(req =>
        req.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleApprove = async (identifier) => {
        const { error } = await approveAdmin(identifier);
        if (!error) {
            alert(`Approved ${identifier}`);
        }
    };

    const handleOnChainRegister = async (e) => {
        e.preventDefault();
        if (!contract) return alert("Connect wallet first!");

        try {
            console.log("Registering validator on-chain...");
            const tx = await contract.registerValidator(
                newValidator.address,
                newValidator.initialRep,
                newValidator.initialStake
            );
            await tx.wait();
            alert("Validator registered on Polygon Amoy!");
            setIsRegistering(false);
        } catch (err) {
            console.error(err);
            alert("Registration failed: " + err.message);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
                        Superadmin Dashboard
                    </h1>
                    <p className="text-white/50">Manage system access and deploy on-chain Validators.</p>
                </div>
                <button
                    onClick={() => setIsRegistering(!isRegistering)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-xl font-bold transition-all shadow-lg"
                >
                    <PlusCircle size={20} />
                    {isRegistering ? "Back to Requests" : "Register On-Chain Validator"}
                </button>
            </div>

            {isRegistering ? (
                <div className="glass p-8 max-w-2xl mx-auto animate-in zoom-in-95 duration-300">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Wallet className="text-indigo-400" />
                        On-Chain Validator Registration
                    </h2>
                    <form onSubmit={handleOnChainRegister} className="space-y-4">
                        <div>
                            <label className="block text-sm opacity-50 mb-1">Wallet Address (0x...)</label>
                            <input
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 outline-none"
                                value={newValidator.address}
                                onChange={e => setNewValidator({ ...newValidator, address: e.target.value })}
                                placeholder="0x..."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm opacity-50 mb-1">Initial Reputation</label>
                                <input
                                    type="number"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 outline-none"
                                    value={newValidator.initialRep}
                                    onChange={e => setNewValidator({ ...newValidator, initialRep: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm opacity-50 mb-1">Initial Stake (POL)</label>
                                <input
                                    type="number"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 outline-none"
                                    value={newValidator.initialStake}
                                    onChange={e => setNewValidator({ ...newValidator, initialStake: e.target.value })}
                                />
                            </div>
                        </div>
                        <button className="w-full py-4 bg-indigo-500 rounded-xl font-bold text-lg hover:bg-indigo-600 transition-all mt-4">
                            Deploy Validator to Blockchain
                        </button>
                    </form>
                </div>
            ) : (
                <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
                    <div className="p-6 border-b border-white/10 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400">
                                <UserCheck size={24} />
                            </div>
                            <h2 className="text-xl font-semibold">Pending Approvals</h2>
                        </div>

                        <div className="relative w-full md:w-auto">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                            <input
                                type="text"
                                placeholder="Search requests..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full md:w-64 bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-orange-500/50"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
                                    <th className="p-4 font-medium">User</th>
                                    <th className="p-4 font-medium">Role</th>
                                    <th className="p-4 font-medium">Requested</th>
                                    <th className="p-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredRequests.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="p-8 text-center text-white/30">
                                            No pending requests found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRequests.map((user) => (
                                        <tr key={user.id} className="hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div className="font-medium text-white">{user.email}</div>
                                                <div className="text-xs text-white/40">ID: {user.id}</div>
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2 py-1 rounded-md bg-purple-500/10 text-purple-400 text-xs font-semibold border border-purple-500/20">
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="p-4 text-white/60 text-sm">
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleApprove(user.id || user.email)}
                                                        className="p-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-lg transition-colors border border-green-500/20"
                                                        title="Approve"
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
