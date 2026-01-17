import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useWeb3 } from '../../context/Web3Context';
import { Loader2 } from 'lucide-react';

export const RequireAuth = ({ children, allowedRoles }) => {
    const { user, role, approved, loading, signOut } = useAuth();
    const { contract, account } = useWeb3();
    const [isOnChainValidator, setIsOnChainValidator] = useState(false);
    const [checkingOnChain, setCheckingOnChain] = useState(true);
    const location = useLocation();

    useEffect(() => {
        let isMounted = true;
        const checkValidator = async () => {
            if (contract && account && role === 'admin') {
                try {
                    const info = await contract.getValidatorInfo(account);
                    if (isMounted) {
                        setIsOnChainValidator(Number(info.vp) > 0);
                        setCheckingOnChain(false);
                    }
                } catch (e) {
                    console.error("On-chain check failed", e);
                    if (isMounted) setCheckingOnChain(false);
                }
            } else if (role !== 'admin') {
                if (isMounted) setCheckingOnChain(false);
            }
        };
        checkValidator();
        // Give it a 3s timeout to find a wallet, otherwise show pending
        const timer = setTimeout(() => {
            if (isMounted) setCheckingOnChain(false);
        }, 3000);

        return () => {
            isMounted = false;
            clearTimeout(timer);
        };
    }, [contract, account, role]);

    if (loading || (role === 'admin' && checkingOnChain)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-white">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        // Redirect to appropriate dashboard based on role
        if (role === 'superadmin') return <Navigate to="/superadmin" replace />;
        if (role === 'student') return <Navigate to="/student" replace />;
        if (role === 'admin') return <Navigate to="/admin" replace />;
        return <Navigate to="/" replace />;
    }

    // For the demo, we have disabled the strict approval requirement.
    // Any user with the 'admin' role can now access the dashboard directly.
    /* 
    if (role === 'admin' && !approved && !isOnChainValidator) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f172a] text-white p-4 text-center">
                <div className="bg-white/5 p-8 rounded-2xl border border-white/10 max-w-md">
                     Approved logic...
                </div>
            </div>
        );
    }
    */

    return children;
};
