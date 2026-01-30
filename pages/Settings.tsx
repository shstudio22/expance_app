
import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_CURRENCIES } from '../constants';
import { EXCHANGE_RATES } from '../services/currencyService';

const Settings: React.FC = () => {
  const { user, setUser, currencyCode, setBaseCurrency, logout, clearAllData } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // State for credentials form
  const [newUsername, setNewUsername] = useState(user.username);
  const [newPassword, setNewPassword] = useState(user.password || '');
  const [showPassword, setShowPassword] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // State for data wipe confirmation
  const [isWiping, setIsWiping] = useState(false);
  const [wipeConfirm, setWipeConfirm] = useState(false);
  const [wipeStatus, setWipeStatus] = useState<'idle' | 'success'>('idle');

  const handleUpdateCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword.trim()) {
      setUpdateStatus('error');
      return;
    }
    
    setUser({
      ...user,
      username: newUsername,
      password: newPassword
    });
    
    setUpdateStatus('success');
    setTimeout(() => setUpdateStatus('idle'), 3000);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Limit to 2MB to prevent localStorage overflow
      if (file.size > 2 * 1024 * 1024) {
        alert("Image too large. Please select a photo under 2MB for storage performance.");
        e.target.value = ''; // Reset input
        return;
      }

      const reader = new FileReader();
      
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setUser({
            ...user,
            profilePhoto: reader.result
          });
        }
      };

      reader.onerror = () => {
        alert("Error reading file. Please try a different image.");
      };

      reader.readAsDataURL(file);
      // Reset input value so same file can be selected again if removed
      e.target.value = '';
    }
  };

  const removePhoto = () => {
    setUser({
      ...user,
      profilePhoto: undefined
    });
  };

  const executeWipe = () => {
    setIsWiping(true);
    setTimeout(() => {
      clearAllData();
      setIsWiping(false);
      setWipeConfirm(false);
      setWipeStatus('success');
      setTimeout(() => setWipeStatus('idle'), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Settings</h2>
        <p className="text-gray-500">Configure your global financial preferences.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Profile Section */}
            <div className="p-8 flex flex-col items-center border-b border-gray-100 bg-gray-50/30">
              <div className="relative group mb-4">
                <div className="w-32 h-32 bg-indigo-600 rounded-full flex items-center justify-center text-4xl font-black text-white border-4 border-white shadow-2xl overflow-hidden transition-all group-hover:scale-105 active:scale-95">
                  {user.profilePhoto ? (
                    <img 
                      key={user.profilePhoto.substring(0, 30)} 
                      src={user.profilePhoto} 
                      alt={user.name} 
                      className="w-full h-full object-cover animate-in fade-in zoom-in duration-500" 
                    />
                  ) : (
                    user.name.charAt(0)
                  )}
                </div>
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-3 bg-white rounded-full shadow-lg border border-gray-100 text-indigo-600 hover:bg-indigo-50 transition-all hover:scale-110 active:scale-90"
                  title="Upload New Photo"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handlePhotoUpload} 
                />
              </div>

              {user.profilePhoto && (
                <button 
                  onClick={removePhoto}
                  className="mb-4 text-[10px] font-black text-rose-400 uppercase tracking-widest hover:text-rose-600 transition-colors"
                >
                  Remove Identity Photo
                </button>
              )}

              <h3 className="text-xl font-bold text-gray-900">{user.name}</h3>
              <p className="text-gray-500 text-sm font-medium">{user.email}</p>
            </div>

            <div className="p-8 space-y-10">
              {/* Financial Preferences */}
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Financial Preferences</h4>
                <div className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-gray-50 rounded-3xl gap-4 border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl text-indigo-600 shadow-sm">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-lg">Valuation Base</div>
                      <div className="text-xs text-gray-500 font-medium">Global ledger will normalize to this currency</div>
                    </div>
                  </div>
                  <select 
                    className="bg-white border border-gray-200 px-5 py-3 rounded-2xl text-sm font-black text-gray-700 focus:ring-4 focus:ring-indigo-500/20 outline-none transition-all shadow-sm cursor-pointer"
                    value={currencyCode}
                    onChange={e => {
                      const selected = SUPPORTED_CURRENCIES.find(c => c.code === e.target.value);
                      if (selected) setBaseCurrency(selected.code, selected.symbol);
                    }}
                  >
                    {SUPPORTED_CURRENCIES.map(c => (
                      <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Account Credentials */}
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Account Credentials</h4>
                <div className="p-6 bg-gray-900 rounded-[2rem] border border-gray-800 shadow-xl space-y-6">
                  <form onSubmit={handleUpdateCredentials} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">New Username</label>
                      <input 
                        type="text"
                        className="w-full px-5 py-3.5 bg-gray-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none text-white font-bold transition-all placeholder:text-gray-600"
                        value={newUsername}
                        onChange={e => setNewUsername(e.target.value)}
                        placeholder="Update username"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">New Password</label>
                      <div className="relative">
                        <input 
                          type={showPassword ? 'text' : 'password'}
                          className="w-full px-5 py-3.5 bg-gray-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none text-white font-bold transition-all placeholder:text-gray-600 pr-12"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          placeholder="Update password"
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-400 transition-colors"
                        >
                          {showPassword ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          )}
                        </button>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-lg shadow-indigo-900/20 uppercase text-[10px] tracking-widest"
                    >
                      Update Security Profile
                    </button>

                    {updateStatus === 'success' && (
                      <div className="text-[10px] font-bold text-emerald-400 text-center uppercase tracking-widest animate-in fade-in slide-in-from-top-2">
                        Credentials synchronized successfully
                      </div>
                    )}
                  </form>
                </div>
              </div>

              {/* Data Management Section */}
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Data Management</h4>
                <div className="p-6 bg-rose-50 rounded-[2rem] border border-rose-100 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl text-rose-600 shadow-sm">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">Reset All Data</div>
                      <div className="text-xs text-gray-500 font-medium">This will clear all transactions and set balance to zero.</div>
                    </div>
                  </div>

                  {wipeConfirm ? (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="text-xs font-bold text-rose-700 bg-rose-100 p-4 rounded-xl text-center">
                         Are you absolutely sure? This cannot be undone.
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setWipeConfirm(false)}
                          className="flex-1 py-3 bg-white text-gray-500 font-bold rounded-xl border border-gray-200 uppercase text-[10px] tracking-widest"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={executeWipe}
                          disabled={isWiping}
                          className="flex-1 py-3 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-700 uppercase text-[10px] tracking-widest flex items-center justify-center gap-2"
                        >
                          {isWiping ? (
                            <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                          ) : 'Confirm Wipe'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setWipeConfirm(true)}
                      className="w-full py-4 bg-white text-rose-600 border-2 border-rose-200 font-black rounded-2xl hover:bg-rose-100 transition-all uppercase text-[10px] tracking-widest"
                    >
                      {wipeStatus === 'success' ? 'Data Wiped Successfully ✓' : 'Wipe All Ledger Data'}
                    </button>
                  )}
                </div>
              </div>

              {/* Security Status */}
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Security & access</h4>
                <button className="w-full flex items-center justify-between p-6 hover:bg-gray-50 rounded-3xl transition-all border border-transparent hover:border-gray-100 group">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl text-gray-400 group-hover:text-indigo-600 shadow-sm transition-colors">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-gray-900 text-lg">Access Protection</div>
                      <div className="text-xs text-gray-500 font-medium">Multi-factor authentication is active</div>
                    </div>
                  </div>
                  <svg className="w-6 h-6 text-gray-300 group-hover:text-indigo-600 transition-all transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button 
                  onClick={logout}
                  className="w-full py-5 bg-rose-50 text-rose-600 font-black rounded-3xl hover:bg-rose-100 transition-colors shadow-sm shadow-rose-100/50 uppercase tracking-widest text-xs"
                >
                  Terminate Session
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Currency Rates Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Live FX Rates</h4>
            <div className="space-y-5">
              {SUPPORTED_CURRENCIES.slice(0, 8).map(curr => {
                if (curr.code === currencyCode) return null;
                const rate = EXCHANGE_RATES[curr.code] / EXCHANGE_RATES[currencyCode];
                return (
                  <div key={curr.code} className="flex justify-between items-center group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center font-black text-[10px] text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                        {curr.code}
                      </div>
                      <div className="text-sm font-bold text-gray-900">{curr.name}</div>
                    </div>
                    <div className="text-sm font-black text-gray-400 group-hover:text-gray-900 transition-colors">
                      1 {currencyCode} = {rate.toFixed(4)} {curr.code}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
              <p className="text-[10px] text-indigo-700 font-bold leading-relaxed">
                Rates are approximate and synced every 24 hours. For high-accuracy transactions, consult a banking professional.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="text-center text-gray-400 text-[10px] font-black uppercase tracking-[0.3em] pt-8">
        SpendWise AI v1.5.0 • Enterprise Currency Engine 
      </div>
    </div>
  );
};

export default Settings;
