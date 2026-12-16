# Digital Invitation Platform: Master Plan v2.0 & AI Implementation Specification

> Status: v2.0, spesifikasi implementasi dengan keputusan default eksplisit dan item review  
> Bahasa: Indonesia  
> Tujuan: Spesifikasi produk, arsitektur, data, API, dan acceptance criteria yang dapat digunakan AI coding agent.  
> Prinsip: Jangan menganggap fitur roadmap sebagai fitur yang sudah dibuat.

## 1. Executive Summary

Bangun platform **undangan digital multi-event** dengan model bisnis **Hybrid SaaS + Jasa**: pelanggan dapat membuat undangan sendiri, atau admin mengerjakannya atas nama pelanggan. Platform mencakup situs pemasaran publik, dashboard pelanggan, dashboard admin, serta halaman undangan publik/privat. Satu engine mendukung banyak jenis acara melalui dynamic form schema, reusable field groups, dynamic sections, template versioning, dan feature entitlements.

### Keputusan arsitektur baseline

| Aspek | Keputusan |
|---|---|
| Model bisnis | Hybrid self-service SaaS + managed service |
| Backend | Modular monolith, API-first |
| Frontend | Responsive/mobile-first, public SSR/hybrid rendering |
| Database | PostgreSQL + JSONB |
| Tenancy | Shared database, tenant-scoped data access |
| Media | S3-compatible object storage |
| Cache/queue | Redis + background worker bila diperlukan |
| Template | Versioned, reusable lintas event type |
| Sections | Registry + schema/config + component renderer |
| Publishing | Draft terpisah dari immutable published snapshot |
| Sharing MVP | WhatsApp click-to-chat, bukan otomatisasi pengiriman |
| Distribusi lanjutan | WhatsApp Business Platform sesuai opt-in dan kebijakan resmi |
| Stack implementasi | Belum final; opsi Next.js + Django REST Framework + PostgreSQL. Agent tidak boleh menganggap opsi sebagai keputusan final. |

### Definisi istilah

- **Event Category:** kategori besar, misalnya Wedding.
- **Event Type:** tipe spesifik, misalnya Akad Nikah.
- **Template:** desain dasar yang memiliki versi dan preset sections.
- **Section Definition:** tipe komponen tampilan, misalnya RSVP.
- **Invitation Section:** instance section dalam undangan tertentu.
- **Feature:** kapabilitas produk, misalnya RSVP atau Digital Gift.
- **Tenant:** workspace/pemilik data, termasuk akun individual atau bisnis.
- **Guest:** kontak penerima, dapat digunakan ulang dalam satu tenant.
- **Invitation Guest:** hubungan tamu dengan undangan dan token personal.

## 2. Sasaran Produk dan Peran

### 2.1 Antarmuka

1. **Marketing/Public Website:** landing page, katalog template, kategori, pricing, FAQ, pemesanan jasa.
2. **Customer Dashboard:** undangan, editor, preview, publish, tamu, RSVP, analytics, akun.
3. **Admin Dashboard:** pengguna/tenant, event catalog, schema, template, sections, paket, pesanan jasa, moderasi.
4. **Public Invitation Page:** rendering undangan, akses tamu, RSVP, guestbook, maps, galeri, gift.

### 2.2 Aktor dan akses

| Aktor | Kewenangan |
|---|---|
| Visitor | Melihat situs publik dan undangan yang diizinkan |
| Guest | Membuka undangan sesuai akses; RSVP/guestbook jika diaktifkan |
| Customer/Owner | Mengelola undangan dan anggota tenant miliknya |
| Tenant Member/Editor | Mengedit sesuai role, tanpa akses billing kecuali diizinkan |
| Platform Admin | Mengelola katalog dan operasional sesuai RBAC |
| Managed Service Operator | Membuat/mengedit undangan atas mandat pelanggan, dengan audit trail |

**Batas keamanan:** peran aplikasi dan akses tenant harus diverifikasi di server; tidak cukup menyembunyikan tombol di UI.

## 3. Katalog Jenis Undangan

**7 kategori, 62 jenis awal**. Daftar adalah seed catalog yang dapat diaktifkan bertahap.

| Kategori | Event types |
|---|---|
| Wedding (1-7) | Wedding Invitation; Akad Nikah; Resepsi Pernikahan; Engagement/Lamaran; Save The Date; Wedding Anniversary; Ngunduh Mantu |
| Family (8-16) | Birthday Party; Kids Birthday; Baby Shower; Gender Reveal; Aqiqah; Khitanan; Family Gathering; Family Reunion; Syukuran Rumah |
| Religious (17-27) | Pengajian; Tasyakuran; Yasinan & Tahlilan; Maulid Nabi; Isra Mi'raj; Buka Puasa Bersama; Halal Bihalal; Khataman Al-Qur'an; Baptisan; Komuni/Krisma; Religious Event Lainnya |
| Education (28-35) | Graduation; Graduation Party; School Reunion; Campus Reunion; Seminar; Workshop; School Event; Campus Event |
| Corporate (36-46) | Corporate Event; Grand Opening; Product Launching; Business Meeting; Company Anniversary; Company Gathering; Conference; Networking Event; Awarding Night; Farewell Party; Retirement Party |
| Community (47-54) | Community Gathering; Charity Event; Fundraising Event; Social Gathering; Community Anniversary; Festival; Cultural Event; Traditional Ceremony |
| General (55-62) | Housewarming; Dinner Invitation; Private Party; Music Event; Art Exhibition; Sports Event; Open House; Custom Invitation |

### MVP event types

**Tujuh event types MVP:** Wedding Invitation, Birthday Party, Aqiqah, Khitanan, Pengajian, Tasyakuran, Custom Invitation. Seed semua 62 boleh dilakukan sejak awal, tetapi hanya tujuh tipe MVP harus lengkap, diuji, dan siap dipublikasi pada rilis pertama.

## 4. Feature Inventory

| Modul | Kemampuan utama | Target |
|---|---|---|
| Invitation | CRUD, duplicate, draft, preview, publish/unpublish, slug, archive | MVP |
| Multi-template | Katalog, preview, template switch tanpa kehilangan event data, versioning | MVP |
| Dynamic form | Field per event type, validation, reusable field groups | MVP |
| Dynamic sections | Enable/disable, reorder, variant, content, theme, live preview | MVP |
| Visibility | Public, unlisted, private, personalized guest links | MVP |
| WhatsApp | Share/click-to-chat per guest, pesan personal, copy link | MVP |
| Guest | CRUD, CSV/XLSX import, kelompok, token, filter, export | MVP |
| RSVP | Accept/decline, attendee count, deadline, pertanyaan, statistik | MVP |
| Guestbook | Pesan, approval/moderasi, anti-spam | MVP |
| Event | Multi-session, venue, maps, timezone, countdown, calendar link | MVP |
| Media | Cover, galeri, audio, optimasi dan batas ukuran | MVP |
| Gift | Rekening/e-wallet/alamat hadiah, copy details | MVP |
| Account | Login, tenant, role, dashboard | MVP |
| Admin/service | Template, user, catalog, membuat undangan untuk customer | MVP |
| Analytics | Views dan RSVP basic, privacy-aware | MVP |
| Subscription | Plans, billing, payments, invoice, entitlement | Phase 2 |
| WhatsApp API | Pengiriman resmi, opt-in, template approval, delivery webhook | Phase 2 |
| QR check-in | QR tamu unik dan check-in sesi | Phase 2 |
| Custom domain | Domain mapping dan verification | Phase 2 |
| Advanced analytics | Funnel, segmentasi, reports | Phase 2 |
| Ticketing | Tiket berbayar/kuota, payment integration | Phase 3 |
| Advanced builder | Conditional sections, advanced animation, scheduling | Phase 3 |
| White label | Branding tenant dan custom deployment policy | Phase 3 |

**Aturan pengiriman:** WhatsApp click-to-chat membuka aplikasi pengguna dengan pesan terisi; jangan mengklaim pesan telah terkirim atau dibaca. Bulk preparation bukan bulk automated sending. Delivery status hanya tersedia bila provider resmi mengembalikannya.

## 5. Mode Publikasi dan Personalisasi

| Mode | Aturan |
|---|---|
| Public | Dapat diakses siapa saja melalui URL; kebijakan SEO dapat mengizinkan indeks |
| Unlisted | Siapa saja dengan URL bisa mengakses; tidak ditampilkan di katalog dan set `noindex` bila diperlukan; bukan keamanan |
| Private | Server memvalidasi token undangan atau sesi autentikasi sebelum mengirim data privat |
| Personalized | Menampilkan nama tamu dan informasi sesuai identitas guest token |
| Password protected | Password diverifikasi server-side; bukan sekadar frontend modal |
| Token-based | Token acak kuat, expiry/revocation, simpan hash token, jangan bocorkan lewat log |

Default untuk undangan personal adalah tidak mengindeks halaman dengan query/token guest. Jangan menaruh daftar tamu atau data RSVP di payload publik.

## 6. Field Mapping: Umum

**Requiredness:** W = wajib saat publish, O = opsional, K = kondisional. Saat draft, field dapat belum lengkap.

### 6.1 Identity

`id:uuid(W), tenant_id:uuid(W), event_type_id:uuid(W), event_type_schema_id:uuid(W), template_version_id:uuid(W), title:string(W), subtitle:string(O), slug:string(W), description:text(O), language:string(W), status:enum(W), visibility:enum(W), created_at, updated_at, published_at(O)`.

### 6.2 Schedule & Location

`event_sessions[]`: `title(W), session_type(O), starts_at(W), ends_at(O), timezone(W), location_id(K), sort_order(W)`.

`event_locations[]`: `location_type(W:offline/online/hybrid), venue_name(K), address(K), latitude(O), longitude(O), maps_url(O), meeting_url(K)`.

Minimal satu sesi valid saat publish acara terjadwal. Lokasi fisik wajib bila offline, URL pertemuan wajib bila online (jika ditampilkan).

### 6.3 Organizer & Content

`host_name(K), host_type(O), host_description(O), host_photo(O), contact_name(O), contact_phone(O), contact_whatsapp(O), contact_email(O), social_links(O)`.

`opening_text(O), greeting_text(O), invitation_message(O), closing_text(O), quote_text(O), quote_source(O), thank_you_message(O), footer_text(O)`.

### 6.4 Media & Appearance

`cover_image(O), hero_image(O), gallery_images[](O), background_music(O), background_video(O), primary_color(O), secondary_color(O), font_heading(O), font_body(O), animation_style(O)`.

Media berupa referensi `media_assets`, bukan binary di database. Theme disimpan di `invitation_themes`.

## 7. Field Mapping: Khusus Semua Event Type

Field umum tetap berlaku. Dalam tabel berikut, field tanpa penanda dianggap opsional; field yang ditandai `*` wajib saat publish, kecuali disebut kondisional. Field bertipe list harus divalidasi sebagai array; date/time harus memakai tipe dan timezone yang jelas.

### 7.1 Wedding

| Type | Field khusus |
|---|---|
| Wedding Invitation | `partner_1_name*`, `partner_2_name*`, `partner_1_photo`, `partner_2_photo`, `partner_1_parents`, `partner_2_parents`, `couple_story`, `relationship_timeline[]`, `wedding_date*`, `akad_session`, `reception_session`, `gift_accounts[]`, `gift_address` |
| Akad Nikah | `partner_1_name*`, `partner_2_name*`, `akad_datetime*`, `akad_venue` (jika offline), `wali_name`, `witness_names[]`, `akad_notes` |
| Resepsi Pernikahan | `partner_1_name*`, `partner_2_name*`, `reception_datetime*`, `reception_venue` (jika offline), `reception_theme`, `dress_code`, `reception_notes` |
| Engagement | `partner_1_name*`, `partner_2_name*`, `engagement_date*`, `family_representatives[]`, `engagement_story`, `engagement_gallery[]` |
| Save The Date | `partner_names*`, `event_date*`, `event_city`, `announcement_message`, `formal_invitation_url` |
| Wedding Anniversary | `couple_names*`, `marriage_date`, `anniversary_number`, `anniversary_message`, `memory_gallery[]` |
| Ngunduh Mantu | `couple_names*`, `host_family_names[]`, `ngunduh_mantu_date*`, `traditional_theme`, `family_message` |

### 7.2 Family

| Type | Field khusus |
|---|---|
| Birthday Party | `celebrant_name*`, `age`, `birth_date`, `birthday_theme`, `birthday_message` |
| Kids Birthday | `child_name*`, `turning_age`, `parent_names[]`, `party_theme`, `activities[]` |
| Baby Shower | `parent_names*`, `baby_nickname`, `expected_due_date`, `baby_registry[]`, `party_theme` |
| Gender Reveal | `parent_names*`, `reveal_method`, `prediction_poll_enabled`, `reveal_time` |
| Aqiqah | `child_name*`, `child_birth_date`, `father_name`, `mother_name`, `aqiqah_message` |
| Khitanan | `child_name*`, `parent_names[]`, `khitan_date`, `khitan_message` |
| Family Gathering | `family_name*`, `family_branches[]`, `activities[]`, `committee_contacts[]` |
| Family Reunion | `family_name*`, `generation_info`, `family_history`, `reunion_activities[]` |
| Syukuran Rumah | `homeowner_names*`, `house_address` (jika offline), `blessing_message`, `house_gallery[]` |

### 7.3 Religious

| Type | Field khusus |
|---|---|
| Pengajian | `kajian_theme*`, `speaker_names[]`, `religious_institution`, `session_agenda[]` |
| Tasyakuran | `gratitude_reason*`, `honoree_names[]`, `prayer_message` |
| Yasinan & Tahlilan | `prayer_intention*`, `deceased_names[]`, `commemoration_day`, `prayer_leader` |
| Maulid Nabi | `maulid_theme`, `speaker_names[]`, `committee_name`, `program_agenda[]` |
| Isra Mi'raj | `commemoration_theme`, `speaker_names[]`, `committee_name` |
| Buka Puasa Bersama | `ramadan_date`, `iftar_time*`, `menu_info`, `contribution_info` |
| Halal Bihalal | `organizer_group*`, `event_theme`, `program_agenda[]` |
| Khataman Al-Qur'an | `participant_names[]`, `khataman_type`, `religious_teacher` |
| Baptisan | `baptism_candidate_names*`, `church_name` (jika di gereja), `officiant_name`, `godparent_names[]` |
| Komuni/Krisma | `participant_names*`, `sacrament_type*`, `church_name` (jika relevan), `officiant_name` |
| Religious Event Lainnya | `religion_or_tradition`, `ceremony_name*`, `religious_leader`, `ritual_notes` |

### 7.4 Education

| Type | Field khusus |
|---|---|
| Graduation | `graduate_names*`, `institution_name*`, `education_level`, `graduation_year`, `degree_title` |
| Graduation Party | `graduate_name*`, `institution_name`, `graduation_message`, `party_theme` |
| School Reunion | `school_name*`, `graduation_batch`, `alumni_coordinator`, `reunion_agenda[]` |
| Campus Reunion | `university_name*`, `faculty_name`, `graduation_batch`, `alumni_association` |
| Seminar | `seminar_topic*`, `speaker_profiles[]`, `moderator_name`, `seminar_agenda[]`, `certificate_enabled` |
| Workshop | `workshop_topic*`, `instructor_profiles[]`, `participant_requirements[]`, `materials_list[]`, `capacity` |
| School Event | `school_name*`, `activity_name*`, `target_participants`, `teacher_coordinator` |
| Campus Event | `university_name*`, `event_theme`, `organizing_department`, `student_committee` |

### 7.5 Corporate

| Type | Field khusus |
|---|---|
| Corporate Event | `company_name*`, `company_logo`, `event_objective`, `department_name`, `agenda[]` |
| Grand Opening | `business_name*`, `business_category`, `branch_name`, `opening_promotion`, `ribbon_cutting_time` |
| Product Launching | `product_name*`, `product_description`, `product_images[]`, `launch_highlights[]`, `demo_schedule[]` |
| Business Meeting | `meeting_title*`, `meeting_objective`, `meeting_agenda[]`, `participant_groups[]`, `meeting_documents[]` |
| Company Anniversary | `company_name*`, `anniversary_number`, `company_history`, `milestones[]`, `award_categories[]` |
| Company Gathering | `company_name*`, `gathering_theme`, `employee_groups[]`, `activities[]`, `transport_info` |
| Conference | `conference_theme*`, `speaker_profiles[]`, `session_tracks[]`, `sponsor_profiles[]`, `ticket_categories[]` |
| Networking Event | `networking_theme*`, `industry_focus`, `participant_profiles[]`, `networking_sessions[]` |
| Awarding Night | `award_title*`, `award_categories[]`, `nominee_profiles[]`, `presenter_profiles[]`, `ceremony_agenda[]` |
| Farewell Party | `honoree_names*`, `farewell_reason`, `farewell_message`, `memory_gallery[]` |
| Retirement Party | `retiree_name*`, `company_name`, `service_years`, `career_milestones[]`, `tribute_messages[]` |

### 7.6 Community

| Type | Field khusus |
|---|---|
| Community Gathering | `community_name*`, `community_logo`, `gathering_theme`, `activity_list[]` |
| Charity Event | `charity_cause*`, `beneficiary_description`, `organizer_name`, `donation_information` |
| Fundraising Event | `campaign_name*`, `fundraising_goal`, `beneficiary_name`, `donation_methods[]`, `campaign_deadline` |
| Social Gathering | `group_name*`, `gathering_purpose`, `activities[]`, `contribution_info` |
| Community Anniversary | `community_name*`, `anniversary_number`, `community_history`, `milestones[]` |
| Festival | `festival_name*`, `festival_theme`, `performer_profiles[]`, `vendor_information[]`, `festival_schedule[]` |
| Cultural Event | `cultural_event_name*`, `cultural_origin`, `cultural_description`, `performance_schedule[]` |
| Traditional Ceremony | `ceremony_name*`, `tradition_origin`, `ceremony_leader`, `traditional_requirements[]`, `ceremony_stages[]` |

### 7.7 General

| Type | Field khusus |
|---|---|
| Housewarming | `homeowner_names*`, `new_home_address` (jika offline), `house_gallery[]`, `housewarming_message` |
| Dinner Invitation | `dinner_theme`, `host_name*`, `menu_information`, `dietary_preferences_enabled`, `seating_arrangement` |
| Private Party | `party_name*`, `party_theme`, `access_code_enabled`, `age_restriction`, `party_rules` |
| Music Event | `event_name*`, `performer_profiles[]`, `music_genre`, `performance_schedule[]`, `ticket_information` |
| Art Exhibition | `exhibition_title*`, `artist_profiles[]`, `artwork_gallery[]`, `curator_name`, `exhibition_period` |
| Sports Event | `sport_type*`, `competition_name*`, `team_profiles[]`, `match_schedule[]`, `registration_rules` |
| Open House | `open_house_name*`, `host_organization`, `visiting_hours`, `tour_schedule[]`, `registration_enabled` |
| Custom Invitation | `custom_event_name*`, `custom_fields`, `custom_sections`, `custom_form_schema` |

**Normalisasi penting:** `akad_datetime`, `reception_datetime`, dan field tanggal sesi sejenis adalah alias/input UI yang dipetakan ke `event_sessions`; jangan menyimpan dua sumber kebenaran. `house_address` dipetakan ke `event_locations`. Profil dapat menggunakan `invitation_participants` dengan `role` yang sesuai. `custom_data` hanya menyimpan atribut dinamis yang tidak perlu relasi operasional.

## 8. Reusable Field Groups

| Group | Isi | Event yang menggunakan |
|---|---|---|
| `person_profile` | nama, foto, deskripsi | Birthday, Graduation |
| `couple_profile` | pasangan 1/2, orang tua, foto | Wedding, Engagement |
| `child_profile` | nama anak, tanggal lahir, orang tua | Aqiqah, Khitanan |
| `family_profile` | nama keluarga, anggota | Family |
| `organization_profile` | nama, logo, deskripsi | Corporate, Community |
| `speaker_profile` | nama, foto, bio | Seminar, Pengajian |
| `performer_profile` | nama, foto, bio | Festival, Music |
| `event_schedule` | sesi, waktu, timezone | Semua event terjadwal |
| `event_location` | venue, alamat, maps, meeting URL | Semua |
| `agenda` | waktu, judul, deskripsi | Corporate, Education |
| `gallery` | media references | Semua |
| `gift_information` | bank, e-wallet, penerima | Wedding, Family |
| `donation_information` | campaign, tujuan, penerima | Charity, Fundraising |
| `registration` | form, kapasitas, respons | Education, Corporate |
| `ticket_information` | kategori, kuota, harga | Advanced events |
| `custom_fields` | JSON schema-driven | Semua |

## 9. Dynamic Form Engine

### Struktur schema

```json
{
  "event_type": "wedding",
  "version": 1,
  "field_groups": [
    {
      "key": "couple",
      "title": "Informasi Pasangan",
      "fields": [
        {"key": "partner_1_name", "type": "text", "label": "Nama Pasangan Pertama", "required_on_publish": true, "max_length": 150},
        {"key": "partner_2_name", "type": "text", "label": "Nama Pasangan Kedua", "required_on_publish": true, "max_length": 150}
      ]
    },
    {
      "key": "story",
      "title": "Cerita Pasangan",
      "fields": [
        {"key": "couple_story", "type": "rich_text", "label": "Cerita Cinta", "required_on_publish": false}
      ]
    }
  ],
  "default_features": ["countdown", "rsvp", "guestbook", "gallery", "maps", "digital_gift"]
}
```

**Validasi:** schema version dipin pada undangan; validasi server-side saat save/publish; field tak dikenal ditolak atau dipindahkan lewat migrasi eksplisit; sanitasi rich text; batasi ukuran JSON; dukung field visibility/conditional validation secara terkontrol. Schema lama tetap terbaca setelah versi baru diterbitkan.

## 10. Dynamic Section System

### 10.1 Registry (51 section types)

| Grup | Section keys |
|---|---|
| General (17) | `cover`, `opening`, `hero`, `introduction`, `quote`, `countdown`, `event_details`, `event_schedule`, `location`, `maps`, `gallery`, `video`, `music`, `dress_code`, `announcement`, `closing`, `footer` |
| Profiles (9) | `person_profile`, `couple_profile`, `child_profile`, `family_profile`, `organization_profile`, `speaker_profile`, `performer_profile`, `honoree_profile`, `artist_profile` |
| Story & Info (11) | `love_story`, `timeline`, `milestones`, `agenda`, `activities`, `faq`, `sponsors`, `committee`, `product_showcase`, `artwork_showcase`, `custom_content` |
| Interaction (9) | `rsvp`, `guestbook`, `registration`, `ticket`, `qr_checkin`, `polling`, `questionnaire`, `contact`, `share` |
| Financial (5) | `digital_gift`, `gift_registry`, `donation`, `fundraising_progress`, `payment_information` |

**Registry resmi: 51 section keys** (17+9+11+9+5).

### 10.2 Kontrak section

```json
{
  "section_key": "couple_profile",
  "section_version": 1,
  "component_key": "CoupleProfileSection",
  "enabled": true,
  "sort_order": 3,
  "variant": "side-by-side",
  "data_binding": {"type": "invitation", "path": "participants.couple"},
  "content": {"heading": "The Happy Couple"},
  "config": {"image_shape": "circle", "show_parents": true, "animation": "fade-up"}
}
```

**Layers:** definition (jenis/komponen), data (binding), content (teks), config (visual/behavior), renderer (UI). Jangan menyalin data event utama ke tiap section. Data binding harus whitelist path dan di-resolve server-side untuk konten sensitif.

### 10.3 Section variants dan constraints

- Variants: `side-by-side`, `stacked`, `centered`, `split-screen`, `minimal`; dukung layout responsif (mis. mobile stacked).
- Registry fields: `section_key`, `component_key`, `allow_multiple`, `supported_event_types`, `required_features`, `data_schema`, `config_schema`, `default_config`, `version`.
- MVP builder: enable/disable, reorder, edit content, pilih variant, theme, live preview, add optional section.
- Lanjutan: duplicate instance, conditional visibility, scheduled visibility, custom builder, advanced animation.
- Enforce `allow_multiple=false` pada server, tidak hanya editor.
- Section yang memerlukan fitur hanya aktif jika entitlement paket dan konfigurasi invitation sama-sama mengizinkan.

### 10.4 Template relationship

- `templates` = identitas desain.
- `template_versions` = versi immutable dengan default theme.
- `template_sections` = preset section urut pada versi template.
- `invitation_sections` = instance hasil clone preset dan dapat diedit pengguna.
- Saat mengganti template, pertahankan canonical event data; mapping section dilakukan dengan aturan kompatibilitas, beri preview dan konfirmasi untuk konten section yang tidak dapat dipetakan.
- Undangan yang sudah publish tidak berubah saat template pusat diperbarui.

### 10.5 Preset per event type

| Event | Preset section |
|---|---|
| Wedding | cover, opening, couple_profile, quote, love_story, countdown, event_schedule, maps, gallery, rsvp, digital_gift, guestbook, closing |
| Birthday | cover, person_profile, countdown, event_details, maps, gallery, rsvp, guestbook, closing |
| Aqiqah | cover, opening, child_profile, quote, event_schedule, maps, rsvp, guestbook, closing |
| Khitanan | cover, child_profile, event_schedule, maps, rsvp, guestbook, closing |
| Pengajian | cover, opening, quote, speaker_profile, agenda, location, rsvp, closing |
| Corporate | cover, organization_profile, introduction, speaker_profile, agenda, registration, maps, closing |
| Custom | cover, event_details, location, closing; pengguna menambah section kompatibel |

## 11. User Journeys

### 11.1 Self-service

1. Register/login; buat tenant atau gunakan workspace pribadi.
2. Pilih event category/type.
3. Pilih template yang kompatibel.
4. Sistem membuat invitation draft + schema version + default sections.
5. Isi field umum dan khusus, sesi, lokasi, media.
6. Konfigurasi theme, sections, dan fitur.
7. Preview desktop/mobile, perbaiki validasi.
8. Publish: snapshot immutable, URL aktif.
9. Impor tamu, generate link personal, share WhatsApp.
10. Pantau RSVP, guestbook, dan analytics.

### 11.2 Managed service

1. Admin menerima order jasa dan mengaitkan customer/tenant.
2. Operator diberikan akses terotorisasi dan tercatat audit.
3. Operator membuat draft, mengisi konten, mengirim preview.
4. Customer memberi persetujuan; operator/customer publish sesuai izin.
5. Customer tetap memiliki akses data/undangan sesuai kebijakan layanan.

### 11.3 Guest

1. Tamu menerima link publik atau personal via WhatsApp.
2. Server memvalidasi visibility/token jika perlu.
3. Halaman menampilkan greeting, acara, lokasi, sections yang diaktifkan.
4. Tamu mengisi RSVP dan guestbook jika diizinkan.
5. Owner melihat perubahan pada dashboard.

## 12. ERD Database (Logical)

Diagram dipecah per bounded context agar dapat dibaca AI dan manusia. Kolom detail, index, dan constraints berada di bagian berikut. Hubungan lintas diagram ditautkan oleh UUID FK.

### 12.1 Core & Tenancy

```mermaid
erDiagram
  USERS ||--o{ TENANTS : owns
  USERS ||--o{ TENANT_MEMBERS : joins
  TENANTS ||--o{ TENANT_MEMBERS : has
  TENANTS ||--o{ SUBSCRIPTIONS : subscribes
  PLANS ||--o{ SUBSCRIPTIONS : provides
  EVENT_CATEGORIES ||--o{ EVENT_TYPES : contains
  EVENT_TYPES ||--o{ INVITATIONS : classifies
  TENANTS ||--o{ INVITATIONS : owns
  USERS { uuid id PK string email string password_hash string status }
  TENANTS { uuid id PK uuid owner_user_id FK string slug string name }
  TENANT_MEMBERS { uuid id PK uuid tenant_id FK uuid user_id FK string role }
  PLANS { uuid id PK string name decimal price jsonb limits }
  SUBSCRIPTIONS { uuid id PK uuid tenant_id FK uuid plan_id FK string status }
  EVENT_CATEGORIES { uuid id PK string slug string name }
  EVENT_TYPES { uuid id PK uuid category_id FK string slug string name }
  INVITATIONS { uuid id PK uuid tenant_id FK uuid event_type_id FK uuid schema_id FK uuid template_version_id FK string slug string status }
```

### 12.2 Form & Event

```mermaid
erDiagram
  EVENT_TYPES ||--o{ EVENT_TYPE_SCHEMAS : versions
  EVENT_TYPE_SCHEMAS ||--o{ SCHEMA_FIELDS : contains
  FIELD_DEFINITIONS ||--o{ SCHEMA_FIELDS : referenced_by
  EVENT_TYPE_SCHEMAS ||--o{ INVITATIONS : validates
  INVITATIONS ||--o| INVITATION_CONTENT : has
  INVITATIONS ||--o{ INVITATION_PARTICIPANTS : has
  INVITATIONS ||--o{ EVENT_SESSIONS : schedules
  INVITATIONS ||--o{ EVENT_LOCATIONS : offers
  EVENT_LOCATIONS o|--o{ EVENT_SESSIONS : hosts
  EVENT_TYPES { uuid id PK string slug }
  EVENT_TYPE_SCHEMAS { uuid id PK uuid event_type_id FK int version jsonb schema_definition }
  FIELD_DEFINITIONS { uuid id PK string field_key string field_type jsonb validation_rules }
  SCHEMA_FIELDS { uuid id PK uuid schema_id FK uuid field_id FK string group_key boolean required int sort_order }
  INVITATIONS { uuid id PK uuid schema_id FK }
  INVITATION_CONTENT { uuid id PK uuid invitation_id FK jsonb common_content jsonb custom_data }
  INVITATION_PARTICIPANTS { uuid id PK uuid invitation_id FK string role string display_name jsonb profile_data }
  EVENT_SESSIONS { uuid id PK uuid invitation_id FK uuid location_id FK string title datetime starts_at datetime ends_at string timezone }
  EVENT_LOCATIONS { uuid id PK uuid invitation_id FK string location_type string venue_name string address string maps_url string meeting_url }
```

### 12.3 Template & Section

```mermaid
erDiagram
  TEMPLATES ||--o{ TEMPLATE_VERSIONS : versions
  TEMPLATES ||--o{ TEMPLATE_EVENT_TYPES : supports
  EVENT_TYPES ||--o{ TEMPLATE_EVENT_TYPES : supported_by
  SECTION_DEFINITIONS ||--o{ SECTION_VERSIONS : versions
  TEMPLATE_VERSIONS ||--o{ TEMPLATE_SECTIONS : includes
  SECTION_VERSIONS ||--o{ TEMPLATE_SECTIONS : used_by
  TEMPLATE_VERSIONS ||--o{ INVITATIONS : selected_by
  INVITATIONS ||--o{ INVITATION_SECTIONS : includes
  SECTION_VERSIONS ||--o{ INVITATION_SECTIONS : renders
  INVITATIONS ||--o| INVITATION_THEMES : themed_by
  TEMPLATES { uuid id PK string slug string name }
  TEMPLATE_VERSIONS { uuid id PK uuid template_id FK int version jsonb theme_defaults }
  TEMPLATE_EVENT_TYPES { uuid id PK uuid template_id FK uuid event_type_id FK }
  SECTION_DEFINITIONS { uuid id PK string section_key string component_key boolean allow_multiple }
  SECTION_VERSIONS { uuid id PK uuid section_definition_id FK int version jsonb data_schema jsonb config_schema }
  TEMPLATE_SECTIONS { uuid id PK uuid template_version_id FK uuid section_version_id FK int sort_order jsonb default_config }
  INVITATIONS { uuid id PK uuid template_version_id FK }
  INVITATION_SECTIONS { uuid id PK uuid invitation_id FK uuid section_version_id FK int sort_order boolean enabled jsonb content jsonb config jsonb data_binding }
  INVITATION_THEMES { uuid id PK uuid invitation_id FK jsonb colors jsonb typography jsonb animations }
```

### 12.4 Guests & RSVP

```mermaid
erDiagram
  TENANTS ||--o{ GUESTS : owns
  INVITATIONS ||--o{ INVITATION_GUESTS : invites
  GUESTS ||--o{ INVITATION_GUESTS : invited_as
  INVITATION_GUESTS ||--o{ RSVP_RESPONSES : submits
  INVITATIONS ||--o{ GUESTBOOK_MESSAGES : receives
  INVITATION_GUESTS o|--o{ GUESTBOOK_MESSAGES : writes
  INVITATION_GUESTS ||--o{ CHECKINS : has
  EVENT_SESSIONS ||--o{ CHECKINS : at
  USERS o|--o{ CHECKINS : verifies
  TENANTS { uuid id PK }
  GUESTS { uuid id PK uuid tenant_id FK string name string email string phone }
  INVITATIONS { uuid id PK }
  INVITATION_GUESTS { uuid id PK uuid invitation_id FK uuid guest_id FK string guest_token_hash int max_attendees }
  RSVP_RESPONSES { uuid id PK uuid invitation_guest_id FK string attendance_status int attendee_count jsonb answers datetime responded_at }
  GUESTBOOK_MESSAGES { uuid id PK uuid invitation_id FK uuid invitation_guest_id FK string display_name text message string moderation_status }
  CHECKINS { uuid id PK uuid invitation_guest_id FK uuid event_session_id FK datetime checked_in_at uuid checked_in_by FK }
  EVENT_SESSIONS { uuid id PK }
  USERS { uuid id PK }
```

### 12.5 Features & Monetization

```mermaid
erDiagram
  PLANS ||--o{ PLAN_FEATURES : includes
  FEATURES ||--o{ PLAN_FEATURES : entitled
  FEATURES ||--o{ INVITATION_FEATURES : configured
  INVITATIONS ||--o{ INVITATION_FEATURES : enables
  EVENT_TYPES ||--o{ EVENT_TYPE_FEATURES : defaults
  FEATURES ||--o{ EVENT_TYPE_FEATURES : offered
  PLANS { uuid id PK }
  FEATURES { uuid id PK string feature_key string name }
  PLAN_FEATURES { uuid id PK uuid plan_id FK uuid feature_id FK boolean enabled jsonb limits }
  INVITATIONS { uuid id PK }
  INVITATION_FEATURES { uuid id PK uuid invitation_id FK uuid feature_id FK boolean enabled jsonb config }
  EVENT_TYPES { uuid id PK }
  EVENT_TYPE_FEATURES { uuid id PK uuid event_type_id FK uuid feature_id FK boolean default_enabled }
```

### 12.6 Media & Publishing

```mermaid
erDiagram
  TENANTS ||--o{ MEDIA_ASSETS : owns
  USERS ||--o{ MEDIA_ASSETS : uploads
  INVITATIONS ||--o{ INVITATION_MEDIA : uses
  MEDIA_ASSETS ||--o{ INVITATION_MEDIA : referenced
  INVITATIONS ||--o{ INVITATION_PUBLICATIONS : publishes
  INVITATIONS ||--o{ INVITATION_DOMAINS : exposes
  TENANTS ||--o{ AUDIT_LOGS : records
  USERS o|--o{ AUDIT_LOGS : acts
  TENANTS { uuid id PK }
  USERS { uuid id PK }
  INVITATIONS { uuid id PK }
  MEDIA_ASSETS { uuid id PK uuid tenant_id FK uuid uploaded_by FK string storage_key string mime_type bigint file_size }
  INVITATION_MEDIA { uuid id PK uuid invitation_id FK uuid media_asset_id FK string usage_type int sort_order }
  INVITATION_PUBLICATIONS { uuid id PK uuid invitation_id FK int version jsonb published_snapshot datetime published_at }
  INVITATION_DOMAINS { uuid id PK uuid invitation_id FK string hostname string verification_status }
  AUDIT_LOGS { uuid id PK uuid tenant_id FK uuid actor_user_id FK string action string entity_type uuid entity_id jsonb metadata }
```

### 12.7 Tambahan tabel untuk implementasi penuh

- `managed_service_orders`: tenant, customer, assigned operator, status, scope, price, approval.
- `payments`, `invoices`, `billing_events`: diperlukan bila Phase 2 billing diimplementasikan.
- `whatsapp_message_jobs`, `whatsapp_delivery_events`, `contact_consents`: diperlukan untuk integrasi WhatsApp resmi, bukan MVP click-to-chat.
- `invitation_view_events` atau agregasi harian: untuk basic analytics; batasi data personal dan retensi.
- `guest_groups`, `guest_group_members`: kategori Family, Friends, VIP, Corporate.
- `publication_access_policies`: aturan token/password/expiry bila tidak cukup dengan kolom konfigurasi invitation.
- `gift_accounts` dan `donation_campaigns`: entitas terpisah untuk data keuangan yang memerlukan audit dan validasi.

## 13. Relational vs JSONB

| Relational | JSONB |
|---|---|
| users, tenants, event types, invitations | custom fields spesifik tipe acara |
| event sessions, locations, participants | section content/config/data_binding |
| guests, invitation_guests, RSVP, checkins | theme tokens |
| subscriptions, features, publication versions | schema definitions, conditional rules |

**Aturan:** data yang perlu filtering, foreign key, uniqueness, audit, atau update independen sebaiknya relasional. Gunakan JSONB untuk struktur dinamis yang divalidasi dengan schema dan diberi versi. Jangan mengandalkan JSONB untuk kontrol akses.

## 14. Constraints & Indexes

| Tabel | Constraint penting |
|---|---|
| `users` | `UNIQUE(email)` (case-insensitive secara konsisten) |
| `tenants` | `UNIQUE(slug)` |
| `tenant_members` | `UNIQUE(tenant_id,user_id)` |
| `event_categories`, `event_types` | `UNIQUE(slug)` atau scope kategori yang eksplisit |
| `event_type_schemas` | `UNIQUE(event_type_id,version)` |
| `field_definitions` | `UNIQUE(field_key)` |
| `schema_fields` | `UNIQUE(schema_id,field_id)` |
| `template_versions` | `UNIQUE(template_id,version)` |
| `template_event_types` | `UNIQUE(template_id,event_type_id)` |
| `section_definitions` | `UNIQUE(section_key)` |
| `section_versions` | `UNIQUE(section_definition_id,version)` |
| `invitation_content`, `invitation_themes` | `UNIQUE(invitation_id)` |
| `invitation_guests` | `UNIQUE(invitation_id,guest_id)` |
| `plan_features` | `UNIQUE(plan_id,feature_id)` |
| `invitation_features` | `UNIQUE(invitation_id,feature_id)` |
| `event_type_features` | `UNIQUE(event_type_id,feature_id)` |
| `invitation_publications` | `UNIQUE(invitation_id,version)` |
| `invitation_domains` | `UNIQUE(hostname)` |
| `checkins` | `UNIQUE(invitation_guest_id,event_session_id)` untuk satu check-in per sesi |

**Slug:** tetapkan route sebelum migrasi. Jika `/i/{slug}`, global unique slug. Jika `/{tenantSlug}/{invitationSlug}`, `UNIQUE(tenant_id,slug)`.

**Indexes:** `tenant_id` pada tabel tenant-scoped, `(invitation_id,sort_order)` pada sections, `(invitation_id,starts_at)` pada sessions, `invitation_id` pada guestbook/RSVP join path, dan index status/date untuk dashboard. Tambahkan GIN JSONB hanya setelah query pattern terbukti membutuhkan. FK sesi-lokasi wajib memastikan lokasi milik invitation yang sama. FK lintas tenant harus dilindungi oleh composite FK, RLS, atau validasi transaksional yang diuji.

**Check:** `attendee_count >= 0`, `max_attendees >= 1`, `ends_at >= starts_at`, `sort_order >= 0`, token hash unik saat non-null, allowed enum states.

## 15. API Contract Draft (Versioned REST)

Semua endpoint admin/customer menggunakan authentication + tenant authorization. **Seluruh path pada tabel berikut relatif terhadap prefix `/api/v1`**, kecuali halaman publik `/i/{slug}`.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/event-categories` | Katalog kategori |
| GET | `/event-types?category=...` | Jenis acara |
| GET | `/event-types/{id}/schema` | Schema aktif |
| GET | `/templates?eventType=...` | Template kompatibel |
| POST | `/tenants/{tenantId}/invitations` | Create draft |
| GET | `/tenants/{tenantId}/invitations` | List |
| GET/PATCH | `/tenants/{tenantId}/invitations/{id}` | Detail/update |
| POST | `/tenants/{tenantId}/invitations/{id}/duplicate` | Duplicate |
| PUT | `/tenants/{tenantId}/invitations/{id}/content` | Update common/custom fields |
| PUT | `/tenants/{tenantId}/invitations/{id}/sections` | Reorder/update sections |
| PUT | `/tenants/{tenantId}/invitations/{id}/theme` | Update theme |
| POST | `/tenants/{tenantId}/invitations/{id}/preview` | Preview draft authorized |
| POST | `/tenants/{tenantId}/invitations/{id}/publish` | Validate dan snapshot |
| POST | `/tenants/{tenantId}/invitations/{id}/unpublish` | Nonaktifkan publikasi |
| GET/POST | `/tenants/{tenantId}/invitations/{id}/guests` | List/add guests |
| POST | `/tenants/{tenantId}/invitations/{id}/guests/import` | Import CSV/XLSX |
| GET | `/tenants/{tenantId}/invitations/{id}/analytics` | Ringkasan statistik |
| GET | `/i/{slug}` | Halaman undangan publik, bukan JSON API |
| POST | `/public/invitations/{slug}/rsvp` | RSVP dengan token/akses valid |
| POST | `/public/invitations/{slug}/guestbook` | Guestbook dengan rate limit |

**Standar API:** pagination, filter/sort whitelist, error envelope stabil, request validation, idempotency key untuk publish/payment/send jobs, audit perubahan sensitif, rate limits untuk public endpoints. Jangan mengekspos token tamu melalui analytics atau referer.

## 16. WhatsApp Distribution

### MVP

- Template pesan dapat diedit: salam, nama tamu, nama acara, tanggal, URL.
- Tombol Share WhatsApp membuka click-to-chat dengan teks URL-encoded.
- Per tamu, buat URL personal berbasis token acak jika mode personalized/private.
- User menekan Send di WhatsApp; sistem tidak menyatakan berhasil dikirim.
- Bulk preparation dapat berupa daftar tamu dan tombol share individual, bukan bot spam.

**Contoh pesan:**

> Halo Bapak/Ibu {guest_name}, kami mengundang Anda ke {event_title} pada {event_date}. Detail undangan: {guest_invitation_url}

### Phase 2

Integrasi WhatsApp Business Platform: consent/opt-in, approved templates untuk kategori pesan yang memerlukan, webhook delivery/read bila tersedia, throttling, retry, unsubscribe/opt-out, billing/provider costs, dan audit. Implementasi mengikuti dokumentasi dan kebijakan provider yang berlaku saat pengembangan.

## 17. Publication & Rendering

### Publish transaction

1. Ambil draft dan schema/template/section versions yang dipin.
2. Validasi field wajib, sessions/locations, section config, media references, entitlements.
3. Bentuk **public-safe immutable snapshot** berisi data yang boleh dirender.
4. Simpan snapshot versi baru secara atomik; set current publication pointer.
5. Invalidate cache public; tampilkan versi baru.

### Public rendering

Resolve slug/domain → check status/visibility/access → load current published snapshot → resolve guest-specific safe data → render sections berdasarkan `sort_order` → hydrate interaksi yang dibutuhkan. **Private data tidak boleh masuk HTML atau API payload sebelum otorisasi.**

### Snapshot sample

```json
{
  "publication_version": 1,
  "event_type": "wedding",
  "schema_version": 1,
  "template_version": 1,
  "theme": {"colors": {"primary": "#795548"}},
  "sessions": [{"title": "Akad", "starts_at": "2027-01-10T09:00:00+08:00", "timezone": "Asia/Makassar"}],
  "sections": [
    {"key": "cover", "version": 1, "sort_order": 1, "enabled": true, "content": {"heading": "Undangan Pernikahan"}},
    {"key": "rsvp", "version": 1, "sort_order": 2, "enabled": true, "config": {"deadline": "2027-01-09T23:59:00+08:00"}}
  ]
}
```

Contoh di atas adalah **data ilustratif**, bukan data pelanggan nyata.

## 18. Security, Privacy, Quality

- Password hashing dengan algoritme standar kuat; MFA untuk admin bila memungkinkan.
- Tenant isolation di seluruh query dan object storage access; uji cross-tenant IDOR.
- RBAC per operasi, audit untuk publish, perubahan akses, managed-service impersonation/delegation.
- Token personal acak dan berumur terbatas sesuai kebijakan, simpan hash, revoke/rotate; hindari token di logs.
- RSVP/guestbook anti-spam, rate limit, CSRF protection bila cookie-based, sanitasi HTML dan validasi upload.
- Anak dan data pribadi: minimisasi data, pengaturan visibilitas, retensi dan penghapusan data.
- SEO: Open Graph untuk public page; `noindex` untuk unlisted/private/personalized.
- Media: MIME sniffing, size limits, malware scanning sesuai risiko, signed URLs untuk privat.
- Accessibility: semantic HTML, keyboard navigation, kontras, reduced motion, audio tidak autoplay dengan suara tanpa interaksi pengguna.
- Performance: mobile-first, lazy-load images, responsive image variants, CDN/cache publik.
- Backup dan restore test; migration rollback strategy; structured logging tanpa PII/token.

## 19. MVP Definition of Done / Acceptance Criteria

1. Customer dapat login, membuat draft untuk ketujuh tipe MVP, menyimpan dan melanjutkan edit.
2. Schema yang berbeda menampilkan field berbeda; publish menolak field wajib yang kosong dengan error per field.
3. Satu invitation dapat punya dua sesi (mis. akad dan resepsi) dan dua lokasi berbeda.
4. Pengguna dapat memilih minimal dua template kompatibel untuk satu event type; mengganti template tidak menghapus data acara.
5. Pengguna dapat enable/disable, reorder, edit, dan preview section di mobile/desktop.
6. Draft tidak terlihat di public URL; publish membuat snapshot; edit setelah publish tidak mengubah publik sampai republish.
7. Public URL dapat dibuka anonim; private URL tanpa token valid ditolak server-side; unlisted tidak diperlakukan sebagai secure.
8. Impor tamu CSV/XLSX menangani duplikat, baris invalid, dan laporan hasil import.
9. Personalized link menampilkan nama tamu yang sesuai dan tidak membuka data tamu lain.
10. WhatsApp share menyiapkan pesan personal; UI tidak menyatakan delivered/read tanpa provider data.
11. RSVP mencatat respons dan revisi; validasi jumlah hadir tidak melebihi kapasitas per tamu dan deadline.
12. Guestbook mendukung moderation dan anti-spam; pesan tidak langsung tampil jika approval diwajibkan.
13. Galeri, maps, countdown, music (user-initiated), dan gift details tampil sesuai section dan entitlement.
14. Customer tidak dapat mengakses undangan tenant lain meski mengetahui UUID.
15. Operator jasa dapat mengelola undangan customer hanya dengan akses yang didelegasikan dan diaudit.
16. Admin dapat mengelola event type, template, section definitions, dan melihat aktivitas tanpa bypass privasi.
17. Semua endpoint kritis punya integration tests, termasuk akses lintas tenant dan publish transaction.
18. Halaman undangan nyaman dipakai pada layar 320px dan tidak memiliki horizontal overflow.

## 20. Delivery Roadmap & Dependency Order

| Fase | Output | Dependensi |
|---|---|---|
| 0. Discovery | final stack, routing slug, billing model, MVP types, UI design tokens | keputusan produk |
| 1. Foundation | auth, users, tenants, roles, migrations, seed catalog | 0 |
| 2. Schema & Events | event schemas, reusable groups, participants, sessions, locations | 1 |
| 3. Invitation Engine | CRUD, draft, validation, media upload | 2 |
| 4. Templates & Sections | registry, versioning, renderer, builder, themes | 3 |
| 5. Publishing | preview, snapshot, public/private routes, OG | 4 |
| 6. Guest & Interaction | guests/import, tokens, WhatsApp share, RSVP, guestbook | 5 |
| 7. MVP Operations | admin, managed service, basic analytics, QA/security | 6 |
| 8. Phase 2 | billing, WA API, QR check-in, custom domain, advanced analytics | MVP stable |
| 9. Phase 3 | ticketing, advanced builder, white label | Phase 2 |

### Migration order (baseline)

1. `users`, `tenants`, `tenant_members`.
2. `event_categories`, `event_types`, `field_definitions`, `event_type_schemas`, `schema_fields`.
3. `templates`, `template_versions`, `template_event_types`, `section_definitions`, `section_versions`, `template_sections`.
4. `invitations`, `invitation_content`, `invitation_participants`, `event_locations`, `event_sessions`, `invitation_sections`, `invitation_themes`.
5. `media_assets`, `invitation_media`.
6. `guests`, `guest_groups`, `guest_group_members`, `invitation_guests`, `rsvp_responses`, `guestbook_messages`, `checkins` (checkins boleh ditunda Phase 2).
7. `features`, `event_type_features`, `invitation_features`, `plans`, `plan_features`, `subscriptions`.
8. `invitation_publications`, `invitation_domains`, `audit_logs`, `invitation_view_events`.
9. `managed_service_orders`; Phase 2 payment/WhatsApp tables sesuai kebutuhan.

Perhatikan urutan FK: `invitations` merujuk `template_versions` dan `event_type_schemas`, sehingga keduanya harus dibuat lebih dulu. `event_sessions` merujuk `event_locations`.

## 21. AI Coding Agent Instructions

**Tujuan:** implementasikan sistem nyata, bukan mock UI saja.

1. Baca seluruh dokumen dan buat daftar asumsi/keputusan yang masih terbuka sebelum coding.
2. Ikuti fase implementasi berurutan; jangan mengimplementasikan Phase 2/3 sebagai syarat MVP.
3. Tetapkan satu canonical data model; jangan menduplikasi tanggal sesi/lokasi di JSONB dan tabel relasional.
4. Gunakan migrations, constraints, seeds, DTO/schema validation, dan integration tests.
5. Jangan hardcode 62 halaman berbeda: gunakan event schema + section renderer + template registry.
6. Gunakan server-side tenant authorization dan public access policy di semua jalur data.
7. Versioning template/schema/section harus kompatibel dengan snapshot publikasi lama.
8. Setiap feature gated oleh kombinasi plan entitlement + invitation configuration + access control.
9. Semua perubahan data sensitif/audit-critical dicatat.
10. Setiap fase menghasilkan kode, migrations, tests, seed data, API contract, dan README yang dapat dijalankan.
11. Jika detail belum diputuskan, pilih default aman dan dokumentasikan; jangan mengarang integrasi berbayar atau status delivery.
12. Validasi end-to-end: create → configure → preview → publish → guest share → RSVP → republish → rollback.

### Deliverables yang diminta dari agent

- Struktur repository dan dokumentasi setup.
- SQL/ORM migrations dan ERD final yang sinkron dengan schema aktual.
- Backend REST API + OpenAPI.
- Customer/Admin/Public frontend responsif.
- Seed 7 kategori/62 event types, 51 section definitions, minimal dua template kompatibel untuk setiap event type MVP.
- Test suite unit/integration/e2e + sample data **sintetis yang jelas ditandai**.
- Deployment configuration, env example, logging, backup/restore runbook.
- Feature matrix dan changelog per fase.

## 22. Open Decisions (Wajib Ditinjau Sebelum Implementasi)

1. **Stack final:** Next.js + Django REST Framework atau stack lain.
2. **URL strategy:** global `/i/{slug}` atau tenant-scoped URL.
3. **Tenant model:** apakah user individu selalu memiliki tenant personal.
4. **Authentication:** email/password, social login, magic link, MFA admin.
5. **Payment provider dan harga:** belum dipilih; jangan menulis nominal paket sebagai fakta.
6. **Branding/design system:** identitas visual platform belum dipilih.
7. **RSVP anonim:** apakah diizinkan pada undangan publik; jika ya, bagaimana deduplikasi dan rate limit.
8. **Invitation expiration:** default archive policy dan retensi data.
9. **Custom domain:** hanya Phase 2; tentukan DNS/SSL workflow nanti.
10. **Media quotas:** limit per paket dan kebijakan storage.
11. **Guest consent & privacy notice:** alur pengumpulan data dan opt-out.
12. **Custom event schema:** batas field, izin rich text, dan policy custom section.

## 23. Non-Goals MVP

- Tidak ada pengiriman WhatsApp massal otomatis.
- Tidak ada klaim delivered/read untuk click-to-chat.
- Tidak ada payment gateway atau ticketing penuh pada MVP.
- Tidak ada white-label atau domain kustom pada MVP.
- Tidak ada microservices wajib.
- Tidak ada 62 template UI terpisah; reuse component adalah persyaratan.

## 24. Ringkasan Baseline v1.0

Platform ini dibangun dari **1 invitation engine**, **7 kategori**, **62 event types**, **dynamic form schemas**, **51 section types**, **versioned templates**, **tenant-aware guest management**, **public/private/personalized publication**, **WhatsApp sharing**, **RSVP/guestbook**, **immutable snapshots**, serta model **Hybrid SaaS + Jasa**. Prioritas utama adalah menghasilkan MVP yang aman, benar secara data, dan bisa dikembangkan tanpa mengulang fondasi.


---

# PART II: IMPLEMENTATION HARDENING v2.0

> Bagian ini melengkapi baseline di atas. Jika terdapat konflik, **aturan v2.0 mengungguli baseline v1.0**. Semua keputusan bertanda `DEFAULT` adalah asumsi implementasi yang dapat diubah sebelum development, bukan fakta bisnis yang telah disetujui.

## 25. Product Decisions & Scope Freeze

| ID | Keputusan v2.0 | Alasan / status |
|---|---|---|
| DEC-01 | DEFAULT: stack Next.js (TypeScript) + Django REST Framework + PostgreSQL | Memisahkan UI/SSR dari API, selaras opsi awal; perlu persetujuan final |
| DEC-02 | DEFAULT: public route `/i/{slug}` dengan slug unik global; tenant dashboard `/app/...` | Sederhana untuk sharing WA; slug global wajib unique |
| DEC-03 | DEFAULT: setiap customer memiliki satu tenant personal saat registrasi; dapat membuat tenant bisnis lain | Semua resource tetap tenant-scoped |
| DEC-04 | DEFAULT: email/password dengan verified email, reset password; admin MFA | Minimum keamanan akun |
| DEC-05 | MVP tanpa payment gateway; paket dan entitlement dapat dikonfigurasi admin, tanpa checkout | Tidak memblokir MVP dengan billing |
| DEC-06 | Tujuh tipe MVP: Wedding, Birthday, Aqiqah, Khitanan, Pengajian, Tasyakuran, Custom | Memisahkan Pengajian dan Tasyakuran |
| DEC-07 | Private = guest token valid; public RSVP hanya untuk guest terdaftar pada MVP | Menghindari RSVP anonim yang sulit dideduplikasi |
| DEC-08 | Default RSVP per invitation party, bukan per individu; anggota opsional | Mendukung 'Andi dan keluarga' |
| DEC-09 | DEFAULT: undangan tetap dapat dibaca setelah acara; archive manual, expiry opsional | Menghindari broken link tak terduga |
| DEC-10 | DEFAULT: tidak ada autoplay musik bersuara; mulai setelah interaksi pengguna | Browser/mobile UX dan aksesibilitas |
| DEC-11 | DEFAULT: draft update memakai optimistic concurrency `revision` integer | Mencegah lost updates editor |
| DEC-12 | DEFAULT: public/private guest tokens memakai opaque random 256-bit dan disimpan sebagai hash | Token tidak dapat ditebak |
| DEC-13 | DEFAULT: minimum 2 template kompatibel untuk masing-masing 7 tipe MVP | Acceptance criteria konkret |

**Pemisahan scope:** `P0` = perlu ditetapkan/diimplementasikan sebelum modul inti; `P1` = wajib sebelum production MVP; `P2` = roadmap. P0 tidak berarti seluruh fitur lanjutan harus dibangun.

## 26. Business Rules & Invariants

### 26.1 Ownership dan managed service

- Setiap invitation memiliki satu `tenant_id` owner. Operator jasa **tidak** menjadi owner kecuali kontrak layanan eksplisit menetapkan sebaliknya.
- `managed_service_orders` menghubungkan customer tenant, operator user, scope akses, status persetujuan, dan audit; akses operator dicabut saat order selesai/ditutup.
- Customer dapat preview dan approve sebelum publish. Operator tidak boleh mengubah entitlement atau mengekspor daftar tamu tanpa izin role.
- Transfer ownership lintas tenant bukan MVP. Jika diperlukan nanti, buat proses eksplisit yang memigrasi seluruh guest/media/references secara atomik dan diaudit.

### 26.2 Entitlement vs billing

- `features` dan `plan_features` tetap ada pada MVP sebagai konfigurasi; `subscriptions` boleh berisi paket free/default yang dibuat otomatis, tanpa transaksi.
- **Effective feature** = tenant entitlement AND invitation enabled AND event/section compatibility AND access policy.
- Limit seperti `max_invitations`, `max_media_bytes`, `max_guests`, `max_sections` harus diperiksa di backend dengan error terstruktur.
- Phase 2: model langganan dan one-time invitation purchase adalah dua produk berbeda. Jangan menonaktifkan undangan terbit secara tiba-tiba karena pembayaran gagal; definisikan grace period, notifikasi, dan kebijakan akses sebelum mengaktifkan billing.

### 26.3 Canonical data dan referensi

- `event_sessions` adalah satu-satunya sumber jadwal; `event_locations` satu-satunya sumber venue; `invitation_participants` satu-satunya sumber profil terstruktur.
- Field seperti `wedding_date` boleh tampil sebagai input/derived display, tetapi mapping ke sesi harus eksplisit dan tidak membuat dua nilai yang bisa bertentangan.
- `invitation_content.custom_data` menyimpan field event-type yang tidak dinormalisasi, divalidasi oleh schema version terpin.
- Semua referensi media harus milik tenant yang sama atau merupakan aset template publik yang dilisensikan.

## 27. State Machines & Lifecycle

### 27.1 Invitation, publication, event

| Domain | State | Transisi yang diizinkan |
|---|---|---|
| Invitation | `draft`, `published`, `unpublished`, `archived` | draft→published; published→unpublished/archived; unpublished→published/archived; archived→unpublished setelah restore |
| Publication job | `never_published`, `up_to_date`, `dirty`, `publishing`, `failed` | edit published→dirty; publish→publishing→up_to_date atau failed |
| Event | `upcoming`, `ongoing`, `completed`, `cancelled` | derived dari sesi + explicit cancellation flag; jangan disamakan dengan publication |

- `unpublish` mematikan public access tetapi tidak menghapus snapshot historis.
- `archive` menyembunyikan dari daftar aktif; pemilik dapat restore. Soft delete berbeda dari archive.
- `publish` harus idempotent untuk revision yang sama; bila validasi gagal, pointer publikasi aktif tidak berubah.
- `rollback` memilih snapshot lama lalu membuat **versi publikasi baru** dari konten snapshot tersebut (audit tetap append-only); jangan mengubah snapshot historis.
- `current_publication_id` pada `invitations` mengacu ke snapshot yang aktif; boleh null untuk draft/unpublished. Untuk unpublish, pertahankan `last_publication_id` jika perlu history.
- Draft `revision` naik pada setiap update; update wajib mengirim `If-Match` atau revision. Conflict menghasilkan `409 CONFLICT`.

### 27.2 Contoh transisi

1. Wedding dipublish sebagai publication v1; tamu melihat v1.
2. Owner mengganti template dan tanggal pada draft revision 8; tamu **tetap** melihat v1.
3. Owner publish; validasi dan snapshot v2 sukses secara atomik; tamu melihat v2.
4. Owner rollback ke konten v1; sistem membuat v3 dengan konten v1 dan mencatat audit.
5. Owner unpublish; akses publik mengembalikan halaman unavailable (bukan draft).

## 28. Guest Recipient & Invitation Party Model

### 28.1 Entitas tambahan

- `invitation_parties`: `id`, `tenant_id`, `invitation_id`, `display_name`, `primary_guest_id`, `max_attendees`, `access_token_hash`, `token_expires_at`, `revoked_at`, `created_at`.
- `invitation_party_members`: `id`, `party_id`, `guest_id`, `role` (`primary|member`), `attendance_status` nullable, `sort_order`.
- `guest_groups`: `id`, `tenant_id`, `name` (mis. VIP, Keluarga, Teman).
- `guest_group_members`: `guest_group_id`, `guest_id`.
- `invitation_guests` dari baseline **dipertahankan sebagai membership/link ke invitation party atau digantikan dalam migration v2.0**, bukan dua sumber kebenaran. **Pilihan final v2.0: gunakan `invitation_parties` + `invitation_party_members`; jangan buat `invitation_guests` baru dalam physical schema.**
- `rsvp_responses` FK ke `invitation_party_id`; `checkins` FK ke `party_member_id` untuk individual check-in Phase 2; `guestbook_messages` boleh FK nullable ke party/member.

### 28.2 Invariants

- Satu party berada pada satu invitation; semua member guest berasal dari tenant invitation yang sama.
- `UNIQUE(party_id,guest_id)`; satu guest boleh muncul pada beberapa party hanya jika business rule mengizinkan, **DEFAULT**: satu party per guest per invitation (`UNIQUE(invitation_id,guest_id)` melalui membership association/constraint aplikasi transaksional).
- `max_attendees >= 1`; `0 <= rsvp.attendee_count <= party.max_attendees`.
- Link private memakai party token, bukan `?to=name` sebagai authorization. `?to=` boleh untuk sapaan non-sensitif pada public invite, tetapi tidak dipercaya sebagai identitas.
- Forwarded private link dapat dipakai oleh siapa saja yang memegang token. Untuk undangan sensitif, opsi tambahan OTP/login (P2); tampilkan peringatan kepada owner.
- RSVP terbaru per party menjadi effective state; history tetap append-only. Saat submit, validasi deadline dan gunakan transaksi agar dua perangkat tidak membuat current state tidak konsisten.
- Tamu publik tanpa party tidak dapat RSVP di MVP; guestbook anonim hanya jika owner mengaktifkan dan anti-spam berjalan.

### 28.3 Flow penerima

Link WA → validasi visibility/token → cover dan tombol Buka Undangan → personalized greeting → sections → RSVP (attend/decline, jumlah, catatan) → receipt state → update sebelum deadline → guestbook jika diizinkan. Saat expired/revoked, tampilkan status yang tidak membocorkan keberadaan tamu.

### 28.4 ERD guest v2.0 (menggantikan diagram 12.4 untuk implementasi)

```mermaid
erDiagram
  TENANTS ||--o{ GUESTS : owns
  TENANTS ||--o{ GUEST_GROUPS : defines
  GUEST_GROUPS ||--o{ GUEST_GROUP_MEMBERS : contains
  GUESTS ||--o{ GUEST_GROUP_MEMBERS : belongs
  INVITATIONS ||--o{ INVITATION_PARTIES : invites
  GUESTS ||--o{ INVITATION_PARTY_MEMBERS : member
  INVITATION_PARTIES ||--o{ INVITATION_PARTY_MEMBERS : includes
  INVITATION_PARTIES ||--o{ RSVP_RESPONSES : submits
  INVITATIONS ||--o{ GUESTBOOK_MESSAGES : receives
  INVITATION_PARTIES o|--o{ GUESTBOOK_MESSAGES : authors
  INVITATION_PARTY_MEMBERS ||--o{ CHECKINS : checks_in
  EVENT_SESSIONS ||--o{ CHECKINS : at
  TENANTS { uuid id PK }
  INVITATIONS { uuid id PK uuid tenant_id FK }
  GUESTS { uuid id PK uuid tenant_id FK string name string email string phone }
  GUEST_GROUPS { uuid id PK uuid tenant_id FK string name }
  GUEST_GROUP_MEMBERS { uuid guest_group_id FK uuid guest_id FK }
  INVITATION_PARTIES { uuid id PK uuid invitation_id FK uuid tenant_id FK uuid primary_guest_id FK string display_name int max_attendees string access_token_hash datetime token_expires_at }
  INVITATION_PARTY_MEMBERS { uuid id PK uuid party_id FK uuid guest_id FK string role int sort_order }
  RSVP_RESPONSES { uuid id PK uuid invitation_party_id FK string attendance_status int attendee_count jsonb answers datetime responded_at }
  GUESTBOOK_MESSAGES { uuid id PK uuid invitation_id FK uuid invitation_party_id FK string display_name text message string moderation_status }
  CHECKINS { uuid id PK uuid party_member_id FK uuid event_session_id FK datetime checked_in_at }
  EVENT_SESSIONS { uuid id PK }
```

## 29. Template, Theme & Section Contract v2.0

### 29.1 Compatibility

- Template version memiliki `supported_event_type_ids` melalui relasi template compatibility dan daftar required/optional section keys.
- Saat memilih template: validasi event type, required sections, data bindings, feature entitlements, renderer version availability.
- Saat switch template: buat preview mapping, pertahankan canonical data, cocokkan section by key, simpan konten custom yang tidak cocok sebagai `orphaned_section_content` yang dapat dipulihkan; jangan hapus diam-diam.
- Jika renderer section version tidak tersedia, public renderer menampilkan fallback aman atau menolak publish, bukan crash. Published snapshot lama harus tetap bisa dirender melalui compatibility layer.

### 29.2 Design tokens

```json
{
  "schema_version": 1,
  "colors": {"primary": "#8B5E3C", "secondary": "#F5E6D3", "background": "#FFFFFF", "text": "#333333", "surface": "#FAF8F5"},
  "typography": {"heading_family": "Playfair Display", "body_family": "Inter", "fallback": "serif, sans-serif", "scale": {"base_px": 16, "heading_px": 32}},
  "spacing": {"section_px": 48, "container_max_px": 960},
  "radius": {"card_px": 16},
  "motion": {"preset": "fade", "respect_reduced_motion": true}
}
```

- Urutan cascade: platform defaults → template version defaults → invitation theme override → section override.
- Token disanitasi dan divalidasi terhadap schema, bukan CSS mentah arbitrary.
- Setiap section mendukung breakpoint mobile 320px; heading/warna harus memenuhi aksesibilitas yang ditargetkan.

### 29.3 Data binding

```json
{
  "section_key": "event_schedule",
  "version": 1,
  "data_binding": {"source": "event_sessions", "selector": "all", "fields": ["title", "starts_at", "timezone", "location"]},
  "content": {"heading": "Rangkaian Acara"},
  "config": {"variant": "timeline", "show_timezone": true}
}
```

Binding source harus dari registry allowlist, bukan expression/SQL yang bisa disisipkan user. Resolver hanya mengekspor field public-safe. Section `rsvp`, `guestbook`, dan `digital_gift` memeriksa access + entitlement server-side.

## 30. Physical Database Specification: Minimum Delta

**Diagram baseline adalah logical ERD, bukan migration final.** Physical schema harus mengadopsi koreksi berikut:

| Tabel | Tambahan/aturan fisik |
|---|---|
| `invitations` | `revision bigint NOT NULL DEFAULT 1`, `current_publication_id uuid NULL`, `published_at timestamptz`, `deleted_at timestamptz NULL`, `visibility enum`, `status enum` |
| `invitation_publications` | `id`, `invitation_id`, `version int`, `source_revision bigint`, `snapshot jsonb NOT NULL`, `snapshot_checksum`, `created_by`, `published_at`; immutable |
| `invitation_parties` | `invitation_id`, `tenant_id`, `primary_guest_id`, `display_name`, `max_attendees`, `access_token_hash`, `token_expires_at`, `revoked_at` |
| `invitation_party_members` | `party_id`, `guest_id`, `role`, `sort_order`, optional `rsvp_status` jika per-person mode diaktifkan nanti |
| `rsvp_responses` | `invitation_party_id`, `attendance_status`, `attendee_count`, `answers jsonb`, `response_revision`, `responded_at`; append-only |
| `invitation_sections` | `section_version_id`, `template_section_id NULL`, `sort_order`, `enabled`, `content`, `config`, `data_binding`, `revision`, `updated_at` |
| `media_assets` | `tenant_id`, `storage_key`, `mime_type`, `bytes`, `visibility`, `scan_status`, `deleted_at`, `created_at` |
| `managed_service_orders` | `customer_tenant_id`, `operator_user_id`, `status`, `scope jsonb`, `approved_at`, `closed_at` |
| `distribution_attempts` | `invitation_party_id`, `channel`, `state`, `message_version`, `opened_at`, `manually_marked_sent_at`, `actor_user_id` |
| `audit_logs` | `tenant_id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `request_id`, `metadata`, `created_at` |

### Constraints penting v2.0

- `UNIQUE(invitations.slug)` untuk route default `/i/{slug}`.
- `UNIQUE(invitation_publications.invitation_id, version)`; `current_publication_id` FK ke publication milik invitation yang sama, ditangani melalui deferrable/composite FK atau validasi transaksi yang diuji.
- `UNIQUE(invitation_parties.access_token_hash)` untuk hash non-null; token rotate/revoke tidak menghapus history.
- `UNIQUE(invitation_party_members.party_id, guest_id)`.
- `UNIQUE(guest_group_members.guest_group_id, guest_id)`.
- `CHECK(attendee_count >= 0)`, `CHECK(max_attendees >= 1)`, `CHECK(ends_at >= starts_at)`.
- Untuk guest party yang berada dalam satu tenant, gunakan composite keys/FKs atau trigger/database RLS yang diuji; aplikasi juga harus memvalidasi.
- `CHECK(status IN (...))` atau PostgreSQL enums dengan migration strategy eksplisit.
- `sort_order` tidak wajib unik selama reordering transaction dapat menormalisasi urutan; renderer selalu order by `(sort_order,id)` untuk determinisme.

### Index baseline

`invitations(tenant_id,status,updated_at DESC)`, `event_sessions(invitation_id,starts_at)`, `invitation_sections(invitation_id,sort_order)`, `invitation_parties(invitation_id)`, `rsvp_responses(invitation_party_id,responded_at DESC)`, `guestbook_messages(invitation_id,moderation_status,created_at DESC)`, `distribution_attempts(invitation_party_id,created_at DESC)`, `audit_logs(tenant_id,created_at DESC)`.

### Migration order v2.0

1. Identity/tenant, event catalog, schema definitions.
2. Template/section registries, template versions, compatibility.
3. Invitations (tanpa current publication FK sementara), content, participants, locations, sessions, sections, themes.
4. Media and association tables.
5. Guests, guest groups, invitation parties, members, RSVP, guestbook.
6. Features, plans, entitlement defaults, optional subscriptions.
7. Publications; add `current_publication_id` FK after publications exist.
8. Audit, managed-service orders, distribution attempts, analytics.
9. Phase 2 checkins, provider message events, billing/payment/domain.

**Catatan migrasi:** diagram lama `invitation_guests` dan `checkins.invitation_guest_id` adalah model superseded; jangan generate keduanya bersama model party v2.0.

## 31. API Contract v2.0

### 31.1 Konvensi

- Base `/api/v1`; public page `/i/{slug}`.
- Auth dashboard: secure HttpOnly session cookie atau JWT dengan rotasi dan CSRF sesuai mode; **DEFAULT** session cookie + CSRF.
- Tenant ID tidak dianggap bukti izin; server memeriksa membership/role setiap request.
- Envelope sukses `{ "data": ..., "meta": ... }`; error `{ "error": { "code": ..., "message": ..., "details": [...] }, "request_id": "..." }`.
- `400` malformed, `401` unauthenticated, `403` forbidden, `404` not found/hidden, `409` revision conflict, `422` validation, `429` rate limited.
- `GET` list menggunakan cursor pagination dengan max page size default 100; filter dan sort allowlist.

### 31.2 Contoh create draft

`POST /api/v1/tenants/{tenantId}/invitations`

```json
{
  "event_type_slug": "wedding-invitation",
  "template_version_id": "00000000-0000-4000-8000-000000000001",
  "title": "Wedding Bagus & Ayu",
  "slug": "bagus-ayu"
}
```

Response `201`:

```json
{
  "data": {
    "id": "00000000-0000-4000-8000-000000000002",
    "status": "draft",
    "publication_status": "never_published",
    "visibility": "unlisted",
    "revision": 1,
    "schema_version": 1,
    "slug": "bagus-ayu"
  }
}
```

Contoh UUID dan data adalah sintetis.

### 31.3 Update dengan optimistic concurrency

`PATCH /api/v1/tenants/{tenantId}/invitations/{id}` dengan `If-Match: "7"`; jika revision server = 8, response `409` dengan `REVISION_CONFLICT` dan current revision.

### 31.4 Publish dan rollback

| Method | Path | Rule |
|---|---|---|
| POST | `/tenants/{tenantId}/invitations/{id}/publish` | Validasi semua field/section; idempotency key; snapshot baru; return publication ID/version |
| POST | `/tenants/{tenantId}/invitations/{id}/rollback` | Body `target_publication_id`; create new publication dari snapshot lama |
| POST | `/tenants/{tenantId}/invitations/{id}/unpublish` | Disable public access; keep history |
| GET | `/tenants/{tenantId}/invitations/{id}/publications` | Riwayat publikasi |
| POST | `/tenants/{tenantId}/invitations/{id}/restore` | Restore archived invitation bila authorized |

### 31.5 Guest and distribution API

| Method | Path | Rule |
|---|---|---|
| GET/POST | `/tenants/{tenantId}/invitations/{id}/parties` | List/create party |
| PATCH | `/tenants/{tenantId}/invitations/{id}/parties/{partyId}` | Update party, capacity, members |
| POST | `/tenants/{tenantId}/invitations/{id}/parties/import` | CSV/XLSX validation + import report |
| POST | `/tenants/{tenantId}/invitations/{id}/parties/{partyId}/rotate-token` | Revoke old token, issue new link |
| POST | `/tenants/{tenantId}/invitations/{id}/parties/{partyId}/prepare-share` | Message text and click-to-chat URL |
| POST | `/tenants/{tenantId}/invitations/{id}/parties/{partyId}/distribution-attempts` | Log opened/manually marked sent; not provider delivery |
| POST | `/public/invitations/{slug}/rsvp` | Access token + deadline + capacity + rate limit |
| POST | `/public/invitations/{slug}/guestbook` | Access policy + anti-spam + moderation |

### 31.6 Error example

```json
{
  "error": {
    "code": "PUBLISH_VALIDATION_FAILED",
    "message": "Undangan belum dapat dipublikasikan.",
    "details": [
      {"path": "event_sessions[0].starts_at", "code": "REQUIRED", "message": "Tanggal mulai wajib diisi."}
    ]
  },
  "request_id": "req_example_123"
}
```

**OpenAPI deliverable:** agent wajib menghasilkan `openapi.yaml` yang mencakup auth, request/response, enums, errors, examples, pagination, dan rate-limit behavior. Endpoint contoh di sini adalah rancangan, bukan dokumentasi API yang sudah berjalan.

## 32. Distribution & Notification Workflow

### 32.1 Distribution states (MVP)

`not_prepared` → `ready` → `opened_in_whatsapp` → `manually_marked_sent` → `responded`.

- `responded` berasal dari RSVP; dapat terjadi tanpa manual sent.
- `opened_in_whatsapp` hanya mencatat aksi UI, bukan bukti WhatsApp berhasil dibuka atau pesan terkirim.
- `manually_marked_sent` adalah klaim pengguna, bukan provider receipt.
- Hindari status linear yang memaksa RSVP menunggu sent; simpan event log dan turunkan display state dari event yang tersedia.
- Message template placeholders: `{guest_name}`, `{party_name}`, `{event_title}`, `{event_date}`, `{invitation_url}`; escape/encode dengan aman.

### 32.2 Notifications

| Trigger | Recipient | Channel MVP | Aturan |
|---|---|---|---|
| RSVP submitted/updated | Owner/editor | In-app dashboard | Deduplicate by response ID |
| Guestbook pending approval | Owner/moderator | In-app | Moderation queue |
| Publication successful/failed | Owner/editor | In-app | Record status and error |
| Event reminder | Guest | Manual WA share only MVP | No automatic WA without official provider |
| Managed service approval | Customer/operator | In-app | Requires delegated access |

Phase 2 dapat menambah email/provider notification dengan consent, queue, retry exponential backoff, dead-letter queue, dan unsubscribe.

## 33. UX Sitemap & Screen Contracts

### 33.1 Marketing/public

`/` home; `/templates` katalog/filter; `/templates/{slug}` preview; `/events` kategori; `/pricing` paket; `/services` jasa; `/faq`; `/login`; `/register`; `/i/{slug}` public invitation.

### 33.2 Customer dashboard

| Route contoh | Screen | Aksi utama |
|---|---|---|
| `/app` | Overview | Statistik undangan, draft, RSVP terbaru |
| `/app/invitations` | Invitation List | Search/filter/create/duplicate/archive |
| `/app/invitations/new` | Wizard | Event type → template → draft |
| `/app/invitations/{id}/edit` | Editor | Form, sessions, participants, sections, theme |
| `/app/invitations/{id}/preview` | Preview | Mobile/desktop, draft-only secure preview |
| `/app/invitations/{id}/publish` | Publish Review | Validation summary dan publish |
| `/app/invitations/{id}/guests` | Guests/Parties | Import, groups, link personal |
| `/app/invitations/{id}/share` | WhatsApp Distribution | Prepare/share/mark manually sent |
| `/app/invitations/{id}/rsvp` | RSVP | List, status, export |
| `/app/invitations/{id}/guestbook` | Moderation | Approve/reject/hide |
| `/app/invitations/{id}/analytics` | Analytics | Views, RSVP summary |
| `/app/settings` | Account/Workspace | Profile, members, permissions |

### 33.3 Admin dashboard

`/admin` overview; `/admin/users`; `/admin/tenants`; `/admin/event-catalog`; `/admin/schemas`; `/admin/templates`; `/admin/sections`; `/admin/plans`; `/admin/service-orders`; `/admin/moderation`; `/admin/audit`.

### 33.4 Editor interaction contract

- Desktop: left navigation tabs, center form/section controls, right live preview.
- Mobile: single-column editor dengan switch `Edit | Preview` dan sticky save/publish actions yang tidak menutupi konten.
- Wizard: Basic → Event/Sessions → Participants → Design/Sections → Guests → Preview/Publish.
- Autosave debounce **DEFAULT** 800 ms setelah input berhenti, tampilkan `Saving/Saved/Conflict/Error`.
- Publish hanya dari validasi server; invalid fields ditautkan ke tab/section relevan.
- Preview tidak dapat diindeks, tidak memunculkan data guest lain, dan tidak menghitung public views.
- Loading, empty, validation, conflict, offline, upload failed, token expired, permission denied, archived states harus dirancang untuk setiap screen terkait.

## 34. Analytics, Media & Retention

### 34.1 Metric definitions

- `page_views`: hit halaman publik yang berhasil dirender, exclude preview, bot bila dapat diidentifikasi.
- `unique_visitors`: estimasi browser unik dalam rentang waktu menggunakan identifier privacy-aware yang disetujui; **bukan jumlah orang pasti**.
- `invited_parties`: jumlah party aktif untuk invitation.
- `rsvp_responded_parties`: party dengan latest RSVP state valid.
- `confirmed_attendees`: jumlah `attendee_count` dari latest RSVP `attending`.
- `response_rate`: responded parties / invited parties; denominator 0 → tampilkan `N/A`.
- `share_prepared`, `wa_opened`, `manually_marked_sent`: aktivitas UI; jangan sebut delivery rate.

### 34.2 Media lifecycle

Upload → validate MIME/size → scan/quarantine bila tersedia → generate optimized variants → attach to invitation → publish references → cleanup orphan setelah grace period. Jangan hapus media yang masih direferensikan oleh published snapshot. Default awal (untuk review): foto max 10 MB/file, audio max 15 MB/file, video via URL/embed yang diizinkan; limit aktual disesuaikan storage plan.

### 34.3 Data retention (policy proposal)

- Guest contact dan RSVP: retensi tenant-configurable; default proposal 12 bulan setelah event selesai, kecuali owner menghapus lebih awal atau ada kewajiban lain.
- Audit security: default proposal 12 bulan, dengan redaksi PII.
- Analytics raw events: default proposal 90 hari, lalu agregasi.
- Backup: tentukan RPO/RTO berdasarkan infrastruktur; contoh target awal RPO 24 jam, RTO 8 jam **belum disetujui**.
- Hak akses, penghapusan, ekspor, dan persetujuan pemrosesan data harus diselaraskan dengan aturan privasi yang berlaku di Indonesia sebelum production.

## 35. RBAC Permission Matrix

| Action | Owner | Editor | Service Operator (delegated) | Platform Admin | Guest |
|---|:---:|:---:|:---:|:---:|:---:|
| Create/edit invitation | Y | Y | Scope | Admin-support only | N |
| Publish/unpublish | Y | Optional grant | Scope + approval | Emergency audited | N |
| Manage parties/guest PII | Y | Optional grant | Explicit scope | Restricted audited | Own party only |
| Manage RSVP/guestbook | Y | Y | Scope | Moderation scope | Submit own |
| Manage billing/tenant members | Y | N | N | Billing admin only | N |
| Edit global template/schema | N | N | N | Catalog admin | N |
| Read audit logs | Own tenant | N | Own actions | Security admin | N |

`Y` = allowed with tenant scope; `N` = denied. Platform Admin tidak otomatis memiliki unrestricted access ke seluruh PII. Role grants harus dapat dikonfigurasi dan diuji server-side.

## 36. Testing Matrix & Acceptance Scenarios

### 36.1 Core E2E tests

| ID | Scenario | Expected |
|---|---|---|
| E2E-01 | Create Wedding draft, isi pasangan, dua sesi, dua lokasi | Draft valid; jadwal canonical |
| E2E-02 | Publish tanpa required date | 422 per-field; current publication unchanged |
| E2E-03 | Publish v1 → edit draft → public open | Public tetap v1 |
| E2E-04 | Republish v2 → rollback v1 | New version v3, audit intact |
| E2E-05 | Switch compatible template | Canonical event data tetap, unsupported sections retained |
| E2E-06 | Switch incompatible template | Rejected/preview warnings, no silent data loss |
| E2E-07 | Private link without/invalid/revoked token | No private content leaked |
| E2E-08 | Guest party 4 orang, max 4, RSVP 5 | 422; RSVP 4 accepted |
| E2E-09 | Same party RSVP from two devices | Effective state deterministic, history preserved |
| E2E-10 | Tenant A attempts GET/PATCH Tenant B invitation/media/party | 403 or privacy-safe 404 |
| E2E-11 | WhatsApp share opened, no send confirmation | No delivered/read claim |
| E2E-12 | Import CSV with duplicates and invalid phone | Per-row error report, no cross-tenant writes |
| E2E-13 | Guestbook with approval required | Message hidden until approved |
| E2E-14 | Edit same revision in two tabs | Second stale update returns 409 |
| E2E-15 | Public invitation mobile 320px | No horizontal overflow, controls usable |
| E2E-16 | Section requires disabled feature | Hidden from public and server interaction denied |
| E2E-17 | Expired/revoked token | Access denied without revealing guest identity |
| E2E-18 | Managed service order closed | Operator loses delegated access |
| E2E-19 | Upload invalid file and oversized image | Rejected safely, no public asset |
| E2E-20 | Archive/unpublish | Public unavailable; history preserved |

### 36.2 Nonfunctional gates (proposed targets)

- Target WCAG 2.2 AA for key public flows and dashboard forms.
- No critical/high security findings in pre-production review.
- Performance budget proposal: public page LCP < 2.5 s at p75 on representative mobile test, CLS < 0.1, INP < 200 ms; measure rather than assume.
- Unit tests for validators/state transitions; integration tests for tenant access, transactions, snapshots; E2E for main flows.
- Backup restore rehearsal before production launch.

## 37. AI Agent Execution Contract & Milestones

### Required work sequence

1. **Resolve DEC-01 to DEC-13** or record defaults in `DECISIONS.md`; do not silently substitute stack/URL/auth.
2. Produce physical schema/migrations from v2.0 ERD; ignore superseded v1 guest model.
3. Generate OpenAPI 3.1 and typed frontend API client from the same contract.
4. Implement auth/tenant/RBAC first, then event schema, invitations, sections, publishing, guests, distribution, analytics.
5. For each milestone: migrations + seed + backend tests + UI + E2E + README + change log.
6. Keep seed examples synthetic, labeled, and free of real customer PII.
7. Do not mark milestone done until tests pass and representative UI screens are visually reviewed.

### Milestone gates

| Milestone | Deliverable | Exit gate |
|---|---|---|
| M1 Foundation | Auth, tenant, roles, catalog seeds | Cross-tenant test passes |
| M2 Data | Schema registry, participants, sessions, locations | All 7 MVP event types validate |
| M3 Editor | Template selection, sections, theme, preview | Template switching no data loss |
| M4 Publish | Snapshot, public/private access, rollback | E2E-02 to E2E-07 pass |
| M5 Guest | Party, CSV import, personalized URL, RSVP, guestbook | E2E-08 to E2E-13 pass |
| M6 Operations | WA click-to-chat, managed service, analytics, security hardening | E2E-14 to E2E-20 + nonfunctional review |

### Definition of Ready for AI generation

- [ ] Stack final atau DEC-01 default disetujui.
- [ ] Routing slug diputuskan.
- [ ] Tujuh MVP event types disetujui.
- [ ] Role/permission matrix disetujui.
- [ ] Party model v2.0 dipakai, model invitation_guests v1 tidak dipakai.
- [ ] Payment dan WhatsApp API tetap out of scope MVP.
- [ ] Design reference/theme dipilih atau agent membuat design system minimal yang terdokumentasi.

## 38. Final Architecture Summary v2.0

**Canonical system:** `tenant → invitation → sessions/locations/participants/content → template version + section instances → immutable publication → public/private guest experience`. Distribusi tamu menggunakan `invitation_party` dan membership; RSVP merupakan history per party; WhatsApp MVP hanya click-to-chat. Semua data tenant-scoped, renderer section versioned, dan draft terpisah dari published snapshot.

**Pekerjaan sebelum production:** finalisasi keputusan default, implementasi OpenAPI dan physical migrations, uji tenant isolation, uji guest tokens/RSVP concurrency, aksesibilitas mobile, serta retensi/privasi. Dokumen ini adalah spesifikasi v2.0 untuk implementasi, bukan klaim bahwa sistem sudah dibangun.
