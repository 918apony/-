import { useState, useEffect } from "react";
import LoginScreen from "./components/LoginScreen";
import DashboardScreen from "./components/DashboardScreen";
import ChatroomScreen from "./components/ChatroomScreen";

export default function App() {
  const [studentId, setStudentId] = useState<string>("");
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  // Read login storage state on boot
  useEffect(() => {
    const storedId = localStorage.getItem("classical_student_id");
    if (storedId) {
      setStudentId(storedId);
    }
  }, []);

  const handleLogin = (id: string) => {
    setStudentId(id);
    localStorage.setItem("classical_student_id", id);
  };

  const handleLogout = () => {
    setStudentId("");
    setSelectedLessonId(null);
    localStorage.removeItem("classical_student_id");
  };

  // ----------------------------------------------------
  // Simple Stateful screen Router
  // ----------------------------------------------------
  if (!studentId) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (selectedLessonId) {
    return (
      <ChatroomScreen
        studentId={studentId}
        lessonId={selectedLessonId}
        onBack={() => setSelectedLessonId(null)}
      />
    );
  }

  return (
    <DashboardScreen
      studentId={studentId}
      onLogout={handleLogout}
      onSelectLesson={(lessonId) => setSelectedLessonId(lessonId)}
    />
  );
}
