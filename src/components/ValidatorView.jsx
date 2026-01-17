import { useState, useEffect } from 'react';
import { usePoAR } from '../context/PoARContext';
import { useWeb3 } from '../context/Web3Context';
import { CredentialList } from './CredentialList';
import { Shield, Users, CheckCircle, Clock, Wallet, ArrowUpCircle, ArrowDownCircle, Award, PlusCircle } from 'lucide-react';

export const ValidatorView = () => {
    const { credentials, stats, validatorInfo } = usePoAR();
    const { contract, account } = useWeb3();
    const [isManagingStake, setIsManagingStake] = useState(false);
    const [stakeAmount, setStakeAmount] = useState('100');

    const handleStake = async (type) => {
        if (!contract) return;
        try {
            console.log(`${type === 'deposit' ? 'Depositing' : 'Withdrawing'} stake...`);
            const tx = type === 'deposit'
                ? await contract.depositStake(stakeAmount)
                : await contract.withdrawStake(stakeAmount);
            await tx.wait();
            alert(`Successfully ${type}ed ${stakeAmount} POL!`);
            fetchValidatorStats();
        } catch (err) {
            console.error(err);
            alert("Stake operation failed: " + err.message);
        }
    };

    const pendingCount = credentials.filter(c => c.status && c.status.startsWith('Pending')).length;
    const finalizedCount = credentials.filter(c => c.status && c.status.startsWith('Finalized')).length;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Validator Profile Section */}
            <div className="glass p-6 border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400">
                        <Shield size={32} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Your Validator Identity</h2>
                        <p className="text-sm opacity-50 font-mono truncate max-w-[200px] md:max-w-none">{account}</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="text-center px-4 border-r border-white/10">
                        <p className="text-xs opacity-50 uppercase font-bold mb-1">Reputation</p>
                        <p className="text-xl font-bold text-indigo-400 flex items-center justify-center gap-1">
                            <Award size={18} /> {validatorInfo.rep}
                        </p>
                    </div>
                    <div className="text-center px-4">
                        <p className="text-xs opacity-50 uppercase font-bold mb-1">Your Stake</p>
                        <p className="text-xl font-bold text-emerald-400 flex items-center justify-center gap-1">
                            <PlusCircle size={18} /> {validatorInfo.st} <span className="text-[10px] opacity-50">POL</span>
                        </p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => setIsManagingStake(!isManagingStake)}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/10"
                    >
                        <Wallet size={18} />
                        Manage Stake
                    </button>
                </div>
            </div>

            {/* Stake Management UI */}
            {isManagingStake && (
                <div className="glass p-6 border-indigo-500/30 animate-in slide-in-from-top-4 duration-300">
                    <div className="flex flex-col md:flex-row items-end gap-4">
                        <div className="flex-1 w-full">
                            <label className="block text-xs opacity-50 mb-2 uppercase font-bold">Amount to Deposit/Withdraw (POL)</label>
                            <input
                                type="number"
                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 outline-none"
                                value={stakeAmount}
                                onChange={e => setStakeAmount(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            <button
                                onClick={() => handleStake('deposit')}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-xl font-bold transition-all"
                            >
                                <ArrowUpCircle size={20} /> Deposit
                            </button>
                            <button
                                onClick={() => handleStake('withdraw')}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold transition-all"
                            >
                                <ArrowDownCircle size={20} /> Withdraw
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Network Stats Card */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Pending Review', value: pendingCount, icon: Clock, color: 'from-yellow-500/20 to-orange-500/20', text: 'text-yellow-400' },
                    { label: 'Finalized', value: finalizedCount, icon: CheckCircle, color: 'from-green-500/20 to-emerald-500/20', text: 'text-green-400' },
                    { label: 'Active Validators', value: stats.totalValidators, icon: Users, color: 'from-blue-500/20 to-indigo-500/20', text: 'text-blue-400' },
                    { label: 'Quorum Required', value: stats.requiredVotes, icon: Shield, color: 'from-purple-500/20 to-pink-500/20', text: 'text-purple-400' },
                ].map((stat, i) => (
                    <div key={i} className="glass p-6 relative group overflow-hidden border border-white/5">
                        <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                        <div className="relative z-10">
                            <stat.icon className={`w-5 h-5 ${stat.text} mb-3 opacity-70`} />
                            <p className="text-sm font-medium opacity-50 mb-1">{stat.label}</p>
                            <p className="text-3xl font-bold bg-white bg-clip-text whitespace-nowrap">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl font-bold">Credential Verification Queue</h2>
                        <p className="text-sm opacity-50 mt-1">Review and cast your vote as an authorized validator.</p>
                    </div>
                    <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10 text-xs font-mono opacity-60">
                        PoAR Threshold: {stats.requiredVotes}/{stats.totalValidators}
                    </div>
                </div>

                <CredentialList filter="all" />
            </div>
        </div>
    );
};
