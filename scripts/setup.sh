#!/bin/bash

echo "🔧 Setting up eCommerce Platform..."

# Install Node dependencies
echo "📦 Installing Node dependencies..."
cd backend/node-api
npm install
cd ../..

# Install Python dependencies
echo "🐍 Installing Python dependencies..."
cd backend/django-ml
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ../..

# Setup Flutter
echo "📱 Setting up Flutter..."
cd mobile-apps/flutter-app
flutter pub get
cd ../..

# Setup React Native
echo "⚛️ Setting up React Native..."
cd web-apps/react-native-panel
npm install
cd ../..

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start Docker: docker-compose up -d"
echo "2. Start Node API: cd backend/node-api && npm run dev"
echo "3. Open Kotlin app in Android Studio"
echo "4. Run Flutter: cd mobile-apps/flutter-app && flutter run"