import { useState } from 'react';
import { useGameStore } from '../store';
import { motion } from 'motion/react';

export function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setUser = useGameStore(state => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/login' : '/api/signup';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser({
          userId: data.userId,
          username: data.username,
          score: data.score || 0
        });
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-zinc-900 border-2 border-cyan-500/30 p-8 rounded-2xl w-full max-w-md shadow-[0_0_50px_rgba(34,211,238,0.2)]"
      >
        <h2 className="text-4xl font-black text-cyan-400 mb-2 tracking-tighter uppercase italic">
          {isLogin ? 'Welcome Back' : 'Join the Arena'}
        </h2>
        <p className="text-zinc-500 mb-8 text-sm uppercase tracking-widest font-bold">
          {isLogin ? 'Enter your credentials to deploy' : 'Create an account to track your stats'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-cyan-500/50 uppercase tracking-widest mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
              required
              minLength={3}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-cyan-500/50 uppercase tracking-widest mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className="text-red-500 text-xs font-bold uppercase tracking-tight animate-pulse">
              Error: {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-black py-4 rounded-lg transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-[0_0_20px_rgba(34,211,238,0.4)]"
          >
            {loading ? 'PROCESSING...' : (isLogin ? 'LOGIN' : 'CREATE ACCOUNT')}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-zinc-800 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-zinc-500 hover:text-cyan-400 text-xs font-bold uppercase tracking-widest transition-colors"
          >
            {isLogin ? "Don't have an account? Create one" : "Already have an account? Login"}
          </button>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => setUser({ userId: -1, username: `Guest_${Math.floor(Math.random() * 1000)}`, score: 0 })}
            className="text-zinc-700 hover:text-zinc-500 text-[10px] font-bold uppercase tracking-widest transition-colors"
          >
            Continue as Guest (Stats won't be saved)
          </button>
        </div>
      </motion.div>
    </div>
  );
}
