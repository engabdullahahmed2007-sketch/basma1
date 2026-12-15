import { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { Moon, Sun } from 'lucide-react';
import { AXES, LITERATURE_STORIES } from './data/basmaData';
import {
  DEFAULT_WEEKLY_TITLE,
  subscribeToAuth,
  subscribeToPublications,
  subscribeToWeeklyTitle,
} from './lib/firebase';
import { AxisId, LiteraryStory, UserDraft } from './types';
import { ActiveSection, Navbar } from './components/Navbar';
import { HeroMasthead } from './components/HeroMasthead';
import { LatestReleasesSection } from './components/LatestReleasesSection';
import { LiteratureSection } from './components/LiteratureSection';
import { StoryReaderView } from './components/StoryReaderView';
import { AxesDirectory } from './components/AxesDirectory';
import { SectionFeedView } from './components/SectionFeedView';
import { CharterView } from './components/CharterView';
import { ContributeStudio } from './components/ContributeStudio';
import { MyDraftsView } from './components/MyDraftsView';
import { DeveloperStudio } from './components/DeveloperStudio';
import { Footer } from './components/Footer';

const STORAGE_DRAFTS_KEY = 'basma_user_whatsapp_drafts';
const STORAGE_THEME_KEY = 'basma_theme_mode';

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() =>
    safeLoad<'light' | 'dark'>(STORAGE_THEME_KEY, 'light')
  );
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');
  const [selectedSectionAxis, setSelectedSectionAxis] =
    useState<AxisId>('photography');
  const [activeStory, setActiveStory] = useState<LiteraryStory | null>(null);
  const [contributeAxis, setContributeAxis] = useState<AxisId | undefined>(
    undefined
  );
  const [userDrafts, setUserDrafts] = useState<UserDraft[]>(() =>
    safeLoad<UserDraft[]>(STORAGE_DRAFTS_KEY, [])
  );

  // Memory-only developer passcode token (never stored in localStorage/sessionStorage)
  const [devToken, setDevToken] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudPublications, setCloudPublications] = useState<LiteraryStory[]>([]);
  const [weeklyTitle, setWeeklyTitle] = useState<string>(DEFAULT_WEEKLY_TITLE);
  const [readerOrigin, setReaderOrigin] = useState<ActiveSection>('section');

  useEffect(() => {
    const unsubscribeAuth = subscribeToAuth((user) => {
      setFirebaseUser(user);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    const unsubscribePubs = subscribeToPublications(
      (items) => {
        setCloudPublications(items);
      },
      (err) => {
        console.error('Publications stream notice:', err.message);
      }
    );
    return () => unsubscribePubs();
  }, []);

  useEffect(() => {
    const unsubscribeWeekly = subscribeToWeeklyTitle(
      (title) => {
        setWeeklyTitle(title);
      },
      (err) => {
        console.error('Weekly title stream notice:', err.message);
      }
    );
    return () => unsubscribeWeekly();
  }, []);

  useEffect(() => {
    try {
      window.localStorage.removeItem('basma_saved_article_ids');
      window.localStorage.removeItem('basma_article_reflections');
      window.localStorage.removeItem('basma_user_articles');
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(themeMode));
    } catch {
      // Ignore storage errors
    }
  }, [themeMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_DRAFTS_KEY,
        JSON.stringify(userDrafts)
      );
    } catch {
      // Ignore storage errors
    }
  }, [userDrafts]);

  const allStories = useMemo(
    () => [...cloudPublications, ...LITERATURE_STORIES],
    [cloudPublications]
  );

  const literatureStories = useMemo(
    () => allStories.filter((story) => story.axisId === 'literature-art'),
    [allStories]
  );

  const selectedAxisDef = useMemo(
    () => AXES.find((a) => a.id === selectedSectionAxis) ?? AXES[0],
    [selectedSectionAxis]
  );

  const selectedAxisStories = useMemo(
    () => allStories.filter((story) => story.axisId === selectedSectionAxis),
    [allStories, selectedSectionAxis]
  );

  const handleNavigate = (section: ActiveSection) => {
    setActiveStory(null);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (axisId: AxisId) => {
    setActiveStory(null);
    if (axisId === 'literature-art') {
      setActiveSection('literature');
    } else {
      setSelectedSectionAxis(axisId);
      setActiveSection('section');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenContribute = (axisId?: AxisId) => {
    setContributeAxis(axisId);
    handleNavigate('contribute');
  };

  const handleReadStory = (
    story: LiteraryStory,
    origin: ActiveSection = activeSection
  ) => {
    setReaderOrigin(origin);
    setActiveStory(story);
  };

  const handleSaveDraftForReview = (draft: UserDraft) => {
    setUserDrafts((prev) => [draft, ...prev]);
  };

  const handleDeleteDraft = (draftId: string) => {
    setUserDrafts((prev) => prev.filter((d) => d.id !== draftId));
  };

  const navActiveSection: ActiveSection = activeStory
    ? readerOrigin === 'home'
      ? 'home'
      : activeStory.axisId === 'literature-art'
        ? 'literature'
        : 'section'
    : activeSection;

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#191816] dark:bg-[#121212] dark:text-[#EFEAE0] transition-colors duration-200"
    >
      <Navbar
        activeSection={navActiveSection}
        onNavigate={handleNavigate}
        onOpenContribute={() => handleOpenContribute()}
        draftsCount={userDrafts.length}
      />

      {/* Non-sticky Editorial Lighting Switcher Bar */}
      <div className="bg-[#EFEAE0] dark:bg-[#191816] border-b border-[#DFD8CA] dark:border-white/10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2 flex items-center justify-between gap-4">
          <span className="text-[11px] sm:text-xs text-[#635C52] dark:text-[#A8A093] truncate">
            مجلة بصمة · منبر شبابي فلسطيني مستقل
          </span>

          <div
            role="group"
            aria-label="وضع الإضاءة"
            className="inline-flex items-center gap-1 p-0.5 bg-[#E3DDD0] dark:bg-[#24221F] rounded-sm shrink-0"
          >
            <button
              type="button"
              onClick={() => setThemeMode('light')}
              aria-pressed={themeMode === 'light'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                themeMode === 'light'
                  ? 'bg-[#FCFBF8] text-[#191816] font-semibold'
                  : 'text-[#575148] dark:text-[#A8A093] hover:text-[#191816] dark:hover:text-[#F5F2EB]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>نهاري</span>
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              aria-pressed={themeMode === 'dark'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                themeMode === 'dark'
                  ? 'bg-[#141414] text-[#F5F2EB] font-semibold'
                  : 'text-[#575148] dark:text-[#A8A093] hover:text-[#191816] dark:hover:text-[#F5F2EB]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>ليلي</span>
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1">
        {activeStory ? (
          <StoryReaderView
            story={activeStory}
            backLabel={
              readerOrigin === 'home' ? 'العودة إلى الرئيسية' : 'العودة إلى القسم'
            }
            onBack={() => {
              const storyAxis = activeStory.axisId;
              setActiveStory(null);
              if (readerOrigin === 'home') {
                setActiveSection('home');
              } else if (storyAxis === 'literature-art') {
                setActiveSection('literature');
              } else {
                setSelectedSectionAxis(storyAxis);
                setActiveSection('section');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeSection === 'home' ? (
          <>
            <HeroMasthead
              weeklyTitle={weeklyTitle}
              onOpenContribute={() => handleOpenContribute()}
              onNavigateToCharter={() => handleNavigate('charter')}
            />
            <LatestReleasesSection
              stories={allStories}
              onReadStory={(story) => handleReadStory(story, 'home')}
              onExploreAxes={() => handleNavigate('axes')}
            />
            <AxesDirectory
              allStories={allStories}
              onSelectSection={handleSelectSection}
              onOpenContribute={handleOpenContribute}
            />
            <CharterView
              onExploreAxis={handleSelectSection}
              onOpenContribute={handleOpenContribute}
            />
          </>
        ) : activeSection === 'literature' ? (
          <LiteratureSection
            stories={literatureStories}
            onReadStory={handleReadStory}
            onBackToAxes={() => handleNavigate('axes')}
            onOpenContributeLiterature={() =>
              handleOpenContribute('literature-art')
            }
          />
        ) : activeSection === 'axes' ? (
          <AxesDirectory
            allStories={allStories}
            onSelectSection={handleSelectSection}
            onOpenContribute={handleOpenContribute}
          />
        ) : activeSection === 'section' ? (
          <SectionFeedView
            axis={selectedAxisDef}
            stories={selectedAxisStories}
            onReadStory={handleReadStory}
            onBackToAxes={() => handleNavigate('axes')}
            onOpenContribute={handleOpenContribute}
          />
        ) : activeSection === 'charter' ? (
          <CharterView
            onExploreAxis={handleSelectSection}
            onOpenContribute={handleOpenContribute}
          />
        ) : activeSection === 'drafts' ? (
          <MyDraftsView
            drafts={userDrafts}
            onDeleteDraft={handleDeleteDraft}
            onOpenContribute={() => handleOpenContribute()}
          />
        ) : activeSection === 'developer' ? (
          <DeveloperStudio
            devToken={devToken}
            onSetDevToken={setDevToken}
            firebaseUser={firebaseUser}
            publications={cloudPublications}
            weeklyTitle={weeklyTitle}
            onReadPublication={handleReadStory}
          />
        ) : (
          <ContributeStudio
            initialAxisId={contributeAxis}
            onSaveDraftForReview={handleSaveDraftForReview}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
