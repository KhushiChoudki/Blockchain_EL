import { useState, useRef } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { usePoAR } from '../context/PoARContext';
import { FileUp, CheckCircle, Loader2, FileJson, Calendar, User, GraduationCap, Clock, Award } from 'lucide-react';
import { CredentialList } from './CredentialList';
import { uploadToPinata } from '../lib/pinata';

export const StudentView = () => {
    const { account } = useWeb3();
    const { requestCredential, credentials } = usePoAR();
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        studentName: '',
        courseTitle: '',
        completionDate: ''
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setError('');
        }
    };

    const handleIssue = async () => {
        if (!formData.studentName || !formData.courseTitle || !formData.completionDate || !selectedFile) {
            setError('Please fill all fields and select a certificate file.');
            return;
        }

        setUploading(true);
        setError('');

        try {
            // Real IPFS Upload via Pinata
            console.log("Uploading JSON metadata to Pinata IPFS...");
            const metadata = {
                ...formData,
                issuer: account,
                issuedAt: new Date().toISOString(),
                certificateType: "Blockchain Microcredential"
            };

            const ipfsHash = await uploadToPinata(metadata);
            console.log("Metadata anchored on IPFS:", ipfsHash);

            // Submit for Review via PoAR (anchoring hash on-chain)
            await requestCredential({
                ...formData,
                ipfsHash: ipfsHash
            });

            setSuccess(true);
            setFormData({ studentName: '', courseTitle: '', completionDate: '' });
            setSelectedFile(null);
            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            setError('Failed to submit request: ' + (err.message || 'Please try again.'));
            console.error(err);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div className="glass p-8 relative overflow-hidden">
                {success && (
                    <div className="absolute inset-0 bg-indigo-500/20 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-in fade-in zoom-in duration-300">
                        <Clock className="w-16 h-16 text-indigo-400 mb-2 animate-pulse" />
                        <h3 className="text-xl font-bold">Request Submitted for Review</h3>
                        <p className="opacity-70 text-center px-8">Validator nodes will verify your certificate. Once approved by a 2/3rd majority, it will be anchored on the Polygon blockchain.</p>
                    </div>
                )}

                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Award className="text-primary" />
                    Issue New Microcredential
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium opacity-70 mb-1.5 flex items-center gap-2">
                                <User size={14} /> Student Full Name
                            </label>
                            <input
                                type="text"
                                value={formData.studentName}
                                onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                                placeholder="FullName"
                                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 outline-none focus:border-white/40 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium opacity-70 mb-1.5 flex items-center gap-2">
                                <FileJson size={14} /> Course Title
                            </label>
                            <input
                                type="text"
                                value={formData.courseTitle}
                                onChange={(e) => setFormData({ ...formData, courseTitle: e.target.value })}
                                placeholder="Course Name"
                                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 outline-none focus:border-white/40 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium opacity-70 mb-1.5 flex items-center gap-2">
                                <Calendar size={14} /> Completion Date
                            </label>
                            <input
                                type="date"
                                value={formData.completionDate}
                                onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 outline-none focus:border-white/40 transition-all"
                            />
                        </div>
                    </div>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer group relative overflow-hidden ${selectedFile ? 'border-primary/50 bg-primary/5' : 'border-white/20 hover:border-white/40'
                            }`}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept=".pdf,.json"
                        />

                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${selectedFile ? 'bg-primary/20' : 'bg-white/10'
                            }`}>
                            <FileUp className={`w-8 h-8 ${selectedFile ? 'text-primary' : 'opacity-60'}`} />
                        </div>

                        {selectedFile ? (
                            <div className="text-center">
                                <p className="font-semibold text-primary">{selectedFile.name}</p>
                                <p className="text-xs opacity-50 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                            </div>
                        ) : (
                            <>
                                <p className="font-medium text-center">Upload Certificate JSON/PDF</p>
                                <p className="text-xs opacity-50 mt-1 text-center">Verification required by Validator Network</p>
                            </>
                        )}
                    </div>
                </div>

                {error && (
                    <p className="mt-4 text-red-500 text-sm">
                        {error}
                    </p>
                )}

                <button
                    onClick={handleIssue}
                    disabled={uploading}
                    className="w-full mt-8 bg-gradient-to-r from-primary via-secondary to-accent py-4 rounded-xl font-bold text-lg hover:shadow-xl hover:shadow-primary/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                    {uploading ? (
                        <>
                            <Loader2 className="animate-spin" />
                            Sending for Review...
                        </>
                    ) : (
                        "Issue Credential"
                    )}
                </button>
            </div>

            <div className="space-y-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <CheckCircle className="text-green-400" />
                    My Certificates
                </h3>
                <CredentialList filter="mine" />
            </div>
        </div>
    );
};
