import { useWeb3 } from '../context/Web3Context';
import { Wallet, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const Header = () => {
    const { account, connectWallet, switchNetwork, isCorrectNetwork } = useWeb3();

    return (
        <header className="glass flex items-center justify-between px-8 py-4 mb-8">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-tr from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-xl font-bold">Y</span>
                </div>
                <div>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
                        Yogyata
                    </h1>
                    <p className="text-[10px] uppercase tracking-widest opacity-60 font-semibold">
                        Blockchain Microcredentials
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                {account && !isCorrectNetwork && (
                    <button
                        onClick={switchNetwork}
                        className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm hover:bg-red-500/30 transition-all font-medium"
                    >
                        <ShieldAlert size={16} />
                        Switch to Amoy
                    </button>
                )}

                <button
                    onClick={connectWallet}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all shadow-lg ${account
                            ? 'bg-green-500/20 border border-green-500/50 text-green-200 hover:bg-green-500/30'
                            : 'bg-white text-primary hover:scale-[1.02] active:scale-[0.98]'
                        }`}
                >
                    {account ? (
                        <>
                            <CheckCircle2 size={18} />
                            {account.slice(0, 6)}...{account.slice(-4)}
                        </>
                    ) : (
                        <>
                            <Wallet size={18} />
                            Connect Wallet
                        </>
                    )}
                </button>
            </div>
        </header>
    );
};
