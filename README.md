# LingoLift - Premium Vocabulary Builder

LingoLift is a React Native mobile application built with Expo, designed to help users master foreign languages through a personalized dictionary, interactive quizzes, and a multi-format book reader.

## 🚀 Key Features

- **Dashboard**: Track your progress with detailed statistics and a level-based learning system.
- **Placement Test**: Initial assessment to determine your CEFR level (A1-C2) and recommend tailored word packs.
- **Interactive Dictionary**: Manage your personal vocabulary, search, and categorize words by level and source.
- **Advanced Reader Mode**: Read books in various formats and tap any word to instantly translate and add it to your learning list.
  - Supported formats: `.pdf`, `.epub`, `.fb2`, `.txt`, `.html`, `.doc`.
- **Vocabulary Quiz**: Test your knowledge with a 4-option translation mode that adaptive stats for each word.
- **Premium Design**: Modern dark-themed interface with vibrant indigo and rose accents, smooth animations, and intuitive navigation.

## 🛠️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd PIK_Zalik
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npx expo start
   ```

4. **Run on your device**:
   - Install the **Expo Go** app on your iOS or Android device.
   - Scan the QR code displayed in your terminal.

## 📁 Project Structure

- `app/`: Routing and screen components (Expo Router).
- `components/`: UI components and theme wrappers.
- `constants/`: Theme colors, initial word packs, and configuration.
- `hooks/`: Custom state management (Words store, Placement test).
- `utils/`: Core logic for file parsing and text extraction.

## 🎓 Academic Context

This project was developed as part of the "Mobile Application Development" course.
- **Author**: Student
- **Topic**: React Native Word Learning Application
