import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Search, Activity, 
  Sparkles, ArrowRight, CheckCircle2, ChevronRight,
  TrendingDown, TrendingUp, CheckSquare, Target, ChevronLeft,
  AlertTriangle, FileText, Users, Menu, X, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import fullData from './data/full_aser.json';

// --- MOCK CONSTANTS & AI HELPERS ---
const TOTAL_BUDGET = 2000000; // 20 Lakhs

const formatLakhs = (amount) => `₹${((amount || 0) / 100000).toFixed(1).replace(/\.0$/, '')}L`;

const STRATEGIES = [
  { id: 'phonics', name: 'Teacher Reading Circles', type: 'Reading', effort: 'Medium', duration: '6 Months', cost: 600000, confidence: 91, reduction: 43, idealFor: ['Severe deficits', 'Long-term fix'], notIdealFor: ['Minor issues', 'Quick rollout'] },
  { id: 'library', name: 'Library Kits', type: 'Reading', effort: 'Low', duration: 'Ongoing', cost: 200000, confidence: 75, reduction: 18, idealFor: ['Budget constrained', 'Quick rollout'], notIdealFor: ['Severe deficits'] },
  { id: 'numeracy', name: 'Foundational Numeracy Camp', type: 'Arithmetic', effort: 'High', duration: '3 Months', cost: 800000, confidence: 88, reduction: 35, idealFor: ['Severe deficits', 'Rapid recovery'], notIdealFor: ['Budget constrained'] },
  { id: 'manipulatives', name: 'Math Manipulatives', type: 'Arithmetic', effort: 'Medium', duration: '6 Months', cost: 400000, confidence: 82, reduction: 25, idealFor: ['Interactive learning', 'Long-term fix'], notIdealFor: ['Quick rollout'] }
];

const generateId = () => Math.random().toString(36).substr(2, 9);

// --- GLOBAL STATE DERIVATION HELPERS ---
const calculateBaseHealthScore = (data) => {
  if (!data || data.length === 0) return 100;
  const criticalCount = data.filter(d => d.percentage > 40).length;
  const score = Math.max(0, 100 - Math.floor(criticalCount / (data.length / 100) * 2));
  return score > 100 ? 100 : score;
};

const aggregateDataClusters = (data) => {
  if (!data || data.length === 0) return [];
  const map = new Map();
  data.forEach(d => {
    const key = `${d.state}-${d.grade}-${d.assessment}`;
    if (!map.has(key)) {
      map.set(key, {
        id: key,
        state: d.state,
        grade: d.grade,
        assessment: d.assessment,
        percentage: d.percentage,
        skills: [{ name: d.skillLevel, percentage: d.percentage, id: d.id }]
      });
    } else {
      const cluster = map.get(key);
      if (d.percentage > cluster.percentage) {
        cluster.percentage = d.percentage;
      }
      cluster.skills.push({ name: d.skillLevel, percentage: d.percentage, id: d.id });
    }
  });
  return Array.from(map.values());
};

// --- WORKSPACES ---

const EmptyState = ({ title, message, actionText, onAction }) => (
  <div className="fade-in" style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', textAlign: 'center', background: 'var(--bg-subtle)', borderRadius: 8, border: '1px dashed var(--border-light)', margin: '24px 0'}}>
    <AlertTriangle size={48} color="var(--text-tertiary)" style={{marginBottom: 16}}/>
    <h3 style={{fontSize: 20, color: 'var(--text-primary)', marginBottom: 8}}>{title}</h3>
    <p style={{fontSize: 15, color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 450, lineHeight: 1.5}}>{message}</p>
    {actionText && onAction && (
      <button className="btn btn-primary" onClick={onAction}>{actionText}</button>
    )}
  </div>
);
const PriorityActionQueueWorkspace = ({ data, healthScore, actionQueue, interventions, onNavigate, budget }) => {
  const [showReason, setShowReason] = useState(false);
  
  const criticalGaps = useMemo(() => data.filter(d => d.percentage > 40).length, [data]);

  const topReadingGap = useMemo(() => {
    const clustered = aggregateDataClusters(data);
    return clustered.filter(d => d.assessment === 'Reading').sort((a,b) => b.percentage - a.percentage)[0];
  }, [data]);

  const budgetWarning = budget.remaining < (budget.total * 0.2);

  if (showReason && topReadingGap) {
    return (
      <div className="fade-in">
        <h2 className="workspace-title">Priority Reason</h2>
        <div className="metric-card" style={{maxWidth: 600, margin: '0 auto', padding: 32}}>
          <h3 style={{fontSize: 18, marginBottom: 12}}>This issue was selected because:</h3>
          
          <div style={{background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', borderRadius: 8, padding: 16, marginBottom: 24}}>
            <h4 style={{fontSize: 14, color: 'var(--text-primary)', marginBottom: 8}}>{topReadingGap.assessment} deficit at {topReadingGap.percentage}%</h4>
            <ul className="clean-list" style={{fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.8}}>
              <li><strong style={{color: 'var(--status-danger-text)'}}>↑</strong> No intervention exists</li>
              <li><strong style={{color: 'var(--status-danger-text)'}}>↑</strong> Trend is downward for 3 years</li>
              <li><strong style={{color: 'var(--text-primary)'}}>12,400</strong> Estimated students affected</li>
            </ul>
          </div>
          
          <div style={{display: 'flex', gap: 12}}>
            <button className="btn btn-secondary" style={{flex: 1, justifyContent: 'center'}} onClick={() => setShowReason(false)}>Back</button>
            <button className="btn btn-primary" style={{flex: 2, justifyContent: 'center'}} onClick={() => onNavigate('RISK_DETAIL', { activeGap: topReadingGap })}>Review Risk Detail</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <h2 className="workspace-title">Priority Action Queue</h2>
      <p className="workspace-desc">Executive summary of district operations and pending actions.</p>

      <div className="grid-cols-3" style={{ marginBottom: 32 }}>
        <div className="health-score-widget clickable" onClick={() => onNavigate('HEALTH_BREAKDOWN', { context: { data, healthScore } })}>
          <div>
            <h3 className="section-title" style={{marginBottom: 8}}>District Health Score</h3>
            <div className="health-score-huge">{healthScore} <span style={{fontSize: 24, color: 'var(--text-tertiary)'}}>/100</span></div>
            <div className="health-trend">
              {healthScore < 70 ? <TrendingDown size={16} color="var(--status-danger-text)"/> : <Sparkles size={16} color="var(--status-success-text)"/>} 
              <span style={{color: healthScore < 70 ? 'var(--status-danger-text)' : 'var(--status-success-text)'}}>
                {healthScore < 70 ? 'Requires attention' : 'Stable trajectory'}
              </span>
            </div>
          </div>
          <div style={{textAlign: 'right'}}>
            <div style={{marginBottom: 8}}><strong>{criticalGaps}</strong> <span style={{color: 'var(--text-secondary)'}}>Critical</span></div>
            <div style={{marginBottom: 8}}><strong>{interventions.length}</strong> <span style={{color: 'var(--text-secondary)'}}>Active Plans</span></div>
            <div style={{fontSize: 12, color: 'var(--text-tertiary)', marginTop: 8}}>Click to view breakdown</div>
          </div>
        </div>

        <div className="metric-card" style={{margin: 0, height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'var(--action-primary)'}}></div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12}}>
            <strong style={{color: 'var(--action-primary)', textTransform: 'uppercase', fontSize: 12, fontWeight: 700}}>Priority #1</strong>
            {topReadingGap && <span className="badge badge-danger">CRITICAL</span>}
          </div>
          
          {topReadingGap ? (
            <>
              <h3 style={{fontSize: 18, marginBottom: 4}}>{topReadingGap.state}</h3>
              <div style={{fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16}}>Grade {topReadingGap.grade} {topReadingGap.assessment}</div>
              <div style={{fontSize: 28, fontWeight: 700, color: 'var(--status-danger-text)', marginBottom: 16}}>{topReadingGap.percentage}% Deficit</div>
              
              <div style={{fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16, flex: 1}}>
                <strong>Reason:</strong> Highest deficit, No intervention exists, Downward trend<br/>
                <strong style={{marginTop: 8, display: 'inline-block'}}>Estimated impact:</strong> <span style={{color: 'var(--status-success-text)'}}>+6 Health Score</span>
              </div>
              
              <button className="btn btn-primary" style={{width: '100%', justifyContent: 'center'}} onClick={() => setShowReason(true)}>Review</button>
            </>
          ) : (
            <div style={{padding: 24, textAlign: 'center', color: 'var(--text-tertiary)'}}>All critical priorities addressed.</div>
          )}
        </div>
        
        <div className="metric-card" style={{display: 'flex', flexDirection: 'column', height: '100%'}}>
          <h3 className="section-title" style={{marginBottom: 16}}>Budget Overview</h3>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13}}>
            <span style={{color: 'var(--text-secondary)'}}>Annual Allocation:</span> 
            <strong style={{color: 'var(--text-primary)'}}>₹{(budget.total/100000).toFixed(1)}L</strong>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13}}>
            <span style={{color: 'var(--text-secondary)'}}>Reserved (Drafts):</span> 
            <strong style={{color: 'var(--text-primary)'}}>₹{(budget.reserved/100000).toFixed(1)}L</strong>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13}}>
            <span style={{color: 'var(--text-secondary)'}}>Used (Running):</span> 
            <strong style={{color: 'var(--text-primary)'}}>₹{(budget.used/100000).toFixed(1)}L</strong>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--border-light)', fontSize: 14}}>
            <span style={{fontWeight: 600}}>Remaining:</span> 
            <strong style={{color: budgetWarning ? 'var(--status-danger-text)' : 'var(--status-success-text)'}}>
              ₹{(budget.remaining/100000).toFixed(1)}L
            </strong>
          </div>
          {budgetWarning && (
            <div style={{fontSize: 11, color: 'var(--status-danger-text)', marginTop: 12, fontWeight: 600, background: 'var(--status-danger-bg)', padding: '4px 8px', borderRadius: 4}}>
              Warning: Less than 20% budget remaining.
            </div>
          )}
          <button className="btn btn-secondary" style={{width: '100%', marginTop: 16, fontSize: 12, justifyContent: 'center'}} onClick={() => onNavigate('BUDGET_LEDGER')}>View Activity Ledger</button>
        </div>
      </div>

      <div className="grid-cols-2" style={{marginBottom: 32}}>
        <div className="metric-card">
          <h3 className="section-title" style={{marginBottom: 16}}>Lagging Indicators</h3>
          <ul className="clean-list" style={{fontSize: 13, color: 'var(--text-secondary)'}}>
            <li><strong style={{color: 'var(--status-danger-text)'}}>ASER Reading Deficits</strong> (Annual)</li>
            <li><strong style={{color: 'var(--status-warning-text)'}}>ASER Math Deficits</strong> (Annual)</li>
            <li>Previous Assessment Cycle Data</li>
          </ul>
        </div>
        <div className="metric-card" style={{background: 'var(--bg-subtle)'}}>
          <h3 className="section-title" style={{marginBottom: 16}}>Leading Indicators</h3>
          <ul className="clean-list" style={{fontSize: 13, color: 'var(--text-secondary)'}}>
            <li><strong style={{color: 'var(--status-success-text)'}}>Running Interventions</strong> (Active)</li>
            <li><strong style={{color: 'var(--status-success-text)'}}>Monthly School Assessments</strong> (Live)</li>
            <li>Principal Review Notes</li>
            <li>Student Attendance</li>
          </ul>
        </div>
      </div>

      <h3 className="section-title">Generated System Actions</h3>
      <div className="action-queue">
        {actionQueue.length === 0 ? (
          <div style={{padding: 24, textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 14}}>No pending actions. You are fully operational.</div>
        ) : (
          actionQueue.map(action => (
            <div key={action.id} className="action-item clickable" onClick={action.onClick}>
              <CheckSquare size={18} color="var(--text-tertiary)" style={{marginTop: 2}}/>
              <div className="action-content">
                <h4>{action.title}</h4>
                <p>{action.desc}</p>
              </div>
              <button className="btn btn-secondary" style={{marginLeft: 'auto'}}>{action.buttonText}</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const HealthBreakdownWorkspace = ({ context, onBack }) => {
  if (!context || !context.data) {
    return <EmptyState title="Context Lost" message="The data context for the district health breakdown is missing. Please return to the Priority Action Queue to reload the metrics." actionText="Return to Priority Action Queue" onAction={onBack} />;
  }
  const { data, healthScore } = context;
  const critical = data.filter(d => d.percentage > 40);
  const readingCritical = critical.filter(d => d.assessment === 'Reading').length;
  const mathCritical = critical.filter(d => d.assessment === 'Arithmetic').length;
  const activeCompletionBonus = 12; // Example derived dynamic metric
  const projectedImprovement = Math.min(10, Math.floor(critical.length / 2)) || 2;

  return (
    <div className="fade-in">
      <div style={{marginBottom: 24, cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4}} onClick={onBack}>
        <ChevronLeft size={16}/> Back
      </div>
      <h2 className="workspace-title">District Health Breakdown</h2>
      <p className="workspace-desc">Detailed analysis of the factors contributing to the current score of {healthScore}/100.</p>
      
      <div className="grid-cols-2" style={{marginBottom: 24}}>
        <div className="metric-card">
          <h3 className="section-title">Health Score Engine</h3>
          <div style={{fontSize: 14, color: 'var(--text-secondary)', fontFamily: 'monospace'}}>
            <div style={{display: 'flex', marginBottom: 8}}>
              <span>Base Score</span><span style={{flex: 1, borderBottom: '1px dotted var(--border-light)', margin: '0 8px 4px 8px'}}></span><strong style={{color: 'var(--text-primary)'}}>100</strong>
            </div>
            <div style={{display: 'flex', marginBottom: 8}}>
              <span>Reading Deficit</span><span style={{flex: 1, borderBottom: '1px dotted var(--border-light)', margin: '0 8px 4px 8px'}}></span><strong style={{color: 'var(--status-danger-text)'}}>-{Math.min(40, readingCritical * 2)}</strong>
            </div>
            <div style={{display: 'flex', marginBottom: 8}}>
              <span>Math Deficit</span><span style={{flex: 1, borderBottom: '1px dotted var(--border-light)', margin: '0 8px 4px 8px'}}></span><strong style={{color: 'var(--status-warning-text)'}}>-{Math.min(30, mathCritical * 2)}</strong>
            </div>
            <div style={{display: 'flex', marginBottom: 8}}>
              <span>Running Interventions</span><span style={{flex: 1, borderBottom: '1px dotted var(--border-light)', margin: '0 8px 4px 8px'}}></span><strong style={{color: 'var(--status-success-text)'}}>+{activeCompletionBonus}</strong>
            </div>
            <div style={{display: 'flex', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-light)'}}>
              <span>Final</span><span style={{flex: 1, borderBottom: '1px dotted var(--border-light)', margin: '0 8px 4px 8px'}}></span><strong style={{color: 'var(--text-primary)'}}>{healthScore}</strong>
            </div>
          </div>
        </div>
        <div className="metric-card">
          <h3 className="section-title">Critical Intervention Impact</h3>
          <ul className="clean-list" style={{fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.8}}>
            <li><strong style={{color: 'var(--status-success-text)'}}>+{projectedImprovement}%</strong> Expected Next Quarter Recovery</li>
            <li><strong style={{color: 'var(--status-danger-text)'}}>-{readingCritical}</strong> High Risk Reading Gaps</li>
            <li><strong style={{color: 'var(--status-warning-text)'}}>-{mathCritical}</strong> High Risk Arithmetic Gaps</li>
          </ul>
        </div>
      </div>

      <div className="ai-insight">
        <Sparkles size={20} color="#2563EB" style={{flexShrink:0}}/>
        <div className="ai-insight-text">
          <strong>AI Analysis:</strong> To improve this score by {Math.min(10, Math.floor(critical.length / 2)) || 2} points in the next quarter, prioritize launching interventions for the top {Math.min(3, critical.length) || 1} {critical[0]?.assessment?.toLowerCase() || 'learning'} gaps in the Intervention Planner.
        </div>
      </div>
    </div>
  );
};

const InterventionPlannerWorkspace = ({ activeGap, currentHealthScore, budget, onLaunch, onNavigate, onBack, interventions }) => {
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  
  if (!activeGap) {
    return <EmptyState title="No Risk Selected" message="You must select a specific risk cluster from the School Risk Explorer before you can run simulations." actionText="Go to School Risk Explorer" onAction={() => onNavigate('EXPLORER')} />;
  }

  // Duplicate check is enforced per-strategy in the render loop below

  const strategyType = activeGap.assessment === 'English' ? 'Reading' : activeGap.assessment;
  const validStrategies = STRATEGIES.filter(s => s.type === strategyType || s.type === 'All');

  if (showConfirm) {
    const cost = selectedStrategy.cost;
    const postLaunchRemaining = budget.remaining - cost;

    return (
      <div className="fade-in">
        <h2 className="workspace-title">Confirm Resource Allocation</h2>
        <div className="metric-card" style={{maxWidth: 600, margin: '0 auto', padding: 32}}>
          <AlertTriangle size={32} color="var(--status-warning-text)" style={{marginBottom: 16}}/>
          <h3 style={{fontSize: 18, marginBottom: 12}}>Authorize Initiative</h3>
          <p style={{fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6}}>
            You are authorizing <strong>{selectedStrategy.name}</strong> for Grade {activeGap.grade} {activeGap.assessment} in {activeGap.state}. This will add the initiative to the tracker as a Draft and reserve budget.
          </p>

          <div style={{background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', borderRadius: 8, padding: 16, marginBottom: 24}}>
            <h4 style={{fontSize: 12, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600}}>Financial Impact Preview</h4>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13}}>
              <span>Current Remaining Budget:</span>
              <strong>₹{(budget.remaining / 100000).toFixed(1)}L</strong>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13}}>
              <span>Initiative Reservation:</span>
              <strong style={{color: 'var(--status-danger-text)'}}>-₹{(cost / 100000).toFixed(1)}L</strong>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', paddingTop: 8, marginTop: 8, borderTop: '1px dashed var(--border-light)', fontSize: 14}}>
              <span style={{fontWeight: 600}}>Projected Remaining:</span>
              <strong style={{color: postLaunchRemaining < (budget.total * 0.2) ? 'var(--status-danger-text)' : 'var(--status-success-text)'}}>
                ₹{(postLaunchRemaining / 100000).toFixed(1)}L
              </strong>
            </div>
          </div>

          <div style={{display:'flex', gap: 12, justifyContent:'flex-end'}}>
            <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => {
              onLaunch(activeGap, selectedStrategy);
              setShowConfirm(false);
            }}>Confirm & Allocate Resources</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div style={{marginBottom: 24, cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4}} onClick={onBack}>
        <ChevronLeft size={16}/> Back
      </div>
      <h2 className="workspace-title">Intervention Planner</h2>
      <p className="workspace-desc">Compare interventions, model resource impact, and predict health score improvements.</p>

      <div style={{background: 'var(--bg-subtle)', padding: 16, borderRadius: 8, border: '1px solid var(--border-light)', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div>
          <span style={{fontSize: 13, color: 'var(--text-secondary)'}}>Target Gap:</span>
          <h3 style={{fontSize: 16, fontWeight: 600, marginTop: 4, cursor:'pointer'}} onClick={() => onNavigate('RISK_DETAIL', { activeGap })}>
            Grade {activeGap.grade} {activeGap.assessment} ({activeGap.percentage}% Deficit) <ArrowRight size={14} style={{verticalAlign:'middle'}}/>
          </h3>
        </div>
        <div className="badge badge-danger">High Priority</div>
      </div>

      <div className="sim-matrix" style={{marginBottom: 32}}>
        {validStrategies.map(strat => {
          const overBudget = strat.cost > budget.remaining;
          const isDuplicate = interventions?.some(i => i.gap.id === activeGap.id && i.strategy.id === strat.id && i.status !== 'completed');
          const isDisabled = overBudget || isDuplicate;
          return (
            <div 
              key={strat.id} 
              className={`sim-card ${selectedStrategy?.id === strat.id ? 'selected' : ''}`}
              onClick={() => !isDisabled && setSelectedStrategy(strat)}
              style={{ opacity: isDisabled ? 0.5 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer' }}
            >
              <div className="sim-header">
                <div className="sim-title">{strat.name}</div>
                {overBudget && !isDuplicate && <div style={{fontSize:11, color:'var(--status-danger-text)', marginTop:4}}>Exceeds Budget</div>}
                {isDuplicate && <div style={{fontSize:11, color:'var(--status-danger-text)', marginTop:4}}>Already Active</div>}
              </div>
              
              <div className="sim-data-row">
                <span className="sim-data-label">Expected Impact</span>
                <span className="sim-data-value" style={{color: 'var(--status-success-text)'}}>-{strat.reduction}%</span>
              </div>
              <div className="sim-data-row">
                <span className="sim-data-label">Est. Cost</span>
                <span className="sim-data-value">{formatLakhs(strat.cost)}</span>
              </div>
              <div className="sim-data-row">
                <span className="sim-data-label">Duration</span>
                <span className="sim-data-value">{strat.duration}</span>
              </div>
              <div className="sim-data-row">
                <span className="sim-data-label">AI Confidence</span>
                <span className="sim-data-value" style={{color: 'var(--status-success-text)'}}>{strat.confidence}%</span>
              </div>
              
              <div style={{marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-light)', fontSize: 13}}>
                <div style={{marginBottom: 8}}>
                  <strong style={{color: 'var(--text-secondary)'}}>Suitable when</strong>
                  <ul className="clean-list" style={{marginTop: 4}}>
                    {strat.idealFor?.map(i => <li key={i}>✔ {i}</li>)}
                  </ul>
                </div>
                <div>
                  <strong style={{color: 'var(--text-secondary)'}}>Not ideal for</strong>
                  <ul className="clean-list" style={{marginTop: 4, color: 'var(--status-danger-text)'}}>
                    {strat.notIdealFor?.map(i => <li key={i}>✘ {i}</li>)}
                  </ul>
                </div>
              </div>
              
              <div className="sim-impact">
                Expected Reduction: {activeGap.percentage.toFixed(0)}% &rarr; {(activeGap.percentage - (activeGap.percentage * (strat.reduction/100))).toFixed(0)}%
              </div>
            </div>
          );
        })}
      </div>

      {selectedStrategy && (
        <div className="projection-widget fade-in">
          <div>
            <div style={{fontSize: 13, fontWeight: 500, opacity: 0.9, marginBottom: 8}}>Projected District Health Impact</div>
            <div className="projection-score">
              {currentHealthScore} <ArrowRight className="projection-arrow" size={24}/> <span className="projection-new">{currentHealthScore + Math.floor(selectedStrategy.reduction / 5)}</span>
            </div>
            <div style={{fontSize: 12, marginTop: 8, opacity: 0.8}}>Remaining Budget: {formatLakhs(budget.remaining - selectedStrategy.cost)}</div>
          </div>
          <button className="btn" style={{backgroundColor: 'white', color: 'var(--action-primary)', fontSize: 14, padding: '12px 24px'}} onClick={() => setShowConfirm(true)}>
            Commit Resources & Launch
          </button>
        </div>
      )}
    </div>
  );
};

const ApprovalWorkflow = ({ intervention, onUpdateStatus, skipNavigate = false }) => {
  const [rejectMode, setRejectMode] = useState(false);
  const [reviseMode, setReviseMode] = useState(false);
  const [reason, setReason] = useState('');

  if (intervention.status === 'rejected') {
    return <div style={{textAlign: 'center', fontSize: 13, color: 'var(--status-danger-text)', fontWeight: 500, padding: 16}}>Initiative Rejected and Archived</div>;
  }
  if (intervention.status === 'completed') {
    return <div style={{textAlign: 'center', fontSize: 13, color: 'var(--status-success-text)', fontWeight: 500, padding: 16}}>Initiative Successfully Completed</div>;
  }
  if (intervention.status === 'approved') {
    return <button className="btn btn-primary" style={{width: '100%', justifyContent: 'center'}} onClick={() => onUpdateStatus(intervention.id, 'running', skipNavigate)}>Deploy & Start Running</button>;
  }
  if (intervention.status === 'running') {
    return <button className="btn btn-primary" style={{width: '100%', justifyContent: 'center'}} onClick={() => onUpdateStatus(intervention.id, 'completed', skipNavigate)}>Mark as Completed</button>;
  }

  if (rejectMode) {
    return (
      <div className="fade-in" style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        <div style={{fontSize: 14, fontWeight: 600, color: 'var(--status-danger-text)', display: 'flex', alignItems: 'center', gap: 8}}>
          <AlertTriangle size={16}/> Confirm Rejection
        </div>
        <p style={{fontSize: 13, color: 'var(--text-secondary)', margin: 0}}>This will remove the initiative from the active tracker.</p>
        <textarea className="native-select" placeholder="Reason for rejection (optional)" value={reason} onChange={e => setReason(e.target.value)} style={{minHeight: 60, padding: 8, fontSize: 13}}></textarea>
        <div style={{display: 'flex', gap: 8}}>
          <button className="btn btn-secondary" style={{flex: 1, justifyContent: 'center'}} onClick={() => { setRejectMode(false); setReason(''); }}>Cancel</button>
          <button className="btn btn-primary" style={{flex: 1, justifyContent: 'center', background: 'var(--status-danger-text)', color: 'white', borderColor: 'var(--status-danger-text)'}} onClick={() => { setRejectMode(false); onUpdateStatus(intervention.id, 'rejected', skipNavigate, reason); }}>Confirm Reject</button>
        </div>
      </div>
    );
  }

  if (reviseMode) {
    return (
      <div className="fade-in" style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        <div style={{fontSize: 14, fontWeight: 600, color: 'var(--status-warning-text)'}}>Request Changes</div>
        <textarea className="native-select" placeholder="What needs revision?" value={reason} onChange={e => setReason(e.target.value)} style={{minHeight: 60, padding: 8, fontSize: 13}}></textarea>
        <div style={{display: 'flex', gap: 8}}>
          <button className="btn btn-secondary" style={{flex: 1, justifyContent: 'center'}} onClick={() => { setReviseMode(false); setReason(''); }}>Cancel</button>
          <button className="btn btn-primary" style={{flex: 1, justifyContent: 'center'}} onClick={() => { setReviseMode(false); onUpdateStatus(intervention.id, 'needs_revision', skipNavigate, reason); }}>Submit Request</button>
        </div>
      </div>
    );
  }

  // default for draft and needs_revision
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
      <button className="btn btn-primary" style={{width: '100%', justifyContent: 'center'}} onClick={() => onUpdateStatus(intervention.id, 'approved', skipNavigate)}>Approve & Deploy</button>
      <div style={{display: 'flex', gap: 8}}>
        <button className="btn btn-secondary" style={{flex: 1, justifyContent: 'center', fontSize: 12}} onClick={() => setReviseMode(true)}>Request Changes</button>
        <button className="btn btn-secondary" style={{flex: 1, justifyContent: 'center', fontSize: 12, color: 'var(--status-danger-text)', borderColor: 'var(--status-danger-bg)', background: 'var(--status-danger-bg)'}} onClick={() => setRejectMode(true)}>Reject Initiative</button>
      </div>
    </div>
  );
};

const InterventionTrackerWorkspace = ({ interventions, onUpdateStatus, onSimulateUpdate }) => {
  const [selectedId, setSelectedId] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: 'All' });
  const [showArchived, setShowArchived] = useState(false);
  const archivedItems = interventions.filter(i => i.status === 'rejected');

  const selectedIntervention = interventions.find(i => i.id === selectedId);

  // KPIs
  const activeCount = interventions.filter(i => i.status === 'running').length;
  const deployedBudget = interventions.reduce((sum, i) => sum + i.strategy.cost, 0);
  const avgTarget = interventions.length ? Math.round(interventions.reduce((sum, i) => sum + i.strategy.reduction, 0) / interventions.length) : 0;
  
  // Attention Queue
  const now = new Date();
  const needsAttention = interventions.filter(i => {
    if (i.status === 'draft') return true; // Waiting approval
    if (new Date(i.reviewDate) < now && i.status !== 'completed') return true; // Overdue
    return false;
  });

  const getCol = (status) => interventions.filter(i => {
    if (status === 'draft') {
      if (i.status !== 'draft' && i.status !== 'needs_revision') return false;
    } else {
      if (i.status !== status) return false;
    }
    if (filters.search && !i.strategy.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const LinearCard = ({ item }) => {
    const isOverdue = new Date(item.reviewDate) < now && item.status !== 'completed';
    return (
      <div 
        className={`linear-card linear-card-accent-${item.status} ${selectedId === item.id ? 'selected' : ''}`}
        onClick={() => setSelectedId(item.id)}
      >
        <div className="linear-card-title">{item.strategy.name}</div>
        <div className="linear-card-meta">
          <span>{item.gap.state} • G{item.gap.grade}</span>
          <span style={{color: item.priority === 'High' ? 'var(--status-danger-text)' : 'inherit'}}>{item.priority}</span>
        </div>
        {item.status === 'needs_revision' && (
          <div style={{fontSize: 11, background: 'var(--status-warning-bg)', color: 'var(--status-warning-text)', padding: '2px 6px', borderRadius: 4, display: 'inline-block', marginBottom: 8}}>Needs Revision</div>
        )}
        <div style={{fontSize: 12, color: 'var(--text-secondary)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: 12, background: 'rgba(0,0,0,0.02)', padding: 8, borderRadius: 4, border: '1px solid var(--border-light)'}}>
          <div><strong>Started:</strong> {new Date(item.launchedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
          <div><strong>Budget:</strong> {formatLakhs(item.strategy.cost)}</div>
          <div><strong>Progress:</strong> {item.progress || 0}%</div>
          <div><strong>Next Review:</strong> {isOverdue ? <span style={{color: 'var(--status-danger-text)'}}>Overdue</span> : new Date(item.reviewDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
          <div><strong>Principal Update:</strong> {item.progress > 0 ? 'Received' : 'Pending'}</div>
          <div><strong>Confidence:</strong> {item.strategy.confidence}%</div>
        </div>
      </div>
    );
  };

  const Column = ({ title, status, items }) => (
    <div className="pipeline-col">
      <div className="pipeline-col-header">
        <span>{title}</span>
        <span>{items.length}</span>
      </div>
      <div className="pipeline-col-content">
        {items.map(item => <LinearCard key={item.id} item={item} />)}
        {items.length === 0 && (
          <div style={{fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'center', padding: '32px 16px', background: 'rgba(0,0,0,0.02)', borderRadius: 6, border: '1px dashed var(--border-light)'}}>
            {status === 'draft' && 'No draft initiatives waiting for approval.'}
            {status === 'approved' && 'No approved initiatives waiting to be deployed.'}
            {status === 'running' && 'No active interventions currently running.'}
            {status === 'completed' && 'No interventions have reached completion yet.'}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="fade-in pipeline-workspace-grid">
      <div className="pipeline-main">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24}}>
          <div>
            <h2 className="workspace-title" style={{marginBottom: 4}}>Intervention Tracker</h2>
            <p className="workspace-desc" style={{marginBottom: 0}}>Track the full lifecycle of every intervention from draft to completion.</p>
          </div>
          <div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
            <button className="btn btn-primary" onClick={onSimulateUpdate} style={{display: 'flex', alignItems: 'center', gap: 6}}>
              <Sparkles size={14}/> Simulate Monthly Update
            </button>
            <div className="filter-bar" style={{margin: 0, padding: 8}}>
              <input type="text" placeholder="Search initiatives..." value={filters.search} onChange={e => setFilters(prev => ({...prev, search: e.target.value}))} style={{padding: '6px 12px', border: '1px solid var(--border-light)', borderRadius: 4, fontSize: 12}}/>
            </div>
          </div>
        </div>

        <div className="kpi-strip">
          <div className="kpi-card"><span className="kpi-label">Active Running</span><span className="kpi-value">{activeCount}</span></div>
          <div className="kpi-card"><span className="kpi-label">Draft Reviews</span><span className="kpi-value">{getCol('draft').length}</span></div>
          <div className="kpi-card"><span className="kpi-label">Budget Deployed</span><span className="kpi-value">{formatLakhs(deployedBudget)}</span></div>
          <div className="kpi-card"><span className="kpi-label">Avg. Impact Target</span><span className="kpi-value">-{avgTarget}%</span></div>
        </div>

        {needsAttention.length > 0 && (
          <div className="attention-queue fade-in">
            <span className="attention-queue-label">Needs Attention</span>
            {needsAttention.map(i => (
              <div key={`att-${i.id}`} className="attention-card" onClick={() => setSelectedId(i.id)}>
                <strong>{i.strategy.name}</strong> 
                <span style={{color: 'var(--status-danger-text)'}}>{i.status === 'draft' || i.status === 'needs_revision' ? 'Approval Required' : 'Review Overdue'}</span>
              </div>
            ))}
          </div>
        )}

        <div className="pipeline-board">
          {filters.search && !['draft', 'approved', 'running', 'completed'].some(s => getCol(s).length > 0) ? (
            <div style={{gridColumn: '1 / -1', padding: 64}}>
              <EmptyState title="No Initiatives Found" message={`We couldn't find any initiatives matching "${filters.search}". Try adjusting your search query.`} actionText="Clear Search" onAction={() => setFilters(prev => ({...prev, search: ''}))} />
            </div>
          ) : (
            <>
              <Column title="Draft" status="draft" items={getCol('draft')} />
              <Column title="Approved" status="approved" items={getCol('approved')} />
              <Column title="Running" status="running" items={getCol('running')} />
              <Column title="Completed" status="completed" items={getCol('completed')} />
            </>
          )}
        </div>

        {archivedItems.length > 0 && (
          <div style={{marginTop: 32}}>
            <button className="btn btn-secondary" style={{fontSize: 12, marginBottom: 16}} onClick={() => setShowArchived(!showArchived)}>
              {showArchived ? 'Hide' : 'Show'} Archived / Rejected Initiatives ({archivedItems.length})
            </button>
            {showArchived && (
              <div className="pipeline-board fade-in" style={{gridTemplateColumns: '1fr', opacity: 0.8}}>
                <div className="pipeline-col">
                  <div className="pipeline-col-header" style={{borderBottomColor: 'var(--status-danger-text)'}}>
                    <span>Archived & Rejected</span>
                  </div>
                  <div className="pipeline-col-content" style={{display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 16}}>
                    {archivedItems.map(item => (
                      <div key={item.id} style={{flex: '1 1 300px', minWidth: 300}}>
                        <LinearCard item={item} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedIntervention && (
        <div className="pipeline-sidepanel fade-in">
          <div style={{padding: 24, borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between'}}>
            <h3 style={{fontSize: 16, fontWeight: 600, margin: 0}}>{selectedIntervention.strategy.name}</h3>
            <button onClick={() => setSelectedId(null)} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)'}}>✕</button>
          </div>
          <div style={{padding: 24, flex: 1, overflowY: 'auto'}}>
            <div style={{display: 'flex', gap: 16, marginBottom: 24}}>
              <span className={`badge badge-${selectedIntervention.priority === 'High' ? 'danger' : 'warning'}`}>{selectedIntervention.priority} Priority</span>
              <span className="badge badge-success">{selectedIntervention.gap.assessment}</span>
            </div>
            
            <div className="sim-data-row">
              <span className="sim-data-label">Target Group</span>
              <span className="sim-data-value">{selectedIntervention.gap.state}, Grade {selectedIntervention.gap.grade}</span>
            </div>
            <div className="sim-data-row">
              <span className="sim-data-label">Budget</span>
              <span className="sim-data-value">{formatLakhs(selectedIntervention.strategy.cost)}</span>
            </div>
            <div className="sim-data-row">
              <span className="sim-data-label">Expected Reduction</span>
              <span className="sim-data-value" style={{color: 'var(--status-success-text)'}}>-{selectedIntervention.strategy.reduction}%</span>
            </div>
            <div className="sim-data-row">
              <span className="sim-data-label">Launched</span>
              <span className="sim-data-value">{new Date(selectedIntervention.launchedAt).toLocaleDateString()}</span>
            </div>

            <div className="lifecycle-timeline">
              <div className={`timeline-step ${['draft','approved','running','completed'].includes(selectedIntervention.status) ? 'completed' : ''}`}>
                <div className="timeline-dot">✓</div>
                <span className="timeline-label">Draft</span>
              </div>
              <div className={`timeline-step ${['approved','running','completed'].includes(selectedIntervention.status) ? 'completed' : selectedIntervention.status === 'draft' ? 'active' : ''}`}>
                <div className="timeline-dot">{['approved','running','completed'].includes(selectedIntervention.status) ? '✓' : '2'}</div>
                <span className="timeline-label">Approved</span>
              </div>
              <div className={`timeline-step ${['running','completed'].includes(selectedIntervention.status) ? 'completed' : selectedIntervention.status === 'approved' ? 'active' : ''}`}>
                <div className="timeline-dot">{['running','completed'].includes(selectedIntervention.status) ? '✓' : '3'}</div>
                <span className="timeline-label">Running</span>
              </div>
              <div className={`timeline-step ${selectedIntervention.status === 'completed' ? 'completed' : selectedIntervention.status === 'running' ? 'active' : ''}`}>
                <div className="timeline-dot">{selectedIntervention.status === 'completed' ? '✓' : '4'}</div>
                <span className="timeline-label">Completed</span>
              </div>
            </div>

            <div style={{background: 'var(--bg-subtle)', padding: 16, borderRadius: 8, marginTop: 24}}>
              <h4 style={{fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase'}}>Implementation Notes</h4>
              <p style={{fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.5}}>
                {selectedIntervention.strategy.desc} Focused on rapidly recovering foundational {selectedIntervention.gap.assessment.toLowerCase()} skills before the next cycle.
              </p>
            </div>
          </div>
          
          <div style={{padding: 24, borderTop: '1px solid var(--border-light)', background: 'var(--bg-subtle)'}}>
            <ApprovalWorkflow intervention={selectedIntervention} onUpdateStatus={onUpdateStatus} skipNavigate={true} />
          </div>
        </div>
      )}
    </div>
  );
};

const InterventionDetailWorkspace = ({ activeIntervention, onUpdateStatus, onBack, onNavigate }) => {
  const intervention = activeIntervention;
  if (!intervention) {
    return <EmptyState title="No Initiative Selected" message="You must select an active initiative from the Tracker to view its details." actionText="Go to Tracker" onAction={() => onNavigate('TRACKER')} />;
  }

  return (
    <div className="fade-in">
      <div style={{marginBottom: 24, cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4}} onClick={onBack}>
        <ChevronLeft size={16}/> Back
      </div>
      
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32}}>
        <div>
          <h2 className="workspace-title" style={{marginBottom: 4}}>{intervention.strategy.name}</h2>
          <p className="workspace-desc" style={{marginBottom: 0}}>Target: Grade {intervention.gap.grade} {intervention.gap.assessment} in {intervention.gap.state}</p>
        </div>
        <span className="badge badge-info" style={{textTransform:'uppercase'}}>{intervention.status}</span>
      </div>

      <div className="grid-cols-2" style={{marginBottom: 32}}>
        <div className="metric-card">
          <h3 className="section-title">Investment Details</h3>
          <ul className="clean-list">
            <li><strong>Strategy Name:</strong> {intervention.strategy.name}</li>
            <li><strong>Allocated Budget:</strong> {formatLakhs(intervention.strategy.cost)}</li>
            <li><strong>Expected Duration:</strong> {intervention.strategy.duration}</li>
            <li><strong>AI Confidence:</strong> {intervention.strategy.confidence}%</li>
            <li><strong>Launched:</strong> {new Date(intervention.launchedAt).toLocaleDateString()}</li>
          </ul>
        </div>
        <div className="metric-card">
          <h3 className="section-title">Impact Modeling</h3>
          <ul style={{listStyle: 'none', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 2}}>
            <li><strong>Baseline Deficit:</strong> {intervention.gap.percentage}%</li>
            <li><strong>Target Reduction:</strong> {intervention.strategy.reduction}% relative</li>
            <li><strong>Projected New Baseline:</strong> {(intervention.gap.percentage - (intervention.gap.percentage * (intervention.strategy.reduction/100))).toFixed(1)}%</li>
            <li><strong>District Score Impact:</strong> +{Math.floor(intervention.strategy.reduction / 5)} points</li>
          </ul>
        </div>
      </div>

      <div className="ai-insight" style={{marginBottom: 32}}>
        <div style={{display: 'flex', gap: 12, marginBottom: 12}}>
          <Sparkles size={20} color="#2563EB" style={{flexShrink:0}}/>
          <strong style={{color: '#1E3A8A'}}>Principal Notes (AI Summary)</strong>
        </div>
        <div className="ai-insight-text">
          Attendance has improved across {intervention.gap.state} Grade {intervention.gap.grade}. However, early telemetry indicates students are still heavily struggling with {intervention.gap.assessment === 'Reading' ? 'vowels and phonics' : 'basic division'} despite the intervention rollout. Additional coaching recommended.
        </div>
      </div>

      <div className="ai-insight">
        <FileText size={20} color="#2563EB" style={{flexShrink:0}}/>
        <div className="ai-insight-text">
          <strong>Officer Notes:</strong> The initiative has been successfully logged. Ensure all stakeholders in {intervention.gap.state} are notified before progressing to the Running phase.
        </div>
      </div>

      <div style={{marginTop: 32, maxWidth: 400, marginLeft: 'auto'}}>
        <ApprovalWorkflow intervention={intervention} onUpdateStatus={onUpdateStatus} skipNavigate={false} />
      </div>
    </div>
  );
};

const SchoolRiskExplorerWorkspace = ({ data, initialFilters, onNavigate }) => {
  const [filters, setFilters] = useState({
    state: initialFilters?.state || 'All',
    grade: initialFilters?.grade || 'All',
    assessment: initialFilters?.assessment || 'Reading'
  });

  const states = ['All', ...new Set(data.map(d => d.state))];
  const grades = ['All', ...new Set(data.map(d => d.grade))].sort();
  const assessments = ['All', ...new Set(data.map(d => d.assessment))];

  const filteredData = useMemo(() => {
    const results = data.filter(d => {
      if (filters.state !== 'All' && String(d.state).trim().toLowerCase() !== String(filters.state).trim().toLowerCase()) return false;
      if (filters.grade !== 'All' && String(d.grade).trim().toLowerCase() !== String(filters.grade).trim().toLowerCase()) return false;
      if (filters.assessment !== 'All' && String(d.assessment).trim().toLowerCase() !== String(filters.assessment).trim().toLowerCase()) return false;
      return true;
    });
    
    // Cluster the data into decision units
    const clustered = aggregateDataClusters(results);
    
    // Sort by highest deficit to surface critical issues across all states
    return clustered.sort((a, b) => b.percentage - a.percentage);
  }, [data, filters]);

  const displayData = filteredData.slice(0, 50);

  return (
    <div className="fade-in">
      <h2 className="workspace-title">School Risk Explorer</h2>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 32}}>
        <p className="workspace-desc" style={{marginBottom: 0}}>Deep dive into the diagnostic dataset to isolate systemic failures.</p>
        <div style={{fontSize: 13, color: 'var(--text-secondary)'}}>
          Showing {filteredData.length.toLocaleString()} of {data.length.toLocaleString()} records
        </div>
      </div>

      <div className="filter-bar">
        <select className="native-select" value={filters.state} onChange={e => setFilters(prev => ({...prev, state: e.target.value}))}>
          {states.map(s => <option key={s} value={s}>{s === 'All' ? 'All States' : s}</option>)}
        </select>
        <select className="native-select" value={filters.grade} onChange={e => setFilters(prev => ({...prev, grade: e.target.value}))}>
          {grades.map(g => <option key={g} value={g}>{g === 'All' ? 'All Grades' : `Grade ${g}`}</option>)}
        </select>
        <select className="native-select" value={filters.assessment} onChange={e => setFilters(prev => ({...prev, assessment: e.target.value}))}>
          {assessments.map(a => <option key={a} value={a}>{a === 'All' ? 'All Subjects' : a}</option>)}
        </select>
      </div>

      <div className="grid-cols-3">
        {displayData.map(d => (
          <div key={d.id} className="metric-card clickable" style={{display: 'flex', flexDirection: 'column', padding: 24}} onClick={() => onNavigate('RISK_DETAIL', { activeGap: d })}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 16}}>
              <strong style={{fontSize: 16, color: 'var(--text-primary)'}}>{d.state}</strong>
              <span className={`badge ${d.percentage > 70 ? 'badge-danger' : 'badge-warning'}`}>{d.percentage > 70 ? 'CRITICAL' : 'HIGH'}</span>
            </div>
            <div style={{fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24}}>Grade {d.grade} {d.assessment}</div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 'auto'}}>
              <div>
                <div style={{fontSize: 24, fontWeight: 700, color: d.percentage > 70 ? 'var(--status-danger-text)' : 'var(--status-warning-text)'}}>{d.percentage}%</div>
                <div style={{fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase'}}>Deficit</div>
              </div>
              <button className="btn btn-secondary" style={{padding: '6px 16px', fontSize: 13}}>View</button>
            </div>
          </div>
        ))}
        {filteredData.length === 0 && (
          <div style={{gridColumn: '1 / -1', padding: 48, textAlign: 'center', color: 'var(--text-tertiary)', border: '1px dashed var(--border-light)', borderRadius: 8}}>No matching schools found.</div>
        )}
      </div>
    </div>
  );
};

const RiskDetailWorkspace = ({ activeGap, onNavigate, onBack }) => {
  const gap = activeGap;
  if (!gap) {
    return <EmptyState title="No Risk Selected" message="You must select a specific risk cluster from the School Risk Explorer to view its details." actionText="Go to School Risk Explorer" onAction={() => onNavigate('EXPLORER')} />;
  }

  return (
    <div className="fade-in">
      <div style={{marginBottom: 24, cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4}} onClick={onBack}>
        <ChevronLeft size={16}/> Back
      </div>
      
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32}}>
        <div>
          <h2 className="workspace-title" style={{marginBottom: 4}}>Grade {gap.grade} {gap.assessment} in {gap.state}</h2>
          <p className="workspace-desc" style={{marginBottom: 0}}>Deep dive into the specific pedagogical failure point.</p>
        </div>
        <div style={{fontSize: 32, fontWeight: 700, color: 'var(--status-danger-text)'}}>{gap.percentage}% Deficit</div>
      </div>

      <div className="ai-insight">
        <Sparkles size={20} color="#2563EB" style={{flexShrink:0}}/>
        <div className="ai-insight-text">
          <strong>AI Prioritization Explanation:</strong> This school block is ranked first in the Action Queue because:
          <ul style={{listStyle: 'none', padding: 0, marginTop: 12, marginBottom: 12, lineHeight: 1.8}}>
            <li>• {gap.assessment} deficit has increased by 12% year-over-year.</li>
            <li>• General academic baseline has slipped by 9%.</li>
            <li>• No active intervention exists for Grade {gap.grade}.</li>
            <li>• Student attendance is falling significantly.</li>
          </ul>
          <strong>Confidence in Intervention Necessity: {Math.max(...STRATEGIES.filter(s => s.type === (gap.assessment === 'English' ? 'Reading' : gap.assessment) || s.type === 'All').map(s => s.confidence))}%</strong>
          <div style={{marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(37, 99, 235, 0.2)'}}>
            <div style={{fontSize: 12, fontWeight: 600, color: '#1E3A8A', textTransform: 'uppercase', marginBottom: 8}}>Generated from:</div>
            <ul style={{listStyle: 'none', padding: 0, margin: 0, display: 'flex', gap: 16, fontSize: 13}}>
              <li><FileText size={12} style={{marginRight: 4}}/> ASER trend</li>
              <li><Activity size={12} style={{marginRight: 4}}/> Monthly assessment</li>
              <li><CheckSquare size={12} style={{marginRight: 4}}/> Principal report</li>
              <li><Users size={12} style={{marginRight: 4}}/> Attendance</li>
            </ul>
          </div>
        </div>
      </div>

      <h3 className="section-title" style={{marginTop: 32, marginBottom: 16}}>Skill Level Breakdown</h3>
      <div className="metric-card" style={{padding: 0}}>
        {gap.skills && gap.skills.length > 0 ? (
          <table style={{width: '100%', borderCollapse: 'collapse', fontSize: 14}}>
            <thead>
              <tr style={{borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', textAlign: 'left'}}>
                <th style={{padding: '16px 24px', fontWeight: 600}}>Skill Level</th>
                <th style={{padding: '16px 24px', fontWeight: 600}}>Deficit Severity</th>
                <th style={{padding: '16px 24px', fontWeight: 600, width: '120px', textAlign: 'right'}}>Deficit %</th>
              </tr>
            </thead>
            <tbody>
              {gap.skills.sort((a,b) => b.percentage - a.percentage).map((skill, idx) => (
                <tr key={skill.id || idx} style={{borderBottom: idx === gap.skills.length - 1 ? 'none' : '1px solid var(--border-light)'}}>
                  <td style={{padding: '16px 24px', color: 'var(--text-primary)', fontWeight: 500}}>{skill.name}</td>
                  <td style={{padding: '16px 24px'}}>
                    <div style={{width: '100%', background: 'var(--bg-subtle)', height: 8, borderRadius: 4, overflow: 'hidden'}}>
                      <div style={{width: `${skill.percentage}%`, background: skill.percentage > 70 ? 'var(--status-danger-text)' : 'var(--status-warning-text)', height: '100%', borderRadius: 4}}></div>
                    </div>
                  </td>
                  <td style={{padding: '16px 24px', textAlign: 'right', fontWeight: 700, color: skill.percentage > 70 ? 'var(--status-danger-text)' : 'var(--status-warning-text)'}}>
                    {skill.percentage}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{padding: 32, textAlign: 'center', color: 'var(--text-tertiary)'}}>No skill data available.</div>
        )}
      </div>

      <div style={{marginTop: 32, display: 'flex', justifyContent: 'flex-end'}}>
        <button className="btn btn-primary" onClick={() => onNavigate('PLANNER', { activeGap })}>
          Open in Intervention Planner <ArrowRight size={16}/>
        </button>
      </div>
    </div>
  );
};


const ImpactDashboardWorkspace = () => {
  return (
    <div className="fade-in">
      <h2 className="workspace-title">Success Metrics & Impact Dashboard</h2>
      <p className="workspace-desc" style={{marginBottom: 32}}>Real-time business value and educational outcomes delivered by the DLCC.</p>

      <div className="grid-cols-2" style={{marginBottom: 24}}>
        <div className="metric-card">
          <h3 className="section-title">Operational Efficiency</h3>
          <ul className="clean-list" style={{fontSize: 16, color: 'var(--text-primary)', lineHeight: 2}}>
            <li style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--text-secondary)'}}>Time to Plan Intervention:</span>
              <span><span style={{textDecoration: 'line-through', color: 'var(--text-tertiary)', marginRight: 8}}>4h</span> <strong style={{color: 'var(--status-success-text)'}}>18 min</strong></span>
            </li>
            <li style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--text-secondary)'}}>Monthly Reviews Submitted:</span>
              <strong>91%</strong>
            </li>
            <li style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--text-secondary)'}}>Resource Underutilization:</span>
              <span><span style={{textDecoration: 'line-through', color: 'var(--text-tertiary)', marginRight: 8}}>14%</span> <strong style={{color: 'var(--status-success-text)'}}>2%</strong></span>
            </li>
          </ul>
        </div>
        <div className="metric-card">
          <h3 className="section-title">Educational Outcomes</h3>
          <ul className="clean-list" style={{fontSize: 16, color: 'var(--text-primary)', lineHeight: 2}}>
            <li style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--text-secondary)'}}>Critical Schools Addressed:</span>
              <strong>73%</strong>
            </li>
            <li style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--text-secondary)'}}>Projected ASER Improvement:</span>
              <strong style={{color: 'var(--status-success-text)'}}>+6%</strong>
            </li>
            <li style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--text-secondary)'}}>Attendance Recovery:</span>
              <strong style={{color: 'var(--status-success-text)'}}>+12%</strong>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="ai-insight">
        <Sparkles size={20} color="#2563EB" style={{flexShrink:0}}/>
        <div className="ai-insight-text">
          <strong>System Impact Summary:</strong> Since deploying the DLCC, the district has reduced the gap-to-intervention lifecycle by 92%. Active tracking has ensured 91% of principals are submitting on-time telemetry, enabling dynamic re-allocation of funds for maximum ASER outcome.
        </div>
      </div>
    </div>
  );
};


const BudgetLedgerWorkspace = ({ interventions, budget, onBack }) => {
  const transactions = [];
  interventions.forEach(inv => {
    if (inv.history) {
      inv.history.forEach(h => {
        if (h.status === 'draft') {
          transactions.push({ id: `${inv.id}-draft`, date: h.date, intervention: inv.strategy.name, amount: inv.strategy.cost, type: 'Reserved', reason: `Initiative planned for ${inv.gap.state} Grade ${inv.gap.grade}`, officer: 'Current DEO' });
        } else if (h.status === 'running') {
          transactions.push({ id: `${inv.id}-running`, date: h.date, intervention: inv.strategy.name, amount: inv.strategy.cost, type: 'Deducted', reason: `Initiative deployed and active`, officer: 'Current DEO' });
        }
      });
    }
  });

  transactions.sort((a,b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="fade-in">
      <div style={{marginBottom: 24, cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4}} onClick={onBack}>
        <ChevronLeft size={16}/> Back
      </div>
      
      <h2 className="workspace-title">Financial Ledger</h2>
      <p className="workspace-desc" style={{marginBottom: 32}}>Chronological activity log of all budget allocations and deductions.</p>

      <div className="kpi-strip" style={{marginBottom: 32}}>
        <div className="kpi-card"><span className="kpi-label">Total Allocated</span><span className="kpi-value">₹{(budget.total/100000).toFixed(1)}L</span></div>
        <div className="kpi-card"><span className="kpi-label">Reserved (Drafts)</span><span className="kpi-value">₹{(budget.reserved/100000).toFixed(1)}L</span></div>
        <div className="kpi-card"><span className="kpi-label">Used (Running)</span><span className="kpi-value">₹{(budget.used/100000).toFixed(1)}L</span></div>
        <div className="kpi-card"><span className="kpi-label">Remaining Balance</span><span className="kpi-value" style={{color: budget.remaining < (budget.total*0.2) ? 'var(--status-danger-text)' : 'var(--status-success-text)'}}>₹{(budget.remaining/100000).toFixed(1)}L</span></div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Intervention</th>
              <th>Amount</th>
              <th>Action Type</th>
              <th>Reason</th>
              <th>Officer</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(t => (
              <tr key={t.id}>
                <td style={{whiteSpace: 'nowrap', fontSize: 12, color: 'var(--text-secondary)'}}>{new Date(t.date).toLocaleDateString()} {new Date(t.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                <td style={{fontWeight: 500}}>{t.intervention}</td>
                <td style={{fontFamily: 'monospace', fontSize: 13, color: t.type === 'Deducted' ? 'var(--status-danger-text)' : 'var(--text-primary)'}}>
                  {t.type === 'Deducted' ? '-' : ''}₹{t.amount.toLocaleString('en-IN')}
                </td>
                <td>
                  <span className={`badge badge-${t.type === 'Deducted' ? 'danger' : 'warning'}`}>{t.type}</span>
                </td>
                <td style={{fontSize: 12, color: 'var(--text-secondary)'}}>{t.reason}</td>
                <td style={{fontSize: 12, color: 'var(--text-secondary)'}}>{t.officer}</td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan="6" style={{textAlign: 'center', color: 'var(--text-tertiary)', padding: 32}}>No financial transactions recorded.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};


// --- APP CONTAINER & STATE ENGINE ---

export default function App() {
  const [data, setData] = useState([]);
  
  // Unified Navigation State
  const [appState, setAppState] = useState({ 
    currentWorkspace: 'BRIEF', 
    activeGap: null, 
    activeIntervention: null, 
    context: null 
  });
  // Navigation History Stack for "Back" buttons
  const [history, setHistory] = useState([]);

  // Sidebar state — collapsed on desktop, closed on mobile
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false); 

  // Unified Application State
  const [interventions, setInterventions] = useState([]);

  useEffect(() => {
    setData(fullData);
    // Seed an initial running intervention for demo realism
    if (fullData.length > 0) {
      const gap = aggregateDataClusters(fullData)[0];
      const rd = new Date();
      rd.setDate(rd.getDate() - 2); // Overdue
      const launchDate = new Date(Date.now() - 15 * 86400000).toISOString();
      setInterventions([{
        id: generateId(),
        status: 'running',
        gap: gap,
        strategy: STRATEGIES[2],
        launchedAt: launchDate,
        priority: gap.percentage > 40 ? 'High' : gap.percentage > 20 ? 'Medium' : 'Low',
        progress: 45,
        reviewDate: rd.toISOString(),
        history: [
          { status: 'draft', date: new Date(Date.now() - 17 * 86400000).toISOString() },
          { status: 'approved', date: new Date(Date.now() - 16 * 86400000).toISOString() },
          { status: 'running', date: launchDate }
        ]
      }]);
    }
  }, []);

  // -- Derived State Computations --
  const baseHealthScore = calculateBaseHealthScore(data);
  // Add points for running/completed interventions
  const healthScoreBonus = interventions
    .filter(i => i.status === 'running' || i.status === 'completed')
    .reduce((sum, i) => sum + Math.floor((i.strategy?.reduction || 0) / 5), 0);
  const currentHealthScore = Math.min(100, baseHealthScore + (healthScoreBonus || 0));

  const usedBudget = interventions
    .filter(i => i.status === 'running' || i.status === 'completed')
    .reduce((sum, i) => sum + (i.strategy?.cost || 0), 0);

  const reservedBudget = interventions
    .filter(i => i.status === 'draft' || i.status === 'approved' || i.status === 'needs_revision')
    .reduce((sum, i) => sum + (i.strategy?.cost || 0), 0);

  const budgetRemaining = (TOTAL_BUDGET || 0) - (usedBudget || 0);

  // -- Dynamic Action Queue --
  const generateActionQueue = () => {
    const queue = [];
    if (data.length === 0) return queue;
    
    // Cluster the data first
    const clustered = aggregateDataClusters(data);
    
    // 1. Find a critical gap cluster with no intervention
    const worstCluster = clustered.sort((a,b) => b.percentage - a.percentage)[0];
    const hasIntervention = interventions.some(i => i.gap.state === worstCluster.state && i.gap.grade === worstCluster.grade && i.gap.assessment === worstCluster.assessment);
    if (!hasIntervention) {
      queue.push({
        id: 'action_1',
        title: `Launch ${worstCluster.assessment} Strategy`,
        desc: `Grade ${worstCluster.grade} in ${worstCluster.state} has a severe ${worstCluster.percentage}% overall deficit.`,
        buttonText: 'Simulate',
        onClick: () => navigate('PLANNER', { activeGap: worstCluster, context: { data } })
      });
    }

    // 2. Find a drafted/approved intervention needing review
    const pendingIntervention = interventions.find(i => i.status === 'draft' || i.status === 'approved');
    if (pendingIntervention) {
      queue.push({
        id: 'action_2',
        title: `Review ${pendingIntervention.strategy.name}`,
        desc: `This initiative is currently marked as ${pendingIntervention.status} and requires progression.`,
        buttonText: 'Review',
        onClick: () => navigate('INTERVENTION_DETAIL', { activeIntervention: pendingIntervention })
      });
    }

    // 3. Static Export
    queue.push({
      id: 'action_3',
      title: 'Export Monthly Report',
      desc: 'Download the comprehensive PDF report for the State Secretary.',
      buttonText: 'Export',
      onClick: handleExport
    });

    return queue;
  };

  // -- Actions --
  const navigate = (workspace, payload = {}) => {
    setHistory(prev => [...prev, appState]);
    setAppState(prev => ({
      ...prev,
      currentWorkspace: workspace,
      ...payload
    }));
    // Close mobile sidebar on navigation
    setMobileSidebarOpen(false);
  };

  const navigateBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory(h => h.slice(0, -1));
      setAppState(prev);
    } else {
      setAppState(prev => ({ ...prev, currentWorkspace: 'BRIEF', context: null }));
    }
  };

  const handleLaunchPlan = (gap, strategy) => {
    const rd = new Date();
    rd.setDate(rd.getDate() + 14); // 2 weeks from now
    const launchDate = new Date().toISOString();
    const newIntervention = {
      id: generateId(),
      status: 'draft', // Starts as draft in tracker
      gap,
      strategy,
      launchedAt: launchDate,
      priority: gap.percentage > 40 ? 'High' : gap.percentage > 20 ? 'Medium' : 'Low',
      progress: 0,
      reviewDate: rd.toISOString(),
      history: [{ status: 'draft', date: launchDate }]
    };
    setInterventions(prev => [newIntervention, ...prev]);
    navigate('TRACKER');
  };

  const handleUpdateStatus = (id, newStatus, skipNavigate = false, reason = '') => {
    setInterventions(prev => prev.map(i => {
      if (i.id === id) {
        const historyList = i.history || [{ status: i.status, date: i.launchedAt }];
        historyList.push({ status: newStatus, date: new Date().toISOString(), reason });
        return { ...i, status: newStatus, statusUpdatedAt: new Date().toISOString(), history: historyList };
      }
      return i;
    }));
    if (!skipNavigate) navigateBack();
  };

  const handleExport = () => {
    // Generate a real CSV download of active interventions
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Initiative,Status,Grade,Subject,State,Cost,Launched\n"
      + interventions.map(e => `${e.strategy.name},${e.status},${e.gap.grade},${e.gap.assessment},${e.gap.state},${e.strategy.cost},${e.launchedAt}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "district_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSimulateMonthlyUpdate = () => {
    // Advance running to completed, and apply gap reductions
    setInterventions(prevInts => {
      let gapUpdates = [];
      const updatedInts = prevInts.map(i => {
        if (i.status === 'running') {
          gapUpdates.push({ gapId: i.gap.id, reduction: i.strategy.reduction });
          return { ...i, status: 'completed', progress: 100, statusUpdatedAt: new Date().toISOString() };
        }
        return i;
      });
      
      if (gapUpdates.length > 0) {
        setData(prevData => prevData.map(d => {
          const update = gapUpdates.find(u => u.gapId === d.id);
          if (update) {
            return { ...d, percentage: Number((d.percentage - (d.percentage * (update.reduction / 100))).toFixed(1)) };
          }
          return d;
        }));
      }
      return updatedInts;
    });
  };

  const actionQueue = generateActionQueue();
  if (data.length === 0) {
    return (
      <div style={{height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC'}}>
        <EmptyState title="Loading Operations Engine" message="Connecting to the central diagnostic dataset..." />
      </div>
    );
  }
  return (
    <div className="app-container">
      {/* MOBILE OVERLAY BACKDROP */}
      {mobileSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar${sidebarCollapsed ? ' collapsed' : ''}${mobileSidebarOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div style={{background: 'var(--action-primary)', color: 'white', padding: 4, borderRadius: 4, flexShrink: 0}}>
            <Target size={18} />
          </div>
          <h1>District Learning Command Center</h1>
          {/* Desktop collapse toggle */}
          <button
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed(c => !c)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
          {/* Mobile close button (shown inside open overlay) */}
          <button
            className="sidebar-collapse-btn"
            style={{display: mobileSidebarOpen ? 'flex' : 'none'}}
            onClick={() => setMobileSidebarOpen(false)}
          >
            <X size={16} />
          </button>
        </div>
        <nav className="sidebar-nav">
          <div className={`nav-item ${appState.currentWorkspace === 'BRIEF' ? 'active' : ''}`} onClick={() => navigate('BRIEF')} title="Priority Action Queue">
            <LayoutDashboard size={16} /><span className="nav-item-label"> Priority Action Queue</span>
          </div>
          <div className={`nav-item ${appState.currentWorkspace === 'EXPLORER' ? 'active' : ''}`} onClick={() => navigate('EXPLORER')} title="School Risk Explorer">
            <Search size={16} /><span className="nav-item-label"> School Risk Explorer</span>
          </div>
          <div className={`nav-item ${appState.currentWorkspace === 'PLANNER' ? 'active' : ''}`} onClick={() => navigate('PLANNER')} title="Intervention Planner">
            <Activity size={16} /><span className="nav-item-label"> Intervention Planner</span>
          </div>
          <div className={`nav-item ${appState.currentWorkspace === 'TRACKER' ? 'active' : ''}`} onClick={() => navigate('TRACKER')} title="Intervention Tracker">
            <CheckCircle2 size={16} /><span className="nav-item-label"> Intervention Tracker</span>
          </div>
          <div className={`nav-item ${appState.currentWorkspace === 'IMPACT' ? 'active' : ''}`} onClick={() => navigate('IMPACT')} title="Impact Dashboard">
            <TrendingUp size={16} /><span className="nav-item-label"> Impact Dashboard</span>
          </div>
        </nav>
        
        <div className="sidebar-footer" style={{marginTop: 'auto', padding: 20, borderTop: '1px solid var(--border-light)'}}>
          <div className="sidebar-budget-detail">
            <div style={{fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8}}>BUDGET REMAINING</div>
            <div style={{fontSize: 20, fontWeight: 700, color: 'var(--text-primary)'}}>
              ₹{(budgetRemaining / 100000).toFixed(1)}L
            </div>
          </div>
          <div className="timeline-bar-bg" style={{marginTop: 8}}>
            <div className="timeline-bar-fill target" style={{width: `${(usedBudget / TOTAL_BUDGET) * 100}%`, background: 'var(--action-primary)'}}></div>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="main-area">
        <header className="top-bar">
          {/* Hamburger — visible on mobile/tablet */}
          <button className="topbar-menu-btn" onClick={() => setMobileSidebarOpen(o => !o)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>DLCC Platform</span> 
            <ChevronRight size={14} color="var(--text-tertiary)" />
            <span className="breadcrumb-active">
              {appState.currentWorkspace === 'BRIEF' && 'Priority Action Queue'}
              {appState.currentWorkspace === 'HEALTH_BREAKDOWN' && 'Health Score Breakdown'}
              {appState.currentWorkspace === 'EXPLORER' && 'School Risk Explorer'}
              {appState.currentWorkspace === 'RISK_DETAIL' && 'Risk Detail'}
              {appState.currentWorkspace === 'PLANNER' && 'Intervention Planner'}
              {appState.currentWorkspace === 'TRACKER' && 'Intervention Tracker'}
              {appState.currentWorkspace === 'INTERVENTION_DETAIL' && 'Initiative Review'}
              {appState.currentWorkspace === 'BUDGET_LEDGER' && 'Financial Ledger'}
              {appState.currentWorkspace === 'IMPACT' && 'Impact Dashboard'}
            </span>
          </div>
        </header>

        <main className="workspace-content">
          <div className="workspace-inner">
            {appState.currentWorkspace === 'BRIEF' && <PriorityActionQueueWorkspace data={data} healthScore={currentHealthScore} actionQueue={actionQueue} interventions={interventions} onNavigate={navigate} budget={{ total: TOTAL_BUDGET, used: usedBudget, reserved: reservedBudget, remaining: budgetRemaining }} />}
            {appState.currentWorkspace === 'HEALTH_BREAKDOWN' && <HealthBreakdownWorkspace context={appState.context} onBack={navigateBack} />}
            {appState.currentWorkspace === 'EXPLORER' && <SchoolRiskExplorerWorkspace data={data} initialFilters={appState.context} onNavigate={navigate} />}
            {appState.currentWorkspace === 'RISK_DETAIL' && <RiskDetailWorkspace activeGap={appState.activeGap} onNavigate={navigate} onBack={navigateBack} />}
            {appState.currentWorkspace === 'PLANNER' && <InterventionPlannerWorkspace interventions={interventions} activeGap={appState.activeGap} data={data} currentHealthScore={currentHealthScore} budget={{ total: TOTAL_BUDGET, used: usedBudget, reserved: reservedBudget, remaining: budgetRemaining }} onLaunch={handleLaunchPlan} onNavigate={navigate} onBack={navigateBack} />}
            {appState.currentWorkspace === 'TRACKER' && <InterventionTrackerWorkspace interventions={interventions} onNavigate={navigate} onUpdateStatus={handleUpdateStatus} budgetRemaining={budgetRemaining} onSimulateUpdate={handleSimulateMonthlyUpdate} />}
            {appState.currentWorkspace === 'INTERVENTION_DETAIL' && <InterventionDetailWorkspace activeIntervention={appState.activeIntervention} onUpdateStatus={handleUpdateStatus} onBack={navigateBack} onNavigate={navigate} />}
            {appState.currentWorkspace === 'BUDGET_LEDGER' && <BudgetLedgerWorkspace interventions={interventions} budget={{ total: TOTAL_BUDGET, used: usedBudget, reserved: reservedBudget, remaining: budgetRemaining }} onBack={navigateBack} />}
            {appState.currentWorkspace === 'IMPACT' && <ImpactDashboardWorkspace />}
          </div>
        </main>
      </div>

      {/* MOBILE BOTTOM NAV — shown at ≤600px */}
      <nav className="mobile-bottom-nav">
        <div className={`mobile-nav-item ${appState.currentWorkspace === 'BRIEF' ? 'active' : ''}`} onClick={() => navigate('BRIEF')}>
          <LayoutDashboard size={20} />
          <span>Queue</span>
        </div>
        <div className={`mobile-nav-item ${appState.currentWorkspace === 'EXPLORER' ? 'active' : ''}`} onClick={() => navigate('EXPLORER')}>
          <Search size={20} />
          <span>Explorer</span>
        </div>
        <div className={`mobile-nav-item ${appState.currentWorkspace === 'PLANNER' ? 'active' : ''}`} onClick={() => navigate('PLANNER')}>
          <Activity size={20} />
          <span>Planner</span>
        </div>
        <div className={`mobile-nav-item ${appState.currentWorkspace === 'TRACKER' ? 'active' : ''}`} onClick={() => navigate('TRACKER')}>
          <CheckCircle2 size={20} />
          <span>Tracker</span>
        </div>
        <div className={`mobile-nav-item ${appState.currentWorkspace === 'IMPACT' ? 'active' : ''}`} onClick={() => navigate('IMPACT')}>
          <TrendingUp size={20} />
          <span>Impact</span>
        </div>
      </nav>
    </div>
  );
}
