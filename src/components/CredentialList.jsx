import { useState } from 'react';
import { usePoAR } from '../context/PoARContext';
import { useAuth } from '../context/AuthContext';
import { useWeb3 } from '../context/Web3Context';
import { FileSearch, CheckCircle2, Clock, ShieldCheck, XCircle, ExternalLink, Box, Database, Fingerprint, Layers } from 'lucide-react';

const BlockDetailsModal = ({ cred, onClose }) => {
    if (!cred) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="glass max-w-lg w-full p-8 relative border border-white/20 shadow-2xl overflow-hidden group">
                {/* Background glow */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-3xl rounded-full" />
                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-accent/10 blur-3xl rounded-full" />

                <div className="relative">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-2xl font-bold flex items-center gap-2">
                            <Box className="text-primary" /> Block #{(cred.blockNumber || 0).toLocaleString()}
                        </h3>
                        <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-all">
                            <XCircle size={20} className="opacity-50" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="text-[10px] uppercase tracking-widest font-black opacity-40 flex items-center gap-2 mb-2">
                                <Fingerprint size={12} /> Transaction Hash
                            </label>
                            <div className="bg-black/40 p-3 rounded-lg border border-white/5 font-mono text-xs break-all text-indigo-300">
                                {cred.txHash}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] uppercase tracking-widest font-black opacity-40 flex items-center gap-2 mb-2">
                                    <Layers size={12} /> Consensus
                                </label>
                                <div className="text-sm font-bold">PoAR Protocol</div>
                            </div>
                            <div>
                                <label className="text-[10px] uppercase tracking-widest font-black opacity-40 flex items-center gap-2 mb-2">
                                    <Clock size={12} /> Timestamp
                                </label>
                                <div className="text-sm font-bold">{new Date(cred.timestamp).toLocaleString()}</div>
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] uppercase tracking-widest font-black opacity-40 flex items-center gap-2 mb-2">
                                <Database size={12} /> IPFS CID (JSON Metadata)
                            </label>
                            <div className="bg-black/40 p-3 rounded-lg border border-white/5 font-mono text-xs break-all opacity-80">
                                {cred.dataHash}
                            </div>
                        </div>

                        <div className="pt-6 border-t border-white/10 flex gap-4">
                            <a
                                href={`https://gateway.pinata.cloud/ipfs/${cred.dataHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 bg-white/5 hover:bg-white/10 py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-sm"
                            >
                                <ExternalLink size={16} /> View IPFS Data
                            </a>
                            {cred.finalized && (
                                <div className="flex-1 bg-green-500/10 border border-green-500/20 py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-sm text-green-400">
                                    <CheckCircle2 size={16} /> Block Anchored
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const CredentialList = ({ filter }) => {
    const { credentials, castVote, rejectCredential, stats } = usePoAR();
    const { user, role } = useAuth();
    const { account } = useWeb3();
    const [selectedBlock, setSelectedBlock] = useState(null);

    const displayCredentials = filter === 'mine'
        ? credentials.filter(c => {
            const issuerLower = c.issuer?.toLowerCase() || '';
            const accountLower = account?.toLowerCase() || '';
            const emailLower = user?.email?.toLowerCase() || '';
            return issuerLower === accountLower || issuerLower === emailLower;
        })
        : credentials;

    const handleApprove = async (credId) => {
        try {
            await castVote(credId, [account]);
            alert("Approval transaction submitted!");
        } catch (err) {
            alert("Approval failed: " + err.message);
        }
    };

    const handleReject = async (credId) => {
        try {
            await rejectCredential(credId);
            alert("Rejection vote cast!");
        } catch (err) {
            alert("Rejection failed: " + err.message);
        }
    };

    if (displayCredentials.length === 0) {
        return (
            <div className="glass p-12 text-center opacity-50">
                <FileSearch className="w-12 h-12 mx-auto mb-4" />
                <p>No credentials found on blockchain.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {selectedBlock && <BlockDetailsModal cred={selectedBlock} onClose={() => setSelectedBlock(null)} />}

            <div className="glass overflow-hidden border border-white/10">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-white/5 border-b border-white/10">
                            <th className="px-6 py-4 font-semibold opacity-70">ID & Issuer</th>
                            <th className="px-6 py-4 font-semibold opacity-70">Block Status</th>
                            <th className="px-6 py-4 font-semibold opacity-70 text-right">Verification</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {displayCredentials.map((cred) => (
                            <tr key={cred.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div onClick={() => setSelectedBlock(cred)} className="cursor-pointer hover:scale-110 transition-transform">
                                            <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                                                <Box size={20} className="text-indigo-400" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-indigo-300">Block #{cred.blockNumber || '...'}</p>
                                            <p className="text-[10px] opacity-40 font-mono truncate max-w-[120px]">{cred.issuer}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest flex items-center gap-1 ${cred.finalized ? 'bg-green-500/20 text-green-400 border border-green-500/20' :
                                                cred.status === 'Rejected' ? 'bg-red-500/20 text-red-400 border border-red-500/20' :
                                                    'bg-yellow-500/20 text-yellow-400 border border-yellow-500/20'
                                                }`}>
                                                {cred.finalized ? <CheckCircle2 size={10} /> :
                                                    cred.status === 'Rejected' ? <XCircle size={10} /> :
                                                        <Clock size={10} />}
                                                {cred.status}
                                            </span>
                                        </div>
                                        <div className="flex gap-2">
                                            <span className="text-[10px] opacity-30 font-mono">
                                                Tx: {cred.txHash?.substring(0, 10)}...
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-3">
                                        {/* Admin Action Buttons */}
                                        {(role === 'admin' || role === 'superadmin') && !cred.finalized && cred.status !== 'Rejected' && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleApprove(cred.id)}
                                                    disabled={cred.voters?.includes(account)}
                                                    className={`px-3 py-1.5 rounded-lg text-white text-[10px] font-bold transition-all flex items-center gap-2 shadow-lg ${cred.voters?.includes(account)
                                                        ? 'bg-gray-500/30 cursor-not-allowed border border-white/5 opacity-50'
                                                        : 'bg-green-500 hover:bg-green-600 shadow-green-500/20'
                                                        }`}
                                                >
                                                    <CheckCircle2 size={12} />
                                                    {cred.voters?.includes(account) ? "Voted" : "Approve"}
                                                </button>
                                                <button
                                                    onClick={() => handleReject(cred.id)}
                                                    disabled={cred.rejectionVoters?.includes(account)}
                                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${cred.rejectionVoters?.includes(account)
                                                        ? 'bg-gray-500/30 cursor-not-allowed opacity-50 border border-white/5'
                                                        : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/10'
                                                        }`}
                                                >
                                                    <XCircle size={12} />
                                                    {cred.rejectionVoters?.includes(account) ? "Rejection Voted" : "Reject"}
                                                </button>
                                            </div>
                                        )}

                                        {/* Access Certificate Button */}
                                        {cred.finalized ? (
                                            <a
                                                href={`https://gateway.pinata.cloud/ipfs/${cred.dataHash}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3 py-1.5 rounded-lg border border-white/10 text-white/50 hover:text-white hover:bg-white/5 text-[10px] font-bold transition-all flex items-center gap-1.5"
                                            >
                                                <ExternalLink size={12} />
                                                View Certificate
                                            </a>
                                        ) : (
                                            <button
                                                onClick={() => setSelectedBlock(cred)}
                                                className="px-3 py-1.5 rounded-lg border border-white/10 text-white/30 hover:text-white hover:bg-white/5 text-[10px] font-bold transition-all"
                                            >
                                                Block Details
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
