/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Project,
  ActiveTab,
  EditorSection,
  CanvasElement,
  CloudCollection,
  DataSourceMode,
} from './types';
import { defaultProjects, initialCollections } from './data/defaultProjects';
import {
  api,
  loadLocalProjectsRaw,
  loadLocalProjectsWithFallback,
  saveLocalProjects,
  isMigrationDone,
  markMigrationDone,
} from './lib/api';
import { NovaCanvasBackground } from './components/canvas/NovaCanvasBackground';
import { StudioHeader } from './components/layout/StudioHeader';
import { HomePage } from './components/home/HomePage';
import { VisualBuilder } from './components/editor/VisualBuilder';
import { CloudDatabaseManager } from './components/database/CloudDatabaseManager';
import { VersionControlDeployModal } from './components/deploy/VersionControlDeployModal';
import { ControlPanel } from './components/dashboard/ControlPanel';
import { BiometricVaultModal } from './components/security/BiometricVaultModal';
import { NewProjectModal } from './components/common/NewProjectModal';
import { PublishedPreviewPage } from './components/preview/PublishedPreviewPage';
import { Footer } from './components/layout/Footer';
import { Loader2 } from 'lucide-react';

function getPublishedSlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/p\/([a-zA-Z0-9-]+)\/?$/);
  return match ? match[1] : null;
}

export default function App() {
  // SPA route tracking for real in-app published previews (/p/<slug>)
  const [previewSlug, setPreviewSlug] = useState<string | null>(() =>
    getPublishedSlugFromPath(window.location.pathname)
  );

  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dataSourceMode, setDataSourceMode] = useState<DataSourceMode>('server');

  // Navigation
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [editorSection, setEditorSection] = useState<EditorSection>('canvas');

  // Save status in VisualBuilder
  const [saveState, setSaveState] = useState<'idle' | 'dirty' | 'saving' | 'saved' | 'error'>(
    'idle'
  );
  const lastSavedJsonRef = useRef<string>('');

  // Server-backed search state in ControlPanel
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // Modals
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [isBiometricUnlocked, setIsBiometricUnlocked] = useState(false);
  const [e2eEncrypted, setE2eEncrypted] = useState(false);
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [biometricPromptTitle, setBiometricPromptTitle] = useState(
    'Bóveda de seguridad (Vista Demo)'
  );
  const [biometricPendingCallback, setBiometricPendingCallback] = useState<(() => void) | null>(
    null
  );

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setPreviewSlug(getPublishedSlugFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToPreview = useCallback((slug: string) => {
    const path = `/p/${slug}`;
    window.history.pushState({}, '', path);
    setPreviewSlug(slug);
  }, []);

  const navigateBackToStudio = useCallback(() => {
    window.history.pushState({}, '', '/');
    setPreviewSlug(null);
  }, []);

  const applyServerProject = useCallback((updated: Project) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      const next = exists
        ? prev.map((p) => (p.id === updated.id ? updated : p))
        : [updated, ...prev];
      saveLocalProjects(next);
      return next;
    });
    lastSavedJsonRef.current = JSON.stringify(updated.elements);
  }, []);

  // Load initial state from Server API; fallback to localStorage if server unavailable
  const loadFromServer = useCallback(async () => {
    setIsLoading(true);
    try {
      await api.health();
      let listRes = await api.listProjects();

      // One-time non-duplicating migration of prior localStorage projects into server
      if (!isMigrationDone()) {
        const localRaw = loadLocalProjectsRaw();
        if (localRaw.length > 0) {
          const imported = await api.importProjects(localRaw);
          if (imported.importedCount > 0 || imported.projects.length > 0) {
            listRes = { projects: imported.projects, total: imported.projects.length };
          }
        }
        markMigrationDone();
      }

      const finalProjects = listRes.projects.length > 0 ? listRes.projects : defaultProjects;
      setProjects(finalProjects);
      setFilteredProjects(finalProjects);
      setDataSourceMode('server');
      saveLocalProjects(finalProjects);

      setActiveProjectId((prevId) => {
        if (prevId && finalProjects.some((p) => p.id === prevId)) return prevId;
        return finalProjects[0]?.id || 'proj-1';
      });
    } catch {
      const localProjects = loadLocalProjectsWithFallback();
      setProjects(localProjects);
      setFilteredProjects(localProjects);
      setDataSourceMode('local-fallback');
      setActiveProjectId((prevId) => {
        if (prevId && localProjects.some((p) => p.id === prevId)) return prevId;
        return localProjects[0]?.id || 'proj-1';
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!previewSlug) {
      void loadFromServer();
    }
  }, [loadFromServer, previewSlug]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0] || defaultProjects[0];

  // Keep search results updated via REST API (?q=...) or local fallback
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setFilteredProjects(projects);
      setIsSearching(false);
      return;
    }

    if (dataSourceMode !== 'server') {
      const q = trimmed.toLowerCase();
      setFilteredProjects(
        projects.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            (p.publishedSlug && p.publishedSlug.toLowerCase().includes(q))
        )
      );
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    const timer = window.setTimeout(() => {
      api
        .listProjects(trimmed)
        .then((res) => {
          if (!cancelled) setFilteredProjects(res.projects);
        })
        .catch(() => {
          if (!cancelled) {
            const q = trimmed.toLowerCase();
            setFilteredProjects(
              projects.filter(
                (p) =>
                  p.name.toLowerCase().includes(q) ||
                  p.description.toLowerCase().includes(q)
              )
            );
          }
        })
        .finally(() => {
          if (!cancelled) setIsSearching(false);
        });
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, projects, dataSourceMode]);

  // Reset save baseline when switching active project
  useEffect(() => {
    if (activeProject) {
      lastSavedJsonRef.current = JSON.stringify(activeProject.elements);
      setSaveState('idle');
    }
  }, [activeProjectId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Local editing updater for VisualBuilder
  const handleUpdateActiveProject: React.Dispatch<React.SetStateAction<Project>> = useCallback(
    (valueOrUpdater) => {
      setProjects((prevProjects) => {
        const current = prevProjects.find((p) => p.id === activeProjectId) || prevProjects[0];
        if (!current) return prevProjects;
        const updated =
          typeof valueOrUpdater === 'function' ? valueOrUpdater(current) : valueOrUpdater;
        const next = prevProjects.map((p) => (p.id === current.id ? updated : p));
        saveLocalProjects(next);
        if (JSON.stringify(updated.elements) !== lastSavedJsonRef.current) {
          setSaveState('dirty');
        }
        return next;
      });
    },
    [activeProjectId]
  );

  // Explicit save to Server API (single source of truth for versionNumber)
  const handleSaveActiveProject = useCallback(async () => {
    if (!activeProject) return;
    setSaveState('saving');
    if (dataSourceMode === 'server') {
      try {
        const res = await api.updateProject(activeProject.id, {
          name: activeProject.name,
          description: activeProject.description,
          subdomain: activeProject.subdomain,
          elements: activeProject.elements,
          versionMessage: 'Cambios guardados desde el editor',
        });
        applyServerProject(res.project);
        setSaveState('saved');
        window.setTimeout(() => setSaveState('idle'), 2500);
      } catch {
        setSaveState('error');
      }
      return;
    }

    // Local fallback save keeps consistent version increment
    const now = new Date().toISOString();
    const nextVer = (activeProject.versionNumber || 1) + 1;
    const localUpdated: Project = {
      ...activeProject,
      versionNumber: nextVer,
      updatedAt: now,
      versions: [
        {
          id: `ver-${Date.now()}`,
          versionNumber: nextVer,
          versionTag: `v${nextVer}`,
          message: 'Guardado local (sin servidor)',
          timestamp: now,
          author: 'Modo local',
          action: 'save',
          elementsSnapshot: JSON.parse(JSON.stringify(activeProject.elements)),
        },
        ...activeProject.versions,
      ],
    };
    applyServerProject(localUpdated);
    setSaveState('saved');
    window.setTimeout(() => setSaveState('idle'), 2500);
  }, [activeProject, dataSourceMode, applyServerProject]);

  // Real Project Creation via NewProjectModal
  const handleCreateProject = useCallback(
    async (data: { name: string; description: string; subdomain?: string }) => {
      if (dataSourceMode === 'server') {
        const res = await api.createProject({
          name: data.name,
          description: data.description,
          subdomain: data.subdomain,
        });
        applyServerProject(res.project);
        setActiveProjectId(res.project.id);
        setSearchQuery('');
        setActiveTab('editor');
        setEditorSection('canvas');
        return;
      }

      const now = new Date().toISOString();
      const newId = `proj-local-${Date.now()}`;
      const baseElements = JSON.parse(JSON.stringify(defaultProjects[0].elements.slice(0, 3)));
      const slug =
        data.subdomain ||
        data.name
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '') ||
        `sitio-${Date.now().toString(36)}`;
      const localProj: Project = {
        id: newId,
        name: data.name,
        description: data.description,
        subdomain: slug,
        createdAt: now,
        updatedAt: now,
        versionNumber: 1,
        status: 'draft',
        publishedSlug: null,
        publishedAt: null,
        elements: baseElements,
        collections: JSON.parse(JSON.stringify(initialCollections)),
        versions: [
          {
            id: `ver-${Date.now()}`,
            versionNumber: 1,
            versionTag: 'v1',
            message: 'Creación local (sin servidor)',
            timestamp: now,
            author: 'Modo local',
            action: 'create',
            elementsSnapshot: baseElements,
          },
        ],
        deployedUrl: null,
        collaborators: [],
      };
      setProjects((prev) => {
        const next = [localProj, ...prev];
        saveLocalProjects(next);
        return next;
      });
      setActiveProjectId(newId);
      setSearchQuery('');
      setActiveTab('editor');
      setEditorSection('canvas');
    },
    [dataSourceMode, applyServerProject]
  );

  const handleDeleteProject = useCallback(
    async (id: string) => {
      if (dataSourceMode === 'server') {
        await api.deleteProject(id);
      }
      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== id);
        saveLocalProjects(next);
        if (activeProjectId === id && next[0]) {
          setActiveProjectId(next[0].id);
        }
        return next;
      });
    },
    [dataSourceMode, activeProjectId]
  );

  // Per-project Collection CRUD handlers
  const handleCreateCollection = useCallback(
    async (payload: Omit<CloudCollection, 'id'>): Promise<CloudCollection> => {
      if (dataSourceMode === 'server') {
        const res = await api.createCollection(activeProject.id, payload);
        applyServerProject(res.project);
        return res.collection;
      }

      const created: CloudCollection = {
        ...payload,
        id: `col-${Date.now()}`,
        isEncrypted: false,
      };
      const nextVer = (activeProject.versionNumber || 1) + 1;
      const now = new Date().toISOString();
      const updated: Project = {
        ...activeProject,
        versionNumber: nextVer,
        updatedAt: now,
        collections: [...activeProject.collections, created],
      };
      applyServerProject(updated);
      return created;
    },
    [activeProject, dataSourceMode, applyServerProject]
  );

  const handleUpdateCollection = useCallback(
    async (
      collectionId: string,
      payload: Partial<Omit<CloudCollection, 'id'>>
    ): Promise<CloudCollection> => {
      if (dataSourceMode === 'server') {
        const res = await api.updateCollection(activeProject.id, collectionId, payload);
        applyServerProject(res.project);
        return res.collection;
      }

      const updatedCols = activeProject.collections.map((c) =>
        c.id === collectionId ? { ...c, ...payload } : c
      );
      const updatedCol = updatedCols.find((c) => c.id === collectionId)!;
      const nextVer = (activeProject.versionNumber || 1) + 1;
      const updated: Project = {
        ...activeProject,
        versionNumber: nextVer,
        updatedAt: new Date().toISOString(),
        collections: updatedCols,
      };
      applyServerProject(updated);
      return updatedCol;
    },
    [activeProject, dataSourceMode, applyServerProject]
  );

  const handleDeleteCollection = useCallback(
    async (collectionId: string) => {
      if (dataSourceMode === 'server') {
        const res = await api.deleteCollection(activeProject.id, collectionId);
        applyServerProject(res.project);
        return;
      }

      const updated: Project = {
        ...activeProject,
        versionNumber: (activeProject.versionNumber || 1) + 1,
        updatedAt: new Date().toISOString(),
        collections: activeProject.collections.filter((c) => c.id !== collectionId),
      };
      applyServerProject(updated);
    },
    [activeProject, dataSourceMode, applyServerProject]
  );

  const handleFormSubmitToCollection = useCallback(
    async (collectionId: string, record: Record<string, unknown>) => {
      const target =
        activeProject.collections.find((c) => c.id === collectionId) ||
        activeProject.collections[0];
      if (!target) {
        throw new Error('Crea primero una colección para recibir los datos del formulario.');
      }
      await handleUpdateCollection(target.id, {
        records: [{ id: `rec-${Date.now()}`, ...record }, ...target.records],
      });
    },
    [activeProject, handleUpdateCollection]
  );

  // Publishing & version snapshots
  const handlePublish = useCallback(
    async (slug?: string) => {
      if (dataSourceMode !== 'server') {
        throw new Error('No se puede publicar sin conexión al servidor.');
      }
      // Save current canvas edits first if dirty so published snapshot matches what user sees
      if (saveState === 'dirty') {
        await api.updateProject(activeProject.id, {
          elements: activeProject.elements,
          versionMessage: 'Guardado automático previo a publicar',
        });
      }
      const res = await api.publishProject(activeProject.id, slug);
      applyServerProject(res.project);
      setSaveState('idle');
    },
    [activeProject, dataSourceMode, saveState, applyServerProject]
  );

  const handleUnpublish = useCallback(async () => {
    if (dataSourceMode !== 'server') {
      throw new Error('No se puede despublicar sin conexión al servidor.');
    }
    const res = await api.unpublishProject(activeProject.id);
    applyServerProject(res.project);
  }, [activeProject, dataSourceMode, applyServerProject]);

  const handleSaveSnapshot = useCallback(
    async (message: string) => {
      if (dataSourceMode === 'server') {
        const res = await api.updateProject(activeProject.id, {
          elements: activeProject.elements,
          versionMessage: message,
        });
        applyServerProject(res.project);
        setSaveState('saved');
        window.setTimeout(() => setSaveState('idle'), 2000);
        return;
      }

      const nextVer = (activeProject.versionNumber || 1) + 1;
      const now = new Date().toISOString();
      const updated: Project = {
        ...activeProject,
        versionNumber: nextVer,
        updatedAt: now,
        versions: [
          {
            id: `ver-${Date.now()}`,
            versionNumber: nextVer,
            versionTag: `v${nextVer}`,
            message,
            timestamp: now,
            author: 'Modo local',
            action: 'save',
            elementsSnapshot: JSON.parse(JSON.stringify(activeProject.elements)),
          },
          ...activeProject.versions,
        ],
      };
      applyServerProject(updated);
    },
    [activeProject, dataSourceMode, applyServerProject]
  );

  const handleRestoreSnapshot = useCallback(
    async (elementsSnapshot: CanvasElement[], versionTag: string) => {
      const cloned = JSON.parse(JSON.stringify(elementsSnapshot)) as CanvasElement[];
      if (dataSourceMode === 'server') {
        const res = await api.updateProject(activeProject.id, {
          elements: cloned,
          versionMessage: `Restaurada versión ${versionTag}`,
          action: 'restore',
        });
        applyServerProject(res.project);
        setActiveTab('editor');
        setEditorSection('canvas');
        return;
      }

      const nextVer = (activeProject.versionNumber || 1) + 1;
      const now = new Date().toISOString();
      const updated: Project = {
        ...activeProject,
        versionNumber: nextVer,
        updatedAt: now,
        elements: cloned,
        versions: [
          {
            id: `ver-${Date.now()}`,
            versionNumber: nextVer,
            versionTag: `v${nextVer}`,
            message: `Restaurada versión ${versionTag}`,
            timestamp: now,
            author: 'Modo local',
            action: 'restore',
            elementsSnapshot: cloned,
          },
          ...activeProject.versions,
        ],
      };
      applyServerProject(updated);
      setActiveTab('editor');
      setEditorSection('canvas');
    },
    [activeProject, dataSourceMode, applyServerProject]
  );

  const handleRequestBiometrics = (actionDesc: string, onSuccessCallback?: () => void) => {
    setBiometricPromptTitle(actionDesc);
    setBiometricPendingCallback(() => onSuccessCallback || null);
    setIsBiometricModalOpen(true);
  };

  const handleBiometricSuccess = () => {
    setIsBiometricUnlocked(true);
    if (biometricPendingCallback) {
      biometricPendingCallback();
      setBiometricPendingCallback(null);
    }
  };

  const handleSelectProject = (proj: Project) => {
    setActiveProjectId(proj.id);
    setActiveTab('editor');
  };

  const handleSelectEditorSection = (section: EditorSection) => {
    setEditorSection(section);
    setActiveTab('editor');
  };

  // Dedicated read-only route: /p/<slug>
  if (previewSlug) {
    return (
      <PublishedPreviewPage
        slug={previewSlug}
        onBackToStudio={navigateBackToStudio}
      />
    );
  }

  // Clear Spanish loading screen while connecting to the server engine
  if (isLoading || !activeProject) {
    return (
      <div className="min-h-screen w-full bg-[#05070f] text-slate-100 flex flex-col items-center justify-center gap-4 p-6 text-center">
        <Loader2 className="w-9 h-9 text-[#00f5d4] animate-spin" />
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-white">
            Cargando NovaCell Studio...
          </h1>
          <p className="text-xs text-slate-400">
            Conectando con el almacenamiento del servidor de esta aplicación.
          </p>
        </div>
      </div>
    );
  }

  const activeCollectionCount = activeProject.collections.length;
  const activeRecordCount = activeProject.collections.reduce(
    (sum, c) => sum + (c.records?.length || 0),
    0
  );

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col bg-[#05070f] text-slate-100">
      <NovaCanvasBackground />

      <StudioHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        editorSection={editorSection}
        onSelectEditorSection={handleSelectEditorSection}
        onOpenDeploy={() => setActiveTab('versions')}
        onOpenBiometrics={() => {
          setBiometricPromptTitle('Bóveda de seguridad (Vista Demo)');
          setIsBiometricModalOpen(true);
        }}
        isBiometricUnlocked={isBiometricUnlocked}
        dataSourceMode={dataSourceMode}
        onRetryServer={() => void loadFromServer()}
      />

      <main className="flex-1 min-h-0 overflow-hidden relative z-10">
        {activeTab === 'home' && (
          <HomePage
            activeProject={activeProject}
            projectCount={projects.length}
            collectionCount={activeCollectionCount}
            recordCount={activeRecordCount}
            dataSourceMode={dataSourceMode}
            onNavigate={setActiveTab}
            onOpenBiometrics={() => {
              setBiometricPromptTitle('Bóveda de seguridad (Vista Demo)');
              setIsBiometricModalOpen(true);
            }}
            onCreateNewProject={() => setIsNewProjectOpen(true)}
            onOpenPreview={navigateToPreview}
          />
        )}

        {activeTab === 'editor' && (
          <VisualBuilder
            project={activeProject}
            setProject={handleUpdateActiveProject}
            collections={activeProject.collections}
            onFormSubmitToCollection={handleFormSubmitToCollection}
            onSaveProject={handleSaveActiveProject}
            saveState={saveState}
            onRequestBiometrics={handleRequestBiometrics}
            isBiometricUnlocked={isBiometricUnlocked}
            activeSection={editorSection}
            onChangeSection={setEditorSection}
            onGoHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'database' && (
          <CloudDatabaseManager
            projectName={activeProject.name}
            collections={activeProject.collections}
            dataSourceMode={dataSourceMode}
            onCreateCollection={handleCreateCollection}
            onUpdateCollection={handleUpdateCollection}
            onDeleteCollection={handleDeleteCollection}
          />
        )}

        {activeTab === 'versions' && (
          <VersionControlDeployModal
            project={activeProject}
            dataSourceMode={dataSourceMode}
            onPublish={handlePublish}
            onUnpublish={handleUnpublish}
            onSaveSnapshot={handleSaveSnapshot}
            onRestoreSnapshot={handleRestoreSnapshot}
            onOpenPreview={navigateToPreview}
          />
        )}

        {activeTab === 'dashboard' && (
          <ControlPanel
            projects={projects}
            activeProject={activeProject}
            dataSourceMode={dataSourceMode}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            filteredProjects={filteredProjects}
            isSearching={isSearching}
            onSelectProject={handleSelectProject}
            onCreateNewProject={() => setIsNewProjectOpen(true)}
            onDeleteProject={handleDeleteProject}
            onOpenPreview={navigateToPreview}
          />
        )}
      </main>

      <Footer />

      <NewProjectModal
        isOpen={isNewProjectOpen}
        onClose={() => setIsNewProjectOpen(false)}
        onSubmit={handleCreateProject}
      />

      <BiometricVaultModal
        isOpen={isBiometricModalOpen}
        onClose={() => setIsBiometricModalOpen(false)}
        onSuccess={handleBiometricSuccess}
        actionTitle={biometricPromptTitle}
        isUnlocked={isBiometricUnlocked}
        setIsUnlocked={setIsBiometricUnlocked}
        e2eEncrypted={e2eEncrypted}
        setE2eEncrypted={setE2eEncrypted}
      />
    </div>
  );
}
