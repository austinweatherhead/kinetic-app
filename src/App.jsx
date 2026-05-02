import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import DatePicker from './components/DatePicker';
import {
  Target, Heart, DollarSign, Music, Settings, User, Moon, Activity, Flame,
  Dumbbell, Wind, Scale, TrendingUp, Droplets, Zap, Clock, Globe, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CapacitorHealthkit, SampleNames } from '@perfood/capacitor-healthkit';
import Papa from 'papaparse';
import {
  getMasterData,
  mapFinanceRowToData,
  MASTER_SHEET_ID,
  fetchSpotifyData,
  fetchTikTokData,
} from './services/kineticData';

// ─── GoalsPage ────────────────────────────────────────────
const GoalsPage = ({ goals }) => {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="page-layout">
      <div className="header-section">
        <div className="date-text">{today}</div>
        <h1 className="page-title gradient-text">Kinetic</h1>
        <p className="metric-label" style={{ opacity: 0.4, marginTop: '8px' }}>Milestone Tracker</p>
      </div>
      <div className="goals-grid">
        <AnimatePresence>
          {goals.map((goal, index) => (
            <motion.div
              key={index}
              className="goal-card glass"
              initial={{ opacity: 0, x: -30, rotate: -2 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ delay: index * 0.15, type: 'spring', stiffness: 100 }}
              style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)', padding: '24px 20px', minHeight: '100px', display: 'flex', alignItems: 'center', gap: '16px' }}
            >
              <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle at center, rgba(255, 126, 0, 0.03), transparent 70%)', pointerEvents: 'none' }}></div>
              <div className="goal-number" style={{ opacity: 0.15, fontSize: '28px', fontWeight: '800', color: 'white', fontFamily: 'monospace', width: '45px', minWidth: '45px', textAlign: 'center' }}>
                0{index + 1}
              </div>
              <div className="goal-content" style={{ flex: 1, minWidth: 0, paddingRight: '40px' }}>
                <p className="goal-text" style={{ fontSize: '18px', fontWeight: '400', color: 'rgba(255,255,255,0.95)', lineHeight: '1.2', margin: 0, whiteSpace: 'normal', width: '100%' }}>
                  {goal.text}
                </p>
              </div>
              <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
                <span className="metric-label" style={{ fontSize: '8px', backgroundColor: 'rgba(255, 126, 0, 0.15)', color: 'var(--accent-orange)', padding: '3px 8px', borderRadius: '10px', fontWeight: '600', letterSpacing: '0.5px' }}>
                  {goal.dueDate || 'No Date'}
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: '20px', left: '80px', height: '1px', width: '200px', background: 'rgba(255,255,255,0.05)' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ delay: 0.8 + index * 0.2, duration: 1 }} style={{ height: '1px', position: 'absolute', background: 'linear-gradient(90deg, transparent, var(--accent-orange))', opacity: 0.3 }} />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ─── HealthPage ───────────────────────────────────────────
const HealthPage = ({ healthData, workoutProgram }) => {
  const getWorkoutStatus = () => {
    const today = new Date();
    const currentDayIdx = today.getDay();
    const adjustedIdx = currentDayIdx === 0 ? 6 : currentDayIdx - 1;
    return workoutProgram.schedule[adjustedIdx] || 'Rest';
  };
  const getWeekStatus = () => {
    const start = new Date(workoutProgram.startDate);
    const now = new Date();
    const diffWeeks = Math.floor(Math.abs(now - start) / (1000 * 60 * 60 * 24 * 7)) + 1;
    return { current: diffWeeks.toString().padStart(2, '0'), total: workoutProgram.lengthWeeks.toString().padStart(2, '0'), percent: Math.min(100, (diffWeeks / workoutProgram.lengthWeeks) * 100) };
  };
  const weekInfo = getWeekStatus();
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="page-layout">
      <div className="header-section">
        <div className="date-text">Vitality</div>
        <h1 className="page-title gradient-text">Health</h1>
      </div>
      <div className="metric-grid">
        <div className="card glass health-card"><div className="health-card-header"><Moon size={18} color="#0084ff" /><span className="metric-label">Sleep</span></div><span className="metric-value">{healthData.sleep}</span></div>
        <div className="card glass health-card"><div className="health-card-header"><Activity size={18} color="#00ff88" /><span className="metric-label">Steps</span></div><span className="metric-value">{healthData.steps}</span></div>
        <div className="card glass health-card"><div className="health-card-header"><Flame size={18} color="#ff7e00" /><span className="metric-label">Calories</span></div><span className="metric-value">{healthData.calories}</span></div>
        <div className="card glass health-card highlight"><div className="health-card-header"><Dumbbell size={18} color="var(--accent-purple)" /><span className="metric-label">Exercise</span></div><span className="metric-value">{getWorkoutStatus()}</span></div>
        <div className="card glass health-card"><div className="health-card-header"><Wind size={18} color="#a1e3f9" /><span className="metric-label">Meditation</span></div><span className="metric-value">{healthData.meditation}</span></div>
        <div className="card glass health-card"><div className="health-card-header"><Scale size={18} color="#f9f9f9" /><span className="metric-label">Weight</span></div><span className="metric-value">{healthData.weight}</span></div>
      </div>
      <div className="card glass progress-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
          <div><span className="metric-label" style={{ display: 'block', marginBottom: '4px' }}>Program Progress</span><span className="metric-value" style={{ fontSize: '18px' }}>{workoutProgram.name}</span></div>
          <div style={{ textAlign: 'right' }}><span className="metric-label">Week</span><div className="metric-value" style={{ fontSize: '18px', color: 'var(--accent-orange)' }}>{weekInfo.current} / {weekInfo.total}</div></div>
        </div>
        <div className="progress-bar-container large"><div className="progress-bar-fill" style={{ width: `${weekInfo.percent}%` }}></div></div>
      </div>
    </motion.div>
  );
};

// ─── RatioBar ─────────────────────────────────────────────
const RatioBar = ({ label, value, icon, color, description }) => {
  const pct = Math.min(parseFloat(value) || 0, 100);
  const achieved = pct >= 100;
  return (
    <div className="card glass" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {icon}
          <div>
            <div className="metric-label" style={{ fontSize: '10px' }}>{label}</div>
            <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', marginTop: '2px', textTransform: 'none', letterSpacing: 0 }}>{description}</div>
          </div>
        </div>
        <span style={{ fontSize: '20px', fontWeight: '700', color: achieved ? color : 'white', letterSpacing: '-0.5px' }}>
          {value}
          {achieved && <span style={{ fontSize: '10px', marginLeft: '4px', color }}>✓</span>}
        </span>
      </div>
      <div className="progress-bar-container" style={{ height: '5px' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ height: '100%', borderRadius: '3px', background: `linear-gradient(90deg, ${color}88, ${color})`, boxShadow: `0 0 10px ${color}66` }}
        />
      </div>
    </div>
  );
};

// ─── FinancePage ──────────────────────────────────────────
const FinancePage = ({ financeData, isSyncing }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="page-layout">
    <div className="header-section">
      <div className="date-text">Capital</div>
      <h1 className="page-title gradient-text">Finances</h1>
    </div>
    <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
      <div className="card glass health-card"><div className="health-card-header"><DollarSign size={16} color="#00ff88" /><span className="metric-label">Net Worth</span></div><span className="metric-value" style={{ fontSize: '18px' }}>{financeData.netWorth}</span></div>
      <div className="card glass health-card"><div className="health-card-header"><Droplets size={16} color="#0084ff" /><span className="metric-label">Liquid NW</span></div><span className="metric-value" style={{ fontSize: '18px' }}>{financeData.liquidNetWorth}</span></div>
      <div className="card glass health-card"><div className="health-card-header"><TrendingUp size={16} color="#ff7e00" /><span className="metric-label">Passive Income</span></div><span className="metric-value" style={{ fontSize: '18px' }}>{financeData.passiveIncome}</span></div>
      <div className="card glass health-card"><div className="health-card-header"><Flame size={16} color="#ff4444" /><span className="metric-label">Monthly Burn</span></div><span className="metric-value" style={{ fontSize: '18px' }}>{financeData.monthlyBurn}</span></div>
      <div className="card glass health-card"><div className="health-card-header"><ShieldCheck size={16} color="var(--accent-purple)" /><span className="metric-label">Personal Debt</span></div><span className="metric-value" style={{ fontSize: '18px' }}>{financeData.personalDebt}</span></div>
      <div className="card glass health-card"><div className="health-card-header"><Clock size={16} color="#00d4ff" /><span className="metric-label">Runway (Mo)</span></div><span className="metric-value" style={{ fontSize: '18px' }}>{financeData.runway}</span></div>
    </div>
    <RatioBar label="Financial Freedom" value={financeData.freedomRatio} icon={<Globe size={14} color="#ffcc00" />} color="#ffcc00" description="Passive income covers expenses" />
    <RatioBar label="FIRE" value={financeData.fireRatio} icon={<Zap size={14} color="#ff00ff" />} color="#ff00ff" description="Enough to retire early" />
    <RatioBar label="Wealth" value={financeData.wealthRatio} icon={<Target size={14} color="var(--accent-orange)" />} color="var(--accent-orange)" description="Passive income far exceeds burn" />
    <div className="card glass" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px' }}>
      <span className="metric-label" style={{ fontSize: '11px' }}>{isSyncing ? 'Syncing with Ledger...' : 'Live Sync Active'}</span>
      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: isSyncing ? '#ffcc00' : '#00ff00', boxShadow: `0 0 10px ${isSyncing ? '#ffcc00' : '#00ff00'}` }}></div>
    </div>
  </motion.div>
);

// ─── getDailyQuote ────────────────────────────────────────
const getDailyQuote = () => {
  const quotes = [
    { text: "The goal is to get to the true self - the part that's not for sale.", author: "Rick Rubin" },
    { text: "Wealth is of the heart and mind, not the pocket.", author: "Pharrell Williams" },
    { text: "Art is a conversation between the artist and the universe.", author: "Rick Rubin" },
    { text: "Creativity is a muscle. You have to exercise it every day.", author: "Pharrell Williams" },
    { text: "Everything worth doing is worth doing right.", author: "Pharrell Williams" },
    { text: "Read everything, listen to everything, watch everything.", author: "Rick Rubin" },
    { text: "Creativity is just connecting things.", author: "Steve Jobs" },
    { text: "Make your own luck by being ready for the opportunity.", author: "Austin Weatherhead" }
  ];
  return quotes[new Date().getDate() % quotes.length];
};

// ─── CreativePage ─────────────────────────────────────────
const CreativePage = ({ creativeData, onCreativeChange, creativeGoal }) => {
  const renderMetrics = () => {
    switch (creativeGoal) {
      case 'Fine Art':
        return (<>
          <div className="card glass health-card"><div className="health-card-header"><User size={16} color="#00ff88" /><span className="metric-label">Followers</span></div><input className="metric-value" style={{ fontSize: '18px', background: 'none', border: 'none', width: '100%', color: 'white' }} value={creativeData.followers} onChange={(e) => onCreativeChange('followers', e.target.value)} placeholder="0" /><span className="metric-label" style={{ fontSize: '8px', opacity: 0.4 }}>Social Media</span></div>
          <div className="card glass health-card"><div className="health-card-header"><DollarSign size={16} color="#ffcc00" /><span className="metric-label">Value</span></div><input className="metric-value" style={{ fontSize: '18px', background: 'none', border: 'none', width: '100%', color: 'white' }} value={creativeData.collectionValue} onChange={(e) => onCreativeChange('collectionValue', e.target.value)} placeholder="$0" /><span className="metric-label" style={{ fontSize: '8px', opacity: 0.4 }}>Collection Value</span></div>
        </>);
      case 'Creator':
        return (<>
          <div className="card glass health-card"><div className="health-card-header"><User size={16} color="#00d4ff" /><span className="metric-label">Followers</span></div><input className="metric-value" style={{ fontSize: '18px', background: 'none', border: 'none', width: '100%', color: 'white' }} value={creativeData.followers} onChange={(e) => onCreativeChange('followers', e.target.value)} placeholder="0" /><span className="metric-label" style={{ fontSize: '8px', opacity: 0.4 }}>Total Reach</span></div>
          <div className="card glass health-card"><div className="health-card-header"><TrendingUp size={16} color="#ff00ff" /><span className="metric-label">Revenue</span></div><input className="metric-value" style={{ fontSize: '18px', background: 'none', border: 'none', width: '100%', color: 'white' }} value={creativeData.endorsementRevenue} onChange={(e) => onCreativeChange('endorsementRevenue', e.target.value)} placeholder="$0" /><span className="metric-label" style={{ fontSize: '8px', opacity: 0.4 }}>Endorsements</span></div>
        </>);
      case 'Music':
      default:
        return (<>
          <div className="card glass health-card"><div className="health-card-header"><Music size={16} color="#1DB954" /><span className="metric-label">Spotify</span><span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#1DB954', display: 'inline-block', boxShadow: '0 0 6px #1DB954' }} /></div><div className="metric-value" style={{ fontSize: '18px', color: 'white', marginTop: '4px' }}>{creativeData.listeners || '—'}</div><span className="metric-label" style={{ fontSize: '8px', opacity: 0.4 }}>Monthly Listeners</span></div>
          <div className="card glass health-card"><div className="health-card-header"><User size={16} color="#00d4ff" /><span className="metric-label">Socials</span><span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#00d4ff', display: 'inline-block', boxShadow: '0 0 6px #00d4ff' }} /></div><div className="metric-value" style={{ fontSize: '18px', color: 'white', marginTop: '4px' }}>{creativeData.followers || '—'}</div><span className="metric-label" style={{ fontSize: '8px', opacity: 0.4 }}>TikTok</span></div>
        </>);
    }
  };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="page-layout">
      <div className="header-section"><div className="date-text">Identity</div><h1 className="page-title gradient-text">{creativeGoal}</h1></div>
      <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {renderMetrics()}
        <div className="card glass highlight" style={{ gridColumn: 'span 2', background: 'linear-gradient(135deg, rgba(88, 101, 242, 0.2), rgba(87, 242, 135, 0.1))', position: 'relative', minHeight: '120px' }}>
          <div style={{ position: 'absolute', top: '16px', right: '16px' }}><DatePicker value={creativeData.nextProjectDate} onChange={(v) => onCreativeChange('nextProjectDate', v)} placeholder="No date" style={{ width: '110px' }} /></div>
          <div className="health-card-header"><Clock size={16} color="var(--accent-orange)" /><span className="metric-label">Upcoming Project</span></div>
          <input className="metric-value" style={{ fontSize: '20px', background: 'none', border: 'none', width: '70%', color: 'white', marginTop: '8px' }} value={creativeData.nextProjectTitle} onChange={(e) => onCreativeChange('nextProjectTitle', e.target.value)} placeholder="Project Title" />
          <div style={{ marginTop: '12px', display: 'flex', gap: '4px' }}><div style={{ width: 4, height: 4, borderRadius: '2px', backgroundColor: 'var(--accent-orange)' }}></div><div style={{ width: 4, height: 4, borderRadius: '2px', backgroundColor: 'var(--accent-orange)', opacity: 0.5 }}></div><div style={{ width: 4, height: 4, borderRadius: '2px', backgroundColor: 'var(--accent-orange)', opacity: 0.2 }}></div></div>
        </div>
      </div>
      <div style={{ marginTop: '80px', position: 'relative', minHeight: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ paddingLeft: '0px', borderLeft: 'none' }}>
          <motion.p initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ fontSize: '30px', fontFamily: "'Bricolage Grotesque', sans-serif", fontStyle: 'italic', lineHeight: '1.25', background: 'linear-gradient(to right, #fff 0%, var(--accent-orange) 50%, var(--accent-purple) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: '700', maxWidth: '90%' }}>
            {getDailyQuote().text}
            <motion.span animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 2 }} style={{ color: 'var(--accent-orange)', marginLeft: '8px', WebkitTextFillColor: 'var(--accent-orange)' }}>•</motion.span>
          </motion.p>
          <div style={{ height: '1px', width: '150%', background: 'linear-gradient(90deg, var(--accent-orange), transparent)', marginTop: '24px', opacity: 0.3 }}></div>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} className="metric-label" style={{ fontSize: '11px', letterSpacing: '4px', textTransform: 'uppercase', marginTop: '16px', display: 'block' }}>{getDailyQuote().author}</motion.span>
        </div>
      </div>
    </motion.div>
  );
};

// ─── SettingsPage ─────────────────────────────────────────
const SettingsPage = ({ goals, onGoalChange, workoutProgram, onWorkoutChange, financeSheetId, onFinanceSheetChange, creativeGoal, setCreativeGoal, faceIdEnabled, setFaceIdEnabled, socialLinks, onSocialLinkChange, onSyncSocial, isSyncingSocial, socialSyncStatus }) => (
  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="page-layout">
    <div className="header-section"><div className="date-text">Identity & Sync</div><h1 className="page-title gradient-text">Profile</h1><p className="metric-label" style={{ marginBottom: '24px', opacity: 0.5 }}>Manage your data sources and core objectives.</p></div>
    <div className="card glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><ShieldCheck size={20} color="var(--accent-orange)" /><div><div style={{ fontWeight: '600', fontSize: '14px' }}>Biometric Login</div><div style={{ fontSize: '10px', opacity: 0.4 }}>Use FaceID for faster access.</div></div></div>
      <div onClick={() => setFaceIdEnabled(!faceIdEnabled)} style={{ width: '45px', height: '24px', borderRadius: '12px', background: faceIdEnabled ? 'var(--accent-orange)' : 'rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: 'all 0.3s ease' }}>
        <motion.div animate={{ x: faceIdEnabled ? 22 : 2 }} style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px' }} />
      </div>
    </div>
    <div className="card glass">
      <div className="metric-label" style={{ marginBottom: '16px' }}>Creative Paradigm</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {['Music', 'Fine Art', 'Creator'].map(goal => (
          <button key={goal} onClick={() => setCreativeGoal(goal)} className="glass" style={{ padding: '10px', border: creativeGoal === goal ? '1px solid var(--accent-orange)' : '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', color: 'white', fontSize: '11px', background: creativeGoal === goal ? 'rgba(255,255,255,0.1)' : 'transparent' }}>{goal}</button>
        ))}
      </div>
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '20px 0 16px' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <span className="metric-label" style={{ fontSize: '9px', opacity: 0.5 }}>Connected Accounts</span>
        <button onClick={onSyncSocial} disabled={isSyncingSocial} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '4px 10px', color: 'white', cursor: 'pointer', fontSize: '9px', fontWeight: '600', opacity: isSyncingSocial ? 0.5 : 1 }}>
          <Activity size={9} color="var(--accent-orange)" style={isSyncingSocial ? { animation: 'spin 1s linear infinite' } : {}} />
          {isSyncingSocial ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Spotify + TikTok — auto-synced */}
        {[
          { key: 'spotify', color: '#1DB954', placeholder: 'https://open.spotify.com/artist/...' },
          { key: 'tiktok', color: '#ffffff', placeholder: 'https://www.tiktok.com/@...' },
        ].map(({ key, color, placeholder }) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
            <input
              className="glass"
              value={socialLinks[key]}
              onChange={(e) => onSocialLinkChange(key, e.target.value)}
              placeholder={placeholder}
              style={{ flex: 1, padding: '9px 12px', border: socialSyncStatus[key] === 'ok' ? '1px solid rgba(0,255,136,0.3)' : socialSyncStatus[key] === 'fail' ? '1px solid rgba(255,68,68,0.3)' : 'none', borderRadius: '10px', color: 'white', fontSize: '11px', background: 'rgba(255,255,255,0.04)' }}
            />
            {socialSyncStatus[key] === 'ok' && <span style={{ fontSize: '9px', color: '#00ff88', flexShrink: 0 }}>✓</span>}
            {socialSyncStatus[key] === 'fail' && <span style={{ fontSize: '9px', color: '#ff4444', flexShrink: 0 }}>✗</span>}
          </div>
        ))}
      </div>
    </div>
    <div className="card glass">
      <div className="metric-label" style={{ marginBottom: '12px' }}>Financial Ledger (Google Sheet ID)</div>
      <input type="text" className="glass" value={financeSheetId} onChange={(e) => onFinanceSheetChange(e.target.value)} placeholder="Enter Google Sheet ID" style={{ width: '100%', padding: '14px', border: 'none', borderRadius: '12px', color: 'white', fontSize: '13px' }} />
      <p style={{ fontSize: '9px', opacity: 0.4, marginTop: '8px' }}>Ensure the sheet is set to "Anyone with the link can view".</p>
    </div>
    <div className="card glass">
      <div className="metric-label" style={{ marginBottom: '16px' }}>Training Program</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        <input
          className="glass"
          value={workoutProgram.name}
          onChange={(e) => onWorkoutChange('name', e.target.value)}
          placeholder="Program Name"
          style={{ width: '100%', padding: '12px 14px', border: 'none', borderRadius: '12px', color: 'white', fontSize: '15px', fontWeight: '600', background: 'rgba(255,255,255,0.04)' }}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span className="metric-label" style={{ fontSize: '9px', opacity: 0.4 }}>Start Date</span>
            <DatePicker
              value={workoutProgram.startDate}
              onChange={(v) => onWorkoutChange('startDate', v)}
              placeholder="Pick start date"
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span className="metric-label" style={{ fontSize: '9px', opacity: 0.4 }}>Length (Weeks)</span>
            <input
              type="number"
              min="1"
              max="52"
              value={workoutProgram.lengthWeeks}
              onChange={(e) => onWorkoutChange('lengthWeeks', parseInt(e.target.value) || 1)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', color: 'white', fontSize: '12px', colorScheme: 'dark' }}
            />
          </div>
        </div>
      </div>
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '16px' }} />
      <div className="metric-label" style={{ marginBottom: '12px', fontSize: '9px', opacity: 0.4 }}>Weekly Schedule</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
          <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.3)', width: '28px', flexShrink: 0 }}>{day}</span>
            <input
              className="glass"
              value={workoutProgram.schedule[i] || ''}
              onChange={(e) => {
                const s = [...workoutProgram.schedule];
                s[i] = e.target.value;
                onWorkoutChange('schedule', s);
              }}
              placeholder="Rest"
              style={{ flex: 1, padding: '10px 14px', border: 'none', borderRadius: '10px', color: 'white', fontSize: '13px', background: 'rgba(255,255,255,0.04)' }}
            />
          </div>
        ))}
      </div>
    </div>
    <div className="card glass">
      <div className="metric-label">Active Milestones</div>
      <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {goals.map((goal, index) => (
          <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="metric-label" style={{ fontSize: '9px', opacity: 0.4 }}>Milestone 0{index + 1}</span>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
              <input className="glass" style={{ border: 'none', padding: '12px', borderRadius: '12px', color: 'white', fontSize: '13px' }} value={goal.text} onChange={(e) => onGoalChange(index, 'text', e.target.value)} placeholder="Objective" />
              <DatePicker value={goal.dueDate} onChange={(v) => onGoalChange(index, 'dueDate', v)} placeholder="Due date" style={{ width: '100%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </motion.div>
);

// ─── LoginFlow ────────────────────────────────────────────
const LoginFlow = ({ onLogin, faceIdEnabled }) => {
  const [step, setStep] = useState(faceIdEnabled ? 'faceid' : 'phone');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [biometryLabel, setBiometryLabel] = useState('Face ID');
  const [faceIdError, setFaceIdError] = useState('');
  const [faceIdSuccess, setFaceIdSuccess] = useState(false);
  const [pinError, setPinError] = useState(false);

  const triggerBiometric = useCallback(async () => {
    setFaceIdError('');
    try {
      const { BiometricAuth, BiometryType } = await import('@aparajita/capacitor-biometric-auth');
      const check = await BiometricAuth.checkBiometry();
      if (!check.isAvailable) { setStep('pin'); return; }
      setBiometryLabel(check.biometryType === BiometryType.touchId ? 'Touch ID' : 'Face ID');
      await BiometricAuth.authenticate({
        reason: 'Verify your identity to access Kinetic',
        cancelTitle: 'Use PIN',
        iosFallbackTitle: 'Use PIN',
        allowDeviceCredential: false,
      });
      setFaceIdSuccess(true);
      setTimeout(() => onLogin(), 800);
    } catch (err) {
      const code = err?.code ?? '';
      if (['userCancel','systemCancel','appCancel','biometryNotAvailable','biometryNotEnrolled'].includes(code)) {
        setStep('pin');
      } else {
        setFaceIdError('Try again');
      }
    }
  }, [onLogin]);

  useEffect(() => {
    if (step === 'faceid') triggerBiometric();
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePhoneSubmit = () => { if (phone.replace(/\D/g,'').length >= 10) setStep('otp'); };
  const handlePinSubmit = () => {
    if (pin === '1234' || pin === '2026') { onLogin(); }
    else { setPinError(true); setPin(''); setTimeout(() => setPinError(false), 600); }
  };

  // Ambient orbs background — shared across all steps
  const Orbs = () => (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <motion.div animate={{ x: [0, 30, 0], y: [0, -40, 0], scale: [1, 1.15, 1] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', top: '-10%', right: '-15%', width: '340px', height: '340px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(157,0,255,0.25) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <motion.div animate={{ x: [0, -25, 0], y: [0, 30, 0], scale: [1, 1.2, 1] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        style={{ position: 'absolute', bottom: '10%', left: '-20%', width: '380px', height: '380px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,126,0,0.18) 0%, transparent 70%)', filter: 'blur(50px)' }} />
      <motion.div animate={{ x: [0, 20, -10, 0], y: [0, -20, 10, 0], scale: [1, 1.1, 0.95, 1] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
        style={{ position: 'absolute', top: '40%', left: '30%', width: '260px', height: '260px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,132,255,0.12) 0%, transparent 70%)', filter: 'blur(45px)' }} />
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#050505', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '0', overflow: 'hidden', zIndex: 100 }}>
      <Orbs />

      {/* Top wordmark */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
        style={{ padding: '64px 40px 32px', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <svg width="38" height="38" viewBox="0 0 60 60" fill="none">
            <defs>
              <linearGradient id="lgk" x1="2" y1="30" x2="58" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ff7e00" stopOpacity="0.3"/>
                <stop offset="50%" stopColor="#ff7e00"/>
                <stop offset="100%" stopColor="#ff7e00" stopOpacity="0.3"/>
              </linearGradient>
              <linearGradient id="lgp" x1="2" y1="30" x2="58" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#9d00ff"/>
                <stop offset="50%" stopColor="#9d00ff" stopOpacity="0.3"/>
                <stop offset="100%" stopColor="#9d00ff"/>
              </linearGradient>
            </defs>
            {/* glow layers */}
            <path d="M 4 20 C 20 48, 40 48, 56 20" stroke="#9d00ff" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.1"/>
            <path d="M 4 40 C 20 12, 40 12, 56 40" stroke="#ff7e00" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.1"/>
            {/* main strokes */}
            <path d="M 4 20 C 20 48, 40 48, 56 20" stroke="url(#lgp)" strokeWidth="2.8" fill="none" strokeLinecap="round"/>
            <path d="M 4 40 C 20 12, 40 12, 56 40" stroke="url(#lgk)" strokeWidth="2.8" fill="none" strokeLinecap="round"/>
          </svg>
          <span style={{ fontSize: '22px', fontWeight: '800', letterSpacing: '-0.5px', color: 'white', fontFamily: "'Bricolage Grotesque', sans-serif" }}>Kinetic</span>
        </div>
      </motion.div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 40px', position: 'relative', zIndex: 1 }}>
        <AnimatePresence mode="wait">

          {/* ── Phone step ── */}
          {step === 'phone' && (
            <motion.div key="phone" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4, ease: [0.4,0,0.2,1] }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              <p style={{ fontSize: '11px', fontWeight: '700', color: 'var(--accent-orange)', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '16px', opacity: 0.8 }}>Welcome</p>
              <h1 style={{ fontSize: '44px', fontWeight: '800', letterSpacing: '-2px', lineHeight: 1.05, color: 'white', marginBottom: '48px', fontFamily: "'Bricolage Grotesque', sans-serif" }}>What's your<br />number?</h1>
              <div style={{ position: 'relative', marginBottom: '16px' }}>
                <input
                  type="tel" placeholder="+1 (555) 000-0000" value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePhoneSubmit()}
                  style={{ width: '100%', padding: '0 0 20px', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.15)', background: 'none', color: 'white', fontSize: '28px', fontWeight: '600', letterSpacing: '-0.5px', outline: 'none', caretColor: 'var(--accent-orange)' }}
                  autoFocus
                />
                <motion.div animate={{ width: phone.length > 0 ? '100%' : '0%' }} transition={{ duration: 0.4 }}
                  style={{ position: 'absolute', bottom: 0, left: 0, height: '2px', background: 'linear-gradient(90deg, var(--accent-orange), var(--accent-purple))', borderRadius: '2px' }} />
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', marginBottom: '48px', letterSpacing: '0.3px' }}>Used only to verify your identity.</p>
            </motion.div>
          )}

          {/* ── OTP / PIN step ── */}
          {(step === 'otp') && (
            <motion.div key="otp" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4, ease: [0.4,0,0.2,1] }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              <p style={{ fontSize: '11px', fontWeight: '700', color: 'var(--accent-orange)', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '16px', opacity: 0.8 }}>Verify</p>
              <h1 style={{ fontSize: '44px', fontWeight: '800', letterSpacing: '-2px', lineHeight: 1.05, color: 'white', marginBottom: '12px', fontFamily: "'Bricolage Grotesque', sans-serif" }}>Enter the<br />code.</h1>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.35)', marginBottom: '48px' }}>Sent to {phone}</p>
              {/* Dot display */}
              <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                {[0,1,2,3].map(i => (
                  <motion.div key={i}
                    animate={{ scale: pin.length === i ? 1.2 : 1, background: i < pin.length ? 'white' : 'rgba(255,255,255,0.1)' }}
                    style={{ width: '20px', height: '20px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)' }}
                  />
                ))}
              </div>
              <Numpad pin={pin} setPin={setPin} onSubmit={handlePinSubmit} />
            </motion.div>
          )}

          {/* ── Face ID step ── */}
          {step === 'faceid' && (
            <motion.div key="faceid" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.5, ease: [0.4,0,0.2,1] }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0', textAlign: 'center' }}>
              {/* Scanner frame */}
              <div style={{ position: 'relative', width: '180px', height: '180px', marginBottom: '40px' }}>
                {/* Corner brackets */}
                {[['0','0','auto','auto'],['0','auto','auto','0'],['auto','0','0','auto'],['auto','auto','0','0']].map((pos, i) => (
                  <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
                    style={{ position: 'absolute', top: pos[0], right: pos[1], bottom: pos[2], left: pos[3], width: '28px', height: '28px',
                      borderTop: i < 2 ? `2px solid ${faceIdSuccess ? '#00ff88' : faceIdError ? '#ff4444' : 'var(--accent-orange)'}` : 'none',
                      borderBottom: i >= 2 ? `2px solid ${faceIdSuccess ? '#00ff88' : faceIdError ? '#ff4444' : 'var(--accent-orange)'}` : 'none',
                      borderLeft: (i === 1 || i === 2) ? `2px solid ${faceIdSuccess ? '#00ff88' : faceIdError ? '#ff4444' : 'var(--accent-orange)'}` : 'none',
                      borderRight: (i === 0 || i === 3) ? `2px solid ${faceIdSuccess ? '#00ff88' : faceIdError ? '#ff4444' : 'var(--accent-orange)'}` : 'none',
                      transition: 'border-color 0.3s' }} />
                ))}
                {/* Scan line */}
                {!faceIdSuccess && !faceIdError && (
                  <motion.div animate={{ y: [0, 156, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', top: '12px', left: '12px', right: '12px', height: '2px', background: 'linear-gradient(90deg, transparent, var(--accent-orange), transparent)', boxShadow: '0 0 12px var(--accent-orange)', borderRadius: '2px' }} />
                )}
                {/* Center glow */}
                <motion.div
                  animate={faceIdSuccess ? { opacity: 1, scale: 1.1 } : faceIdError ? { opacity: 0.6 } : { opacity: [0.2, 0.5, 0.2] }}
                  transition={faceIdSuccess ? { duration: 0.3 } : { duration: 2, repeat: Infinity }}
                  style={{ position: 'absolute', inset: '20px', borderRadius: '20px', background: faceIdSuccess ? 'radial-gradient(circle, rgba(0,255,136,0.15) 0%, transparent 70%)' : faceIdError ? 'radial-gradient(circle, rgba(255,68,68,0.15) 0%, transparent 70%)' : 'radial-gradient(circle, rgba(255,126,0,0.1) 0%, transparent 70%)' }} />
                {/* Face icon */}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <motion.div animate={faceIdSuccess ? { scale: [1, 1.3, 1], opacity: 1 } : { opacity: [0.4, 0.9, 0.4] }} transition={faceIdSuccess ? { duration: 0.5 } : { duration: 2, repeat: Infinity }}>
                    <User size={52} color={faceIdSuccess ? '#00ff88' : faceIdError ? '#ff4444' : 'rgba(255,255,255,0.7)'} />
                  </motion.div>
                </div>
              </div>

              <h1 style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-1.5px', color: 'white', marginBottom: '12px', fontFamily: "'Bricolage Grotesque', sans-serif" }}>
                {faceIdSuccess ? 'Verified.' : faceIdError ? 'Try again.' : biometryLabel}
              </h1>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', marginBottom: '40px' }}>
                {faceIdSuccess ? 'Welcome back.' : faceIdError ? 'Face not recognized.' : 'Looking for your face…'}
              </p>
              {faceIdError && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                  <button onClick={triggerBiometric} style={{ padding: '18px', border: 'none', borderRadius: '20px', color: 'white', background: 'linear-gradient(135deg, var(--accent-orange), var(--accent-purple))', fontWeight: '700', fontSize: '14px', letterSpacing: '1px', cursor: 'pointer', boxShadow: '0 8px 30px rgba(255,126,0,0.3)' }}>TRY AGAIN</button>
                  <button onClick={() => setStep('pin')} style={{ padding: '14px', border: 'none', background: 'none', color: 'rgba(255,255,255,0.3)', fontSize: '13px', cursor: 'pointer' }}>Use PIN instead →</button>
                </div>
              )}
            </motion.div>
          )}

          {/* ── PIN fallback step ── */}
          {step === 'pin' && (
            <motion.div key="pin" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              <p style={{ fontSize: '11px', fontWeight: '700', color: 'var(--accent-purple)', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '16px', opacity: 0.8 }}>PIN</p>
              <h1 style={{ fontSize: '44px', fontWeight: '800', letterSpacing: '-2px', lineHeight: 1.05, color: 'white', marginBottom: '48px', fontFamily: "'Bricolage Grotesque', sans-serif" }}>Enter your<br />access code.</h1>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '40px' }}>
                {[0,1,2,3].map(i => (
                  <motion.div key={i}
                    animate={{ scale: pinError ? [1, 1.3, 1] : pin.length === i ? 1.2 : 1, background: pinError ? '#ff4444' : i < pin.length ? 'white' : 'rgba(255,255,255,0.1)' }}
                    transition={{ duration: pinError ? 0.15 : 0.2 }}
                    style={{ width: '20px', height: '20px', borderRadius: '50%', border: `1px solid ${pinError ? 'rgba(255,68,68,0.4)' : 'rgba(255,255,255,0.2)'}` }}
                  />
                ))}
              </div>
              <Numpad pin={pin} setPin={setPin} onSubmit={handlePinSubmit} />
              {faceIdEnabled && (
                <button onClick={() => { setPin(''); setStep('faceid'); }} style={{ padding: '0', border: 'none', background: 'none', color: 'rgba(255,255,255,0.3)', fontSize: '13px', cursor: 'pointer', textAlign: 'left' }}>
                  ← Use {biometryLabel} instead
                </button>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Bottom CTA */}
      <div style={{ padding: '0 40px 56px', position: 'relative', zIndex: 1 }}>
        <AnimatePresence mode="wait">
          {step === 'phone' && (
            <motion.button key="btn-phone" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ delay: 0.1 }}
              onClick={handlePhoneSubmit}
              style={{ width: '100%', padding: '20px', border: 'none', borderRadius: '20px', color: 'white', background: phone.replace(/\D/g,'').length >= 10 ? 'linear-gradient(135deg, var(--accent-orange), var(--accent-purple))' : 'rgba(255,255,255,0.06)', fontWeight: '700', fontSize: '14px', letterSpacing: '2px', cursor: 'pointer', transition: 'background 0.3s', boxShadow: phone.replace(/\D/g,'').length >= 10 ? '0 8px 40px rgba(255,126,0,0.35)' : 'none' }}>
              CONTINUE →
            </motion.button>
          )}
          {step === 'otp' && (
            <motion.div key="btn-otp" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button onClick={handlePinSubmit} style={{ width: '100%', padding: '20px', border: 'none', borderRadius: '20px', color: 'white', background: pin.length === 4 ? 'linear-gradient(135deg, var(--accent-purple), var(--accent-orange))' : 'rgba(255,255,255,0.06)', fontWeight: '700', fontSize: '14px', letterSpacing: '2px', cursor: 'pointer', transition: 'background 0.3s' }}>
                VERIFY →
              </button>
              <button onClick={() => { setPin(''); setStep('phone'); }} style={{ padding: '14px', border: 'none', background: 'none', color: 'rgba(255,255,255,0.25)', fontSize: '13px', cursor: 'pointer' }}>← Back</button>
            </motion.div>
          )}
          {step === 'pin' && !faceIdEnabled && (
            <motion.button key="btn-pin" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              onClick={handlePinSubmit}
              style={{ width: '100%', padding: '20px', border: 'none', borderRadius: '20px', color: 'white', background: pin.length === 4 ? 'linear-gradient(135deg, var(--accent-purple), var(--accent-orange))' : 'rgba(255,255,255,0.06)', fontWeight: '700', fontSize: '14px', letterSpacing: '2px', cursor: 'pointer', transition: 'background 0.3s' }}>
              UNLOCK →
            </motion.button>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

// ─── OnboardingFlow ───────────────────────────────────────
const OnboardingFlow = ({ onComplete, goals, setGoals, setCreativeGoal, setFinanceSheetId }) => {
  const [step, setStep] = useState(0);
  const steps = [
    { title: "Your Focus", subtitle: "What are your top 3 objectives?", content: (<div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>{[0, 1, 2].map(i => (<input key={i} className="glass" placeholder={`Goal 0${i + 1}`} value={goals[i].text} onChange={(e) => { const g = [...goals]; g[i] = { ...g[i], text: e.target.value }; setGoals(g); }} style={{ padding: '16px', border: 'none', borderRadius: '16px', color: 'white' }} />))}</div>) },
    { title: "Vitality", subtitle: "Connect your movement data.", content: (<div style={{ textAlign: 'center', padding: '20px 0' }}><div style={{ width: '80px', height: '80px', margin: '0 auto 24px', background: 'rgba(0, 255, 136, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Heart size={40} color="#00ff88" /></div><button className="glass" style={{ padding: '16px 32px', borderRadius: '32px', color: '#00ff88', border: '1px solid rgba(0, 255, 136, 0.3)', fontWeight: '600' }}>SYNC APPLE HEALTH</button></div>) },
    { title: "Movement", subtitle: "Choose your primary program.", content: (<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>{['Lifting', 'Surfing', 'Running', 'Hybrid'].map(plan => (<button key={plan} className="glass" style={{ padding: '20px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', color: 'white', fontWeight: '500' }}>{plan}</button>))}</div>) },
    { title: "Ledger", subtitle: "Connect your financial tracker.", content: (<div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}><a href="#" className="metric-label" style={{ color: 'var(--accent-orange)', textAlign: 'center', textDecoration: 'underline' }}>GET GOOGLE DRIVE TEMPLATE</a><input className="glass" placeholder="Google Sheet ID" onChange={(e) => setFinanceSheetId(e.target.value)} style={{ padding: '16px', border: 'none', borderRadius: '16px', color: 'white' }} /></div>) },
    { title: "Identity", subtitle: "Choose your creative paradigm.", content: (<div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>{['Music', 'Fine Art', 'Creator'].map(goal => (<button key={goal} onClick={() => setCreativeGoal(goal)} className="glass" style={{ padding: '20px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', color: 'white', fontWeight: '500', textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}>{goal}<Zap size={16} color="var(--accent-orange)" /></button>))}</div>) },
  ];
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass" style={{ margin: 'auto', padding: '40px 32px', borderRadius: '32px', width: '100%', maxWidth: '360px', display: 'flex', flexDirection: 'column', gap: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ display: 'flex', gap: '6px' }}>{steps.map((_, i) => (<div key={i} style={{ flex: 1, height: '3px', borderRadius: '2px', background: i <= step ? 'var(--accent-orange)' : 'rgba(255,255,255,0.1)' }} />))}</div>
      <div><h2 className="gradient-text" style={{ fontSize: '32px', margin: 0 }}>{steps[step].title}</h2><p className="metric-label" style={{ fontSize: '11px', marginTop: '8px', opacity: 0.5 }}>{steps[step].subtitle}</p></div>
      <div>{steps[step].content}</div>
      <button onClick={() => { if (step < steps.length - 1) setStep(step + 1); else onComplete(); }} className="glass" style={{ padding: '20px', border: 'none', borderRadius: '20px', color: 'white', background: 'linear-gradient(90deg, var(--accent-orange), var(--accent-purple))', fontWeight: '700' }}>{step === steps.length - 1 ? 'FINALIZE KINETIC' : 'CONTINUE'}</button>
    </motion.div>
  );
};

// ─── Numpad ───────────────────────────────────────────────
function Numpad({ pin, setPin, onSubmit }) {
  const handleKey = (val) => {
    if (val === 'del') { setPin(p => p.slice(0, -1)); return; }
    if (pin.length >= 4) return;
    const next = pin + val;
    setPin(next);
    if (next.length === 4) setTimeout(() => onSubmit(), 80);
  };
  const btnStyle = (val) => ({
    width: '72px', height: '72px', borderRadius: '50%', border: 'none',
    background: val === 'del' ? 'transparent' : 'rgba(255,255,255,0.06)',
    color: 'white', fontSize: val === 'del' ? '20px' : '24px',
    fontWeight: '500', cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    WebkitTapHighlightColor: 'transparent',
    transition: 'background 0.15s',
  });
  const rows = [['1','2','3'],['4','5','6'],['7','8','9'],['','0','del']];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
      {rows.map((row, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
          {row.map((k, j) => k === '' ? <div key={j} style={{ width: '72px', height: '72px' }} /> : (
            <button key={j} style={btnStyle(k)} onPointerDown={(e) => { e.preventDefault(); handleKey(k); }}>
              {k === 'del' ? '⌫' : k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── App (Root) ───────────────────────────────────────────
function App() {
  const [activeTab, setActiveTab] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('kinetic_auth') === 'true');
  const [isNewUser, setIsNewUser] = useState(false);
  const [isSyncingFinance, setIsSyncingFinance] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(() => localStorage.getItem('kinetic_onboarded') === 'true');
  const [creativeGoal, setCreativeGoal] = useState(() => localStorage.getItem('kinetic_creative_goal') || 'Music');
  const [faceIdEnabled, setFaceIdEnabled] = useState(() => localStorage.getItem('kinetic_faceid') === 'true');
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('kinetic_goals');
    if (!saved || JSON.parse(saved).every(g => !g.text)) return getMasterData().goals;
    return JSON.parse(saved);
  });
  const [workoutProgram, setWorkoutProgram] = useState(() => {
    const saved = localStorage.getItem('kinetic_workout');
    return saved ? JSON.parse(saved) : { name: "Macro V2", startDate: new Date().toISOString().split('T')[0], lengthWeeks: 12, schedule: ["Lifting", "Surfing", "Basketball", "Lifting", "Surfing", "Rest", "Rest"] };
  });
  const [creativeData, setCreativeData] = useState(() => {
    const saved = localStorage.getItem('kinetic_creative_data');
    return saved ? JSON.parse(saved) : getMasterData().creative;
  });
  const [financeSheetId, setFinanceSheetId] = useState(() => localStorage.getItem('kinetic_finance_id') || MASTER_SHEET_ID);
  const [financeData, setFinanceData] = useState(getMasterData().finance);
  const [healthData, setHealthData] = useState(getMasterData().health);
  const [isHealthAuthorized, setIsHealthAuthorized] = useState(false);
  const [socialLinks, setSocialLinks] = useState(() => {
    const saved = localStorage.getItem('kinetic_social_links');
    return saved ? JSON.parse(saved) : {
      spotify: 'https://open.spotify.com/artist/5KhRYxLxx3LW7sfhSQMrvo',
      tiktok: 'https://www.tiktok.com/@austinweatherhead'
    };
  });
  const [isSyncingSocial, setIsSyncingSocial] = useState(false);
  const [socialSyncStatus, setSocialSyncStatus] = useState(() => {
    const saved = localStorage.getItem('kinetic_social_status');
    return saved ? JSON.parse(saved) : { spotify: null, tiktok: null };
  });

  useEffect(() => { localStorage.setItem('kinetic_goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('kinetic_workout', JSON.stringify(workoutProgram)); }, [workoutProgram]);
  useEffect(() => { localStorage.setItem('kinetic_creative_data', JSON.stringify(creativeData)); }, [creativeData]);
  useEffect(() => { localStorage.setItem('kinetic_creative_goal', creativeGoal); }, [creativeGoal]);
  useEffect(() => { localStorage.setItem('kinetic_faceid', faceIdEnabled); }, [faceIdEnabled]);
  useEffect(() => { localStorage.setItem('kinetic_onboarded', hasCompletedOnboarding); }, [hasCompletedOnboarding]);
  useEffect(() => { if (financeSheetId) { localStorage.setItem('kinetic_finance_id', financeSheetId); fetchFinanceData(); } }, [financeSheetId]);
  useEffect(() => { localStorage.setItem('kinetic_social_links', JSON.stringify(socialLinks)); }, [socialLinks]);
  useEffect(() => { if (isLoggedIn && !isHealthAuthorized) authorizeHealth(); if (isLoggedIn && financeSheetId) fetchFinanceData(); if (isLoggedIn) fetchSocialData(socialLinks); }, [isLoggedIn]);

  // ── Google Sheets Fetch ──
  const fetchFinanceData = async () => {
    if (!financeSheetId) return;
    setIsSyncingFinance(true);
    try {
      const url = `https://docs.google.com/spreadsheets/d/${financeSheetId}/gviz/tq?tqx=out:csv&sheet=Portfolio%20Overview`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const csvText = await response.text();
      Papa.parse(csvText, {
        complete: (results) => {
          const data = mapFinanceRowToData(results.data[1]);
          if (data) setFinanceData(data);
          setIsSyncingFinance(false);
        },
        error: () => {
          setIsSyncingFinance(false);
        }
      });
    } catch (e) {
      console.warn('Finance Fetch Error:', e);
      setIsSyncingFinance(false);
    }
  };

  // ── HealthKit ──
  const authorizeHealth = async () => {
    try {
      await CapacitorHealthkit.requestAuthorization({ all: [''], read: [SampleNames.STEP_COUNT, SampleNames.SLEEP_ANALYSIS, SampleNames.ACTIVE_ENERGY_BURNED, SampleNames.MINDFUL_SESSION, SampleNames.BODY_MASS, SampleNames.WORKOUT_TYPE], write: [''] });
      setIsHealthAuthorized(true);
      fetchHealthData();
    } catch (e) { console.warn('HealthKit Auth Error:', e); }
  };

  const fetchHealthData = async () => {
    try {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const steps = await CapacitorHealthkit.queryHKitSampleType({ sampleName: SampleNames.STEP_COUNT, startDate: startOfDay.toISOString(), endDate: now.toISOString(), limit: 0 });
      const totalSteps = steps.reduce((acc, curr) => acc + curr.value, 0);
      setHealthData(prev => ({ ...prev, steps: totalSteps.toLocaleString() }));
    } catch (e) { console.warn('HealthKit Fetch Error:', e); }
  };

  // ── Social Scrape ──
  const fetchSocialData = async (links = socialLinks) => {
    if (!links.spotify && !links.tiktok) return;
    setIsSyncingSocial(true);
    const [spotifyResult, tiktokResult] = await Promise.all([
      fetchSpotifyData(links.spotify),
      fetchTikTokData(links.tiktok),
    ]);
    const status = {
      spotify: links.spotify ? (spotifyResult ? 'ok' : 'fail') : null,
      tiktok: links.tiktok ? (tiktokResult ? 'ok' : 'fail') : null,
    };
    setSocialSyncStatus(status);
    localStorage.setItem('kinetic_social_status', JSON.stringify(status));
    const updates = {};
    if (spotifyResult?.monthlyListeners) updates.listeners = spotifyResult.monthlyListeners;
    const totalFollowers = tiktokResult?.followerCount || 0;
    if (totalFollowers > 0) {
      const fmt = (n) => n >= 1_000_000 ? (n/1_000_000).toFixed(1)+'M' : n >= 1_000 ? (n/1_000).toFixed(1)+'K' : n.toLocaleString();
      updates.followers = fmt(totalFollowers);
    }
    if (Object.keys(updates).length) setCreativeData(prev => ({ ...prev, ...updates }));
    setIsSyncingSocial(false);
  };

  const handleSocialLinkChange = (key, value) => {
    setSocialLinks(prev => ({ ...prev, [key]: value }));
  };

  const handleGoalChange = (index, key, value) => { const g = [...goals]; g[index] = { ...g[index], [key]: value }; setGoals(g); };
  const handleWorkoutChange = (key, value) => setWorkoutProgram(prev => ({ ...prev, [key]: value }));
  const handleCreativeChange = (key, value) => setCreativeData(prev => ({ ...prev, [key]: value }));
  const handleRefresh = async () => { setIsSyncingFinance(true); await Promise.all([fetchFinanceData(), fetchHealthData()]); setTimeout(() => setIsSyncingFinance(false), 500); };

  if (!isLoggedIn) return (<div style={{ position: 'relative', width: '100%', minHeight: '100vh' }}><LoginFlow faceIdEnabled={faceIdEnabled} onLogin={() => { setIsLoggedIn(true); localStorage.setItem('kinetic_auth', 'true'); if (!goals[0].text) setIsNewUser(true); }} setFaceIdEnabled={setFaceIdEnabled} /></div>);
  if (isNewUser && !hasCompletedOnboarding) return (<div className="app-container" style={{ display: 'flex' }}><OnboardingFlow goals={goals} setGoals={setGoals} setCreativeGoal={setCreativeGoal} setFinanceSheetId={setFinanceSheetId} onComplete={() => { setHasCompletedOnboarding(true); setIsNewUser(false); }} /></div>);

  const renderPage = () => {
    switch (activeTab) {
      case 0: return <GoalsPage goals={goals} />;
      case 1: return <HealthPage healthData={healthData} workoutProgram={workoutProgram} />;
      case 2: return <FinancePage financeData={financeData} isSyncing={isSyncingFinance} />;
      case 3: return <CreativePage creativeData={creativeData} onCreativeChange={handleCreativeChange} creativeGoal={creativeGoal} />;
      case 4: return <SettingsPage goals={goals} onGoalChange={handleGoalChange} workoutProgram={workoutProgram} onWorkoutChange={handleWorkoutChange} financeSheetId={financeSheetId} onFinanceSheetChange={setFinanceSheetId} creativeGoal={creativeGoal} setCreativeGoal={setCreativeGoal} faceIdEnabled={faceIdEnabled} setFaceIdEnabled={setFaceIdEnabled} socialLinks={socialLinks} onSocialLinkChange={handleSocialLinkChange} onSyncSocial={() => fetchSocialData()} isSyncingSocial={isSyncingSocial} socialSyncStatus={socialSyncStatus} />;
      default: return <GoalsPage goals={goals} />;
    }
  };

  return (
    <div className="app-container">
      {isSyncingFinance && (
        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 20, opacity: 1 }} exit={{ y: -50, opacity: 0 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass" style={{ padding: '8px 16px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid rgba(255, 126, 0, 0.3)', boxShadow: '0 0 20px rgba(255, 126, 0, 0.2)' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}><Activity size={14} color="var(--accent-orange)" /></motion.div>
            <span className="metric-label" style={{ fontSize: '10px', color: 'white' }}>Syncing Ledger...</span>
          </div>
        </motion.div>
      )}
      <motion.div drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.4} onDragEnd={(e, info) => { if (info.offset.y > 80 && !isSyncingFinance) handleRefresh(); }} style={{ width: '100%', height: '100%', cursor: 'grab' }}>
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} style={{ width: '100%', height: '100%' }}>{renderPage()}</motion.div>
        </AnimatePresence>
      </motion.div>
      <nav className="nav-container glass">
        <div className={`nav-item ${activeTab === 0 ? 'active' : ''}`} onClick={() => setActiveTab(0)}><Target size={24} /></div>
        <div className={`nav-item ${activeTab === 1 ? 'active' : ''}`} onClick={() => setActiveTab(1)}><Heart size={24} /></div>
        <div className={`nav-item ${activeTab === 2 ? 'active' : ''}`} onClick={() => setActiveTab(2)}><DollarSign size={24} /></div>
        <div className={`nav-item ${activeTab === 3 ? 'active' : ''}`} onClick={() => setActiveTab(3)}><Music size={24} /></div>
        <div className={`nav-item ${activeTab === 4 ? 'active' : ''}`} onClick={() => setActiveTab(4)}><Settings size={24} /></div>
      </nav>
    </div>
  );
}

export default App;
