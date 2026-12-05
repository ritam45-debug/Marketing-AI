import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_WORKSPACE_STATE } from '../data/initialData';
import {
  getStoredByokKey,
  resolveActiveApiKey,
  setStoredByokKey,
} from '../services/aiEngine';
import {
  ApprovalAsset,
  CompanyContextProfile,
  ExecutionMode,
  FiveLayerResult,
  PageId,
  SignalItem,
  SimulatorInputs,
  WorkspaceState,
} from '../types';

const WORKSPACE_STORAGE_KEY = 'markeguard_workspace_v2';

interface WorkspaceContextValue {
  state: WorkspaceState;
  activePage: PageId;
  setActivePage: (page: PageId, subTab?: string) => void;
  activeSubTab: string | null;
  setActiveSubTab: (tab: string | null) => void;
  selectedSignalId: string | null;
  setSelectedSignalId: (id: string | null) => void;
  executionMode: ExecutionMode;
  apiTier: 'tier1_env' | 'tier2_byok' | 'tier3_demo';
  byokKey: string;
  updateByokKey: (key: string) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isConsultantOpen: boolean;
  setIsConsultantOpen: (open: boolean) => void;
  updateCompanyContext: (ctx: CompanyContextProfile) => void;
  updateSimulatorInputs: (inputs: SimulatorInputs) => void;
  recordPipelineRun: (result: FiveLayerResult) => void;
  updateApprovalStatus: (
    id: string,
    status: ApprovalAsset['status'],
    note: string,
    actor?: string
  ) => void;
  updateApprovalContent: (id: string, updated: Partial<ApprovalAsset>) => void;
  assignSignalOwner: (signalId: string, assignee: string) => void;
  addCustomSignal: (signal: Omit<SignalItem, 'id' | 'code' | 'detectedAt'>) => void;
  addConsultantMessage: (msg: WorkspaceState['consultantHistory'][number]) => void;
  switchWorkspace: (name: string) => void;
  exportWorkspaceJson: () => void;
  resetDemoData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function loadInitialState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.companyContext && Array.isArray(parsed.signals)) {
        return parsed as WorkspaceState;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return INITIAL_WORKSPACE_STATE;
}

function getHashPage(): PageId {
  try {
    const hash = window.location.hash.replace('#/', '').replace('#', '').split('?')[0];
    const valid: PageId[] = ['overview', 'command', 'engine', 'simulator', 'research', 'studio'];
    if (valid.includes(hash as PageId)) {
      return hash as PageId;
    }
  } catch {
    // Ignore
  }
  return 'overview';
}

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<WorkspaceState>(loadInitialState);
  const [activePage, setActivePageState] = useState<PageId>(getHashPage);
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [selectedSignalId, setSelectedSignalId] = useState<string | null>(null);
  const [byokKey, setByokKey] = useState<string>(getStoredByokKey);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isConsultantOpen, setIsConsultantOpen] = useState(false);

  const { tier } = resolveActiveApiKey();
  const executionMode: ExecutionMode = tier === 'tier3_demo' ? 'demo' : 'live';

  useEffect(() => {
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setActivePageState(getHashPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setActivePage = (page: PageId, subTab?: string) => {
    setActivePageState(page);
    setActiveSubTab(subTab || null);
    try {
      window.location.hash = `#/${page}`;
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateByokKey = (key: string) => {
    setStoredByokKey(key);
    setByokKey(key.trim());
  };

  const updateCompanyContext = (companyContext: CompanyContextProfile) => {
    setState((prev) => ({ ...prev, companyContext }));
  };

  const updateSimulatorInputs = (simulatorInputs: SimulatorInputs) => {
    setState((prev) => ({ ...prev, simulatorInputs }));
  };

  const recordPipelineRun = (result: FiveLayerResult) => {
    const newAssetId = `apr-${Math.floor(300 + Math.random() * 699)}`;
    const newApproval: ApprovalAsset = {
      id: newAssetId,
      title: `${result.competitorName} Response Packet (${result.layer5Analyst.packetId})`,
      assetType: 'Battlecard',
      competitorName: result.competitorName,
      signalCode: `Run #${result.layer5Analyst.packetId}`,
      status: 'Pending Review',
      owner: 'Elena Vance',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      evidenceCoveragePct: result.layer4Auditor.evidenceCoveragePct,
      severity: result.layer2Strategist.threatScore >= 65 ? 'HIGH' : 'MED',
      provenance: 'Inference',
      rationale: result.layer2Strategist.recommendedPosture,
      content: {
        summary: result.layer3Executor.battlecard.positioningPivot,
        trapQuestions: result.layer3Executor.battlecard.trapQuestions,
        objectionHandlers: result.layer3Executor.battlecard.objectionHandlers,
        searchAds: result.layer3Executor.searchAds.map((a) => ({
          headline1: a.headline1,
          headline2: a.headline2,
          description: a.description,
        })),
        executivePost: result.layer3Executor.linkedinPost,
      },
      decisionHistory: [
        {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
          actor: 'Layer 4 Auditor',
          action: `${result.layer4Auditor.verdict} (${result.layer4Auditor.evidenceCoveragePct}% Coverage)`,
          note: result.layer4Auditor.complianceNotes[0] || 'Routed for human approval.',
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      lastPipelineRun: result,
      approvals: [newApproval, ...prev.approvals],
      pilotMetrics: {
        ...prev.pilotMetrics,
        netAnalystHoursSaved: Number(
          (prev.pilotMetrics.netAnalystHoursSaved + result.estimatedHoursSaved).toFixed(1)
        ),
      },
    }));
  };

  const updateApprovalStatus = (
    id: string,
    status: ApprovalAsset['status'],
    note: string,
    actor = 'Marketing Lead'
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    setState((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              decisionHistory: [
                {
                  timestamp,
                  actor,
                  action: status,
                  note: note || `Marked as ${status}`,
                },
                ...a.decisionHistory,
              ],
            }
          : a
      ),
    }));
  };

  const updateApprovalContent = (id: string, updated: Partial<ApprovalAsset>) => {
    setState((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) => (a.id === id ? { ...a, ...updated } : a)),
    }));
  };

  const assignSignalOwner = (signalId: string, assignee: string) => {
    setState((prev) => ({
      ...prev,
      signals: prev.signals.map((s) =>
        s.id === signalId ? { ...s, assignee, status: 'Assigned' } : s
      ),
    }));
  };

  const addCustomSignal = (signal: Omit<SignalItem, 'id' | 'code' | 'detectedAt'>) => {
    const nextNum = 105 + state.signals.length;
    const newItem: SignalItem = {
      ...signal,
      id: `sig-${nextNum}`,
      code: `Signal #${nextNum}`,
      detectedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    };
    setState((prev) => ({
      ...prev,
      signals: [newItem, ...prev.signals],
    }));
  };

  const addConsultantMessage = (msg: WorkspaceState['consultantHistory'][number]) => {
    setState((prev) => ({
      ...prev,
      consultantHistory: [...prev.consultantHistory, msg],
    }));
  };

  const switchWorkspace = (name: string) => {
    setState((prev) => ({
      ...prev,
      activeWorkspaceName: name,
      companyContext: {
        ...prev.companyContext,
        companyName: name,
      },
    }));
  };

  const exportWorkspaceJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `markeguard-workspace-${state.activeWorkspaceName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetDemoData = () => {
    setState(INITIAL_WORKSPACE_STATE);
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(INITIAL_WORKSPACE_STATE));
    } catch {
      // Ignore
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        activePage,
        setActivePage,
        activeSubTab,
        setActiveSubTab,
        selectedSignalId,
        setSelectedSignalId,
        executionMode,
        apiTier: tier,
        byokKey,
        updateByokKey,
        isSettingsOpen,
        setIsSettingsOpen,
        isConsultantOpen,
        setIsConsultantOpen,
        updateCompanyContext,
        updateSimulatorInputs,
        recordPipelineRun,
        updateApprovalStatus,
        updateApprovalContent,
        assignSignalOwner,
        addCustomSignal,
        addConsultantMessage,
        switchWorkspace,
        exportWorkspaceJson,
        resetDemoData,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return ctx;
}
