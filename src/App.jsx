import { useState } from 'react';
import Header from './components/Header';
import TabBar from './components/TabBar';
import ImageAnalyzer from './components/ImageAnalyzer';
import TextAnalyzer from './components/TextAnalyzer';
import ParticleBackground from './components/ParticleBackground';
import './index.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('image');

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <ParticleBackground />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Header />
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
        <main style={{ maxWidth: 800, margin: '0 auto', padding: '0 20px 60px' }}>
          {activeTab === 'image' ? <ImageAnalyzer /> : <TextAnalyzer />}
        </main>
      </div>
    </div>
  );
}
