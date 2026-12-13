import { useCallback, useEffect, useState } from 'react';
import { AdminSpace } from './components/AdminSpace';
import { AssessmentCenter } from './components/AssessmentCenter';
import { AuthModal } from './components/AuthModal';
import { DiscoveryAndArchive } from './components/DiscoveryAndArchive';
import { GamesHub } from './components/GamesHub';
import { Footer, Header } from './components/HeaderFooter';
import { HomeView } from './components/HomeView';
import { LocalAiHub } from './components/LocalAiHub';
import { StudentSpace } from './components/StudentSpace';
import { TeacherSpace } from './components/TeacherSpace';
import { ALL_TOPICS, PDF_DOCUMENT_URL, getTopicGrade } from './data/curriculum';
import { DANANG_LANDMARKS, DIGITAL_MATERIALS } from './data/discoveryAndArchive';
import type { DigitalMaterial, GradeLevel, Landmark, Question, Topic, User } from './types/edu';
import {
  apiRequest,
  setAuthToken,
  type AppView,
  type AuthResult,
  type CurriculumResponse,
  type DiscoveryResponse,
  type StudentDashboardResponse,
} from './utils/api';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [topics, setTopics] = useState<Topic[]>(ALL_TOPICS);
  const [pdfUrl, setPdfUrl] = useState<string>(PDF_DOCUMENT_URL);
  const [landmarks, setLandmarks] = useState<Landmark[]>(DANANG_LANDMARKS);
  const [materials, setMaterials] = useState<DigitalMaterial[]>(DIGITAL_MATERIALS);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [dashboard, setDashboard] = useState<StudentDashboardResponse | null>(null);

  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(11);
  const [selectedTopicId, setSelectedTopicId] = useState<number>(1);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    ALL_TOPICS.find((t) => t.id === 1)?.lessons[0]?.id ?? null
  );

  const [aiTopicContext, setAiTopicContext] = useState<number | undefined>(undefined);
  const [aiPromptContext, setAiPromptContext] = useState<string | undefined>(undefined);

  const [publicSettings, setPublicSettings] = useState({
    footerContact: 'Sở Giáo dục và Đào tạo TP Đà Nẵng · Trường THPT Bắc Trà My',
    dataPolicy:
      'Mọi nội dung được số hoá theo Tài liệu Giáo dục địa phương thành phố Đà Nẵng cấp THPT (Lớp 10, Lớp 11 và Lớp 12).',
  });

  const loadQuestions = useCallback(async () => {
    try {
      const qData = await apiRequest<{ questions: Question[] }>('/api/questions');
      setQuestions(qData.questions);
    } catch {
      // ignore if offline
    }
  }, []);

  const loadPublicSettings = useCallback(async () => {
    try {
      const sData = await apiRequest<{ footerContact: string; dataPolicy: string }>(
        '/api/public-settings'
      );
      setPublicSettings(sData);
    } catch {
      // keep defaults
    }
  }, []);

  const refreshDashboard = useCallback(async () => {
    if (!user) {
      setDashboard(null);
      return;
    }
    try {
      const d = await apiRequest<StudentDashboardResponse>('/api/student/dashboard');
      setDashboard(d);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    apiRequest<CurriculumResponse>('/api/curriculum')
      .then((res) => {
        if (res.topics?.length) setTopics(res.topics);
        if (res.pdfUrl) setPdfUrl(res.pdfUrl);
      })
      .catch(() => {});

    apiRequest<DiscoveryResponse>('/api/discovery')
      .then((res) => {
        if (res.landmarks?.length) setLandmarks(res.landmarks);
        if (res.materials?.length) setMaterials(res.materials);
      })
      .catch(() => {});

    loadQuestions();
    loadPublicSettings();
  }, [loadQuestions, loadPublicSettings]);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  const handleAuthenticated = (res: AuthResult) => {
    setAuthToken(res.token);
    setUser(res.user);
    loadQuestions();
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setDashboard(null);
    loadQuestions();
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'lien-he') {
      document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (activeView !== 'home') {
      setActiveView('home');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectTopicFromAnywhere = (topicId: number) => {
    const topic = topics.find((t) => t.id === topicId);
    setSelectedGrade(topic?.grade ?? getTopicGrade(topicId));
    setSelectedTopicId(topicId);
    setSelectedLessonId(topic?.lessons[0]?.id ?? null);
    handleNavigate('student');
  };

  const handleSelectLesson = (topicId: number, lessonId: string) => {
    setSelectedGrade(getTopicGrade(topicId));
    setSelectedTopicId(topicId);
    setSelectedLessonId(lessonId);
  };

  const handleAskAiContext = (topicId: number, question: string) => {
    setAiTopicContext(topicId);
    setAiPromptContext(question);
    handleNavigate('ai');
  };

  return (
    <div className="min-h-screen flex flex-col edu-canvas text-slate-900">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onNavigateSection={handleNavigateSection}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex-1">
        {activeView === 'home' && (
          <HomeView
            topics={topics}
            pdfUrl={pdfUrl}
            selectedGrade={selectedGrade}
            onSelectGrade={setSelectedGrade}
            onSelectTopic={handleSelectTopicFromAnywhere}
            onNavigate={handleNavigate}
            onNavigateSection={handleNavigateSection}
          />
        )}

        {activeView === 'student' && (
          <StudentSpace
            topics={topics}
            pdfUrl={pdfUrl}
            user={user}
            selectedGrade={selectedGrade}
            onSelectGrade={setSelectedGrade}
            selectedTopicId={selectedTopicId}
            selectedLessonId={selectedLessonId}
            onSelectLesson={handleSelectLesson}
            onAskAiContext={handleAskAiContext}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthModalOpen(true)}
            dashboard={dashboard}
            onRefreshDashboard={refreshDashboard}
          />
        )}

        {activeView === 'games' && (
          <GamesHub
            questions={questions}
            user={user}
            onScoreSaved={refreshDashboard}
          />
        )}

        {activeView === 'assessment' && (
          <AssessmentCenter
            topics={topics}
            questions={questions}
            user={user}
            dashboard={dashboard}
            onRefreshDashboard={refreshDashboard}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {activeView === 'ai' && (
          <LocalAiHub
            topics={topics}
            user={user}
            initialTopicId={aiTopicContext}
            initialPrompt={aiPromptContext}
            onJumpToLesson={handleSelectTopicFromAnywhere}
          />
        )}

        {activeView === 'discovery' && (
          <DiscoveryAndArchive
            landmarks={landmarks}
            materials={materials}
            topics={topics}
            pdfUrl={pdfUrl}
            onJumpToTopic={handleSelectTopicFromAnywhere}
          />
        )}

        {activeView === 'teacher' && (
          <TeacherSpace
            topics={topics}
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onQuestionsChanged={loadQuestions}
          />
        )}

        {activeView === 'admin' && (
          <AdminSpace
            topics={topics}
            user={user}
            onAuthenticated={handleAuthenticated}
            onQuestionsChanged={loadQuestions}
            onSettingsChanged={loadPublicSettings}
          />
        )}
      </div>

      <Footer
        footerContact={publicSettings.footerContact}
        dataPolicy={publicSettings.dataPolicy}
        onNavigate={handleNavigate}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        onAuthenticated={handleAuthenticated}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
