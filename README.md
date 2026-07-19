# AdSyncMonitor

> **.NET 10** · **React 19** · **SQL Server** · **EF Core 10**

**AdSyncMonitor**, Active Directory (AD) senkronizasyon kayıtlarını izlemek için geliştirilmiş bir izleme (monitoring) dashboard'udur. Bir kullanıcının AD üzerinde **eklenmesi (Insert)**, **silinmesi (Delete)** veya **güncellenmesi (Modify)** sonucu oluşan `ADUser` kayıtlarını okunabilir, filtrelenebilir ve sıralanabilir bir tablo halinde sunar.

Projenin **asıl amacı**: `StajAdSyncMonitor.Api` içindeki `appsettings.json`'da tanımlı connection string ile işaret edilen **gerçek database**'den `ADUser` kayıtlarını çekip, kullanıcıya sayfalı (paged), filtreli ve sıralı biçimde sunmaktır.

> ⚠️ **Mock data hakkında not**
> `database/adsync_schema_script.sql` dosyası projenin veri kaynağı **değildir**. Bu dosya yalnızca **local geliştirme/test için mock data** üretir — yani uygulamayı gerçek bir veritabanına bağlanmadan denemek istediğinizde kullanılır. Canlı/gerçek kullanımda veri, `appsettings.json`'da yapılandırdığınız hedef veritabanından gelir.

---

## Features

- **Filtreleme**
  - Global `search` (birden çok alanda birden arama)
  - `name` / `surName` (yalnızca harf — Türkçe karakter desteği: `çğıöşü…`)
  - `employeeNumber` (yalnızca sayısal)
  - `actionType` (Insert / Delete / Modify) ve `status` (New / Completed / Invalid / Error)
  - **Tarih aralığı preset'leri**: Son 1 gün / 1 hafta / 1 ay / 3 ay / 6 ay / 1 yıl / Tüm zamanlar (varsayılan: **Son 1 hafta**)
- **Sıralama** — tablo kolon başlığına tıklayarak; tek alan üzerinde artan/azalan (`CreateTime`, `Name`, `SurName`)
- **Pagination** — URL route `/adusers/:page` (varsayılan sayfa boyutu **30**; seçenekler 10 / 25 / 30 / 50 / **100**)
- **Kolon görünürlüğü** — 24 kolon; bazıları varsayılan gizli/açılabilir, `DisplayName` her zaman gizli. Dropdown'dan "hepsini seç / hiçbirini seçme" desteği
- **Satır detay dialogu** — tablodaki göz (👁) ikonu ile bir kaydın **tüm** DB alanlarını modal içinde gösterir (`ESC` veya arka plana tıklayarak kapanır)
- **Excel export** — görünen kolonlara göre `.xlsx` çıktısı (`xlsx-js-style`)
- **Dark mode** — tercih `localStorage`'da kalıcıdır (`aduser-theme`) ve ilk açılışta işletim sistemi temasını (`prefers-color-scheme`) izler

---

## Domain Sözlüğü

Tablodaki iki anahtar alanın anlamı:

| Alan | Değer | Anlamı |
|------|-------|--------|
| **ActionType** | `I` | INSERT — AD'ye kullanıcı eklendi |
| | `D` | DELETE — AD'den kullanıcı silindi |
| | `M` | MODIFY — kullanıcı bilgisi güncellendi |
| **Status** | `New` | Kayıt yeni oluşturuldu, işlenmeyi bekliyor |
| | `Completed` | Senkronizasyon başarıyla tamamlandı |
| | `Invalid` | Kayıt işlendi ancak veri geçersiz |
| | `Error` | Senkronizasyon sırasında hata oluştu |

> Sıralamada Status önceliği: `New` → `Completed` → `Invalid` → `Error`.

---

## Tech Stack

| Katman | Teknolojiler |
|--------|--------------|
| **Backend** | .NET 10 (SDK `10.0.301`, `global.json` ile pin'li), ASP.NET Core Web API, EF Core 10 (SQL Server), FluentValidation 12, API versioning (`/api/v1/…`), OpenAPI + [Scalar](https://scalar.com/) UI |
| **Frontend** | React 19, Vite 8, TailwindCSS 4, TanStack React Query 5, Axios, react-router-dom 7, `xlsx-js-style` |
| **Database** | SQL Server — `AdSync` veritabanı, `ADUser` tablosu |
| **Test** | xUnit, Moq, EF Core InMemory, `Microsoft.AspNetCore.Mvc.Testing` |

---

## Project Structure

```
AdSyncMonitor/
├─ backend/
│  ├─ StajAdSyncMonitor.slnx           # Solution dosyası (.slnx)
│  ├─ src/
│  │  ├─ StajAdSyncMonitor.Api/        # Web API — Controllers, Program.cs, appsettings, DTO/mapping
│  │  └─ StajAdSyncMonitor.Data/       # EF Core — DbContext, Entities, Repositories, Migrations, Validation
│  └─ tests/
│     └─ StajAdSyncMonitor.Tests/      # Unit + Integration testleri
├─ frontend/                            # React + Vite uygulaması
│  └─ src/
│     ├─ api/                          # Axios client + adusers endpoint
│     ├─ components/                   # Tablo, filtreler, pagination, tema, dialog
│     ├─ config/                       # Kolon ve actionType yapılandırması
│     ├─ context/                      # ThemeContext (dark mode)
│     ├─ hooks/                        # useAdUsers (React Query)
│     ├─ pages/                        # ADUsersPage
│     └─ utils/                        # Excel export, tarih preset'leri, formatlama
├─ database/
│  └─ adsync_schema_script.sql         # (Opsiyonel) local mock data — şema + örnek kayıtlar
└─ global.json                          # .NET SDK sürüm pin'i
```

---

## Architecture / Data Flow

Frontend, React Query üzerinden API'ye istek atar; API, repository katmanı aracılığıyla EF Core ile SQL Server'dan veri okur, entity'leri DTO'ya map'leyip sayfalı (`PagedResult<T>`) olarak döner.

```mermaid
flowchart LR
    subgraph Browser["Browser — React 19"]
        UI["ADUsersPage / FilterBar / ADUserTable"]
        RQ["React Query (useAdUsers)"]
        AX["Axios client"]
    end
    subgraph API["StajAdSyncMonitor.Api — .NET 10"]
        C["ADUsersController<br/>GET /api/v1/adusers"]
        M["ADUserMappingExtensions<br/>(Entity → DTO)"]
    end
    subgraph Data["StajAdSyncMonitor.Data"]
        R["ADUserRepository<br/>(filter · sort · page)"]
        DB["AdSyncDbContext (EF Core)"]
    end
    SQL[("SQL Server<br/>ADUser tablosu")]

    UI --> RQ --> AX -->|HTTP| C
    C --> R --> DB --> SQL
    SQL --> DB --> R --> C --> M -->|PagedResult&lt;ADUserDto&gt;| AX
```

---

## API Reference

Base URL (Development): `http://localhost:5063/api/v1` — bu, `dotnet run` ile gelen varsayılan (HTTP) adrestir. (HTTPS profilini çalıştırırsanız: `https://localhost:7080/api/v1`)

### `GET /adusers`

`ADUser` kayıtlarını filtreleyerek, sıralayarak ve sayfalayarak döner.

| Parametre | Tip | Varsayılan | Açıklama |
|-----------|-----|-----------|----------|
| `page` | int | `1` | Sayfa numarası |
| `pageSize` | int | `30` | Sayfa boyutu — UI seçenekleri 10 / 25 / 30 / 50 / **100** (max 100) |
| `search` | string | — | Birden çok alanda serbest metin araması |
| `name` | string | — | Ada göre (`Contains`) |
| `surName` | string | — | Soyada göre (`Contains`) |
| `employeeNumber` | string | — | Sicil numarasına göre (`Contains`) |
| `actionType` | string | — | `I` \| `D` \| `M` |
| `status` | string | — | `New` \| `Completed` \| `Invalid` \| `Error` (`All` → filtre uygulanmaz) |
| `createTimeFrom` | ISO datetime | — | Başlangıç tarihi (dahil) |
| `createTimeTo` | ISO datetime | — | Bitiş tarihi (dahil) |
| `sort` | string | — | Sıralama: `Field:dir` (örn. `CreateTime:desc`). UI'da kolon başlığına tıklayınca bu parametre yazılır |
| `sortBy` | string | `CreateTime` | Legacy tek-alan sıralama (geriye dönük uyumluluk) |
| `sortDirection` | string | `desc` | `asc` \| `desc` (legacy) |

**API'nin kabul ettiği sıralanabilir alanlar:** `CreateTime`, `EmployeeNumber`, `Name`, `SurName`, `Status`, `City`, `Department`, `Title`, `Company`, `Office`, `Manager`. Arayüzde ise sıralama yalnızca kolon başlığına tıklayarak yapılır (`CreateTime`, `Name`, `SurName`) ve tek alan üzerinde çalışır.

**Örnek istek:**

```http
GET /api/v1/adusers?status=Completed&actionType=I&sort=CreateTime:desc&page=1&pageSize=25
```

**Örnek yanıt (`PagedResult<ADUserDto>`):**

```json
{
  "items": [
    {
      "id": 1254,
      "name": "Muhammed Enes",
      "surName": "CEYLAN",
      "status": "Completed",
      "actionType": "I",
      "employeeNumber": "22896",
      "createTime": "2025-07-31T08:24:15.19+00:00"
    }
  ],
  "page": 1,
  "pageSize": 25,
  "totalCount": 137,
  "totalPages": 6
}
```

### `GET /health`

```http
GET /api/v1/health
→ { "status": "ok", "timestamp": "…", "service": "StajAdSyncMonitor.Api" }
```

### Interaktif dokümantasyon

- **Scalar UI:** `http://localhost:5063/scalar/v1`
- **OpenAPI JSON:** `http://localhost:5063/openapi/v1.json`

> Not: `StajAdSyncMonitor.Api.http` dosyası hâlâ eski proje şablonundaki `/weatherforecast/` isteğini içerir; gerçek bir endpoint değildir. Endpoint'leri denemek için Scalar UI'ı veya yukarıdaki örnekleri kullanın.

---

## dev_notes — Pull'dan Çalıştırmaya (Getting Started)

Aşağıdaki adımlar, projeyi **ilk kez pull ettikten** sonra sıfırdan çalıştırmak içindir. Komutlar Windows / **PowerShell** içindir.

### Prerequisites

| Araç | Sürüm / Not |
|------|-------------|
| **.NET SDK** | 10.0.301+ (`global.json` bu sürümü pinler) |
| **Node.js** | LTS (Vite 8 için 20.19+ / 22.12+) |
| **SQL Server** | Express veya tam sürüm (yalnızca (b) senaryosu için) |
| **dotnet-ef** (opsiyonel) | `dotnet tool install --global dotnet-ef` — EF migration kullanacaksanız |

Kontrol:

```powershell
dotnet --version   # 10.0.301 veya üstü
node --version     # v20.19+ / v22.12+
```

### 1) Repository'yi klonlayın

```powershell
git clone <repo-url> AdSyncMonitor
cd AdSyncMonitor
```

### 2) Veritabanı — iki senaryo

**(a) Gerçek veritabanına bağlan (asıl kullanım):**
Ekstra bir kurulum yapmanıza gerek yok. Hedef veritabanınızın connection string'ini bir sonraki adımda `appsettings.Development.json` içine gireceksiniz.

**(b) Local mock data ile hızlı deneme (opsiyonel):**
Gerçek bir DB'niz yoksa, örnek verilerle local bir veritabanı oluşturun. SSMS veya `sqlcmd` ile:

```powershell
# Önce boş veritabanını oluşturun (script "USE [AdSync]" ile başlar)
sqlcmd -S localhost -Q "CREATE DATABASE AdSync;"

# Ardından şemayı + mock veriyi yükleyin
sqlcmd -S localhost -d AdSync -i database\adsync_schema_script.sql
```

> Alternatif (yalnızca boş şema, veri olmadan): `dotnet ef database update` — `backend/src/StajAdSyncMonitor.Data` projesindeki migration'ları uygular.

### 3) Backend yapılandırması

`appsettings.Development.json` dosyası `.gitignore`'da olduğundan repo'da gelmez; örneğinden kopyalayın:

```powershell
cd backend\src\StajAdSyncMonitor.Api
Copy-Item appsettings.Development.example.json appsettings.Development.json
```

Sonra `appsettings.Development.json` içindeki **`AdSyncDb`** connection string'ini hedef veritabanınıza göre düzenleyin:

```jsonc
{
  "ConnectionStrings": {
    // Uygulamanın gerçekte KULLANDIĞI bağlantı budur (Program.cs → GetConnectionString("AdSyncDb"))
    "AdSyncDb": "Server=localhost;Database=AdSync;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

> ⚠️ **Dikkat:** Uygulama connection string'i **`AdSyncDb`** anahtarından okur (`DefaultConnection` değil). Yanlış anahtarı doldurursanız API veritabanına bağlanamaz.

### 4) Backend'i çalıştırın

```powershell
# backend\src\StajAdSyncMonitor.Api içinden
dotnet run
```

API varsayılan olarak **`http://localhost:5063`** üzerinde ayağa kalkar. Doğrulayın:

```powershell
curl http://localhost:5063/api/v1/health
# → {"status":"ok", ...}
```

### 5) Uygulamayı çalıştırın

**İkisini birden başlatmak (önerilen):**
```powershell
# Repo kökünden — backend ve frontend aynı anda kalkar
cd AdSyncMonitor
npm start
```

**Ayrı ayrı çalıştırmak:**
```powershell
# Backend
cd backend\src\StajAdSyncMonitor.Api
dotnet run

# Frontend (ayrı terminal)
cd frontend
npm install   # ilk kez
npm run dev
```

Uygulama `http://localhost:5173` üzerinde açılır ve **varsayılan olarak** API'yi `http://localhost:5063/api/v1` üzerinden çağırır (bkz. [`src/api/client.js`](frontend/src/api/client.js)). Backend'i bu adreste çalıştırdıysanız **ekstra yapılandırmaya gerek yoktur.**

> **Frontend API adresini değiştirmek (opsiyonel):** Backend'i farklı bir adreste (ör. HTTPS 7080) çalıştıracaksanız `.env.development` oluşturun (bu dosya `.gitignore`'dadır):
> ```powershell
> Copy-Item .env.development.example .env.development
> # İçindeki VITE_API_BASE_URL değerini backend adresinize göre ayarlayın
> ```

> **HTTPS ile çalıştırmak (opsiyonel):** HTTPS (`https://localhost:7080`) isterseniz bir kez sertifikaya güvenin ve https profiliyle çalıştırın; frontend `.env`'ini de bu adrese çevirin:
> ```powershell
> dotnet dev-certs https --trust
> dotnet run --launch-profile https
> ```

> ℹ️ Backend'deki CORS politikası **yalnızca** `http://localhost:5173`'e izin verir. Frontend'i farklı bir portta çalıştırırsanız, `backend/src/StajAdSyncMonitor.Api/Program.cs` içindeki CORS origin'ini de güncellemeniz gerekir.

### Doğrulama (çalıştığından emin olun)

1. `curl http://localhost:5063/api/v1/health` → `{"status":"ok"}` dönüyor mu?
2. Tarayıcıda `http://localhost:5173` → tablo veriyle yükleniyor mu?
3. Bir filtre uygulayın, bir kolon başlığına tıklayıp sıralayın, bir satırın göz ikonuyla detay dialogunu açın.

---

## Running Tests

Test suite'i yalnızca **backend** tarafındadır (xUnit + Moq + EF InMemory) — repository filtreleme/sıralama/pagination, controller, mapping, validation ve integration testlerini kapsar:

```powershell
# repo kökünden
dotnet test backend\StajAdSyncMonitor.slnx
```

> Frontend'de otomatik test yoktur.

---

## Troubleshooting

| Belirti | Olası neden / Çözüm |
|---------|---------------------|
| Frontend'den API çağrıları CORS hatası veriyor | API yalnızca `http://localhost:5173`'e izin verir. Frontend'i 5173'te çalıştırın veya `Program.cs`'deki CORS origin'ini güncelleyin. |
| Frontend "network error" / API'ye ulaşamıyor | Backend `http://localhost:5063`'te çalışıyor mu? Frontend varsayılan olarak bu adresi kullanır; farklı adres kullanıyorsanız `.env.development` içindeki `VITE_API_BASE_URL`'i eşitleyin. |
| Sadece HTTPS profilinde: sertifika (SSL) hatası | `dotnet dev-certs https --trust` çalıştırın (yalnızca `--launch-profile https` kullanıyorsanız gerekir). |
| API başlıyor ama DB'ye bağlanamıyor | Connection string **`AdSyncDb`** anahtarında mı? (`DefaultConnection` kullanılmaz.) Server/instance adı doğru mu? |
| `adsync_schema_script.sql` "Invalid object / database" hatası | Script `USE [AdSync]` ile başlar; önce `CREATE DATABASE AdSync;` çalıştırın. |
| Port zaten kullanımda | 5063 (API, HTTP) veya 5173 (frontend) — HTTPS kullanıyorsanız 7080 da — başka bir süreçte olabilir; süreci kapatın ya da portları değiştirin. |
| `appsettings.Development.json` yok | `.gitignore`'dadır; `.example` dosyasından kopyalayın (Adım 3). `.env.development` ise opsiyoneldir (Adım 5). |
| `dotnet run` SDK sürüm hatası | `global.json` .NET `10.0.301` pinler; bu SDK'yı kurun (`dotnet --version` ile kontrol). |
