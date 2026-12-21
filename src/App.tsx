import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ScrollPenProvider } from './components/ScrollWrite'
import { AboutSection } from './sections/AboutSection'
import { ContactSection } from './sections/ContactSection'
import { HeroSection } from './sections/HeroSection'
import { ProcessSection } from './sections/ProcessSection'
import { WorkSection } from './sections/WorkSection'

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <ScrollPenProvider>
        <main className="flex-1">
          <HeroSection />
          <AboutSection />
          <ProcessSection />
          <WorkSection />
          <ContactSection />
        </main>
      </ScrollPenProvider>

      <Footer />
    </div>
  )
}

export default App
