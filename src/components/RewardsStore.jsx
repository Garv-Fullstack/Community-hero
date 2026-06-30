// src/components/RewardsStore.jsx
import React, { useState } from 'react';
import { Gift, Check, Clock, Copy, ShieldAlert, Award } from 'lucide-react';
import { api } from '../backend/api';

export default function RewardsStore({ currentUser, onPointsUpdated, showToast }) {
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' or 'claimed'
  const [rewards, setRewards] = useState([]);
  const [claimed, setClaimed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [redeemingId, setRedeemingId] = useState(null);

  React.useEffect(() => {
    async function loadRewards() {
      try {
        const storeRewards = await api.getRewards();
        const userClaimed = await api.getClaimedRewards();
        setRewards(storeRewards);
        setClaimed(userClaimed);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadRewards();
  }, []);

  const handleClaim = async (rewardId) => {
    if (currentUser?.role === 'Demo') {
      if (showToast) showToast('Claiming rewards is disabled in Demo (view-only) mode.', 'error');
      else alert('Claiming rewards is disabled in Demo (view-only) mode.');
      return;
    }
    try {
      setRedeemingId(rewardId);
      await api.claimReward(rewardId);
      // Refresh state
      const userClaimed = await api.getClaimedRewards();
      setClaimed(userClaimed);
      onPointsUpdated();
      if (showToast) showToast('Reward claimed successfully! View code in your Claimed Rewards tab.', 'success');
      else alert('Reward claimed successfully! View code in your Claimed Rewards tab.');
    } catch (e) {
      if (showToast) showToast(e.message || 'Failed to claim reward.', 'error');
      else alert(e.message || 'Failed to claim reward.');
    } finally {
      setRedeemingId(null);
    }
  };

  const handleCopyCode = (code, claimId) => {
    navigator.clipboard.writeText(code);
    setCopiedId(claimId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header card with current points balance */}
      <div className="p-6 md:p-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-3xl text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-10">
          <Gift size={200} />
        </div>
        <div className="relative z-10">
          <h2 className="text-xl md:text-2xl font-black">Citizen Rewards Store</h2>
          <p className="text-xs text-blue-100 font-semibold mt-1">Redeem points earned from improving Indore for local gift cards and perks.</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20 relative z-10 shrink-0 text-left">
          <span className="block text-[10px] font-black tracking-wider uppercase text-blue-200">Your Balance</span>
          <span className="text-2xl font-black">{currentUser.points.toLocaleString()}</span>
          <span className="text-[10px] ml-1 font-bold text-blue-200">Points</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab('browse')}
          className={`py-3 px-6 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'browse'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          Browse Rewards
        </button>
        <button
          onClick={() => setActiveTab('claimed')}
          className={`py-3 px-6 text-sm font-bold border-b-2 transition-all relative ${
            activeTab === 'claimed'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-455 hover:text-slate-700'
          }`}
        >
          My Claimed Rewards
          {claimed.length > 0 && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-blue-600 rounded-full border border-white shadow"></span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500 animate-pulse font-bold">
          Calibrating reward vault...
        </div>
      ) : (
        <>
          {/* TAB 1: Browse Store */}
          {activeTab === 'browse' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rewards.map((reward) => {
                const canAfford = currentUser.points >= reward.pointsCost;
                return (
                  <div key={reward.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
                    <div className="relative aspect-video w-full">
                      <img src={reward.image} alt={reward.title} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white text-[9px] font-black tracking-widest uppercase px-2.5 py-1 rounded-lg">
                        {reward.category}
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="block text-[10px] font-black text-slate-400">{reward.provider}</span>
                        <h4 className="text-sm font-extrabold text-slate-900 leading-snug">{reward.title}</h4>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-base font-black text-slate-950">
                          {reward.pointsCost} <span className="text-[10px] font-bold text-slate-400">XP</span>
                        </span>
                        <button
                          disabled={!canAfford || redeemingId === reward.id}
                          onClick={() => handleClaim(reward.id)}
                          className={`px-5 py-2.5 text-sm font-semibold rounded-xl transition-all border ${
                            canAfford
                              ? 'bg-blue-600 hover:bg-blue-700 text-white border-transparent shadow'
                              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          }`}
                        >
                          {redeemingId === reward.id ? 'Claiming...' : 'Redeem Reward'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: Claimed Codes */}
          {activeTab === 'claimed' && (
            <div className="space-y-4">
              {claimed.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border border-slate-150 rounded-2xl">
                  <Award size={36} className="text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-500">No rewards claimed yet.</p>
                  <p className="text-[10px] text-slate-405 mt-0.5">Solve civic issues to earn points and claim coupons!</p>
                </div>
              ) : (
                claimed.map((item) => (
                  <div key={item.id} className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <Gift size={20} />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900">{item.title}</h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold mt-0.5">
                          <Clock size={12} />
                          <span>Claimed on {new Date(item.claimedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-150 font-mono text-xs font-black text-slate-700">
                        {item.code}
                      </div>
                      <button
                        onClick={() => handleCopyCode(item.code, item.id)}
                        className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                        title="Copy Code"
                      >
                        {copiedId === item.id ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* Rewards details warning banner */}
      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl text-[10px] text-slate-500 leading-relaxed font-semibold">
        <strong>Redemption terms:</strong> Coupons can be shown directly to partner shops in Indore. City bus pass codes must be entered on the Indore City Transport mobile application. Points are non-refundable once codes are generated.
      </div>
    </div>
  );
}
