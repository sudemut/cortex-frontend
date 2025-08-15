# Cortex Frontend Geliştirme Planı

## 🎯 Proje Özeti

Cortex API yönetim sistemi için modern, dark-themed dashboard frontend'i geliştirilecek. Görsellerdeki tasarımı birebir yansıtacak şekilde, aynı renk paleti ve sistem özellikleri kullanılarak oluşturulacak.

## 📋 Geliştirme Aşamaları

### 1. Aşama: Proje Kurulumu ✅
- [x] React + TypeScript + Vite projesi oluşturuldu
- [x] Tailwind CSS konfigürasyonu yapıldı
- [x] Temel dosya yapısı oluşturuldu
- [x] Routing sistemi kuruldu

### 2. Aşama: Temel Bileşenler ✅
- [x] Layout bileşeni (Sidebar + Header)
- [x] Sidebar navigasyonu
- [x] Header bileşeni
- [x] Temel CSS sınıfları tanımlandı

### 3. Aşama: Sayfa Bileşenleri ✅
- [x] Dashboard sayfası
- [x] API Keys sayfası
- [x] Usage Logs sayfası
- [x] Plan & Billing sayfası
- [x] Settings sayfası
- [x] Docs sayfası

### 4. Aşama: Backend Entegrasyonu 🔄
- [ ] API servisleri oluşturulacak
- [ ] State management (Zustand) kurulacak
- [ ] Authentication sistemi entegre edilecek
- [ ] Real-time data fetching implementasyonu

### 5. Aşama: Gelişmiş Özellikler 📋
- [ ] Form validasyonları (React Hook Form + Zod)
- [ ] Error handling ve loading states
- [ ] Toast notifications
- [ ] Responsive design optimizasyonu
- [ ] Dark/Light theme toggle

### 6. Aşama: Test ve Optimizasyon 📋
- [ ] Unit testler yazılacak
- [ ] E2E testler oluşturulacak
- [ ] Performance optimizasyonu
- [ ] Accessibility (a11y) iyileştirmeleri

## 🎨 Tasarım Özellikleri

### Renk Paleti
- **Ana Arka Plan**: `#111827` (gray-900)
- **Kart Arka Planı**: `#1F2937` (gray-800)
- **Kenarlık**: `#374151` (gray-700)
- **Birincil Renk**: `#3B82F6` (blue-600)
- **Başarı**: `#10B981` (green-500)
- **Uyarı**: `#F59E0B` (yellow-500)
- **Metin**: `#FFFFFF` (white) / `#9CA3AF` (gray-400)

### Tipografi
- **Font**: Inter (Google Fonts)
- **Başlık**: 24px-32px, font-weight: 700
- **Alt Başlık**: 18px, font-weight: 600
- **Body**: 14px-16px, font-weight: 400
- **Caption**: 12px-14px, font-weight: 400

### Bileşen Stilleri
- **Kartlar**: Rounded corners (8px), subtle borders
- **Butonlar**: Rounded corners (8px), hover effects
- **Inputlar**: Dark theme, focus ring
- **Tablolar**: Clean design, hover states

## 📱 Sayfa Detayları

### 1. Dashboard (`/`)
- **İstatistik Kartları**: 4 adet (Queries, Plan, Status, Keys)
- **Son Aktiviteler**: Real-time activity feed
- **Hızlı Aksiyonlar**: API Key oluştur, Analytics görüntüle
- **Başlangıç Rehberi**: Checklist formatında

### 2. API Keys (`/api-keys`)
- **API Key Tablosu**: Label, Key, Status, Last Used, Created, Actions
- **En İyi Uygulamalar**: Security ve Organization bölümleri
- **Create Key**: Modal veya ayrı sayfa

### 3. Usage Logs (`/usage-logs`)
- **Metrik Kartları**: Total Requests, Avg Response Time, Tokens, Error Rate
- **Günlük Kullanım Grafiği**: Bar chart representation
- **Filtreler**: Endpoint, date range
- **Detaylı Loglar**: Timestamp, endpoint, response time, tokens, status

### 4. Plan & Billing (`/plan-billing`)
- **Mevcut Plan**: Pro plan detayları
- **Plan Seçenekleri**: Starter, Pro, Enterprise
- **Fatura Geçmişi**: Recent invoices listesi
- **Ödeme Yöntemi**: VISA card display

### 5. Settings (`/settings`)
- **Hesap Ayarları**: Email, display name, timezone, language
- **Bildirim Ayarları**: Email preferences
- **Güvenlik**: Password change, 2FA

### 6. Docs (`/docs`)
- **Bölümler**: Getting Started, API Reference, SDKs, Support
- **Kod Örnekleri**: cURL commands
- **Linkler**: External ve internal navigation

## 🔧 Teknik Gereksinimler

### Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.1",
  "axios": "^1.6.2",
  "zustand": "^4.4.7",
  "react-hook-form": "^7.48.2",
  "zod": "^3.22.4",
  "recharts": "^2.8.0",
  "lucide-react": "^0.294.0",
  "react-hot-toast": "^2.4.1",
  "@headlessui/react": "^1.7.17",
  "tailwindcss": "^3.3.5"
}
```

### Backend API Endpoints
- `GET /api/dashboard` - Dashboard metrics
- `GET /api/api-keys` - API keys list
- `POST /api/api-keys` - Create new API key
- `GET /api/usage-logs` - Usage logs
- `GET /api/plan-billing` - Billing information
- `PUT /api/settings` - Update settings

## 🚀 Çalıştırma Talimatları

### Geliştirme Ortamı
```bash
cd frontend
npm install
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

## 📊 İlerleme Takibi

- [x] **Proje Yapısı**: %100
- [x] **Temel Bileşenler**: %100
- [x] **Sayfa Bileşenleri**: %100
- [ ] **Backend Entegrasyonu**: %0
- [ ] **State Management**: %0
- [ ] **Form Handling**: %0
- [ ] **Error Handling**: %0
- [ ] **Testing**: %0
- [ ] **Optimization**: %0

**Toplam İlerleme**: %40

## 🎯 Sonraki Adımlar

1. **Backend API entegrasyonu** - Gerçek verilerle çalışacak şekilde
2. **State management** - Zustand store'ları oluşturma
3. **Form validasyonları** - React Hook Form implementasyonu
4. **Error handling** - Toast notifications ve error states
5. **Responsive design** - Mobile optimizasyonu
6. **Testing** - Unit ve integration testler
7. **Performance** - Code splitting ve lazy loading

## 📝 Notlar

- Görsellerdeki tasarım %100 aynı olmasa da, renk paleti ve sistem özellikleri korunacak
- Modern React patterns kullanılacak (hooks, functional components)
- TypeScript ile type safety sağlanacak
- Accessibility standartlarına uygun olacak
- Performance optimizasyonları yapılacak 