import React, { useState } from 'react';
import { CommandProvider } from './context/CommandContext';
import { AuthProvider } from './context/AuthContext';
import { AppShell } from './layout/AppShell';
import { Home } from './pages/Home';
import { Forum } from './pages/Forum';
import { Blog } from './pages/Blog';
import { GitLibrary } from './pages/GitLibrary';
import { Code } from './pages/Code';
import { CreateBlog } from './pages/CreateBlog';
import { CreatePost } from './pages/CreatePost';
import { ForumPost } from './pages/ForumPost';
import { ForumThread } from './pages/ForumThread';
import { BlogPost } from './pages/BlogPost';
import { Settings } from './pages/Settings';
import { ScriptSchema } from './types';
import './styles/global.css';

export type ViewState = 'home' | 'forum' | 'blog' | 'git' | 'code' | 'create-blog' | 'create-forum-post' | 'forum-post' | 'blog-post' | 'forum-thread' | 'settings';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [selectedScript, setSelectedScript] = useState<ScriptSchema | null>(null);
  const [selectedForumPostId, setSelectedForumPostId] = useState<string | null>(null);
  const [selectedBlogPostId, setSelectedBlogPostId] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  React.useEffect(() => {
    const savedTheme = localStorage.getItem('devcore_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const savedCompact = localStorage.getItem('devcore_compact') === 'true';
    if (savedCompact) {
      document.documentElement.classList.add('compact-mode');
    }

    const savedFontSize = localStorage.getItem('devcore_font_size') || '14px';
    document.documentElement.style.setProperty('--font-size-base', savedFontSize);

    const savedAnimations = localStorage.getItem('devcore_animations') !== 'false';
    if (!savedAnimations) {
      document.documentElement.classList.add('disable-animations');
    }
  }, []);

  const handleSelectScript = (script: ScriptSchema) => {
    setSelectedScript(script);
    setCurrentView('code');
  };

  const navigateToForumPost = (id: string) => {
    setSelectedForumPostId(id);
    setCurrentView('forum-post');
  };

  const navigateToBlogPost = (id: string) => {
    setSelectedBlogPostId(id);
    setCurrentView('blog-post');
  };

  const navigateToForumThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setCurrentView('forum-thread');
  };

  const renderView = () => {
    switch (currentView) {
      case 'forum': return <Forum onCreateNew={() => setCurrentView('create-forum-post')} onViewPost={navigateToForumPost} />;
      case 'create-forum-post': return <CreatePost onSuccess={() => setCurrentView('forum')} onCancel={() => setCurrentView('forum')} />;
      case 'forum-post': return selectedForumPostId ? <ForumPost id={selectedForumPostId} onBack={() => setCurrentView('forum')} onContinueThread={navigateToForumThread} /> : <Forum onCreateNew={() => setCurrentView('create-forum-post')} onViewPost={navigateToForumPost} />;
      case 'forum-thread': return selectedThreadId && selectedForumPostId ? <ForumThread threadId={selectedThreadId} postId={selectedForumPostId} onBackToPost={() => setCurrentView('forum-post')} onContinueThread={navigateToForumThread} /> : <Forum onCreateNew={() => setCurrentView('create-forum-post')} onViewPost={navigateToForumPost} />;
      case 'blog': return <Blog onCreateNew={() => setCurrentView('create-blog')} onViewPost={navigateToBlogPost} />;
      case 'create-blog': return <CreateBlog onSuccess={() => setCurrentView('blog')} onCancel={() => setCurrentView('blog')} />;
      case 'blog-post': return selectedBlogPostId ? <BlogPost id={selectedBlogPostId} onBack={() => setCurrentView('blog')} /> : <Blog onCreateNew={() => setCurrentView('create-blog')} onViewPost={navigateToBlogPost} />;
      case 'git': return <GitLibrary onSelectScript={handleSelectScript} />;
      case 'code': return selectedScript ? <Code script={selectedScript} /> : <GitLibrary onSelectScript={handleSelectScript} />;
      case 'settings': return <Settings />;
      case 'home':
      default: return <Home onNavigateToGit={() => setCurrentView('git')} onNavigateToForumPost={navigateToForumPost} onNavigateToBlogPost={navigateToBlogPost} />;
    }
  };

  return (
    <AuthProvider>
      <CommandProvider>
        <AppShell currentView={currentView} onViewChange={setCurrentView}>
          {renderView()}
        </AppShell>
      </CommandProvider>
    </AuthProvider>
  );
};

export default App;
