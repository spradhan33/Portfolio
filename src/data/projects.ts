export type ProjectPreviewId =
  | 'skin-disease'
  | 'ai-interviewer'
  | 'study-hub'
  | 'simple-langchain'
  | 'nlp-studio'
  | 'toxic-comment'
  | 'sentiment-rnn'
  | 'churn-prediction'

export interface Project {
  id: string
  number: string
  title: string
  subtitle: string
  description: string
  techStack: string[]
  repoUrl: string
  liveUrl?: string
  annotation: string
  previewId: ProjectPreviewId
  featured?: boolean
}

export const WORK_CONTENT = {
  eyebrow: 'Selected Work',
  introduction:
    'Practical AI/ML systems, deep learning experiments, and software projects built while learning by doing.',
  githubProfileUrl: 'https://github.com/spradhan33',
} as const

export const PROJECTS: Project[] = [
  {
    id: 'skin-disease-classification',
    number: '01',
    title: 'Skin Disease Classification',
    subtitle: 'Final-year AI/ML project',
    description:
      'A Flask web application powered by TensorFlow and EfficientNetB0 transfer learning that classifies 7 skin disease categories from 224×224 dermoscopic images, returning the predicted class, confidence score, and structured overview info covering description, symptoms, treatment, and prevention.',
    techStack: [
      'Python',
      'TensorFlow',
      'Keras',
      'EfficientNetB0',
      'Flask',
      'OpenCV',
      'NumPy',
    ],
    repoUrl: 'https://github.com/spradhan33/Skin-Disease-Classification',
    annotation: 'Final-year project',
    previewId: 'skin-disease',
    featured: true,
  },
  {
    id: 'ai-interviewer',
    number: '02',
    title: 'AI Interviewer',
    subtitle: 'AI-powered application',
    description:
      'An LLM-driven interview workflow built with LangGraph, LangChain, Groq (LLaMA 3.3), and Streamlit. It parses uploaded PDF résumés, extracts technical skills, conducts a 10-question interview tailored to your stack, scores answers, and generates a structured feedback report.',
    techStack: [
      'Python',
      'LangGraph',
      'LangChain',
      'Groq',
      'Streamlit',
      'PyPDF',
    ],
    repoUrl: 'https://github.com/spradhan33/Ai_interviwer',
    annotation: 'Stateful LLM graph',
    previewId: 'ai-interviewer',
    featured: true,
  },
  {
    id: 'subhas-study-hub',
    number: '03',
    title: "Subha's Study Hub",
    subtitle: 'Placement preparation Progressive Web App',
    description:
      'A personal installable study workspace built with Next.js, React, TypeScript, Tailwind CSS, and Supabase. Organises a 75-day preparation roadmap, daily task workspace, LeetCode and revision tracker, progress matrix, and built-in Pomodoro/stopwatch timer.',
    techStack: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Supabase',
    ],
    repoUrl: 'https://github.com/spradhan33/subhas-study-hub',
    liveUrl: 'https://subhas-study-hub.vercel.app',
    annotation: 'Deployed PWA',
    previewId: 'study-hub',
  },
  {
    id: 'simple-langchain',
    number: '04',
    title: 'Simple LangChain',
    subtitle: 'Restaurant name & menu generator',
    description:
      'A clean, modular Streamlit application exploring LangChain prompt templates and LLM chaining with Google Gemini. Selecting a cuisine generates a creative restaurant name paired with five popular dishes for that cuisine.',
    techStack: ['Python', 'LangChain', 'Google Gemini', 'Streamlit'],
    repoUrl: 'https://github.com/spradhan33/Simple_Langchain',
    annotation: 'Prompt chaining',
    previewId: 'simple-langchain',
  },
  {
    id: 'nlp-project',
    number: '05',
    title: 'NLP Preprocessing Studio',
    subtitle: 'Interactive text pipeline explorer',
    description:
      'A Streamlit app for observing core NLP preprocessing step by step on custom text: sentence and word tokenization, cleaning, Porter and Lancaster stemming, POS-aware lemmatization, Bag of Words, TF-IDF scoring, and simple binary embeddings.',
    techStack: [
      'Python',
      'Streamlit',
      'NLTK',
      'spaCy',
      'Scikit-learn',
      'Pandas',
    ],
    repoUrl: 'https://github.com/spradhan33/NLP_Project',
    annotation: 'Text pipeline',
    previewId: 'nlp-studio',
  },
  {
    id: 'toxic-comment-analyzer',
    number: '06',
    title: 'Toxic Comment Analyzer',
    subtitle: 'LSTM-based moderation classifier',
    description:
      'A binary toxic comment detection model using an LSTM recurrent neural network trained on the Jigsaw dataset. Wrapped in a Streamlit interface for real-time testing, outputting a Toxic or Non-Toxic label alongside a probability score.',
    techStack: ['Python', 'TensorFlow', 'Keras', 'LSTM', 'Streamlit', 'NumPy'],
    repoUrl: 'https://github.com/spradhan33/Toxic_comment_analyzer',
    annotation: 'Sequence model',
    previewId: 'toxic-comment',
  },
  {
    id: 'sentiment-analysis-simple-rnn',
    number: '07',
    title: 'Sentiment Analysis — Simple RNN',
    subtitle: 'IMDB movie review classifier',
    description:
      'A Simple Recurrent Neural Network trained on the built-in Keras IMDB dataset to classify movie reviews. Introduces a confidence-based Neutral category alongside Positive and Negative predictions inside an interactive Streamlit web app.',
    techStack: [
      'Python',
      'TensorFlow',
      'Keras',
      'Simple RNN',
      'Streamlit',
      'NumPy',
    ],
    repoUrl: 'https://github.com/spradhan33/SentimentAnalysis_SimpleRnn',
    annotation: 'IMDB · RNN',
    previewId: 'sentiment-rnn',
  },
  {
    id: 'churn-prediction',
    number: '08',
    title: 'Customer Churn Prediction',
    subtitle: 'Tabular ANN classification project',
    description:
      'Predicts whether a customer is likely to churn using an Artificial Neural Network built with TensorFlow and Keras. Includes exploratory data analysis notebooks, feature scaling, categorical encoding, and a Streamlit prediction interface.',
    techStack: [
      'Python',
      'TensorFlow',
      'Keras',
      'Scikit-learn',
      'Pandas',
      'Streamlit',
    ],
    repoUrl: 'https://github.com/spradhan33/CHURN_PREDICTION',
    annotation: 'Tabular ANN',
    previewId: 'churn-prediction',
  },
]
