import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { motion, AnimatePresence } from 'framer-motion';
import { Vote, Wallet, Loader2, Award, CheckCircle2, AlertCircle } from 'lucide-react';
import VotingAbi from './Voting.json';

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

interface Candidate {
  name: string;
  voteCount: number;
}

// Helper interface for Ethers errors
interface EthersError extends Error {
  reason?: string;
  data?: {
    message?: string;
  };
}

function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [votingIndex, setVotingIndex] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        setLoading(true);
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' }) as string[];
        setAccount(accounts[0]);
        setError(null);
        showNotification("Wallet connected successfully!", 'success');
      } catch (err: unknown) {
        console.error("Connection error:", err);
        const errorMessage = (err as Error).message || "Unknown error";
        setError("Failed to connect wallet: " + errorMessage);
        showNotification("Failed to connect wallet.", 'error');
      } finally {
        setLoading(false);
      }
    } else {
      setError("Please install MetaMask!");
      showNotification("MetaMask not found. Please install it.", 'error');
    }
  };

  const getContract = async (withSigner = false) => {
    if (!window.ethereum) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const provider = new ethers.BrowserProvider(window.ethereum as any);
    if (withSigner) {
      const signer = await provider.getSigner();
      return new ethers.Contract(CONTRACT_ADDRESS, VotingAbi.abi, signer);
    }
    return new ethers.Contract(CONTRACT_ADDRESS, VotingAbi.abi, provider);
  };

  const fetchCandidates = useCallback(async () => {
    try {
      const contract = await getContract();
      if (!contract) return;
      const candidatesData = await contract.getAllCandidates();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const formattedCandidates = candidatesData.map((c: any) => ({
        name: c.name,
        voteCount: Number(c.voteCount),
      }));
      setCandidates(formattedCandidates);
    } catch (err: unknown) {
      console.error("Error fetching candidates:", err);
      setError("Make sure you are connected to Localhost 8545");
    }
  }, []);

  const vote = async (index: number) => {
    try {
      setVotingIndex(index);
      const contract = await getContract(true);
      if (!contract) return;

      const tx = await contract.vote(index);
      await tx.wait();

      await fetchCandidates();
      showNotification("Vote cast successfully!", 'success');
    } catch (err: unknown) {
      console.error("Vote error:", err);
      const errorObj = err as EthersError;
      let msg = errorObj.message;
      if (errorObj.reason) msg = errorObj.reason;
      if (errorObj.data && errorObj.data.message) msg = errorObj.data.message;

      if (msg && msg.includes("You have already voted")) {
        showNotification("You have already voted!", 'error');
      } else {
        showNotification("Failed to vote: " + (msg || "Unknown error"), 'error');
      }
    } finally {
      setVotingIndex(null);
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      window.ethereum.on?.('accountsChanged', (accounts: any[]) => {
        setAccount(accounts[0] || null);
      });
    }
    fetchCandidates();
  }, [fetchCandidates]);

  return (
    <div className="min-h-screen text-white font-sans selection:bg-purple-500 selection:text-white pb-20">
      {/* Abstract Background Elements */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="flex justify-between items-center p-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 text-2xl font-bold tracking-tight"
        >
          <div className="bg-gradient-to-tr from-purple-500 to-blue-500 p-2 rounded-lg shadow-lg shadow-purple-500/20">
            <Vote className="w-6 h-6 text-white" />
          </div>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            ChainVote
          </span>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={connectWallet}
          disabled={loading || !!account}
          className={`
            flex items-center gap-2 px-6 py-2.5 rounded-full font-medium transition-all duration-300
            ${account
              ? 'bg-white/10 text-emerald-400 border border-emerald-500/30 cursor-default'
              : 'bg-white text-gray-900 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]'
            }
          `}
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : account ? (
            <>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {account.slice(0, 6)}...{account.slice(-4)}
            </>
          ) : (
            <>
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </>
          )}
        </motion.button>
      </nav>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center max-w-3xl mx-auto mt-16 px-4"
      >
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
          The Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">Running Elections</span>
        </h1>
        <p className="text-xl text-gray-400 mb-12">
          Secure, transparent, and decentralized voting powered by the Ethereum blockchain.
          Your vote matters, and now it's immutable.
        </p>
      </motion.div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200"
          >
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p>{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Candidates Grid */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        <h2 className="text-2xl font-semibold mb-8 pl-2 border-l-4 border-purple-500">
          Official Candidates
        </h2>

        {candidates.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-purple-500 mb-4" />
            <p className="text-gray-400">Loading smart contract data...</p>
            <p className="text-xs text-gray-500 mt-2">Make sure your local node is running.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {candidates.map((candidate, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group relative overflow-hidden bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10 hover:border-purple-500/50 transition-all duration-300"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                    <Award className="w-24 h-24 rotate-12" />
                  </div>

                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center text-xl font-bold text-white border border-white/10">
                      {candidate.name.charAt(0)}
                    </div>
                    <div className="px-3 py-1 rounded-full bg-white/5 text-xs font-medium text-gray-400 border border-white/5">
                      Candidate #{index + 1}
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold mb-2">{candidate.name}</h3>

                  <div className="flex items-end gap-2 mb-6">
                    <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
                      {candidate.voteCount}
                    </span>
                    <span className="text-sm text-gray-400 mb-1.5">votes received</span>
                  </div>

                  <button
                    onClick={() => vote(index)}
                    disabled={votingIndex === index || !account}
                    className={`
                      w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300
                      ${!account
                        ? 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                        : votingIndex === index
                          ? 'bg-purple-600/50 text-white cursor-wait'
                          : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-lg shadow-purple-500/25'
                      }
                    `}
                  >
                    {votingIndex === index ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Confirming...
                      </>
                    ) : !account ? (
                      "Connect Wallet to Vote"
                    ) : (
                      <>
                        Vote Now
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className={`
              fixed bottom-8 left-1/2 z-50 px-6 py-3 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-center gap-3
              ${notification.type === 'success'
                ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-200'
                : 'bg-red-500/20 border-red-500/30 text-red-200'
              }
            `}
          >
            {notification.type === 'success'
              ? <CheckCircle2 className="w-5 h-5" />
              : <AlertCircle className="w-5 h-5" />
            }
            <span className="font-medium">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
