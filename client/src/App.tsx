import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/contexts/i18n-context";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

// Pages
import Dashboard from "@/pages/dashboard";
import Agents from "@/pages/agents";
import Knowledge from "@/pages/knowledge";
import CreateAgent from "@/pages/create-agent";
import Settings from "@/pages/settings";
import AgentChat from "@/pages/agent-chat";
import DepartmentAgents from "@/pages/department-agents";
import Documentation from "@/pages/docs";
import ContentCreator from "@/pages/content-creator";
import AdOptimizer from "@/pages/ad-optimizer";
import LeadEvaluation from "@/pages/lead-evaluation";
import EmailAutomation from "@/pages/email-automation";
import EmailDrafts from "@/pages/email-drafts";
import SalesAnalytics from "@/pages/sales-analytics";
import SalesScript from "@/pages/sales-script";
import RevenueForecast from "@/pages/revenue-forecast";
import CompetitorAnalysis from "@/pages/competitor-analysis";
import MarketAnalysis from "@/pages/market-analysis";
import CampaignPlanner from "@/pages/campaign-planner";
import MarketingPerformance from "@/pages/marketing-performance";
import MeetingToDocs from "@/pages/meeting-to-docs";
import UIMockup from "@/pages/ui-mockup";
import FeedbackAnalysis from "@/pages/feedback-analysis";
import UseCaseCreator from "@/pages/use-case-creator";
import BusinessDocs from "@/pages/business-docs";
import TestCaseGenerator from "@/pages/test-case-generator";
import TestStrategy from "@/pages/test-strategy";
import AutomatedTesting from "@/pages/automated-testing";
import TestCoverage from "@/pages/test-coverage";
import BugAnalysis from "@/pages/bug-analysis";
import WireframeDesign from "@/pages/wireframe-design";
import UserBehavior from "@/pages/user-behavior";
import UXContent from "@/pages/ux-content";
import UIConsistency from "@/pages/ui-consistency";
import CVScreening from "@/pages/cv-screening";
import HRDocuments from "@/pages/hr-documents";
import HRAnalytics from "@/pages/hr-analytics";
import CompensationAnalysis from "@/pages/compensation-analysis";
import TrainingProgram from "@/pages/training-program";
import HRChatbot from "@/pages/hr-chatbot";
import DocumentAutomation from "@/pages/document-automation";
import TransactionClassification from "@/pages/transaction-classification";
import FinancialReports from "@/pages/financial-reports";
import CashFlowAnalysis from "@/pages/cash-flow-analysis";
import AccountingErrorCheck from "@/pages/accounting-error-check";
import FacilityManagement from "@/pages/facility-management";
import AdminDocuments from "@/pages/admin-documents";
import TaskReminders from "@/pages/task-reminders";
import ResourceUsage from "@/pages/resource-usage";
import AdminChatbot from "@/pages/admin-chatbot";
import NotFound from "@/pages/not-found";

function Router() {
  const [location] = useLocation();
  
  return (
    <div className="min-h-screen flex relative">
      {/* Invisible overlay to ensure clicks are captured */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      ></div>
      
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-6 bg-gray-50">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/agents" component={Agents} />
            <Route path="/knowledge" component={Knowledge} />
            <Route path="/create-agent" component={CreateAgent} />
            <Route path="/settings" component={Settings} />
            <Route path="/chat/:agentId" component={AgentChat} />
            <Route path="/docs" component={Documentation} />
            <Route path="/department/:id" component={DepartmentAgents} />
            <Route path="/content-creator" component={ContentCreator} />
            <Route path="/ad-optimizer" component={AdOptimizer} />
            <Route path="/lead-evaluation" component={LeadEvaluation} />
            <Route path="/email-automation" component={EmailAutomation} />
            <Route path="/email-drafts" component={EmailDrafts} />
            <Route path="/sales-analytics" component={SalesAnalytics} />
            <Route path="/sales-script" component={SalesScript} />
            <Route path="/revenue-forecast" component={RevenueForecast} />
            <Route path="/competitor-analysis" component={CompetitorAnalysis} />
            <Route path="/market-analysis" component={MarketAnalysis} />
            <Route path="/campaign-planner" component={CampaignPlanner} />
            <Route path="/marketing-performance" component={MarketingPerformance} />
            <Route path="/meeting-to-docs" component={MeetingToDocs} />
            <Route path="/ui-mockup" component={UIMockup} />
            <Route path="/feedback-analysis" component={FeedbackAnalysis} />
            <Route path="/use-case-creator" component={UseCaseCreator} />
            <Route path="/business-docs" component={BusinessDocs} />
            <Route path="/test-case-generator" component={TestCaseGenerator} />
            <Route path="/test-strategy" component={TestStrategy} />
            <Route path="/automated-testing" component={AutomatedTesting} />
            <Route path="/test-coverage" component={TestCoverage} />
            <Route path="/bug-analysis" component={BugAnalysis} />
            <Route path="/wireframe-design" component={WireframeDesign} />
            <Route path="/user-behavior" component={UserBehavior} />
            <Route path="/ux-content" component={UXContent} />
            <Route path="/ui-consistency" component={UIConsistency} />
            <Route path="/cv-screening" component={CVScreening} />
            <Route path="/hr-documents" component={HRDocuments} />
            <Route path="/hr-analytics" component={HRAnalytics} />
            <Route path="/compensation-analysis" component={CompensationAnalysis} />
            <Route path="/training-program" component={TrainingProgram} />
            <Route path="/hr-chatbot" component={HRChatbot} />
            <Route path="/document-automation" component={DocumentAutomation} />
            <Route path="/transaction-classification" component={TransactionClassification} />
            <Route path="/financial-reports" component={FinancialReports} />
            <Route path="/cash-flow-analysis" component={CashFlowAnalysis} />
            <Route path="/accounting-error-check" component={AccountingErrorCheck} />
            <Route path="/facility-management" component={FacilityManagement} />
            <Route path="/admin-documents" component={AdminDocuments} />
            <Route path="/task-reminders" component={TaskReminders} />
            <Route path="/resource-usage" component={ResourceUsage} />
            <Route path="/admin-chatbot" component={AdminChatbot} />
            <Route path="/:rest*" component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  // Prevent the context menu in production (Electron) mode
  useEffect(() => {
    // Check if we're running in Electron
    const isElectron = window.navigator.userAgent.toLowerCase().indexOf('electron/') > -1;
    
    if (isElectron) {
      const handleContextMenu = (e: MouseEvent) => {
        e.preventDefault();
      };
      
      window.addEventListener('contextmenu', handleContextMenu);
      
      return () => {
        window.removeEventListener('contextmenu', handleContextMenu);
      };
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <I18nProvider>
          <Router />
          <Toaster />
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
