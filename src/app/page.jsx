'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import DraggableComponent from '@/components/DraggableComponent';
import FileUploadModal from '@/components/FileUploadModal';
import DocumentModal from '@/components/DocumentModal';
import SettingsModal from '@/components/SettingsModal';
import { uploadDocumentsService } from '@/lib/uploadDocumentsService';

export const WIDGET_GRID_DIM = { x: 3, y: 3 };
// Example dashboard components
const DashboardCard = ({ title, children }) => (
  //TEST ONLY
  <div>
    <h3 className="font-semibold mb-2">{title}</h3>
    {children}
  </div>
);

export default function Home() {
  const { data: session } = useSession();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [documentModalOpen, setDocumentModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <main className="relative min-h-screen bg-gray-100 p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-baseline gap-4">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="m-0 text-sm text-gray-600 underline hover:text-gray-800"
          >
            Settings
          </button>
          {/* DEPRECATED: document upload buttons — remove once Plaid widgets are live */}
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="m-0 text-sm text-gray-600 underline hover:text-gray-800"
          >
            Upload Documents
          </button>
          <button
            type="button"
            onClick={() => setDocumentModalOpen(true)}
            className="m-0 text-sm text-gray-600 underline hover:text-gray-800"
          >
            My Documents
          </button>
        </div>
        <div className="flex items-center gap-3">
          {session?.user?.image && (
            <img
              src={session.user.image}
              alt={session.user.name ?? "User"}
              className="w-8 h-8 rounded-full"
            />
          )}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
      
      <div className="relative" style={{ height: 'calc(100vh - 200px)' }}>
        {/* Example draggable components */}
        <DraggableComponent widgetId={"Statistics"} initialGridPosition={{ x: 0, y: 0 }}>
          <DashboardCard title="Statistics">
            <p>Sample statistics content</p>
          </DashboardCard>
        </DraggableComponent>

        <DraggableComponent widgetId={"Recent Activity"} initialGridPosition={{ x: 1, y: 0 }}>
          <DashboardCard title="Recent Activity">
            <p>Sample activity feed</p>
          </DashboardCard>
        </DraggableComponent>

        <DraggableComponent widgetId={"Performance"} initialGridPosition={{ x: 2, y: 0 }}>
          <DashboardCard title="Performance">
            <p>Sample performance metrics</p>
          </DashboardCard>
        </DraggableComponent>

        <DraggableComponent widgetId={"Tasks"} initialGridPosition={{ x: 0, y: 1 }}>
          <DashboardCard title="Tasks">
            <p>Sample task list</p>
          </DashboardCard>
        </DraggableComponent>
      </div>
      <FileUploadModal
        isOpen={uploadModalOpen}
        onCloseProp={() => setUploadModalOpen(false)}
        onUpload={uploadDocumentsService}
      />
      <DocumentModal
        isOpen={documentModalOpen}
        onCloseProp={() => setDocumentModalOpen(false)}
      />
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </main>
  );
}
