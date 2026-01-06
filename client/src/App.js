import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';

// Components
import Header from './components/Header';
import ChatPage from './pages/ChatPage';
import WellnessPage from './pages/WellnessPage';
import CrisisPage from './pages/CrisisPage';
import OnboardingPage from './pages/OnboardingPage';
import PrivacyPage from './pages/PrivacyPage';

// Context
import { useTheme } from './contexts/ThemeContext';

const AppContainer = styled.div`
  min-height: 100vh;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  transition: all 0.3s ease;
`;

const MainContent = styled(motion.main)`
  padding-top: 60px; /* Account for fixed header */
  min-height: calc(100vh - 60px);
`;

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 }
};

const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.4
};

function App() {
  const { theme } = useTheme();

  return (
    <AppContainer theme={theme}>
      <Header />
      <MainContent>
        <AnimatePresence mode="wait">
          <Routes>
            <Route 
              path="/" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <OnboardingPage />
                </motion.div>
              } 
            />
            <Route 
              path="/chat" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <ChatPage />
                </motion.div>
              } 
            />
            <Route 
              path="/wellness" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <WellnessPage />
                </motion.div>
              } 
            />
            <Route 
              path="/crisis" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <CrisisPage />
                </motion.div>
              } 
            />
            <Route 
              path="/privacy" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <PrivacyPage />
                </motion.div>
              } 
            />
          </Routes>
        </AnimatePresence>
      </MainContent>
    </AppContainer>
  );
}

export default App;
