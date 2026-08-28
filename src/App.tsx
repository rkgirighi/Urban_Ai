import React, { useEffect, useState, useCallback } from 'react';
import {
  CivicReport,
  CreateReportPayload,
  DashboardMetrics,
  TicketStatus,
} from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { ReportPage } from './pages/ReportPage';
import { ReportResultPage } from './pages/ReportResultPage';
import { MapPage } from './pages/MapPage';
import { DashboardPage } from './pages/DashboardPage';
import { TicketsPage } from './pages/TicketsPage';
import { TicketDetailPage } from './pages/TicketDetailPage';
import { EscalationsPage } from './pages/EscalationsPage';
import { SlaRulesPage } from './pages/SlaRulesPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { CitizenPortalPage } from './pages/CitizenPortalPage';
import { CheckCircle2, Loader2, ShieldAlert } from 'lucide-react';

function AppContent() {
  const { authFetch, role, user } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>('/');
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    total_reports: 0,
    verified_high_confidence: 0,
    review_required: 0,
    low_confidence_suspicious: 0,
    critical_risk_count: 0,
    high_risk_count: 0,
    moderate_risk_count: 0,
    low_risk_count: 0,
    department_breakdown: {},
    duplicate_count: 0,
  });
  const [activeReport, setActiveReport] = useState<CivicReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync with window.location.hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || '/';
      setCurrentPath(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Load Data with Auth Fetch
  const fetchData = useCallback(async () => {
    try {
      const [reportsRes, metricsRes] = await Promise.all([
        authFetch('/api/reports'),
        authFetch('/api/dashboard/metrics'),
      ]);

      if (reportsRes.ok) {
        const reportsData = await reportsRes.json();
        setReports(reportsData);
      }

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setMetrics(metricsData);
      }
    } catch (err) {
      console.warn('Backend API connection warning:', err);
    } finally {
      setIsLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle Submit Report
  const handleCreateReport = async (payload: CreateReportPayload): Promise<CivicReport> => {
    const res = await authFetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to submit civic report');
    }

    const newReport: CivicReport = await res.json();
    setReports((prev) => [newReport, ...prev]);
    setActiveReport(newReport);
    fetchData(); // refresh metrics in background
    return newReport;
  };

  // Handle Status Change
  const handleStatusChange = async (
    reportId: string,
    newStatus: TicketStatus,
    note?: string
  ) => {
    try {
      const res = await authFetch(`/api/tickets/${reportId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          note: note || `Status transitioned to ${newStatus} by field dispatch`,
          updated_by: user?.name || 'Authorized Municipal Officer',
        }),
      });

      if (res.ok) {
        const updated: CivicReport = await res.json();
        setReports((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r))
        );
        if (activeReport?.id === updated.id) {
          setActiveReport(updated);
        }
        showToast(`Ticket #${updated.ticket_id} updated to ${newStatus}`);
        fetchData();
      } else {
        const err = await res.json();
        showToast(`Error: ${err.error || 'Permission denied'}`);
      }
    } catch (err) {
      console.error('Failed to update ticket status:', err);
      showToast('Error updating status');
    }
  };

  // Handle Reset Demo Data
  const handleResetDemo = async () => {
    try {
      const res = await authFetch('/api/reset-demo', { method: 'POST' });
      if (res.ok) {
        await fetchData();
        showToast('Demo dataset reset to initial seed data');
      }
    } catch (err) {
      console.error('Reset error:', err);
    }
  };

  // Parse Sub-Routes
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex h-96 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <span className="text-xs font-bold text-slate-500">
              Loading UrbanPulse AI Pipeline...
            </span>
          </div>
        </div>
      );
    }

    // Citizen Portal Page
    if (currentPath === '/citizen-portal') {
      return (
        <CitizenPortalPage
          reports={reports}
          onNavigateReport={() => navigate('/report')}
          onSelectTicket={(rep) => {
            setActiveReport(rep);
            navigate(`/tickets/${rep.id}`);
          }}
        />
      );
    }

    // Escalation & Accountability Hub
    if (currentPath === '/escalations') {
      return (
        <EscalationsPage
          onSelectTicket={(ticketId) => {
            const match = reports.find((r) => r.id === ticketId || r.ticket_id === ticketId);
            if (match) setActiveReport(match);
            navigate(`/tickets/${ticketId}`);
          }}
          onRefreshData={fetchData}
        />
      );
    }

    // SLA Configurator & Demo Simulation
    if (currentPath === '/sla-rules') {
      return <SlaRulesPage reports={reports} onRefreshData={fetchData} />;
    }

    // System Audit Logs
    if (currentPath === '/audit-logs') {
      return <AuditLogsPage />;
    }

    if (currentPath === '/report') {
      return (
        <ReportPage
          onSubmitReport={handleCreateReport}
          onReportCompleted={(rep) => {
            setActiveReport(rep);
            navigate(`/report/result/${rep.id}`);
          }}
        />
      );
    }

    if (currentPath.startsWith('/report/result/')) {
      const id = currentPath.replace('/report/result/', '');
      const report =
        activeReport?.id === id || activeReport?.ticket_id === id
          ? activeReport
          : reports.find((r) => r.id === id || r.ticket_id === id) || reports[0];

      if (!report) {
        return (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500">Report not found.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
            >
              Back Home
            </button>
          </div>
        );
      }

      return (
        <ReportResultPage
          report={report}
          onNavigate={navigate}
          onSelectRelatedReport={(relId) => {
            const rel = reports.find((r) => r.id === relId || r.ticket_id === relId);
            if (rel) {
              setActiveReport(rel);
              navigate(`/report/result/${rel.id}`);
            }
          }}
          onStatusChange={handleStatusChange}
        />
      );
    }

    if (currentPath === '/map') {
      return (
        <MapPage
          reports={reports}
          selectedReportId={activeReport?.id}
          onSelectReport={(rep) => {
            setActiveReport(rep);
          }}
        />
      );
    }

    if (currentPath === '/dashboard') {
      return (
        <DashboardPage
          metrics={metrics}
          reports={reports}
          onSelectReport={(rep) => {
            setActiveReport(rep);
            navigate(`/tickets/${rep.id}`);
          }}
          onStatusChange={handleStatusChange}
          onRefresh={fetchData}
        />
      );
    }

    if (currentPath.startsWith('/tickets/')) {
      const id = currentPath.replace('/tickets/', '');
      const report = reports.find((r) => r.id === id || r.ticket_id === id) || reports[0];

      if (!report) {
        return (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500">Ticket not found.</p>
            <button
              onClick={() => navigate('/tickets')}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
            >
              Back to Tickets
            </button>
          </div>
        );
      }

      return (
        <TicketDetailPage
          report={report}
          onNavigate={navigate}
          onStatusChange={handleStatusChange}
        />
      );
    }

    if (currentPath === '/tickets') {
      return (
        <TicketsPage
          reports={reports}
          onSelectTicket={(rep) => {
            setActiveReport(rep);
            navigate(`/tickets/${rep.id}`);
          }}
          onNavigateReport={() => navigate('/report')}
        />
      );
    }

    // Default: Home Page
    return (
      <HomePage
        reports={reports}
        onNavigate={navigate}
        onSelectReport={(rep) => {
          setActiveReport(rep);
          navigate(`/report/result/${rep.id}`);
        }}
      />
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Navigation Bar */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onResetDemo={handleResetDemo}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-2xl animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800">URBANPULSE AI</span>
            <span>•</span>
            <span>Role-Based Municipal Governance & AI Escalation Engine</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Hackathon Production Build • Level 0–3 Escalation Hierarchy • Tamil Nadu Municipalities
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
