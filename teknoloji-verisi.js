// 32-Topic Comprehensive Technical Encyclopedia Dataset (Verified UTF-8)
window.TECH_CHAPTERS = [
  {
    "id": "firebase",
    "num": "01",
    "group": "Bulut & Veritabanı",
    "groupKey": "cloud",
    "metric": "100–300 ms WebSocket • Spark Ücretsiz",
    "title": "Google Firebase (Realtime Database vs Cloud Firestore)",
    "shortDesc": "Sunucu kurmadan ESP32/ESP8266 verilerini anlık web ve mobil panolara aktaran BaaS platformu, ücretsiz kota sınırları ve Security Rules mimarisi.",
    "contribution": "Kendi backend sunucunu ve SSL sertifikanı yönetmeden dakikalar içinde canlı telemetri panosu, uzaktan röle kontrolü ve mobil bildirim altyapısı kurmanı sağlar.",
    "whatIsIt": "Firebase, Google tarafından geliştirilen ve arka uç (Backend) sunucusu kurma, veritabanı ölçekleme ve WebSocket yönetme zahmetini ortadan kaldıran bir BaaS (Backend-as-a-Service) platformudur. IoT ve gömülü projelerde iki ana veritabanı öne çıkar: devasa tek bir JSON ağacı gibi çalışan Realtime Database (RTDB) ve koleksiyon/belge (Collection/Document) yapısıyla çalışan Cloud Firestore.\n\nESP32 veya ESP8266 sensör verisini HTTPS REST veya WebSocket üzerinden güncellediğinde, ilgili düğümü dinleyen web arayüzü veya Android/iOS uygulaması sayfayı yenilemeye gerek kalmadan milisaniyeler içinde yeni değeri ekranda gösterir. Bu sayede akıllı ev rölesi, otopark doluluk panosu veya sera sıcaklık monitörü gibi sistemler doğrudan tarayıcıdan yönetilebilir.",
    "architecture": "RTDB tek bir hiyerarşik JSON ağacıdır; veri boyutu üzerinden ücretlendirilir ve 100–300 ms aralığında çok düşük gecikmeli durum senkronizasyonu sunar. Firestore ise karmaşık bileşik sorgular (WHERE + ORDER BY), çevrimdışı önbellekleme ve büyük kullanıcı tabanlı uygulamalar için belge okuma/yazma adedi üzerinden çalışır. Mikrodenetleyicilerde RAM ve bant genişliği kısıtlı olduğu için yüksek frekanslı sensör akışında RTDB + `PATCH` metodu açık ara en verimli yaklaşımdır.",
    "howItWorks": [
      "1. Proje ve Bölge Seçimi: Firebase Console üzerinden proje oluşturulur ve Türkiye'ye en yakın Avrupa (europe-west1) bölgesinde Realtime Database etkinleştirilir.",
      "2. Hiyerarşik JSON Yolu Tasarımı: Veriler düz ve okunaklı yollarda tutulur (ör. `/cihazlar/esp01/sicaklik_c`); derin iç içe kopyalamadan kaçınılır.",
      "3. ESP32 / ESP8266 Bağlantısı: Mobizt `FirebaseClient` kütüphanesi veya sıfır kütüphaneyle doğrudan `HTTPClient` üzerinden `PATCH` (sadece değişen alanı güncelle) isteği atılır.",
      "4. Canlı İstemci Dinleme: Web panosu `onValue()` dinleyicisi ile yalnızca ilgili JSON dalına abone olur; değer değiştiği an DOM otomatik yenilenir.",
      "5. Security Rules & Yetkilendirme: Canlı sistemde `.read: true` asla bırakılmaz; Email/Password veya Anonymous Auth ile `auth != null` ve cihaz-bazlı yazma kuralları tanımlanır.",
      "6. Bağlantı & Kota Kontrolü: Her `loop()` döngüsünde değil, `millis()` ile 2–5 saniyede bir veya yalnızca değer eşiği aşıldığında (`|yeni - eski| > 0.3`) veri gönderilir."
    ],
    "useCases": [
      "Telefondan anlık 4 kanallı akıllı ev röle kontrolü ve cihaz durum senkronizasyonu",
      "Canlı harita üzerinde GPS konum, hız ve rota takibi yapan araç izleme panelleri",
      "Akıllı otopark peron doluluk ekranları ve anlık boş alan yönlendirme sistemleri",
      "Sera, soğuk hava deposu ve kuluçka makinesi uzaktan alarm & veri kaydı"
    ],
    "tableTitle": "Firebase Ücretsiz Spark Planı: Realtime Database vs Cloud Firestore",
    "tableHeaders": [
      "Özellik / Kota",
      "Realtime Database (RTDB)",
      "Cloud Firestore"
    ],
    "tableRows": [
      [
        "Veri Modeli",
        "Tek büyük JSON ağacı (/cihaz/sensor)",
        "Koleksiyon -> Belge -> Alt Koleksiyon"
      ],
      [
        "Ücretsiz Depolama",
        "1 GB toplam veri",
        "1 GiB toplam veri"
      ],
      [
        "Ücretsiz Trafik / İşlem",
        "10 GB/ay indirme, 100 eşzamanlı bağlantı",
        "50.000 okuma, 20.000 yazma, 20.000 silme / gün"
      ],
      [
        "ESP32 / ESP8266 Uyumu",
        "Çok yüksek (hafif REST PATCH/PUT)",
        "Orta (REST gövdesi JSON tip sarmalayıcı ister)"
      ],
      [
        "Sorgu Gücü",
        "Basit tek alanlı filtreleme",
        "Çoklu indeksli bileşik sorgular ve sıralama"
      ],
      [
        "En İdeal Kullanım",
        "Canlı röle durumu, GPS, anlık sensör akışı",
        "Kullanıcı profilleri, geçmiş loglar, büyük katalog"
      ]
    ],
    "codeLang": "ESP32 — Saf HTTPS REST PATCH (Ek Ağır Kütüphane Gerektirmez)",
    "code": "#include <WiFi.h>\n#include <HTTPClient.h>\n#include <WiFiClientSecure.h>\n\nconst char* FB_URL = \"https://PROJE-ADIN-default-rtdb.europe-west1.firebasedatabase.app/cihazlar/esp01.json?auth=ID_TOKEN\";\n\nbool firebasePatchGonder(float sicaklik, int nem, bool roleDurum) {\n  WiFiClientSecure client;\n  client.setInsecure(); // Uretimde Google Root CA sertifikasi yukleyin\n\n  HTTPClient http;\n  if (!http.begin(client, FB_URL)) return false;\n  http.addHeader(\"Content-Type\", \"application/json\");\n\n  String payload = \"{\\\"sicaklik_c\\\":\" + String(sicaklik, 1)\n                 + \",\\\"nem_yuzde\\\":\" + String(nem)\n                 + \",\\\"role_salon\\\":\" + String(roleDurum ? \"true\" : \"false\") + \"}\";\n\n  // PATCH yalnizca gonderilen anahtarlari gunceller, diger dugumleri silmez!\n  int httpKod = http.PATCH(payload);\n  http.end();\n  return (httpKod == 200);\n}",
    "pitfalls": [
      "`PUT` yerine `PATCH` kullanın: `PUT` hedef düğümün altındaki diğer tüm anahtarları silip üzerine yazar; `PATCH` sadece gönderdiğiniz alanları günceller.",
      "Test modundaki `{ \".read\": true, \".write\": true }` kuralını canlı projede unutmak veritabanınızın tüm internete açık kalmasına ve kotanızın tükenmesine yol açar.",
      "Her döngüde `delay(100)` ile Firebase'e yazmak Spark Plan kotasını saatler içinde doldurur; değişim eşiği + `millis()` aralığı kullanın."
    ],
    "relatedIds": [
      "mqtt",
      "websocket",
      "json-binary"
    ],
    "widget": "firebaseSim"
  },
  {
    "id": "mqtt",
    "num": "02",
    "group": "Bulut & Veritabanı",
    "groupKey": "cloud",
    "metric": "2 Byte Başlık • QoS 0 / 1 / 2",
    "title": "MQTT Protokolü ve Message Broker Mimarisi",
    "shortDesc": "Zayıf ağlarda ve yüzlerce uç cihazda HTTP'den 20 kata kadar hafif çalışan Publish/Subscribe mesajlaşma standardı, QoS seviyeleri ve LWT mekanizması.",
    "contribution": "Onlarca sensör ve kontrol kartını birbirine bağımlı olmadan tek bir merkezi Broker üzerinden milisaniyeler içinde haberleştirmeni sağlar.",
    "whatIsIt": "MQTT (Message Queuing Telemetry Transport), düşük bant genişlikli, yüksek gecikmeli veya kararsız ağlarda çalışan gömülü cihazlar için tasarlanmış OASIS/ISO standardı bir Publish/Subscribe (Yayınla/Abone Ol) protokolüdür. Cihazlar birbirinin IP adresini bilmek zorunda değildir; herkes merkezdeki Broker sunucusuna (Mosquitto, EMQX, HiveMQ) bağlanır.\n\nBir ESP32 `fabrika/hat1/motor3/sicaklik` konusuna (Topic) değer yayınladığında, bu konuya abone olan web panosu, veritabanı kaydedici Python servisi ve alarm ekranı aynı anda veriyi alır. En küçük kontrol paketi yalnızca 2 byte uzunluğundadır.",
    "architecture": "HTTP'de her istek için TCP el sıkışması + TLS + yüzlerce byte başlık giderken, MQTT tek bir kalıcı TCP oturumunu açık tutar ve belirli aralıklarla `PINGREQ/PINGRESP` (Keep-Alive) göndererek bağlantıyı canlı tutar. Broker, kopan cihazları `Last Will & Testament (LWT)` mesajıyla anında diğer abonelere bildirir ve `Retain` bayrağıyla son bilinen değeri hafızada saklar.",
    "howItWorks": [
      "1. Hiyerarşik Topic Tasarımı: Konular klasör yolu gibi planlanır: `tesis/bolge/cihaz/metrik` (ör. `izmir/hat2/esp04/akim`).",
      "2. Joker Karakterler (Wildcards): `+` tek bir seviyeyi (`izmir/+/esp04/akim`), `#` ise altındaki tüm seviyeleri (`izmir/hat2/#`) tek abonelikte dinler.",
      "3. QoS Seçimi: Sık akan sensör verisinde QoS 0, kritik alarm/röle komutunda en az bir teslimat garantili QoS 1 kullanılır.",
      "4. Retain Bayrağı: `retain=true` ile yayınlanan son durum Broker belleğinde kalır; yeni açılan mobil uygulama beklemeden son değeri hemen görür.",
      "5. Last Will (LWT): Cihaz bağlanırken Broker'a vasiyet bırakır; fişi çekilirse Broker otomatik olarak `durum: OFFLINE` yayınlar.",
      "6. Güvenli İletişim: Üretimde Port 1883 yerine TLS şifreli Port 8883 + kullanıcı adı/parola + ACL topic yetkilendirmesi uygulanır."
    ],
    "useCases": [
      "Fabrika üretim hatlarında yüzlerce makineden saniyelik akım, sıcaklık ve titreşim toplama",
      "Home Assistant / Node-RED ile ESP32 akıllı ev anahtar ve sensör otomasyonları",
      "GSM/GPRS (SIM800L / EC200U) üzerinden düşük MB tüketimli saha telemetrisi",
      "Broker -> Python Worker -> MySQL toplu kayıt (Batch Insert) veri boru hatları"
    ],
    "tableTitle": "MQTT Teslimat Kalitesi (QoS) Seviyeleri Karşılaştırması",
    "tableHeaders": [
      "Seviye",
      "Adı",
      "El Sıkışma Akışı",
      "İdeal Kullanım Senaryosu"
    ],
    "tableRows": [
      [
        "QoS 0",
        "At Most Once",
        "PUBLISH (Onay yok — 1 paket)",
        "Saniyede bir akan sıcaklık, nem, hız telemetrisi"
      ],
      [
        "QoS 1",
        "At Least Once",
        "PUBLISH -> PUBACK (2 paket)",
        "Röle aç/kapa, kapı alarmı, üretim sayacı, kritik uyarı"
      ],
      [
        "QoS 2",
        "Exactly Once",
        "PUBLISH -> PUBREC -> PUBREL -> PUBCOMP (4 paket)",
        "Finansal sayaçlar, faturalandırma, tekil işlem garantisi"
      ]
    ],
    "codeLang": "ESP32 — PubSubClient ile LWT, Retain ve Otomatik Yeniden Bağlanma",
    "code": "#include <WiFi.h>\n#include <PubSubClient.h>\n\nWiFiClient espClient;\nPubSubClient mqtt(espClient);\n\nvoid mqttYenidenBaglan() {\n  if (mqtt.connected()) return;\n  // LWT: Cihaz aniden koparsa Broker otomatik OFFLINE yayinlar\n  if (mqtt.connect(\"esp32_hat1_01\", \"kullanici\", \"sifre\",\n                   \"fabrika/hat1/esp01/durum\", 1, true, \"OFFLINE\")) {\n    mqtt.publish(\"fabrika/hat1/esp01/durum\", \"ONLINE\", true);\n    mqtt.subscribe(\"fabrika/hat1/esp01/komut/#\", 1);\n  }\n}\n\nvoid telemetriGonder(float isi, float akim) {\n  char buf[96];\n  snprintf(buf, sizeof(buf), \"{\\\"isi\\\":%.1f,\\\"akim\\\":%.2f}\", isi, akim);\n  mqtt.publish(\"fabrika/hat1/esp01/telemetri\", buf, false);\n}",
    "pitfalls": [
      "Aynı `ClientID` ile iki cihaz aynı Broker'a bağlanırsa Broker eski bağlantıyı sürekli koparır ve sonsuz reconnect döngüsü oluşur; MAC adresini ClientID sonuna ekleyin.",
      "`PubSubClient` varsayılan paket boyutu 256 byte'tır; büyük JSON gönderecekseniz `mqtt.setBufferSize(1024)` çağrısını mutlaka yapın.",
      "Callback fonksiyonu içinde `delay()` veya uzun bloklayıcı kod çalıştırmak Keep-Alive süresini aşar ve bağlantıyı düşürür."
    ],
    "relatedIds": [
      "firebase",
      "websocket",
      "mysql"
    ],
    "widget": null
  },
  {
    "id": "mysql",
    "num": "03",
    "group": "Bulut & Veritabanı",
    "groupKey": "cloud",
    "metric": "Milyar+ Satır • Covering B-Tree",
    "title": "Navicat for MySQL ve SQL-First Yüksek Hızlı Veri Mimarisi",
    "shortDesc": "Milyarlarca satırlık telemetri tablosunu uygulama belleğini şişirmeden tek sorguda milisaniyeler içinde analiz eden SQL-First, ESR indeksleme ve bölümleme yaklaşımı.",
    "contribution": "Yavaş çalışan döngülü rapor sorgularını onlarca saniyeden milisaniyelere düşürerek büyük ölçekli endüstriyel veritabanlarını güvenle yönetmeni sağlar.",
    "whatIsIt": "Geleneksel uygulamalarda veritabanından milyonlarca satır çekilip Python/C#/PHP döngülerinde işlenmeye çalışılır; bu yaklaşım ağ trafiğini kilitler ve sunucu RAM'ini tüketir. SQL-First mimarisi ise filtreleme, gruplama, pencereleme (Window Functions) ve özetleme işinin tamamını InnoDB motoru içinde tek geçişli (Single-Pass) sorgularla çözmeyi esas alır.\n\nNavicat for MySQL bu süreçte yalnızca bir tablo görüntüleyici değil; `EXPLAIN ANALYZE` ile sorgu yürütme planını incelemek, bileşik indeks tasarlamak, otomatik veri aktarımı/yedekleme ve zamanlanmış olayları (Event Scheduler) yönetmek için kritik bir kontrol merkezidir.",
    "architecture": "InnoDB tablolarında her indeks B-Tree yapısındadır. Bileşik indeks sütun sırası **ESR Kuralı**na göre belirlenir: önce **E**quality (`=`, ör. `tenant_id`), sonra **S**ort (`ORDER BY` / `GROUP BY`), en son **R**ange (`>=`, `BETWEEN`, ör. `event_date`). Sorgunun okuduğu tüm sütunlar bu indekste mevcutsa (**Covering Index**), InnoDB ana tablo disk sayfalarına hiç gitmeden (`Using index`) sonucu RAM tamponundan (Buffer Pool) döner.",
    "howItWorks": [
      "1. ESR Kuralıyla Bileşik İndeks: `INDEX (tenant_id, event_date, line_code, throughput_val, status_flag)` ile disk okumasını ortadan kaldırın.",
      "2. SARGable Filtreler Yazın: `WHERE YEAR(tarih)=2026` indeksi öldürür; `WHERE tarih >= '2026-01-01' AND tarih < '2027-01-01'` yazın.",
      "3. CTE & Koşullu Toplama: Tek bir `GROUP BY` geçişinde `SUM(CASE WHEN ...)` ile toplam, hatalı ve ortalama değerleri aynı anda hesaplayın.",
      "4. Toplu Yazım (Batch Insert): Broker'dan gelen sensör verilerini tek tek 1000 `INSERT` yerine tek bir `INSERT INTO ... VALUES (...),(...)` paketiyle yazın.",
      "5. Tarih Bölümleme (RANGE Partitioning): Aylık veya haftalık bölümlere ayrılan tablolarda eski veriyi `DELETE` yerine `DROP PARTITION` ile milisaniyede temizleyin.",
      "6. EXPLAIN ANALYZE Denetimi: `type: ALL` (Full Table Scan) veya `Using temporary; Using filesort` gördüğünüz her sorguyu indeksle iyileştirin."
    ],
    "useCases": [
      "Logiesoft benzeri çok kiracılı (multi-tenant) yönetim ve broker telemetri veritabanları",
      "Fabrika vardiya bazlı OEE (Ekipman Verimliliği) ve otomatik günlük/aylık raporlama",
      "Araç takip sistemlerinde milyonlarca GPS koordinatının hızlı rota sorgulaması",
      "Zamanlanmış MySQL Event ile özet tabloların (Materialized Summary) otomatik güncellenmesi"
    ],
    "tableTitle": "Klasik ORM/Döngü Yaklaşımı vs SQL-First Mimarisi",
    "tableHeaders": [
      "Kriter",
      "Uygulama İçi Döngü (ORM)",
      "SQL-First (Covering Index + CTE)"
    ],
    "tableRows": [
      [
        "Ağ Transferi",
        "Milyonlarca ham satır ağa taşınır",
        "Yalnızca 10–50 özet satır döner"
      ],
      [
        "RAM Tüketimi",
        "Uygulama sunucusunda GB'larca nesne",
        "Uygulama belleğinde KB seviyesinde"
      ],
      [
        "Disk I/O",
        "Tekrarlı rastgele okuma (N+1 sorgu)",
        "Sıralı B-Tree yaprak taraması (Using index)"
      ],
      [
        "Ortalama Yanıt Süresi",
        "5 – 45 saniye (zaman aşımı riski)",
        "15 – 120 milisaniye"
      ]
    ],
    "codeLang": "MySQL 8.0 — Covering Index + Tek Geçişli CTE Rapor Sorgusu",
    "code": "-- 1) ESR + Covering B-Tree Indeks Tasarimi\nCREATE INDEX idx_telemetry_cover\nON broker_telemetry (tenant_id, event_date, line_code, throughput_val, status_flag);\n\n-- 2) Tek Gecisli (Single-Pass) CTE Rapor Sorgusu\nWITH hat_ozeti AS (\n  SELECT\n    line_code,\n    COUNT(*) AS toplam_paket,\n    ROUND(AVG(throughput_val), 2) AS ort_hiz,\n    SUM(CASE WHEN status_flag = 1 THEN 1 ELSE 0 END) AS saglikli_adet\n  FROM broker_telemetry FORCE INDEX (idx_telemetry_cover)\n  WHERE tenant_id = 42\n    AND event_date >= CURDATE() - INTERVAL 30 DAY\n  GROUP BY line_code\n)\nSELECT\n  line_code,\n  toplam_paket,\n  ort_hiz,\n  ROUND((saglikli_adet / NULLIF(toplam_paket, 0)) * 100, 2) AS verimlilik_yuzde\nFROM hat_ozeti\nORDER BY toplam_paket DESC;",
    "pitfalls": [
      "`SELECT *` kullanmak Covering Index avantajını bozar çünkü indekste olmayan sütunlar için InnoDB her satırda ana tabloya (Clustered Index) geri döner.",
      "Her sütuna ayrı tekil indeks koymak sorguyu hızlandırmaz; aksine her `INSERT` işleminde tüm indeks ağaçlarını güncelleyip yazma hızını ciddi biçimde düşürür.",
      "Büyük tablolarda `OFFSET 500000` ile sayfalama yapmak ilk 500 bin satırı boşuna tarar; bunun yerine Keyset Pagination (`WHERE id > son_id LIMIT 50`) kullanın."
    ],
    "relatedIds": [
      "tsdb-influx",
      "mqtt",
      "json-binary"
    ],
    "widget": null
  },
  {
    "id": "websocket",
    "num": "04",
    "group": "Bulut & Veritabanı",
    "groupKey": "cloud",
    "metric": "Full-Duplex • < 10 ms Yerel Ağ",
    "title": "WebSocket, Server-Sent Events (SSE) ve HTTP/REST",
    "shortDesc": "ESP32 üzerinde yerel web panosu tasarlarken sayfa yenilemeden anlık veri akışı ve çift yönlü kontrol sağlayan üç web protokolünün karşılaştırması.",
    "contribution": "Yerel ağda internet olmadan çalışan ESP32 kontrol arayüzlerinde joystick, servo kaydırıcı ve canlı osiloskop gibi sıfır gecikmeli panolar kurmanı sağlar.",
    "whatIsIt": "Bir tarayıcı ile ESP32 veya bulut sunucusu arasındaki veri akışının gecikmesi, seçilen web protokolüne doğrudan bağlıdır. Klasik HTTP/REST istek-yanıt (Request-Response) modelindedir; tarayıcı sormadan sunucu veri gönderemez. Bu yüzden `setInterval(fetch, 500)` ile sürekli sorgulama (Polling) yapmak hem ESP32 işlemcisini yorar hem gecikme yaratır.\n\n**WebSocket** tek bir HTTP yükseltme (`Upgrade: websocket`) el sıkışmasından sonra kalıcı, tam çift yönlü (Full-Duplex) bir TCP tüneli açar. **SSE (Server-Sent Events)** ise yalnızca sunucudan tarayıcıya tek yönlü canlı veri akışı gerektiğinde standart HTTP üzerinden çok daha hafif çalışan alternatifidir.",
    "architecture": "WebSocket çerçevesi (Frame) gönderim başına yalnızca 2–6 byte ek yük taşır; böylece ESP32 üzerinde saniyede 30–60 kez joystick koordinatı, PWM motor hızı veya ADC dalga formu aktarılabilir. SSE ise tarayıcı tarafında `EventSource` API'si ile bağlantı koptuğunda otomatik yeniden bağlanma özelliğini yerleşik olarak getirir.",
    "howItWorks": [
      "1. Protokol Seçimi: Çift yönlü hızlı kontrol (RC araç, servo, HMI) için WebSocket; tek yönlü canlı sensör logu için SSE; nadir ayar kaydetme için HTTP REST seçin.",
      "2. Asenkron Sunucu: ESP32'de `ESPAsyncWebServer` + `AsyncWebSocket` kullanarak birden fazla tarayıcı sekmesini ana döngüyü kilitlemeden yönetin.",
      "3. İstemci Bağlantı Yönetimi: `ws.cleanupClients()` çağrısını periyodik yaparak kopan tarayıcı soketlerinin ESP32 RAM'ini tüketmesini önleyin.",
      "4. Heartbeat & Reconnect: Tarayıcı tarafında `onclose` olayına 2 saniyelik otomatik yeniden bağlanma ekleyerek Wi-Fi dalgalanmalarında ekranı diri tutun."
    ],
    "useCases": [
      "ESP32 Access Point üzerinden cep telefonuyla düşük gecikmeli RC robot / araç kontrolü",
      "Tarayıcıda gerçek zamanlı sensör grafiği ve röle durumu gösteren yerel fabrika panoları",
      "Makine test konsollarında seri port çıktısını WebSocket ile tarayıcıya aktarma"
    ],
    "tableTitle": "HTTP Polling vs SSE vs WebSocket Karşılaştırması",
    "tableHeaders": [
      "Özellik",
      "HTTP Polling (fetch)",
      "SSE (EventSource)",
      "WebSocket (ws:// / wss://)"
    ],
    "tableRows": [
      [
        "Veri Yönü",
        "İstemci sorar, sunucu yanıtlar",
        "Tek yönlü (Sunucu -> İstemci)",
        "Tam çift yönlü (Full-Duplex)"
      ],
      [
        "Bağlantı Yükü",
        "Her istekte yüksek başlık yükü",
        "Tek açık HTTP akışı (Hafif)",
        "En düşük (paket başı 2–6 byte)"
      ],
      [
        "Otomatik Reconnect",
        "Yok (kodla yapılır)",
        "Tarayıcıda yerleşik",
        "Kodla eklenir"
      ],
      [
        "Binary Veri Desteği",
        "Base64 gerekir",
        "Yalnızca UTF-8 metin",
        "Doğrudan Binary (ArrayBuffer)"
      ]
    ],
    "codeLang": "JavaScript + ESP32 WebSocket İstemci Kalıbı (Otomatik Yeniden Bağlanma)",
    "code": "let ws;\nfunction wsBaglan() {\n  ws = new WebSocket(`ws://${location.host}/ws`);\n  ws.onopen  = () => console.log(\"ESP32 WebSocket baglandi\");\n  ws.onmessage = (ev) => {\n    const veri = JSON.parse(ev.data);\n    document.getElementById(\"isi\").textContent = veri.temp.toFixed(1) + \" C\";\n  };\n  ws.onclose = () => setTimeout(wsBaglan, 2000); // Koparsa 2 sn sonra tekrar baglan\n}\nfunction hizGonder(pwm) {\n  if (ws && ws.readyState === WebSocket.OPEN) {\n    ws.send(JSON.stringify({ cmd: \"pwm\", val: pwm }));\n  }\n}\nwsBaglan();",
    "pitfalls": [
      "WebSocket mesajı içinde saniyede 200 kez dev JSON dizeleri üretmek ESP32 heap belleğini parçalar (Heap Fragmentation); sabit `char buf[64]` veya binary struct kullanın.",
      "HTTPS ile açılan bir web sayfasından şifresiz `ws://` bağlantısı tarayıcı güvenlik politikası (Mixed Content) tarafından engellenir; `wss://` veya yerel `http://` kullanın."
    ],
    "relatedIds": [
      "mqtt",
      "firebase",
      "json-binary"
    ],
    "widget": null
  },
  {
    "id": "json-binary",
    "num": "05",
    "group": "Bulut & Veritabanı",
    "groupKey": "cloud",
    "metric": "3x–8x Bant Genişliği Kazancı",
    "title": "JSON, Binary Struct Paketleme ve Protocol Buffers",
    "shortDesc": "ESP32, STM32 ve sunucular arasında veri formatı seçimi: okunabilir JSON ile kompakt ikili (Binary) çerçevelerin CRC doğrulamasıyla kullanımı.",
    "contribution": "LoRa, ESP-NOW, RS-485 veya GSM hatlarında paket boyutunu küçültüp ayrıştırma (parsing) süresini mikrosaniyelere indirmeni sağlar.",
    "whatIsIt": "Gömülü cihazlardan veri gönderirken en sık yapılan tercihlerden biri serileştirme (Serialization) formatıdır. **JSON** insanlar tarafından kolay okunur ve web API'leriyle doğrudan uyumludur, ancak anahtar isimlerini (`\"sicaklik\":24.6`) her pakette metin olarak tekrarladığı için LoRa veya ESP-NOW gibi paket sınırı dar (50–250 byte) hatlarda pahalıdır.\n\n**Binary Struct** paketleme ise doğrudan bellek düzenindeki sabit boyutlu `int16_t` / `uint32_t` alanlarını gönderir; aynı 4 sensör verisi JSON'da 78 byte tutarken binary pakette CRC-16 dahil yalnızca 12 byte tutar. **Protocol Buffers (Protobuf / Nanopb)** ise ikili kompaktlığı sürüm uyumluluğuyla (Schema) birleştirir.",
    "architecture": "C/C++ tarafında iki farklı işlemci (ör. 8-bit AVR ile 32-bit STM32/ESP32) arasında struct gönderirken derleyici hizalama boşluklarını önlemek için `__attribute__((packed))` kullanılır ve Byte sırası (Endianness — Little Endian standartı) sabitlenir. Paket bütünlüğü için son 2 byte'a `CRC-16` eklenir.",
    "howItWorks": [
      "1. Format Kararı: Web/Firebase/MQTT panoları için JSON (`ArduinoJson`); LoRa, ESP-NOW, STM32 UART ve yüksek hızlı CAN/RS-485 için Packed Binary Struct seçin.",
      "2. Sabit Genişlikli Tipler: `int` yerine daima `uint8_t`, `int16_t`, `uint32_t` kullanın (farklı MCU mimarilerinde `int` boyutu değişir!).",
      "3. Sabit Noktalı Ölçekleme: `float` (4 byte) yerine sıcaklığı `24.65 -> 2465` (`int16_t`, 2 byte) olarak yollamak hem yer hem CPU tasarrufu sağlar.",
      "4. Başlangıç Baytı + CRC-16: Seri hatta paket kaymasını önlemek için `[0xAA][0x55][VERI][CRC_L][CRC_H]` çerçeve yapısı kurun."
    ],
    "useCases": [
      "ESP-NOW (maks. 250 byte) ve LoRa (SF12'de maks. 51 byte) uzun menzilli telemetri paketleri",
      "STM32 ile ESP32 arasındaki yüksek hızlı UART/SPI köprü haberleşmesi",
      "SIM800L GSM modülünde aylık mobil veri tüketimini %75 azaltan telemetri protokolleri"
    ],
    "tableTitle": "Veri Serileştirme Formatları Karşılaştırması (4 Sensör Örneği)",
    "tableHeaders": [
      "Format",
      "Tipik Boyut",
      "Ayrıştırma Hızı",
      "En İyi Alan"
    ],
    "tableRows": [
      [
        "JSON (Metin)",
        "~75 – 110 byte",
        "Orta (ArduinoJson)",
        "Firebase, WebSocket, REST API, MQTT"
      ],
      [
        "CBOR / MessagePack",
        "~32 – 45 byte",
        "Hızlı",
        "Şemasız ama kompakt IoT bulut paketleri"
      ],
      [
        "Protobuf (Nanopb)",
        "~18 – 26 byte",
        "Çok Hızlı",
        "Sürümlü büyük mikroservis & bulut IoT filoları"
      ],
      [
        "Packed C Struct + CRC",
        "~12 – 16 byte",
        "Anlık (memcpy)",
        "ESP-NOW, LoRa, STM32-ESP32 UART, RS-485"
      ]
    ],
    "codeLang": "C / C++ — ESP32 ve STM32 Uyumlu Packed Binary Telemetri Paketi",
    "code": "#include <stdint.h>\n\ntypedef struct __attribute__((packed)) {\n  uint16_t header;      // 0xAA55 senkron basligi\n  uint8_t  cihaz_id;    // 1..255\n  int16_t  sicaklik_x10;// 24.6 C -> 246\n  uint16_t nem_x10;     // 54.2 % -> 542\n  uint16_t pil_mv;      // 3840 mV\n  uint16_t crc16;       // Paket butunluk dogrulamasi\n} TelemetriPaketi_t;    // Toplam yalnizca 11 byte!",
    "pitfalls": [
      "`__attribute__((packed))` olmadan derleyici 32-bit hizalama için struct içine görünmez boş byte'lar (padding) ekler ve alıcı cihaz yanlış ofsetten okur.",
      "JSON oluştururken ESP32'de sınırsız `String +` birleştirmesi yapmak yerine `ArduinoJson` (`JsonDocument`) veya `snprintf()` kullanın."
    ],
    "relatedIds": [
      "wireless",
      "firebase",
      "uart-rs232"
    ],
    "widget": null
  },
  {
    "id": "tsdb-influx",
    "num": "06",
    "group": "Bulut & Veritabanı",
    "groupKey": "cloud",
    "metric": "Zaman Damgalı Sıkıştırma • Downsampling",
    "title": "Zaman Serisi Veritabanları (InfluxDB / TimescaleDB)",
    "shortDesc": "Saniyeler içinde milyonlarca sensör ölçümü yazılan IoT sistemlerinde zaman serisi veritabanlarının ilişkisel veritabanlarından farkı ve Grafana entegrasyonu.",
    "contribution": "Uzun yıllar boyunca biriken sıcaklık, akım, titreşim ve enerji kayıtlarını disk dolmadan depolayıp saniyeler içinde grafikleştirmeni sağlar.",
    "whatIsIt": "Bir fabrikada 50 makine her saniye 10 sensör verisi gönderdiğinde günde 43 milyon satır oluşur. İlişkisel veritabanlarında her satır güncellenebilir genel amaçlı yapıda saklanırken, **Zaman Serisi Veritabanları (TSDB)** yalnızca zaman sırasıyla eklenen (Append-Only) ölçümler için optimize edilmiştir.\n\n**InfluxDB** (Line Protocol + Flux/SQL) ve PostgreSQL tabanlı **TimescaleDB** (Hypertables), ardışık sayısal değerler arasındaki farkı sıkıştıran (Delta-of-Delta / Gorilla) algoritmalarla disk boyutunu %85–90 küçültür ve eski verileri otomatik özetleyip (Downsampling) silebilir (Retention Policy).",
    "architecture": "TSDB mimarisinde her kayıt 4 parçadan oluşur: **Measurement** (tablo adı, ör. `motor_telemetri`), **Tags** (indeksli sabit etiketler, ör. `hat=1,motor=M3`), **Fields** (sayısal ölçümler, ör. `akim=12.4,isi=58.2`) ve **Timestamp** (nanosaniye/milisaniye zaman damgası). Etiketlerin kardinalitesini (benzersiz değer sayısını) düşük tutmak performansı belirler.",
    "howItWorks": [
      "1. İlişkisel vs TSDB Ayrımı: Sipariş, kullanıcı ve reçete kayıtlarını MySQL'de; saniyelik sürekli akan sensör eğrilerini TSDB'de (veya bölümlenmiş MySQL'de) tutun.",
      "2. Line Protocol ile Yazım: `motor,hat=1,id=M3 akim=12.4,isi=58.2` tek satırıyla doğrudan HTTP POST üzerinden yazım yapılır.",
      "3. Retention Policy (Saklama Süresi): Ham saniyelik veriyi 30 gün saklayıp, 5 dakikalık ortalamaları (Continuous Query / Downsampling) 5 yıl saklayın.",
      "4. Grafana Görselleştirme: TSDB doğrudan Grafana'ya bağlanarak canlı alarm eşikleri, ısı haritaları ve vardiya karşılaştırma panoları üretilir."
    ],
    "useCases": [
      "Güneş enerjisi santrali veya fabrika elektrik panosu anlık kWh / harmonik izleme",
      "Soğuk zincir depolarında geriye dönük 1 yıllık sıcaklık uyumluluk grafikleri",
      "Motor titreşim RMS trendiyle kestirimci bakım (Predictive Maintenance) alarmı"
    ],
    "tableTitle": "MySQL (İlişkisel) vs InfluxDB / TimescaleDB (TSDB)",
    "tableHeaders": [
      "Özellik",
      "MySQL (SQL-First + Partition)",
      "InfluxDB / TimescaleDB"
    ],
    "tableRows": [
      [
        "Güçlü Yönü",
        "Karmaşık JOIN, işlem (ACID), ERP/Logiesoft",
        "Çok yüksek yazma hızı, zaman penceresi grafikleri"
      ],
      [
        "Sıkıştırma",
        "Genel sayfa sıkıştırma (~2x–3x)",
        "Zaman serisi sütun sıkıştırması (~8x–15x)"
      ],
      [
        "Otomatik Eskitme",
        "Event Scheduler + DROP PARTITION",
        "Yerleşik Retention Policy & Downsampling"
      ],
      [
        "Grafana Uyumu",
        "Tam destekli (SQL kaynağı)",
        "Doğal (Native) zaman penceresi fonksiyonları"
      ]
    ],
    "codeLang": "InfluxDB Line Protocol & Zaman Penceresi Sorgusu (SQL / TimescaleDB)",
    "code": "-- InfluxDB Line Protocol (ESP32 / Python ile HTTP POST govdesi):\n-- motor_telemetri,hat=hat1,cihaz=stm32_01 akim=4.85,sicaklik=52.3,titresim=0.72\n\n-- TimescaleDB / PostgreSQL 5 Dakikalik Ortalama (Downsampling) Sorgusu:\nSELECT\n  time_bucket('5 minutes', event_time) AS bes_dk_dilim,\n  cihaz_id,\n  ROUND(AVG(akim)::numeric, 2) AS ort_akim,\n  MAX(sicaklik) AS tepe_sicaklik\nFROM motor_telemetri\nWHERE event_time >= NOW() - INTERVAL '24 hours'\nGROUP BY bes_dk_dilim, cihaz_id\nORDER BY bes_dk_dilim DESC;",
    "pitfalls": [
      "Zaman damgası veya benzersiz rastgele ID gibi sürekli değişen değerleri `Tag` olarak işaretlemek bellek patlamasına (High Cardinality) yol açar; değişen ölçümler daima `Field` olmalıdır.",
      "Cihazın saati (NTP) yanlışsa gelecek tarihli veya 1970 tarihli veriler grafikleri bozar; zaman damgasını sunucu alım anında atamak daha güvenlidir."
    ],
    "relatedIds": [
      "mysql",
      "mqtt",
      "firebase"
    ],
    "widget": null
  },
  {
    "id": "i2c",
    "num": "07",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "2 Kablo (SDA/SCL) • 100–400 kHz",
    "title": "I2C (Inter-Integrated Circuit) Çoklu Sensör Veri Yolu",
    "shortDesc": "Sadece 2 veri hattıyla OLED ekran, BME280, MPU6050, RTC ve ADC gibi onlarca modülü tek karta bağlayan Open-Drain haberleşme standardı ve adres haritası.",
    "contribution": "Mikrodenetleyici pinlerini tüketmeden tek bir iki kablolu hatta birden fazla sensör ve ekranı çakışmasız çalıştırmanı sağlar.",
    "whatIsIt": "I2C (Inter-Integrated Circuit), Philips (NXP) tarafından geliştirilmiş senkron, yarı çift yönlü (Half-Duplex) ve iki kablolu bir veri yoludur. Yalnızca **SDA** (Serial Data) ve **SCL** (Serial Clock) hatları artı ortak GND kullanılarak aynı hatta 100'den fazla sensör veya ekran bağlanabilir.\n\nHer köle (Slave) cihazın 7-bitlik benzersiz bir adresi vardır (ör. SSD1306 OLED `0x3C`, BME280 `0x76`, 16x2 LCD `0x27`, MPU6050 `0x68`). Master (ESP32, ESP8266 veya STM32) saat sinyalini üretir, hedef adresi çağırır ve ilgili sensör 9. saat darbesinde `ACK` (Onay) bitiyle yanıt vererek ölçümü aktarır.",
    "architecture": "I2C pinleri **Open-Drain** (açık drenaj) çalışır: hiçbir cihaz hattı zorla 3.3V'a (HIGH) itmez, yalnızca GND'ye (LOW) çeker. Hattın boşta HIGH kalabilmesi için SDA ve SCL ile 3.3V arasına `4.7 kΩ` Pull-Up direnci bağlanır. Çoğu hazır modülde bu dirençler PCB üstünde mevcuttur; ancak çok modül bağlandığında paralel dirençler düşerek sinyali zorlayabilir.",
    "howItWorks": [
      "1. Pin Eşleştirme: ESP32'de varsayılan `GPIO 21 (SDA) / GPIO 22 (SCL)`, ESP8266 NodeMCU'da `D2 (SDA) / D1 (SCL)`, STM32F401RE'de `PB9 (SDA) / PB8 (SCL)` kullanılır.",
      "2. Adres Taraması (I2C Scanner): Yeni bir modül bağlandığında ilk iş I2C Scanner çalıştırıp gerçek hex adresini doğrulamaktır (ör. LCD `0x27` mi `0x3F` mi?).",
      "3. Saat Hızı Seçimi: Standart Mod `100 kHz` kablo toleransı en yüksek moddur; OLED ekran gibi hızlı çizimlerde `400 kHz` (Fast Mode) seçilebilir.",
      "4. Çakışma Çözümü: Aynı adresten iki sensör bağlanacaksa modülün `AD0/SDO` piniyle ikinci adres (`0x76 -> 0x77`) seçilir veya `TCA9548A` I2C Multiplexer kullanılır.",
      "5. Mesafe Sınırı: I2C kart içi / kısa kablo (< 30–50 cm) protokolüdür; metrelerce uzak sensör için RS-485 veya 1-Wire tercih edilmelidir."
    ],
    "useCases": [
      "Tek ESP32/STM32 kartında SSD1306 OLED + BME280 + DS3231 RTC'yi yalnızca 2 pinden sürme",
      "ADS1115 16-bit harici ADC ile ESP8266'ya 4 hassas analog kanal ekleme",
      "MPU6050 / BNO055 6-eksen ivmeölçer ve jiroskop ile açı/titreşim ölçümü"
    ],
    "tableTitle": "En Sık Kullanılan I2C Modül Adresleri ve Kart Pinleri",
    "tableHeaders": [
      "Modül / Kart",
      "Varsayılan Adres / Pin",
      "Alternatif / Not"
    ],
    "tableRows": [
      [
        "SSD1306 0.96\" OLED",
        "0x3C",
        "Bazı 1.3\" (SH1106) panellerde 0x3D"
      ],
      [
        "BME280 / BMP280",
        "0x76",
        "SDO pini 3.3V'a çekilirse 0x77"
      ],
      [
        "16x2 / 20x4 I2C LCD",
        "0x27 (PCF8574)",
        "PCF8574A çipinde 0x3F, 5V güç ister"
      ],
      [
        "MPU6050 / DS3231 RTC",
        "0x68",
        "MPU6050 AD0=3.3V yapılırsa 0x69 (RTC çakışmaz!)"
      ],
      [
        "ADS1115 16-Bit ADC",
        "0x48",
        "ADDR piniyle 0x48–0x4B arası 4 adet bağlanır"
      ],
      [
        "STM32F401RE / ESP32",
        "PB9/PB8 | GPIO 21/22",
        "ESP8266 NodeMCU: D2 (SDA) / D1 (SCL)"
      ]
    ],
    "codeLang": "Arduino / ESP32 — Hızlı I2C Adres Tarayıcı (Scanner)",
    "code": "#include <Wire.h>\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(); // ESP32: 21,22 | ESP8266: D2,D1\n  Serial.println(\"I2C Tarama basliyor...\");\n  int bulunan = 0;\n  for (uint8_t adr = 1; adr < 127; adr++) {\n    Wire.beginTransmission(adr);\n    if (Wire.endTransmission() == 0) {\n      Serial.printf(\"Cihaz bulundu -> 0x%02X\\n\", adr);\n      bulunan++;\n    }\n  }\n  Serial.printf(\"Toplam %d adet I2C cihaz algilandi.\\n\", bulunan);\n}\nvoid loop() {}",
    "pitfalls": [
      "MPU6050 ve DS3231 RTC'nin ikisi de varsayılan `0x68` adresindedir! Aynı projede kullanırken MPU6050'nin `AD0` pinini `3.3V`'a bağlayıp adresini `0x69` yapın.",
      "5V ile beslenen I2C LCD modüllerinin üzerindeki pull-up dirençleri SDA/SCL hattını 5V'a çekebilir; uzun süreli kullanımda çift yönlü Logic Level Shifter kullanın.",
      "Uzun jumper kablolarında (1+ metre) kapasitans arttığı için `Wire.setClock(50000)` ile hızı düşürmek veya aktif I2C tampon (`P82B715`) kullanmak gerekir."
    ],
    "relatedIds": [
      "spi",
      "guvenlik",
      "stm32"
    ],
    "widget": null
  },
  {
    "id": "spi",
    "num": "08",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "Full-Duplex • 10–40 MHz Hız",
    "title": "SPI (Serial Peripheral Interface) Yüksek Hızlı Veri Yolu",
    "shortDesc": "TFT ekran, SD kart, RFID RC522, LoRa SX1278 ve termokupl modülleri için aynı anda hem veri gönderip hem okuyan 4 telli yüksek hızlı veri yolu.",
    "contribution": "I2C'nin yavaş kaldığı renkli TFT ekranlar, SD kart kayıtçıları ve RF alıcı-vericileri donma olmadan yüksek hızda sürmeni sağlar.",
    "whatIsIt": "SPI, Motorola tarafından geliştirilmiş, tam çift yönlü (Full-Duplex) ve senkron bir donanım haberleşme protokolüdür. I2C'den farklı olarak adresleme paketi ve `ACK` biti beklemez; bunun yerine her köle cihazın kendine ait bir **CS (Chip Select / SS)** seçme pini bulunur.\n\nMaster cihaz hangi modülün `CS` pinini `LOW` (0V) yaparsa o modül hatta dahil olur. Veri **MOSI** (Master Out Slave In) ve **MISO** (Master In Slave Out) hatlarında **SCK** saat darbesiyle eşzamanlı akarak 10–40 MHz hızlara ulaşır.",
    "architecture": "SPI'da `CPOL` (saat boştayken seviye) ve `CPHA` (verinin yükselen mi düşen kenarda mı örnekleneceği) kombinasyonuyla 4 mod oluşur (`Mode 0` en yaygınıdır). Aynı SPI veri yoluna örneğin hem SD kart hem LoRa modülü bağlanacaksa `MOSI`, `MISO` ve `SCK` ortak bağlanır; her modül için ayrı `CS` pini atanır ve yazılım başlatılırken tüm `CS` pinleri önce `HIGH` çekilir.",
    "howItWorks": [
      "1. Ortak 3 Hat + Ayrı CS: `SCK`, `MOSI` ve `MISO` tüm SPI modüllerine paralel çekilir; her modülün `CS/SS` ucu boş bir GPIO pinine bağlanır.",
      "2. Donanımsal SPI Kullanın: ESP32 VSPI (`GPIO 18/19/23`), ESP8266 (`D5/D6/D7`) ve STM32F401RE SPI1 (`PA5/PA6/PA7`) veya SPI2 (`PB13/PB14/PB15`) donanımsal hız avantajı verir.",
      "3. STM32 PA5 Notu: NUCLEO-F401RE'de `PA5` aynı zamanda kart üstü yeşil LED (`LD2`) pinidir; LED'i bağımsız kullanacaksanız `SPI2` (`PB13/14/15`) seçin.",
      "4. DMA ile TFT Ekran: STM32'de SPI1/SPI2 üzerine DMA ekleyerek renkli ST7789/ILI9341 ekranlara CPU'yu kilitlemeden kare gönderin."
    ],
    "useCases": [
      "MFRC522 RFID kart okuyucu ile kapı erişim ve personel takip sistemleri",
      "MicroSD kart modülüne yüksek hızlı GPS veya sensör CSV veri kaydı",
      "SX1278 LoRa RF modülü ve NRF24L01 telsiz bağlantıları",
      "MAX6675 / MAX31855 K-tipi yüksek sıcaklık termokupl fırın kontrolü"
    ],
    "tableTitle": "Popüler Kartların Donanımsal SPI Pin Haritası",
    "tableHeaders": [
      "Kart / Veri Yolu",
      "SCK (Saat)",
      "MISO (Giriş)",
      "MOSI (Çıkış)",
      "Önerilen CS"
    ],
    "tableRows": [
      [
        "ESP32 DevKit (VSPI)",
        "GPIO 18",
        "GPIO 19",
        "GPIO 23",
        "GPIO 5 (veya 4, 15)"
      ],
      [
        "ESP8266 NodeMCU",
        "D5 (GPIO 14)",
        "D6 (GPIO 12)",
        "D7 (GPIO 13)",
        "D8 (GPIO 15) / D2"
      ],
      [
        "STM32F401RE (SPI1)",
        "PA5 (D13)",
        "PA6 (D12)",
        "PA7 (D11)",
        "PB6 (D10) / PA4"
      ],
      [
        "STM32F401RE (SPI2)",
        "PB13",
        "PB14",
        "PB15",
        "PB12"
      ]
    ],
    "codeLang": "ESP32 — Aynı SPI Yolunda İki Ayrı Modül (RFID + SD Kart) Güvenli Başlatma",
    "code": "#include <SPI.h>\n\n#define CS_RFID  5\n#define CS_SD    4\n\nvoid setup() {\n  // Iki modul ayni anda hatta konusmasin diye ONCE tum CS pinlerini HIGH yapin!\n  pinMode(CS_RFID, OUTPUT); digitalWrite(CS_RFID, HIGH);\n  pinMode(CS_SD,   OUTPUT); digitalWrite(CS_SD,   HIGH);\n\n  SPI.begin(18, 19, 23); // SCK=18, MISO=19, MOSI=23\n  // Artik sirayla SD.begin(CS_SD) ve mfrc522.PCD_Init() cagrilabilir.\n}",
    "pitfalls": [
      "Bazı ucuz MicroSD kart modüllerinin seviye dönüştürücü çipi `CS=HIGH` iken bile `MISO` hattını serbest bırakmaz; diğer SPI modülüyle (LoRa/RFID) çakışabilir.",
      "ESP8266'da `D8 (GPIO 15)` boot pini olduğu için açılışta HIGH çekilirse kart başlamaz; harici pull-up'lı modüllerin CS pinini `D8` yerine `D0` veya `D2`'ye alın.",
      "SPI modülü veri okumuyorsa `MOSI` ile `MISO` çapraz bağlanmış olabilir; UART'ın aksine SPI'da `MOSI -> MOSI`, `MISO -> MISO` düz bağlanır!"
    ],
    "relatedIds": [
      "i2c",
      "stm32",
      "wireless"
    ],
    "widget": null
  },
  {
    "id": "uart-rs232",
    "num": "09",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "Asenkron • 9600–921600 Baud",
    "title": "UART / TTL ve RS-232 Seri Haberleşme Temelleri",
    "shortDesc": "GPS, GSM (SIM800L), Nextion HMI ekran, radar modülü ve PC hata ayıklama konsolunun arkasındaki asenkron seri veri iletim mantığı.",
    "contribution": "Cihazlar arası seri haberleşme sorunlarını (bozuk karakter, paket kayması, baud uyuşmazlığı) saniyeler içinde teşhis edip çözmeni sağlar.",
    "whatIsIt": "UART (Universal Asynchronous Receiver-Transmitter), ortak bir saat kablosu kullanmadan yalnızca **TX** (Verici), **RX** (Alıcı) ve **GND** ile noktadan noktaya veri aktaran en temel seri haberleşme birimidir. Saat kablosu olmadığı için her iki taraf da önceden aynı **Baud Rate** (saniyedeki bit hızı, ör. `9600` veya `115200`), veri uzunluğu (`8-bit`), eşlik biti (`None`) ve dur biti (`1`) ayarında anlaşmalıdır (`8N1`).\n\nKartlar arası doğrudan bağlantı **TTL/CMOS (0V / 3.3V)** seviyesindedir. Eski endüstriyel cihaz ve PC COM portlarında kullanılan **RS-232** ise ±12V gerilim taşır; MAX3232 dönüştürücü olmadan doğrudan MCU'ya bağlanırsa pini anında yakar!",
    "architecture": "Boştayken hat `HIGH` (Idle) durumundadır. Gönderim 1 adet `LOW` Start bitiyle başlar, ardından 8 veri biti (LSB ilk), isteğe bağlı Parity biti ve 1 `HIGH` Stop biti gelir. 1 byte için toplam 10 bit harcandığından `115200 baud` hızında maksimum saniyede ~11.520 byte (yaklaşık 11.2 KB/s) veri taşınabilir.",
    "howItWorks": [
      "1. Çapraz Bağlantı Kuralı: Birinci cihazın `TX` ucu ikinci cihazın `RX` ucuna, `RX` ucu ise `TX` ucuna bağlanır; her iki cihazın `GND` hatları mutlaka birleştirilir.",
      "2. Donanım UART Seçimi: ESP32'de `Serial2` (`GPIO 16/17`), STM32F401RE'de ST-LINK için `USART2 (PA2/PA3)` ve harici modüller için `USART1 (PA9/PA10)` / `USART6 (PA11/PA12)` kullanın.",
      "3. Ring Buffer & DMA: Yüksek hızda (GPS NMEA, 24GHz Radar, GSM) bayt kaçırmamak için bloklayıcı `delay()` yerine kesme veya DMA halka tamponu kullanın.",
      "4. Gerilim Uyumu: 5V UART çıkışı olan bir modülün `TX` pini 3.3V ESP32/ESP8266 `RX` pinine bağlanırken 1kΩ/2kΩ gerilim bölücü kullanın."
    ],
    "useCases": [
      "NEO-6M / NEO-8M GPS modülünden 9600 baud NMEA konum cümlesi okuma",
      "SIM800L / EC200U GSM modüllerine AT komutlarıyla SMS ve GPRS bağlantısı",
      "Nextion akıllı dokunmatik ekranlara `0xFF 0xFF 0xFF` sonlandırmalı arayüz verisi yollama",
      "STM32 NUCLEO-F401RE ST-LINK Virtual COM Port üzerinden canlı hata ayıklama çıktısı"
    ],
    "tableTitle": "TTL UART vs RS-232 vs RS-485 Kıyaslaması",
    "tableHeaders": [
      "Standart",
      "Voltaj Seviyesi",
      "Maks. Mesafe",
      "Topoloji"
    ],
    "tableRows": [
      [
        "UART TTL (3.3V)",
        "0V / +3.3V (Tek uçlu)",
        "~1 – 2 metre",
        "Noktadan noktaya (2 cihaz)"
      ],
      [
        "RS-232",
        "-12V (Lojik 1) / +12V (Lojik 0)",
        "~15 metre",
        "Noktadan noktaya (MAX3232 gerekir)"
      ],
      [
        "RS-485",
        "Diferansiyel A−B (±1.5V..±5V)",
        "1200 metreye kadar",
        "Çoklu veri yolu (32–256 cihaz)"
      ]
    ],
    "codeLang": "ESP32 — Serial2 ile GPS / Harici Modül Satır Okuma (Bloklamadan)",
    "code": "#define RXD2 16\n#define TXD2 17\nString gelenSatir = \"\";\n\nvoid setup() {\n  Serial.begin(115200);\n  Serial2.begin(9600, SERIAL_8N1, RXD2, TXD2);\n}\n\nvoid loop() {\n  while (Serial2.available()) {\n    char c = Serial2.read();\n    if (c == '\\n') {\n      Serial.println(\"[UART2] \" + gelenSatir);\n      gelenSatir = \"\";\n    } else if (c != '\\r' && gelenSatir.length() < 120) {\n      gelenSatir += c;\n    }\n  }\n}",
    "pitfalls": [
      "ESP8266'da `SoftwareSerial` 115200 baud'da Wi-Fi kesmeleri yüzünden karakter bozar; mümkünse 9600–38400 baud seçin veya donanım UART'lı ESP32/STM32 kullanın.",
      "Seri monitörde `⸮⸮x?` şeklinde anlamsız semboller çıkıyorsa %99 ihtimalle kod içindeki `Serial.begin(...)` baud hızı ile monitör hızı uyuşmuyordur."
    ],
    "relatedIds": [
      "rs485",
      "hmi",
      "interrupt-dma"
    ],
    "widget": null
  },
  {
    "id": "rs485",
    "num": "10",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "1200 m Mesafe • Diferansiyel A/B",
    "title": "RS-485 Diferansiyel Hat ve Endüstriyel Modbus RTU",
    "shortDesc": "Fabrika gürültüsü altında 1200 metreye kadar kesintisiz çalışan RS-485 fiziksel katmanı, 120Ω sonlandırma, MAX485 DE/RE kontrolü ve Modbus fonksiyon kodları.",
    "contribution": "PLC, inverter (VFD), enerji analizörü ve Weintek HMI panellerini kendi ESP32/STM32 kartlarınla endüstriyel standartta konuşturmanı sağlar.",
    "whatIsIt": "Fabrika ortamında büyük elektrik motorları, kontaktörler ve frekans sürücüleri (inverter) şiddetli elektromanyetik gürültü üretir. Standart UART hattı bu ortamda birkaç metrede bozulurken, **RS-485** sinyali birbirinin tam tersi iki kablo (**A / D+** ve **B / D-**) üzerinden diferansiyel olarak iletir. Ortam gürültüsü her iki kabloya eşit bindiği için alıcı farkı (`VA − VB`) aldığında gürültü tamamen yok olur.\n\nRS-485 bir fiziksel katmandır; üzerinde endüstride en yaygın konuşulan dil ise **Modbus RTU** protokolüdür. Tek bir Master (PLC, Weintek HMI veya STM32/ESP32) hatta bağlı 1–247 arası Slave cihazı sırayla sorgular ve her çerçeve `CRC-16` ile doğrulanır.",
    "architecture": "Yarı çift yönlü (2 telli) RS-485 hattında aynı anda sadece tek cihaz konuşabilir. MAX485 / SP3485 (3.3V) entegresinin `DE` (Driver Enable) ve `RE` (Receiver Enable) pinleri birleştirilip MCU'nun bir GPIO pinine bağlanır: veri gönderirken `HIGH`, gönderim tamamen bittikten (`Serial2.flush()`) hemen sonra `LOW` (dinleme) moduna çekilir.",
    "howItWorks": [
      "1. Doğru Alıcı-Verici Seçimi: 3.3V sistemlerde (ESP32/STM32) 5V'luk MAX485 yerine doğrudan 3.3V beslemeli **MAX3485 / SP3485** veya izole **ADM2483** tercih edin.",
      "2. Papatya Zinciri (Daisy-Chain): Cihazlar yıldız şeklinde değil, tek bir hat boyunca sırayla bağlanır; kablo ekranlı bükümlü çift (Twisted Pair) olmalıdır.",
      "3. 120 Ω Sonlandırma Direnci: Sinyal yansımasını önlemek için hattın yalnızca en başındaki ve en sonundaki iki cihaza A-B arasına `120 Ω` direnç takılır.",
      "4. Yön Kontrolü (DE/RE): Göndermeden önce `DE/RE = HIGH`, tüm baytlar gönderilip `flush()` bittikten sonra `DE/RE = LOW` yapılır.",
      "5. Modbus Register Haritası: Cihaz kataloğundaki adres (ör. Holding Register `40001` -> protokolde ofset `0x0000`), veri tipi (`INT16`, `FLOAT32`) ve byte sırası (Big/Little Endian) kontrol edilir."
    ],
    "useCases": [
      "Weintek EasyBuilder Pro HMI panelinden birden fazla frekans sürücüsü (VFD) hız ve akım izleme",
      "Endüstriyel enerji analizörlerinden (SDM120/SDM630) gerilim, akım ve kWh okuma",
      "Fabrika iklimlendirme ve yıkama makinelerinde RS-485 sıcaklık/basınç sensörü ağı"
    ],
    "tableTitle": "Temel Modbus RTU Fonksiyon Kodları",
    "tableHeaders": [
      "Fonksiyon Kodu",
      "Adı",
      "Adres Alanı",
      "İşlevi"
    ],
    "tableRows": [
      [
        "0x01",
        "Read Coils",
        "00001 – 09999 (0x)",
        "Dijital çıkış / röle durumlarını okur (1-bit)"
      ],
      [
        "0x02",
        "Read Discrete Inputs",
        "10001 – 19999 (1x)",
        "Dijital sensör / buton girişlerini okur (1-bit)"
      ],
      [
        "0x03",
        "Read Holding Registers",
        "40001 – 49999 (4x)",
        "Okunabilir/yazılabilir 16-bit parametre & veri okur"
      ],
      [
        "0x04",
        "Read Input Registers",
        "30001 – 39999 (3x)",
        "Salt okunur 16-bit sensör/analog ölçüm okur"
      ],
      [
        "0x05 / 0x06",
        "Write Single Coil / Reg",
        "0x / 4x",
        "Tek bir röleyi tetikler veya tek 16-bit ayar yazar"
      ],
      [
        "0x10 (16)",
        "Write Multiple Registers",
        "4x",
        "32-bit float veya çoklu reçete parametresi yazar"
      ]
    ],
    "codeLang": "ESP32 — ModbusMaster + MAX3485 (DE/RE Otomatik Yön Kontrolü)",
    "code": "#include <ModbusMaster.h>\n\n#define RS485_DE_RE 4\nModbusMaster node;\n\nvoid preTransmission()  { digitalWrite(RS485_DE_RE, HIGH); }\nvoid postTransmission() { Serial2.flush(); digitalWrite(RS485_DE_RE, LOW); }\n\nvoid setup() {\n  pinMode(RS485_DE_RE, OUTPUT);\n  digitalWrite(RS485_DE_RE, LOW); // Varsayilan dinleme modu\n  Serial2.begin(9600, SERIAL_8N1, 16, 17);\n\n  node.begin(1, Serial2); // Slave ID = 1\n  node.preTransmission(preTransmission);\n  node.postTransmission(postTransmission);\n}\n\nvoid loop() {\n  if (node.readHoldingRegisters(0x0000, 2) == node.ku8MBSuccess) {\n    float sicaklik = node.getResponseBuffer(0) / 10.0f;\n    uint16_t devir = node.getResponseBuffer(1);\n    Serial.printf(\"Modbus OK -> Isi: %.1f C | RPM: %u\\n\", sicaklik, devir);\n  }\n  delay(1000);\n}",
    "pitfalls": [
      "`Serial2.flush()` beklemeden `DE/RE` pinini hemen `LOW` çekerseniz son 1–2 byte hatta çıkmadan kesilir ve Slave cihaz `CRC Error` verip sessiz kalır.",
      "Bazı üreticilerde A/B uçları ters etiketlenir (`D+/D-` vs `A/B`); iletişim kurulmuyorsa A ile B'yi yer değiştirmek ilk kontrol adımıdır (donanıma zarar vermez).",
      "Üçüncü kablo (Sinyal Referansı / SGND) çekilmezse uzun hatlarda ortak mod gerilimi ±7V sınırını aşıp RS-485 çipini kilitleyebilir."
    ],
    "relatedIds": [
      "modbus-tcp",
      "hmi",
      "uart-rs232"
    ],
    "widget": null
  },
  {
    "id": "modbus-tcp",
    "num": "11",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "TCP Port 502 • Çoklu İstemci",
    "title": "Modbus TCP/IP ve Endüstriyel Ethernet Saha Ağı",
    "shortDesc": "Modbus komutlarını standart Ethernet/Wi-Fi üzerinden TCP Port 502 ile taşıyan, CRC yerine TCP güvencesini kullanan modern fabrika haberleşme mimarisi.",
    "contribution": "Weintek HMI, PLC, SCADA ve ESP32 cihazlarını tek bir fabrika switch ağı üzerinden paralel ve yüksek hızda konuşturmanı sağlar.",
    "whatIsIt": "Modbus TCP/IP, klasik seri Modbus RTU çerçevesinin Ethernet (TCP/IP) ağına uyarlanmış halidir. RS-485'teki gibi 2 telli seri kablo ve tek-Master kısıtlaması yoktur; standart CAT6 Ethernet veya Wi-Fi ağı üzerinden birden fazla HMI paneli, SCADA bilgisayarı ve veri toplayıcı aynı anda aynı PLC veya ESP32'yi sorgulayabilir.\n\nProtokolde RS-485'teki `CRC-16` kaldırılmıştır (çünkü TCP/Ethernet katmanı hata kontrolünü zaten yapar); bunun yerine paketin başına 7 byte'lık **MBAP Header** (Transaction ID, Protocol ID, Length, Unit ID) eklenir.",
    "architecture": "Modbus TCP varsayılan olarak **Port 502** üzerinden çalışır. İstemci (Client / Master, ör. Weintek HMI veya Python servisi) sunucunun (Server / Slave, ör. PLC veya ESP32) IP adresine bağlanır ve standart `0x03 / 0x06 / 0x10` register komutlarını yollar. Mevcut RS-485 cihazları ağa bağlamak için `Unit ID` alanı kullanılarak **Modbus TCP ↔ RTU Gateway** köprüleri kurulur.",
    "howItWorks": [
      "1. Sabit IP Planlaması: Fabrika ağında PLC, HMI ve ESP32'lere DHCP yerine statik IP bloğu (ör. `192.168.10.10–99`) atanır.",
      "2. Register Haritası: Holding (`4x`) ve Coil (`0x`) adresleri RTU ile birebir aynı mantıktadır; geçiş sıfır sürprizle yapılır.",
      "3. Bağlantı Havuzu & Timeout: Bir Modbus TCP sunucusu sınırlı sayıda eşzamanlı soket (genellikle 4–8) kabul eder; istemciler açık bağlantıyı yeniden kullanmalıdır.",
      "4. Ağ İzolasyonu (VLAN): Modbus TCP şifresizdir; kesinlikle internete doğrudan açılmamalı, izole endüstriyel VLAN + VPN arkasında tutulmalıdır."
    ],
    "useCases": [
      "Weintek cMT HMI panelinden aynı Ethernet switch üzerindeki 5 farklı makineyi tek ekranda izleme",
      "Python sunucusunun Modbus TCP ile PLC sayaçlarını okuyup MySQL veritabanına yazması",
      "ESP32'yi kablosuz Modbus TCP Slave düğümüne dönüştürüp SCADA'ya bağlama"
    ],
    "tableTitle": "Modbus RTU (RS-485) vs Modbus TCP/IP (Ethernet)",
    "tableHeaders": [
      "Parametre",
      "Modbus RTU",
      "Modbus TCP/IP"
    ],
    "tableRows": [
      [
        "Fiziksel Katman",
        "RS-485 (2 telli bükümlü çift)",
        "Ethernet CAT5e/6 veya Wi-Fi"
      ],
      [
        "Hız",
        "9.600 – 115.200 bps",
        "100 Mbps / 1 Gbps (Milisaniye yanıt)"
      ],
      [
        "Eşzamanlı Master",
        "Yalnızca 1 Master (Sıralı yoklama)",
        "Birden fazla Client (Paralel sorgu)"
      ],
      [
        "Hata Kontrolü",
        "Çerçeve sonunda CRC-16",
        "MBAP Header + TCP/Ethernet Checksum"
      ]
    ],
    "codeLang": "Python (pymodbus) — PLC / ESP32 Modbus TCP Holding Register Okuma",
    "code": "from pymodbus.client import ModbusTcpClient\n\nclient = ModbusTcpClient(\"192.168.10.25\", port=502, timeout=2)\nif client.connect():\n    res = client.read_holding_registers(address=0, count=4, slave=1)\n    if not res.isError():\n        sicaklik = res.registers[0] / 10.0\n        basinc   = res.registers[1] / 100.0\n        print(f\"Modbus TCP OK -> Isi: {sicaklik} C | Basinc: {basinc} bar\")\n    client.close()",
    "pitfalls": [
      "PLC ile HMI arasında 0-tabanlı (`0`) ve 1-tabanlı (`40001`) adresleme farkı yüzünden tüm veriler 1 register kayık okunabilir; tek bir bilinen sabit değeri okuyarak ofseti doğrulayın.",
      "Port 502'yi doğrudan internet modeminden yönlendirmek (Port Forwarding) ciddi güvenlik zafiyetidir; uzaktan erişimde VPN veya EasyAccess tüneli kullanın."
    ],
    "relatedIds": [
      "rs485",
      "hmi",
      "plc-scada"
    ],
    "widget": null
  },
  {
    "id": "canbus",
    "num": "12",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "1 Mbps • Çarpışmasız Hakemlik",
    "title": "CAN-Bus 2.0B ve Otomotiv OBD-II İletişimi",
    "shortDesc": "Otomobillerde ve ağır iş makinelerinde motor, ABS ve gösterge beyinlerini tek çift kabloyla bağlayan öncelik tabanlı veri yolu ve OBD-II PID formülleri.",
    "contribution": "Araç içi verileri (devir, hız, motor ısısı, akü) okuyup dijital gösterge, telemetri veya arıza takip cihazları geliştirmeni sağlar.",
    "whatIsIt": "CAN (Controller Area Network), Bosch tarafından otomotiv ve ağır sanayi için geliştirilmiş, son derece dayanıklı çok-efendili (Multi-Master) bir haberleşme veri yoludur. **CAN_H** ve **CAN_L** adlı iki diferansiyel kablo üzerinden 125 kbps – 1 Mbps hızla çalışır ve her paket en fazla 8 byte yük taşır.\n\nEn dahice özelliği **kayıpsız hakemlik (Non-Destructive Arbitration)** mekanizmasıdır: İki ünite (ör. ABS fren beyni `0x080` ve klima beyni `0x420`) tam aynı mikrosaniyede konuşmaya başlarsa, düşük ID'li (daha kritik) mesaj hiçbir bit kaybetmeden hattı kazanır, diğeri otomatik geri çekilip hemen sonra tekrar dener.",
    "architecture": "ESP32 içinde **TWAI** (Two-Wire Automotive Interface) adlı yerleşik CAN 2.0B denetleyicisi bulunur! Bu yüzden harici MCP2515 SPI çipine gerek kalmadan yalnızca 3.3V'luk **SN65HVD230** fiziksel dönüştürücü (Transceiver) bağlamak yeterlidir. Hattın iki ucunda RS-485'teki gibi `120 Ω` sonlandırma direnci bulunur.",
    "howItWorks": [
      "1. Fiziksel Bağlantı: ESP32 `TWAI TX/RX` pinleri SN65HVD230 çipine, çipin `CANH/CANL` uçları araç OBD-II soketinin **Pin 6 (CAN_H)** ve **Pin 14 (CAN_L)** pinlerine (artı Pin 4/5 GND) bağlanır.",
      "2. Hız Uyumu: Binek araç OBD-II CAN hattı çoğunlukla **500 kbps** (bazı eski/ticari araçlarda 250 kbps) hızındadır.",
      "3. OBD-II İstek/Yanıt Yapısı: Test cihazı `0x7DF` ID'sine `[0x02, 0x01, PID, 0,0,0,0,0]` yollar; Motor ECU'su `0x7E8` ID'siyle ham baytları (`A, B`) döndürür.",
      "4. Hata Yönetimi: CAN düğümleri kendi hata sayaçlarını (TEC/REC) tutar; bozuk bir düğüm hattı kilitlemesin diye kendini otomatik `Bus-Off` konumuna alır."
    ],
    "useCases": [
      "ESP32 + SN65HVD230 ile OLED/TFT dijital araç devir, turbo basıncı ve hararet göstergesi",
      "Elektrikli araç BMS (Batarya Yönetim Sistemi) ile motor sürücüsü arasında hücre verisi aktarımı",
      "Endüstriyel mobil makinelerde J1939 / CANopen sensör ve hidrolik valf kontrolü"
    ],
    "tableTitle": "Standart OBD-II Mode 01 PID Çözümleme Formülleri",
    "tableHeaders": [
      "PID (Hex)",
      "Parametre",
      "Dönen Bayt",
      "Standart Hesaplama Formülü"
    ],
    "tableRows": [
      [
        "0x0C",
        "Motor Devri (RPM)",
        "2 Byte (A, B)",
        "((A × 256) + B) / 4"
      ],
      [
        "0x0D",
        "Araç Hızı (km/s)",
        "1 Byte (A)",
        "A (Doğrudan km/s)"
      ],
      [
        "0x05",
        "Motor Soğutma Suyu (°C)",
        "1 Byte (A)",
        "A − 40"
      ],
      [
        "0x11",
        "Gaz Kelebeği Konumu (%)",
        "1 Byte (A)",
        "(A × 100) / 255"
      ],
      [
        "0x04",
        "Hesaplanan Motor Yükü (%)",
        "1 Byte (A)",
        "(A × 100) / 255"
      ]
    ],
    "codeLang": "ESP32 — Dahili TWAI Denetleyicisi ile OBD-II RPM (0x0C) Okuma",
    "code": "#include \"driver/twai.h\"\n\nvoid canBaslat() {\n  twai_general_config_t g = TWAI_GENERAL_CONFIG_DEFAULT(GPIO_NUM_21, GPIO_NUM_22, TWAI_MODE_NORMAL);\n  twai_timing_config_t  t = TWAI_TIMING_CONFIG_500KBITS();\n  twai_filter_config_t  f = TWAI_FILTER_CONFIG_ACCEPT_ALL();\n  twai_driver_install(&g, &t, &f);\n  twai_start();\n}\n\nvoid rpmSorgula() {\n  twai_message_t tx = {};\n  tx.identifier = 0x7DF;\n  tx.data_length_code = 8;\n  tx.data[0] = 0x02; tx.data[1] = 0x01; tx.data[2] = 0x0C; // Mode 01, PID 0x0C (RPM)\n  twai_transmit(&tx, pdMS_TO_TICKS(50));\n}",
    "pitfalls": [
      "Araç OBD-II hattına bağlanırken kendi kartınıza ekstra `120 Ω` direnç eklemeyin! Aracın hattında zaten iki uçta 120Ω sonlandırma mevcuttur (toplam ~60Ω ölçülür).",
      "Sadece dinleme (Sniffing) yapacaksanız önce `TWAI_MODE_LISTEN_ONLY` seçin; yanlış baud hızıyla `NORMAL` modda bağlanmak araç göstergesinde geçici arıza lambası yakabilir."
    ],
    "relatedIds": [
      "rs485",
      "stm32",
      "guvenlik"
    ],
    "widget": null
  },
  {
    "id": "onewire",
    "num": "13",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "Tek Veri Pini • 64-Bit Benzersiz ROM",
    "title": "1-Wire Protokolü ve Çoklu DS18B20 Sıcaklık Ağı",
    "shortDesc": "Tek bir GPIO pinine paralel bağlanan onlarca su geçirmez DS18B20 sensörün 64-bit ROM adresiyle okunması, 4.7kΩ pull-up ve bloklamasız dönüşüm tekniği.",
    "contribution": "Kazan dairesi, akvaryum, sera veya akü paketindeki 10 farklı noktadan sıcaklığı yalnızca tek bir mikrodenetleyici piniyle hassas biçimde ölçmeni sağlar.",
    "whatIsIt": "1-Wire (Dallas/Maxim), veri ve saat senkronizasyonunu tek bir kablo üzerinden zaman dilimleriyle (Time-Slot) taşıyan yarı çift yönlü bir protokoldür. En ünlü temsilcisi olan **DS18B20** dijital sıcaklık sensörü -55°C ile +125°C aralığında ±0.5°C doğruluk sunar ve fabrikada yakılmış **64-bitlik eşsiz bir seri numarasına (ROM ID)** sahiptir.\n\nBu benzersiz adres sayesinde aynı tek veri kablosuna 10 veya 20 adet DS18B20 paralel bağlanabilir; mikrodenetleyici her sensörü kendi ROM adresiyle tek tek seçip okur.",
    "architecture": "Tıpkı I2C gibi Open-Drain çalışır ve DATA hattı ile 3.3V arasına `4.7 kΩ` (uzun kablolarda `2.2 kΩ`) Pull-Up direnci şarttır. DS18B20, 12-bit çözünürlükte (0.0625°C) dönüşüm için **750 ms** süreye ihtiyaç duyar; kütüphanede `setWaitForConversion(false)` açılmazsa bu 750 ms boyunca tüm sistem donar!",
    "howItWorks": [
      "1. Normal 3-Telli Besleme Kullanın: Parazit güç (2 telli) yerine 3.3V + GND + DATA (4.7kΩ pull-up) bağlantısı uzun kablolarda çok daha kararlıdır.",
      "2. Asenkron (Non-Blocking) Okuma: `sensors.setWaitForConversion(false)` ayarlayın; `requestTemperatures()` çağırıp 750 ms sonra `getTempCByIndex(i)` ile okuyun.",
      "3. Sabit Adresleme: Çoklu sensörde sıra kaymaması için `getTempCByIndex(0)` yerine her sensörün `DeviceAddress` (8 byte ROM) adresini koda sabitleyin.",
      "4. Hata Değerini Yakalayın: Kablo kopuksa DS18B20 `-127.0°C`, ilk güçte henüz dönüşüm yapılmadıysa `85.0°C` döndürür; yazılımda bunları filtreleyin."
    ],
    "useCases": [
      "Güneş kolektörü, kombi giriş/çıkış ve boyler çok noktalı sıcaklık otomasyonu",
      "Akvaryum ve hidroponik su sıcaklığı hassas PID kontrolü",
      "Lityum batarya paketinde hücre bloğu bazlı termal güvenlik takibi"
    ],
    "tableTitle": "DS18B20 Çözünürlük ve Dönüşüm Süresi Tablosu",
    "tableHeaders": [
      "Çözünürlük",
      "Adım Hassasiyeti",
      "Dönüşüm Süresi",
      "Önerilen Kullanım"
    ],
    "tableRows": [
      [
        "9-Bit",
        "0.5 °C",
        "93.75 ms",
        "Hızlı kaba sıcaklık kontrolü"
      ],
      [
        "10-Bit",
        "0.25 °C",
        "187.5 ms",
        "Genel oda ve ortam takibi"
      ],
      [
        "11-Bit",
        "0.125 °C",
        "375 ms",
        "Akvaryum / kuluçka dengeli mod"
      ],
      [
        "12-Bit (Varsayılan)",
        "0.0625 °C",
        "750 ms",
        "Hassas kalibrasyon ve veri kaydı"
      ]
    ],
    "codeLang": "ESP32 — Bloklamasız (Asenkron) Çoklu DS18B20 Okuma",
    "code": "#include <OneWire.h>\n#include <DallasTemperature.h>\n\nOneWire oneWire(4); // GPIO 4 + 4.7k pull-up (3.3V)\nDallasTemperature ds(&oneWire);\nunsigned long sonIstek = 0;\n\nvoid setup() {\n  Serial.begin(115200);\n  ds.begin();\n  ds.setResolution(12);\n  ds.setWaitForConversion(false); // 750 ms boyunca CPU'yu KILITLEME!\n  ds.requestTemperatures();\n  sonIstek = millis();\n}\n\nvoid loop() {\n  if (millis() - sonIstek >= 800) {\n    float t = ds.getTempCByIndex(0);\n    if (t > -55.0f && t < 125.0f) Serial.printf(\"DS18B20: %.2f C\\n\", t);\n    ds.requestTemperatures();\n    sonIstek = millis();\n  }\n}",
    "pitfalls": [
      "4.7 kΩ Pull-Up direncini takmadan sadece `INPUT_PULLUP` (~45 kΩ) ile çalıştırmak çoğu zaman `-127.0°C` hatası üretir.",
      "Ölçüm `-127°C` geliyorsa ya DATA kablosu kopuktur ya da pull-up eksiktir; sürekli `85.0°C` geliyorsa besleme düşüktür veya dönüşüm süresi beklenmeden okunmuştur."
    ],
    "relatedIds": [
      "i2c",
      "sensor-secimi",
      "adc-filtre"
    ],
    "widget": null
  },
  {
    "id": "wireless",
    "num": "14",
    "group": "Donanım Protokolleri",
    "groupKey": "protocol",
    "metric": "ESP-NOW 1 ms • LoRa 2–10 km",
    "title": "ESP-NOW, LoRa (433/868 MHz) ve BLE Kablosuz Protokolleri",
    "shortDesc": "Wi-Fi router olmadan cihazdan cihaza 1 ms hızla paket atan ESP-NOW, kilometrelerce menzilli LoRa RF modülasyonu ve düşük güçlü BLE seçimi.",
    "contribution": "Modem veya GSM çekmeyen tarla, fabrika sahası ve pilli sensör projelerinde doğru kablosuz teknolojiyi seçip maksimum menzil almanı sağlar.",
    "whatIsIt": "Her kablosuz projede standart Wi-Fi kullanmak doğru değildir: Wi-Fi el sıkışması (DHCP + router bağlantısı) 2–5 saniye sürer ve pili hızla tüketir. **ESP-NOW**, Espressif'in geliştirdiği, router gerektirmeden 2.4 GHz bandında doğrudan MAC adresinden MAC adresine **~1–2 ms** içinde 250 byte paket gönderen protokoldür.\n\n**LoRa (Long Range)** ise 433 MHz veya 868 MHz alt-GHz bandında Chirp Spread Spectrum (CSS) modülasyonuyla açık alanda **2–10 km** menzile ulaşır. **BLE (Bluetooth Low Energy)** ise akıllı telefon uygulamalarına düşük pil tüketimiyle (GATT servisleri) doğrudan bağlanmak için idealdir.",
    "architecture": "LoRa'da menzil ile hız arasındaki dengeyi **Spreading Factor (SF7 – SF12)** belirler: SF7 daha hızlı ve az pil tüketir, SF12 çok daha uzun menzillidir ama paket havada saniyelerce kalır. Avrupa/Türkiye'de 868 MHz ISM bandında yayın görev döngüsü (Duty Cycle) kuralı %1 ile sınırlıdır; yani sürekli veri akışı değil, periyodik özet paket yollanır.",
    "howItWorks": [
      "1. ESP-NOW Eşleştirme: Alıcı ESP32'nin MAC adresi okunur (`WiFi.macAddress()`), vericiye `esp_now_add_peer()` ile eklenir ve aynı Wi-Fi kanalında struct paketi gönderilir.",
      "2. LoRa Anten Kuralı (KRİTİK): SX1278 / SX1262 modülüne anten takılı değilken asla güç vermeyip yayın yapmayın; yansıyan RF gücü (yüksek SWR) PA çıkış katını yakabilir!",
      "3. Doğru Frekans Anteni: 433 MHz modüle 433 MHz (~17.3 cm çeyrek dalga), 868 MHz modüle 868 MHz (~8.6 cm) anten takılmalıdır.",
      "4. BLE GATT Yapısı: ESP32 BLE'de bir Service UUID altında okunabilir/bildirimli (Notify) Characteristic tanımlanarak telefon uygulaması anlık güncellenir."
    ],
    "useCases": [
      "ESP-NOW ile kablosuz acil durdurma butonu, uzaktan kumanda ve anlık sensör düğümleri",
      "LoRa 433/868 MHz ile tarla sulama, orman yangın/duman uyarısı ve akıllı atık konteyneri",
      "BLE ile Wi-Fi şifresi kurulumu (Provisioning) ve cep telefonundan yerel cihaz ayarı"
    ],
    "tableTitle": "Kablosuz IoT Teknolojileri Karşılaştırması",
    "tableHeaders": [
      "Protokol",
      "Tipik Menzil (Açık)",
      "Gecikme",
      "Veri Hızı / Paket",
      "Pil Dostuluğu"
    ],
    "tableRows": [
      [
        "Wi-Fi (802.11n)",
        "30 – 80 m",
        "20–100 ms",
        "Yüksek (Mbps)",
        "Düşük (~80–240 mA)"
      ],
      [
        "ESP-NOW (2.4 GHz)",
        "150 – 300 m",
        "1 – 2 ms",
        "Maks. 250 byte/paket",
        "Yüksek (hızlı uyan-gönder-uyu)"
      ],
      [
        "BLE 4.2 / 5.0",
        "10 – 50 m",
        "15–50 ms",
        "Düşük-Orta (~100 kbps)",
        "Çok Yüksek (aylarca pil)"
      ],
      [
        "LoRa (433/868 MHz)",
        "2 – 10+ km",
        "50 ms – 2 sn",
        "0.3 – 37 kbps (küçük paket)",
        "Çok Yüksek (yıllarca pil)"
      ]
    ],
    "codeLang": "ESP32 — ESP-NOW ile 1 ms Gecikmeli Struct Gönderimi (Core 3.x Uyumlu)",
    "code": "#include <esp_now.h>\n#include <WiFi.h>\n\nuint8_t aliciMac[] = {0x24, 0x6F, 0x28, 0xAA, 0xBB, 0xCC};\ntypedef struct { float sicaklik; uint16_t pil_mv; } SensorMsg;\n\nvoid espNowKur() {\n  WiFi.mode(WIFI_STA);\n  esp_now_init();\n  esp_now_peer_info_t peer = {};\n  memcpy(peer.peer_addr, aliciMac, 6);\n  peer.channel = 0;\n  peer.encrypt = false;\n  esp_now_add_peer(&peer);\n}\n\nvoid paketYolla(float t, uint16_t mv) {\n  SensorMsg m = { t, mv };\n  esp_now_send(aliciMac, (uint8_t*)&m, sizeof(m));\n}",
    "pitfalls": [
      "ESP-NOW ile aynı anda Wi-Fi router bağlantısı kullanılacaksa, alıcı ve verici mutlaka router'ın bulunduğu aynı Wi-Fi kanalında olmalıdır; aksi halde paketler hiç ulaşmaz.",
      "LoRa modülünde `SF12` seçmek menzili artırır ama paket süresini 1.5 saniyeye çıkarıp pil ömrünü hızla azaltır; şehir içinde genelde `SF9` / `BW 125 kHz` en dengeli ayardır."
    ],
    "relatedIds": [
      "json-binary",
      "lowpower",
      "spi"
    ],
    "widget": null
  },
  {
    "id": "stm32",
    "num": "15",
    "group": "MCU & Gömülü Mimari",
    "groupKey": "mcu",
    "metric": "ARM Cortex-M4 • 84 MHz • FPU & DMA",
    "title": "STM32F401RETx (ARM Cortex-M4), Clock Tree ve DMA",
    "shortDesc": "NUCLEO-F401RE geliştirme kartının 84 MHz saat mimarisi, 512 KB Flash / 96 KB SRAM, donanımsal FPU, NVIC kesme önceliği ve 16 kanallı DMA motoru.",
    "contribution": "Hobi düzeyindeki bloklayıcı Arduino kodlarından çıkıp gerçek zamanlı, deterministik ve endüstriyel standartta ARM Cortex-M4 yazılımları yazmanı sağlar.",
    "whatIsIt": "**STM32F401RETx**, STMicroelectronics'in yüksek verimlilik ve gerçek zamanlı kontrol için ürettiği 32-bit **ARM Cortex-M4** tabanlı mikrodenetleyicisidir. **NUCLEO-F401RE** kartı üzerinde dahili **ST-LINK/V2-1** programlayıcı/hata ayıklayıcı (debugger), Arduino Uno uyumlu pin başlıkları ve tüm MCU pinlerini dışarı veren Morpho başlıklarıyla birlikte gelir.\n\n**84 MHz** çalışma hızı, tek çevrimli **donanımsal FPU** (kayan nokta birimi), **512 KB Flash**, **96 KB SRAM**, 12-bit 2.4 MSPS ADC, 8 adet donanımsal Timer ve 2 adet **DMA denetleyicisi** sayesinde PID kontrol, motor sürme, hızlı sinyal işleme ve endüstriyel haberleşmede kaya gibi kararlı çalışır.",
    "architecture": "NUCLEO-F401RE kartında ST-LINK tarafından sağlanan 8 MHz HSE saat sinyali PLL çarpanlarıyla (`M=8, N=336, P=4`) tam **84 MHz SYSCLK** üretir. Çevre birimleri iki veri yoluna ayrılır: **APB1** maks. **42 MHz** (Timer saatleri x2 = **84 MHz**!) ve **APB2** maks. **84 MHz**. Ayrıca kart üstündeki `USART2 (PA2/PA3)` doğrudan ST-LINK USB üzerinden PC'ye Virtual COM Port olarak bağlanır.",
    "howItWorks": [
      "1. Clock Tree (84 MHz): CubeMX Clock Configuration sekmesinde `HSE -> PLLCLK`, `M=8, N=336, P=4`, `AHB=/1 (84 MHz)`, `APB1=/2 (42 MHz)`, `APB2=/1 (84 MHz)` ayarlanır.",
      "2. ST-LINK Virtual COM Port: `USART2` (`PA2` TX, `PA3` RX) ekstra USB-TTL dönüştürücü olmadan doğrudan USB kablosuyla PC'ye `115200 baud` veri basar.",
      "3. 5V Toleranslı (FT) Pinler: STM32F401RE'nin çoğu dijital pini `5V-tolerant (FT)` olsa da analog (ADC) modundaki pinler kesinlikle **maks. 3.3V** kabul eder!",
      "4. NVIC & Kesme Önceliği: Acil durdurma (EXTI) veya motor akım korumasına en yüksek öncelik (0), seri port loglarına daha düşük öncelik (5) verilir.",
      "5. DMA ile Sıfır CPU Yükü: ADC ölçümleri veya UART alımı DMA üzerinden doğrudan SRAM dizisine akar; CPU sadece kontrol algoritmasını çalıştırır."
    ],
    "useCases": [
      "Hassas 200 Hz – 10 kHz zamanlamalı kapalı çevrim PID motor ve fırın kontrolörleri",
      "DMA destekli çok kanallı sensör örnekleme ve titreşim/FFT analizi",
      "Endüstriyel RS-485 Modbus Slave/Master kontrol kartları ve makine test düzenekleri"
    ],
    "tableTitle": "STM32F401RETx (NUCLEO-F401RE) Temel Donanım Özeti",
    "tableHeaders": [
      "Donanım Özelliği",
      "STM32F401RETx Değeri",
      "Saha / Proje Notu"
    ],
    "tableRows": [
      [
        "Çekirdek & Hız",
        "ARM Cortex-M4 + FPU @ 84 MHz",
        "Float/PID ve filtre hesaplarını donanımda hızlandırır"
      ],
      [
        "Bellek",
        "512 KB Flash / 96 KB SRAM",
        "Büyük arayüz, tampon bellek ve FreeRTOS için çok rahat"
      ],
      [
        "Kart Üstü LED & Buton",
        "LD2 = PA5 (Active HIGH), B1 = PC13 (Active LOW)",
        "PA5 aynı zamanda SPI1_SCK pinidir!"
      ],
      [
        "ST-LINK Seri Port",
        "USART2: PA2 (TX) / PA3 (RX)",
        "USB kablosundan doğrudan 115200 baud konsol"
      ],
      [
        "I2C / SPI / ADC",
        "3× I2C, 4× SPI, 1× 12-Bit ADC (16 kanal)",
        "ADC maks. 3.3V, 0..4095 çözünürlük"
      ],
      [
        "Timer & DMA",
        "8× Timer (TIM1–5, 9–11) + DMA1/DMA2",
        "Tüm APB1/APB2 timer saatleri 84 MHz'tir"
      ]
    ],
    "codeLang": "STM32 HAL C — 84 MHz NUCLEO-F401RE LED & ST-LINK UART2 Merhaba",
    "code": "/* main.c icinde USER CODE BEGIN WHILE alani */\nuint32_t sayac = 0;\nchar msg[64];\n\nwhile (1) {\n  HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5); // LD2 Yesil LED (PA5)\n  int len = snprintf(msg, sizeof(msg),\n                     \"[STM32F401RE 84MHz] Dongu #%lu | Buton B1: %d\\r\\n\",\n                     ++sayac, (HAL_GPIO_ReadPin(GPIOC, GPIO_PIN_13) == GPIO_PIN_RESET));\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)len, 100);\n  HAL_Delay(500);\n}",
    "pitfalls": [
      "STM32CubeMX'te `.ioc` dosyasını kaydedip yeniden kod ürettiğinizde `/* USER CODE BEGIN ... */` ve `/* USER CODE END ... */` bloklarının DIŞINA yazdığınız tüm kodlar silinir!",
      "`PA5` pinini hem `LD2` LED hem `SPI1_SCK` olarak kullanmaya çalışmak çakışma yaratır; SPI + LED birlikte gerekiyorsa `SPI2 (PB13/PB14/PB15)` seçin."
    ],
    "relatedIds": [
      "stm32cubeide",
      "interrupt-dma",
      "pwm-timer"
    ],
    "widget": null
  },
  {
    "id": "freertos",
    "num": "16",
    "group": "MCU & Gömülü Mimari",
    "groupKey": "mcu",
    "metric": "Çoklu Görev • Queue & Mutex",
    "title": "FreeRTOS Görev Yönetimi, Queue ve Çift Çekirdek ESP32",
    "shortDesc": "Tek büyük `loop()` döngüsünü bağımsız gerçek zamanlı görevlere (Task) bölme, kuyruk (Queue) ile güvenli veri paylaşımı ve ESP32 Core 0 / Core 1 dağılımı.",
    "contribution": "Wi-Fi veya ekran yenilenirken sensör okuma ve motor kontrolünün hiç donmadan milisaniye hassasiyetinde eşzamanlı çalışmasını sağlar.",
    "whatIsIt": "Büyük gömülü projelerde her şeyi tek bir `while(1)` veya `loop()` içine yazmak bir süre sonra kilitlenmelere yol açar: Wi-Fi yeniden bağlanırken 3 saniye beklerse, buton algılanmaz ve PID kontrolü bozulur. **FreeRTOS**, mikrodenetleyici üzerinde birden fazla bağımsız görevi (Task) öncelik sırasına göre milisaniyelik zaman dilimleriyle çalıştıran hafif bir gerçek zamanlı işletim sistemidir.\n\n**ESP32** Arduino çekirdeği zaten varsayılan olarak FreeRTOS üzerinde çalışır (Core 0: Wi-Fi/BLE yığını, Core 1: kullanıcı `loop()` görevi). **STM32F401RE** üzerinde ise CubeMX → Middleware → `FREERTOS (CMSIS_V2)` tek tıkla etkinleştirilebilir.",
    "architecture": "Görevler arası veri aktarımında global değişkenlere doğrudan yazmak yarış durumuna (Race Condition) yol açar. Bunun yerine **Queue** (FIFO veri kuyruğu) ve ortak donanım erişiminde (ör. tek bir I2C hattını iki görev kullanıyorsa) **Mutex** kilidi kullanılır. Görev beklerken `HAL_Delay()` yerine CPU'yu diğer görevlere devreden `vTaskDelay()` / `osDelay()` çağrılır.",
    "howItWorks": [
      "1. Görevlere Bölün: Örneğin `Task_Sensor` (100 ms, yüksek öncelik), `Task_OLED` (250 ms, orta öncelik), `Task_Cloud` (2000 ms, düşük öncelik).",
      "2. Yığın (Stack) Boyutu: Her görev kendi stack belleğini kullanır; `snprintf` veya JSON kullanan görevlere en az 2048–4096 byte stack ayırın.",
      "3. Queue ile Veri Taşıyın: Sensör görevi ölçümü `xQueueSend()` ile kuyruğa atar, ekran ve bulut görevleri güvenle `xQueueReceive()` ile çeker.",
      "4. ESP32 Çekirdek Sabitleme: `xTaskCreatePinnedToCore(..., 1)` ile hassas kontrol görevlerini Wi-Fi'den izole olan Core 1'e sabitleyin."
    ],
    "useCases": [
      "ESP32'de bir çekirdekte Wi-Fi/Firebase senkronizasyonu yürürken diğer çekirdekte 1 kHz motor PID çalıştırma",
      "STM32F401RE üzerinde aynı anda Modbus dinleme, OLED güncelleme ve SD karta veri yazma",
      "Kesme (ISR) içinden `xQueueSendFromISR()` ile ağır işi ana göreve devretme"
    ],
    "tableTitle": "FreeRTOS Temel Senkronizasyon Yapıları",
    "tableHeaders": [
      "Yapı",
      "Amacı",
      "Tipik Kullanım"
    ],
    "tableRows": [
      [
        "Task",
        "Bağımsız çalışan görev fonksiyonu",
        "Sensör okuma, HMI çizimi, bulut gönderimi"
      ],
      [
        "Queue",
        "İş parçacığı güvenli FIFO veri kuyruğu",
        "Sensör struct'ını bulut görevine aktarma"
      ],
      [
        "Mutex",
        "Ortak donanım kaynağı kilidi",
        "I2C veya SPI hattını 2 görev arasında koruma"
      ],
      [
        "Binary Semaphore",
        "Olay/sinyal tetikleme",
        "Buton/DMA ISR'den ilgili görevi anında uyandırma"
      ]
    ],
    "codeLang": "ESP32 FreeRTOS — İki Çekirdekte Bağımsız Sensör ve Ekran Görevleri",
    "code": "QueueHandle_t veriKuyrugu;\n\nvoid taskSensor(void* pv) {\n  for (;;) {\n    float sicaklik = 24.5f; // Sensorden oku\n    xQueueOverwrite(veriKuyrugu, &sicaklik);\n    vTaskDelay(pdMS_TO_TICKS(200)); // CPU'yu diger gorevlere birak\n  }\n}\n\nvoid taskBulut(void* pv) {\n  float sonDeger = 0;\n  for (;;) {\n    if (xQueueReceive(veriKuyrugu, &sonDeger, portMAX_DELAY)) {\n      Serial.printf(\"[Core %d] Buluta Hazir: %.1f C\\n\", xPortGetCoreID(), sonDeger);\n    }\n    vTaskDelay(pdMS_TO_TICKS(2000));\n  }\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  veriKuyrugu = xQueueCreate(1, sizeof(float));\n  xTaskCreatePinnedToCore(taskSensor, \"Sensor\", 3072, NULL, 2, NULL, 1);\n  xTaskCreatePinnedToCore(taskBulut,  \"Bulut\",  4096, NULL, 1, NULL, 0);\n}",
    "pitfalls": [
      "Bir FreeRTOS görevi içinde `vTaskDelay()` olmadan sonsuz döngü yazarsanız Watchdog Timer (Task WDT) tetiklenir ve MCU reset atar.",
      "STM32CubeMX'te FreeRTOS açtığınızda `SYS -> Timebase Source` ayarını `SysTick` yerine boş bir donanım timer'ına (ör. `TIM10` veya `TIM11`) almanız gerekir!"
    ],
    "relatedIds": [
      "stm32",
      "interrupt-dma",
      "watchdog-ota"
    ],
    "widget": null
  },
  {
    "id": "pwm-timer",
    "num": "17",
    "group": "MCU & Gömülü Mimari",
    "groupKey": "mcu",
    "metric": "PSC & ARR Formülü • 50 Hz Servo / 20 kHz Motor",
    "title": "Donanımsal Timer, PWM Üretimi ve Enkoder Okuma",
    "shortDesc": "LED parlaklığı, DC motor hızı, RC servo açısı (50 Hz) ve sessiz fan kontrolü (25 kHz) için donanım zamanlayıcılarının Prescaler (PSC) ve ARR matematiği.",
    "contribution": "Mikrodenetleyiciyi kilitlemeden tam istediğin frekansta (50 Hz servo, 1 kHz LED, 20 kHz sessiz DC motor) hassas PWM sinyali hesaplamanı sağlar.",
    "whatIsIt": "Mikrodenetleyiciler doğası gereği dijitaldir (0V veya 3.3V); ancak **PWM (Pulse Width Modulation — Darbe Genişlik Modülasyonu)** ile bir pini saniyede binlerce kez açıp kapatarak ortalama güç/voltajı hassas biçimde ayarlayabilirler. Sinyalin bir periyot içinde `HIGH` kaldığı orana **Duty Cycle (% Görev Döngüsü)** denir.\n\n**STM32F401RE**'de donanımsal Timer'lar (TIM1–TIM5) CPU müdahalesi olmadan arka planda kusursuz PWM üretir, ayrıca **Input Capture** moduyla HC-SR04 yankı süresini mikrosaniye hassasiyetinde ölçebilir veya **Encoder Mode** ile döner enkoder adımlarını sıfır kayıpla sayabilir.",
    "architecture": "STM32F401RE'de 84 MHz sistem saatinde hem APB1 hem APB2 Timer saatleri tam **84 MHz**'tir. Çıkış frekansı şu temel formülle belirlenir:\n`f_PWM = f_Timer / ((PSC + 1) × (ARR + 1))`\nÖrneğin **50 Hz RC Servo** (20 ms periyot) için `PSC = 83` (1 MHz = 1 µs/tick) ve `ARR = 19999` (20.000 µs = 20 ms) seçildiğinde, `CCR = 1000` (1 ms = 0°), `CCR = 1500` (1.5 ms = 90°) ve `CCR = 2000` (2 ms = 180°) doğrudan mikrosaniye cinsinden ayarlanır!",
    "howItWorks": [
      "1. Hedef Frekans Seçimi: RC Servo için **50 Hz** (20 ms), LED dimleme için **500 Hz – 2 kHz**, DC motor / fan için insan kulağının duymadığı **20 – 25 kHz** seçin.",
      "2. Prescaler (PSC) Hesabı: Timer saatini bölerek kolay yönetilen bir sayma frekansı (ör. 1 MHz -> 1 µs adım) elde edin.",
      "3. Counter Period (ARR): Periyot uzunluğunu ve Duty çözünürlüğünü belirler (`ARR=999` -> %0.1 çözünürlükle 1000 adım).",
      "4. Canlı Duty Güncelleme: STM32'de `__HAL_TIM_SET_COMPARE(&htim2, TIM_CHANNEL_1, ccr)` veya ESP32 Core 3.x'te `ledcWrite(pin, duty)` ile anlık değiştirilir."
    ],
    "useCases": [
      "SG90 / MG996R servo motorların 50 Hz (1000–2000 µs) hassas açı kontrolü",
      "L298N / BTS7960 / MOSFET sürücüyle 20 kHz sessiz DC motor hız ayarı",
      "STM32 Hardware Encoder Interface ile döner enkoder menü ve konum takibi"
    ],
    "tableTitle": "STM32F401RE (84 MHz) Hazır PWM Prescaler & ARR Reçeteleri",
    "tableHeaders": [
      "Uygulama",
      "Hedef Frekans",
      "PSC",
      "ARR (Period)",
      "Duty (CCR) Aralığı"
    ],
    "tableRows": [
      [
        "RC Servo (SG90/MG996R)",
        "50 Hz (20 ms)",
        "83",
        "19999",
        "500–2500 µs (1000–2000 std)"
      ],
      [
        "LED Dim / Genel PWM",
        "1 kHz",
        "83",
        "999",
        "0 – 999 (%0 – %100)"
      ],
      [
        "Sessiz DC Motor / Fan",
        "21 kHz",
        "3",
        "999",
        "0 – 999 (Vızıltısız)"
      ],
      [
        "1 µs Zamanlayıcı (HC-SR04)",
        "1 MHz Tick",
        "83",
        "65535",
        "Doğrudan mikrosaniye sayacı"
      ]
    ],
    "codeLang": "STM32F401RE (84 MHz) — TIM2_CH1 (PA0) Üzerinde 50 Hz Servo Açı Fonksiyonu",
    "code": "// CubeMX: TIM2 Clock=84MHz, PSC=83 (1us tick), ARR=19999 (50Hz)\nvoid servoBaslat(void) {\n  HAL_TIM_PWM_Start(&htim2, TIM_CHANNEL_1); // PA0\n}\n\nvoid servoAciYaz(uint8_t derece) {\n  if (derece > 180) derece = 180;\n  // 0 deg -> 500 us, 180 deg -> 2500 us (SG90 tam aci)\n  uint32_t pulse_us = 500 + ((uint32_t)derece * 2000U) / 180U;\n  __HAL_TIM_SET_COMPARE(&htim2, TIM_CHANNEL_1, pulse_us);\n}",
    "pitfalls": [
      "DC motoru 490 Hz varsayılan Arduino PWM hızıyla sürmek motordan rahatsız edici tiz bir vızıltı çıkarır; frekansı 20 kHz üzerine çıkarın.",
      "Formülde `+1` eklemeyi unutmayın: 84 MHz'i 84'e bölmek için `PSC = 84` değil `PSC = 83` yazılır!"
    ],
    "relatedIds": [
      "stm32",
      "pid-kontrol",
      "mosfet-role"
    ],
    "widget": "pwmCalc"
  },
  {
    "id": "adc-filtre",
    "num": "18",
    "group": "MCU & Gömülü Mimari",
    "groupKey": "mcu",
    "metric": "12-Bit (0–4095) • EMA & Medyan Filtre",
    "title": "ADC Okuma, Kalibrasyon ve Dijital Sinyal Filtreleri",
    "shortDesc": "Analog sensörlerdeki parazitli dalgalanmayı yok eden 12-bit ADC temelleri, ESP32 ADC1/ADC2 kuralı, çoklu örnekleme, EMA ve Medyan filtreleme.",
    "contribution": "Ekranda sürekli titreyen sıcaklık, akım, gaz veya pil voltajı okumalarını kararlı ve güvenilir endüstriyel ölçüm değerlerine dönüştürmeni sağlar.",
    "whatIsIt": "ADC (Analog-to-Digital Converter), potansiyometre, NTC termistör, LDR, akım trafosu veya toprak nem sensöründen gelen sürekli analog voltajı (`0 – 3.3V`) sayısal tamsayıya çevirir. Hem **ESP32** hem **STM32F401RE** üzerinde **12-bit ADC** (`0 – 4095`, adım başına ~`0.805 mV`) bulunur; **ESP8266**'da ise yalnızca 1 adet **10-bit ADC** (`0 – 1023`, `A0`) mevcuttur.\n\nHam ADC okumaları güç hattı dalgalanması ve RF gürültüsü yüzünden ±15–40 birim oynayabilir. Basit ama etkili dijital filtreler (Oversampling, Medyan, Üstel Hareketli Ortalama — EMA) bu gürültüyü donanım eklemeden temizler.",
    "architecture": "**ESP32**'de dahili ADC'nin doğrusallık eğrisi uçlarda (0.1V altı ve 3.1V üstü) sapar; bu yüzden ham `analogRead()` yerine fabrika kalibrasyon verisini kullanan `analogReadMilliVolts(pin)` çağrısı çok daha isabetlidir. Ayrıca Wi-Fi açıkken **yalnızca ADC1** pinleri (`GPIO 32–39`) kullanılabilir. **STM32F401RE**'de ise `ADC1` hem donanımsal `VREFINT` referansı hem de 16 kanallı DMA tarama moduyla yüksek doğruluk sunar.",
    "howItWorks": [
      "1. Donanım Ön Filtre: Sensör pini ile GND arasına `100 nF` seramik kondansatör eklemek yüksek frekanslı RF gürültüsünü doğrudan kırar.",
      "2. Çoklu Örnekleme (Oversampling): Tek okuma yerine 16 veya 32 ardışık okuma alıp ortalamasını almak rastgele gürültüyü $\\sqrt{N}$ kat azaltır.",
      "3. Medyan Filtre (Ani Sıçrama Önleme): Son 5 ölçümü sıralayıp ortadakini seçmek tek seferlik parazit tepe noktalarını %100 eler.",
      "4. EMA (Üstel Hareketli Ortalama): `y = alpha * x + (1 - alpha) * y` formülü tek bir `float` değişkeniyle pürüzsüz düşük geçiren filtre üretir."
    ],
    "useCases": [
      "SCT-013 akım trafosu veya ACS712 ile RMS akım ve güç ölçümü",
      "Li-Ion pil gerilimi ölçümü ve yüzde doluluk hesaplama",
      "MQ-2/MQ-135 gaz ve toprak nem sensörlerinde kararlı eşik tespiti"
    ],
    "tableTitle": "Dijital Filtre Yöntemleri Seçim Rehberi",
    "tableHeaders": [
      "Filtre Tipi",
      "Bellek / CPU",
      "Güçlü Yönü",
      "Kullanım Alanı"
    ],
    "tableRows": [
      [
        "Ortalama (Moving Avg)",
        "Düşük (Dizi)",
        "Beyaz gürültüyü yumuşatır",
        "NTC, LDR, pil gerilimi"
      ],
      [
        "EMA (Alpha = 0.1–0.3)",
        "En Düşük (1 float)",
        "Dizi gerektirmez, çok hafif",
        "Sıcaklık, nem, potansiyometre, LCD gösterge"
      ],
      [
        "Medyan (5 veya 7 örnek)",
        "Düşük",
        "Ani sıçramaları (Spike) tamamen siler",
        "HC-SR04 mesafe, endüstriyel akım"
      ],
      [
        "Tamamlayıcı / Kalman",
        "Orta (FPU)",
        "İki sensörü (İvme + Gyro) birleştirir",
        "Eğim açısı, dron/denge robotu"
      ]
    ],
    "codeLang": "C / C++ — Hafif ve Etkili EMA + Çoklu Örnekleme Filtresi",
    "code": "float emaDeger = 0.0f;\nbool ilkOkuma = true;\n\nfloat filtreliVoltOku(int pin) {\n  long toplamMv = 0;\n  for (int i = 0; i < 16; i++) {\n    toplamMv += analogReadMilliVolts(pin); // ESP32 fabrika kalibreli mV!\n  }\n  float anlikV = (toplamMv / 16.0f) / 1000.0f;\n  if (ilkOkuma) { emaDeger = anlikV; ilkOkuma = false; }\n  else          { emaDeger = 0.20f * anlikV + 0.80f * emaDeger; } // alpha = 0.20\n  return emaDeger;\n}",
    "pitfalls": [
      "ESP32'de Wi-Fi açıkken `ADC2` pinlerinden (`GPIO 0, 2, 4, 12–15, 25–27`) analog okuma yapmaya çalışmak başarısız olur; daima `ADC1 (32, 33, 34, 35, 36, 39)` kullanın.",
      "STM32F401RE'nin analog girişlerine 3.3V'tan büyük voltaj uygulamak pin koruma diyotunu zorlar ve diğer ADC kanallarının ölçümünü de bozar."
    ],
    "relatedIds": [
      "guvenlik",
      "stm32",
      "sensor-secimi"
    ],
    "widget": null
  },
  {
    "id": "interrupt-dma",
    "num": "19",
    "group": "MCU & Gömülü Mimari",
    "groupKey": "mcu",
    "metric": "Mikrosaniye Tepki • %0 CPU Kopyalama",
    "title": "Kesmeler (EXTI / ISR), Debounce ve DMA Transferi",
    "shortDesc": "Acil durdurma butonunu, su akış darbesini ve hızlı UART/ADC verilerini ana döngü ne yaparsa yapsın kaçırmadan yakalayan kesme ve DMA mimarisi.",
    "contribution": "Sistemin ekran çizerken veya ağ beklerken dahi tek bir acil buton basışını veya sayaç darbesini asla kaçırmamasını garanti eder.",
    "whatIsIt": "Bir butonu veya hız sensörünü ana döngüde sürekli `digitalRead()` ile sormaya **Polling** denir; o sırada CPU başka bir iş yapıyorsa kısa darbe kaçırılır. **Donanım Kesmesi (EXTI / ISR)** ise pinin voltajı yükseldiği veya düştüğü mikrosaniyede ana programı anında duraklatıp özel kesme fonksiyonunu çalıştırır ve kaldığı yerden devam eder.\n\n**DMA (Direct Memory Access)** bundan da bir adım ötedir: ADC, UART veya SPI çevre birimlerinden gelen veriyi CPU'yu hiç uyandırmadan doğrudan RAM dizisine aktarır; dizi yarılandığında (`Half-Complete`) veya dolduğunda (`Complete`) CPU'ya tek bir haber verir.",
    "architecture": "Kesme servis rutinleri (ISR) **yıldırım hızında** olmalıdır: içinde asla `Serial.print()`, `HAL_Delay()`, `malloc()` veya I2C çağrısı yapılmaz! ISR yalnızca `volatile` bir bayrağı (`flag = 1`) veya sayacı artırır; ağır iş ana döngüde veya FreeRTOS görevinde işlenir. Mekanik butonlarda temas zıplaması (5–25 ms bounce) için donanımsal `100 nF` kondansatör veya zaman damgalı yazılımsal debounce uygulanır.",
    "howItWorks": [
      "1. `volatile` Anahtar Kelimesi: Hem ISR hem ana döngü tarafından erişilen tüm değişkenleri `volatile` tanımlayın; yoksa derleyici optimizasyonu değişikliği görmez.",
      "2. ESP32 `IRAM_ATTR`: ESP32'de ISR fonksiyonunun başına mutlaka `IRAM_ATTR` koyun; böylece Flash meşgulken bile kod RAM'den çökmeden çalışır.",
      "3. STM32 `HAL_GPIO_EXTI_Callback`: CubeMX'te pine `GPIO_EXTI` atayıp NVIC kutucuğunu işaretleyin; callback fonksiyonunu `main.c` içinde ezerek yazın.",
      "4. Circular DMA Ring Buffer: STM32'de `HAL_ADC_Start_DMA()` ile sürekli dönen tampon kullanarak CPU yükünü neredeyse sıfırlayın."
    ],
    "useCases": [
      "Su akış sensörü (YF-S201) veya optik motor devir sensöründen darbe sayma",
      "Endüstriyel makinelerde acil durdurma (E-Stop) ve limit switch koruması",
      "STM32F401RE üzerinde UART IDLE Line + DMA ile değişken uzunluklu Modbus/GPS paketi yakalama"
    ],
    "tableTitle": "Polling vs Interrupt (ISR) vs DMA Karşılaştırması",
    "tableHeaders": [
      "Yöntem",
      "CPU Yükü",
      "Tepki Gecikmesi",
      "En Doğru Kullanım"
    ],
    "tableRows": [
      [
        "Polling (Döngüde Oku)",
        "Yüksek",
        "Döngü süresine bağlı",
        "Yavaş sıcaklık/nem, basit menü"
      ],
      [
        "EXTI Kesme (ISR)",
        "Çok Düşük",
        "< 2 µs (Anlık)",
        "Acil stop, akış sayacı, sıfır geçiş tespiti"
      ],
      [
        "DMA (Doğrudan Bellek)",
        "Neredeyse %0",
        "Donanımsal sürekli",
        "Yüksek hızlı ADC, SPI ekran, UART paket alımı"
      ]
    ],
    "codeLang": "STM32F401RE HAL — B1 Butonu (PC13) Debounce Korumalı EXTI Kesmesi",
    "code": "volatile uint32_t sonBasmaMs = 0;\nvolatile uint8_t  butonOlayi = 0;\n\nvoid HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin) {\n  if (GPIO_Pin == GPIO_PIN_13) {\n    uint32_t simdi = HAL_GetTick();\n    if (simdi - sonBasmaMs > 180) { // 180 ms mekanik sicrama (debounce) filtresi\n      sonBasmaMs = simdi;\n      butonOlayi = 1; // Agir isi burada degil, while(1) icinde yap!\n    }\n  }\n}",
    "pitfalls": [
      "ISR içinde `HAL_Delay()` çağırmak (SysTick önceliği EXTI ile eşitse) sistemi sonsuz kilide (Deadlock) sokar!",
      "ESP32'de `IRAM_ATTR` unutulan kesme fonksiyonu Wi-Fi veya NVS Flash yazımı sırasında `Guru Meditation Error (Cache disabled)` hatasıyla kartı resetler."
    ],
    "relatedIds": [
      "stm32",
      "freertos",
      "adc-filtre"
    ],
    "widget": null
  },
  {
    "id": "watchdog-ota",
    "num": "20",
    "group": "MCU & Gömülü Mimari",
    "groupKey": "mcu",
    "metric": "7/24 Kendi Kendini Kurtarma • Kablosuz Güncelleme",
    "title": "Watchdog Timer (WDT), Brown-Out ve OTA Güncelleme",
    "shortDesc": "Uzak sahaya kurulan cihazların yazılımsal donmalarda kendi kendine reset atması, voltaj çökmesi koruması ve kablo takmadan Wi-Fi üzerinden yazılım güncelleme.",
    "contribution": "Tavana, çatıya veya müşterinin sahasına kurduğun cihazlara merdivenle USB kablosu götürmeden 7/24 kesintisiz çalışmasını ve uzaktan güncellenmesini sağlar.",
    "whatIsIt": "Laboratuvarda masada 1 saat çalışan bir devre, gerçek sahada 3 ay kesintisiz kaldığında elektrik dalgalanması, modem kopması veya bellek sızıntısı yüzünden kilitlenebilir. **Watchdog Timer (Bekçi Köpeği)** donanımsal bir geri sayım sayacıdır: yazılım sağlıklıysa belirli aralıklarla sayacı sıfırlar (`Feed/Refresh`); yazılım donar da sayacı sıfırlayamazsa Watchdog MCU'yu otomatik yeniden başlatır.\n\n**OTA (Over-The-Air)** güncelleme ise ESP32/ESP8266'nın yeni derlenmiş `.bin` yazılımını Wi-Fi veya HTTP sunucusundan indirip Flash'ın ikinci bölümüne (Partition) yazarak cihazı sahadan sökmeden güncellemesini sağlar.",
    "architecture": "ESP32 Flash belleği OTA için iki uygulama bölümüne (`app0` ve `app1`) ayrılır. Yeni sürüm pasif bölüme indirilip MD5/SHA256 bütünlüğü doğrulanır, ardından önyükleyici (Bootloader) yeni bölümden başlatır; yeni kod çökerse **Rollback** özelliği otomatik olarak çalışan eski sürüme geri döner! STM32F401RE'de ise bağımsız RC osilatörle çalışan **IWDG** (Independent Watchdog) ana kristal dursa bile devreye girer.",
    "howItWorks": [
      "1. STM32 IWDG Etkinleştirme: CubeMX -> Timers -> `IWDG` açılır (32 kHz LSI, Prescaler 64, Reload 2000 ≈ 4 saniye) ve ana döngüde `HAL_IWDG_Refresh(&hiwdg)` çağrılır.",
      "2. ESP32 Task Watchdog: `esp_task_wdt_init()` ile 10–15 sn limit tanımlanır; ağ donmalarında kart kendini kurtarır.",
      "3. Brown-Out Detector (BOR): Besleme 2.7V altına düşerse işlemciyi güvenli reset durumunda tutarak Flash bellek bozulmasını önler.",
      "4. ArduinoOTA / HTTP OTA: Yerel ağda `ArduinoOTA`, uzak sahada ise versiyon kontrollü HTTPS `.bin` indirme (`HTTPUpdate`) kullanılır."
    ],
    "useCases": [
      "Uzak tarla, çatı veya pano içi IoT cihazlarında 7/24 sıfır müdahaleli kesintisiz çalışma",
      "Onlarca kurulu ESP32 düğümüne tek sunucudan toplu yazılım yaması dağıtma",
      "Voltaj dalgalanmalı endüstriyel ortamlarda güvenli fabrika otomasyon kartları"
    ],
    "tableTitle": "Saha Dayanıklılığı Koruma Katmanları",
    "tableHeaders": [
      "Mekanizma",
      "Neyi Önler?",
      "STM32F401RE",
      "ESP32"
    ],
    "tableRows": [
      [
        "Hardware Watchdog",
        "Sonsuz döngü / kilitlenen kütüphane",
        "IWDG (32 kHz LSI)",
        "TWDT / RTC WDT"
      ],
      [
        "Brown-Out Reset",
        "Düşük voltajda rastgele çalışma / Flash bozulması",
        "Option Bytes BOR_LEV",
        "Dahili Brownout Detector"
      ],
      [
        "OTA Güncelleme",
        "USB kablosuz uzaktan yazılım güncelleme",
        "Custom Bootloader",
        "Yerleşik Dual-Partition OTA"
      ]
    ],
    "codeLang": "ESP32 — Yerel Ağdan Şifreli ArduinoOTA Kurulumu",
    "code": "#include <WiFi.h>\n#include <ArduinoOTA.h>\n\nvoid otaBaslat() {\n  ArduinoOTA.setHostname(\"esp32-saha-dugum-01\");\n  ArduinoOTA.setPassword(\"GucluOtaSifresi2026\");\n  ArduinoOTA.onStart([]() { Serial.println(\"OTA guncelleme basladi...\"); });\n  ArduinoOTA.onError([](ota_error_t e) { Serial.printf(\"OTA Hata: %u\\n\", e); });\n  ArduinoOTA.begin();\n}\n// loop() icinde mutlaka ArduinoOTA.handle(); cagrilmalidir!",
    "pitfalls": [
      "Watchdog beslemesini (`HAL_IWDG_Refresh`) bir Timer kesmesi (ISR) içine koymak büyük hatadır! Ana döngü donmuş olsa bile ISR çalışmaya devam edip Watchdog'u kandırır; besleme daima ana döngüde yapılmalıdır.",
      "ESP32'de sürekli `Brownout detector was triggered` reseti görüyorsanız sorun yazılımda değil, yetersiz USB kablosu veya güç kaynağındadır (Wi-Fi açılışında anlık 400 mA çeker)."
    ],
    "relatedIds": [
      "freertos",
      "lowpower",
      "buck-ldo"
    ],
    "widget": null
  },
  {
    "id": "lowpower",
    "num": "21",
    "group": "MCU & Gömülü Mimari",
    "groupKey": "mcu",
    "metric": "10–150 µA Deep Sleep • Aylarca Pil",
    "title": "Deep Sleep, RTC Bellek ve Pilli IoT Güç Bütçesi",
    "shortDesc": "Normalde 1 günde biten 18650 pili akıllı uyku stratejisi, statik IP ve regülatör seçimiyle 6–12 aya çıkaran düşük güç tasarım prensipleri.",
    "contribution": "Priz olmayan alanlara güneş paneli veya tek bir lityum pille aylarca bakım gerektirmeden çalışan saha sensörleri kurmanı sağlar.",
    "whatIsIt": "Standart bir ESP32 Wi-Fi açıkken ortalama **80–120 mA** akım çeker; bu da 2500 mAh bir 18650 pilin yalnızca ~20 saatte bitmesi demektir. Oysa bir tarla veya sera sensörünün 15 dakikada bir sadece 2 saniye uyanıp ölçüm yollaması yeterlidir.\n\n**Deep Sleep** modunda ana CPU, Wi-Fi/BLE radyosu ve ana SRAM tamamen kapatılır; yalnızca dahili RTC zamanlayıcısı ve küçük **RTC SRAM** (8 KB) açık kalır. Ham ESP32 modülü Deep Sleep'te **~10 µA**, STM32F401RE **Standby** modunda **~2.4 µA** akıma iner!",
    "architecture": "Gerçek saha pil ömrünü belirleyen gizli katil genellikle işlemcinin kendisi değil, hazır geliştirme kartlarının (DevKit) üzerindeki **AMS1117 LDO regülatör**, **CP2102/CH340 USB çipi** ve **kırmızı güç LED'i**dir (boşta 5–12 mA harcarlar!). Gerçek düşük güç için düşük kaçaklı (Low-Iq, ör. HT7333 / MCP1700) regülatörlü kartlar ve MOSFET ile beslemesi kesilebilen sensörler kullanılır.",
    "howItWorks": [
      "1. Uyanma Süresini Kısaltın: Statik IP + sabit Wi-Fi kanalı + BSSID kullanarak Wi-Fi bağlantısını 4 saniyeden 0.6 saniyeye indirin (veya 0.1 saniyelik ESP-NOW kullanın!).",
      "2. Sensör Gücünü Kesin: MQ gaz sensörü veya gerilim bölücü gibi sürekli akım çeken çevre birimlerini uyku öncesi P-MOSFET ile kapatın.",
      "3. `RTC_DATA_ATTR` Kullanın: Deep Sleep'ten uyanınca RAM silinir; sayaç veya son ölçümü `RTC_DATA_ATTR` ile işaretleyip sadece değer değiştiğinde Wi-Fi açın.",
      "4. Ortalama Akım Hesabı: `I_ort = (I_aktif × t_aktif + I_uyku × t_uyku) / T_toplam` formülüyle gerçek pil gün sayısını hesaplayın."
    ],
    "useCases": [
      "Güneş destekli veya 18650 pilli tarım toprak nemi & meteoroloji istasyonları",
      "Kapı/pencere manyetik açılma sensörleri (sadece pin değişiminde EXT0 uyanma)",
      "Uzun ömürlü LoRa konteyner ve su deposu doluluk düğümleri"
    ],
    "tableTitle": "ESP32 ve STM32F401RE Güç Modları Karşılaştırması",
    "tableHeaders": [
      "Mod",
      "ESP32 (Çip)",
      "STM32F401RE (Çip)",
      "Uyanma Kaynağı"
    ],
    "tableRows": [
      [
        "Aktif (Tam Hız)",
        "80 – 240 mA (Wi-Fi)",
        "15 – 32 mA (84 MHz)",
        "Sürekli çalışıyor"
      ],
      [
        "Light Sleep / Stop",
        "~0.8 mA",
        "~42 µA (Stop Mode)",
        "Timer, GPIO, UART (RAM korunur)"
      ],
      [
        "Deep Sleep / Standby",
        "~10 µA",
        "~2.4 µA (Standby)",
        "RTC Timer, Wakeup Pini (Reset ile uyanır)"
      ]
    ],
    "codeLang": "ESP32 — RTC Bellekli Deep Sleep + 15 Dakika Zamanlı Uyanma",
    "code": "#include <esp_sleep.h>\n\nRTC_DATA_ATTR int uyanmaSayaci = 0; // Deep Sleep boyunca korunur!\n\nvoid setup() {\n  Serial.begin(115200);\n  uyanmaSayaci++;\n  Serial.printf(\"Uyanma #%d -> Olcum aliniyor ve gonderiliyor...\\n\", uyanmaSayaci);\n\n  // ... sensor oku + ESP-NOW veya statik IP ile gonder ...\n\n  uint64_t uykuUs = 15ULL * 60ULL * 1000000ULL; // 15 dakika\n  esp_sleep_enable_timer_wakeup(uykuUs);\n  esp_deep_sleep_start();\n}\nvoid loop() {}",
    "pitfalls": [
      "Ucuz ESP32 DevKit V1 kartlarında dahili AMS1117 + CP2102 + güç LED'i yüzünden Deep Sleep akımı 10 µA değil ~8–10 mA ölçülür; pilli üründe düşük-Iq kart (FireBeetle / özel PCB) seçin.",
      "Deep Sleep uyku süresini hesaplarken `15 * 60 * 1000000` yazmak 32-bit tamsayı taşması (Overflow) yapar; sayılara mutlaka `ULL` (Unsigned Long Long) eki koyun!"
    ],
    "relatedIds": [
      "wireless",
      "buck-ldo",
      "guvenlik"
    ],
    "widget": null
  },
  {
    "id": "hmi",
    "num": "22",
    "group": "HMI & Saha Kontrol",
    "groupKey": "hmi",
    "metric": "Weintek EasyBuilder Pro • Nextion UART",
    "title": "Weintek EasyBuilder Pro ve Nextion Endüstriyel HMI",
    "shortDesc": "Endüstriyel makinelerde Weintek dokunmatik operatör paneli (LW/LB/4x adresleme, Makro, Reçete, Alarm) ve gömülü cihazlarda Nextion UART ekran tasarımı.",
    "contribution": "Operatörlerin karmaşık makineleri hata yapmadan tek dokunuşla yönetmesini sağlayan profesyonel endüstriyel arayüzler geliştirmeni sağlar.",
    "whatIsIt": "**HMI (Human-Machine Interface)**, sahadaki PLC, motor sürücü veya gömülü kart ile insan operatör arasındaki köprüdür. Endüstriyel otomasyonda **Weintek (MT / cMT serisi)** paneller **EasyBuilder Pro** yazılımı ile programlanır; Modbus RTU/TCP, Siemens S7, Delta, Mitsubishi gibi yüzlerce PLC sürücüsünü yerleşik destekler ve kendi güçlü C-benzeri **Macro** motoruyla veri işleyebilir.\n\nDaha kompakt gömülü projelerde ise **Nextion** akıllı ekranları tüm grafik çizimini kendi dahili işlemcisinde yapar; ESP32 veya STM32 yalnızca seri porttan (UART) metin/sayı komutu gönderip sonuna `0xFF 0xFF 0xFF` ekler.",
    "architecture": "Weintek EasyBuilder Pro'da panelin kendi iç hafızası **LB** (Local Bit — mantıksal bayrak) ve **LW** (Local Word — 16-bit sayısal bellek), kalıcı EEPROM alanı ise **RW** (Recipe Word) olarak adlandırılır. Dış PLC/Modbus cihazları `0x` (Coil) ve `4x` (Holding Register) adresleriyle bağlanır. Makrolar periyodik veya buton/PLC tetiğiyle çalışarak `GetData` / `SetData` ile birimleri dönüştürür, reçete doğrular ve alarm koşulu üretir.",
    "howItWorks": [
      "1. Haberleşme Kurulumu (System Parameters): Local HMI altına `MODBUS RTU (RS-485 2W)` veya `MODBUS TCP/IP` cihazı eklenip COM portu, baud hızı ve Station No tanımlanır.",
      "2. Reçete (Recipe Database) Tasarımı: Farklı yıkama, kurutma veya üretim programları SQLite tabanlı Recipe veritabanında saklanıp tek tıkla PLC register'larına aktarılır.",
      "3. Event (Alarm) Log & Data Sampling: Kritik arızalar (aşırı akım, kapak açık, yüksek ısı) zaman damgasıyla kaydedilir; geçmiş eğriler Trend Display'de gösterilir.",
      "4. Makro Motoru: Birim dönüşümü, şifre seviyesi kontrolü veya birden fazla cihaz arası veri köprüleme için EasyBuilder Macro yazılır.",
      "5. Nextion UART Protokolü: `t0.txt=\"42.5 C\"` ardından üç kez `0xFF` baytı gönderilerek mikrodenetleyiciye hiç grafik yükü bindirmeden ekran güncellenir."
    ],
    "useCases": [
      "Endüstriyel yıkama/tekstil makinelerinde çok aşamalı reçete, ısı/devir trendi ve arıza takip ekranı",
      "Birden fazla RS-485 frekans sürücüsünün tek Weintek panelinden senkron kontrolü",
      "STM32 / ESP32 test cihazlarında Nextion dokunmatik kalibrasyon ve parametre arayüzü"
    ],
    "tableTitle": "Weintek EasyBuilder Pro Adresleme ve Nextion Karşılaştırması",
    "tableHeaders": [
      "Alan / Özellik",
      "Weintek EasyBuilder Pro",
      "Nextion Akıllı Ekran"
    ],
    "tableRows": [
      [
        "Hedef Sınıf",
        "Endüstriyel makine / fabrika (IP65, 24V DC)",
        "Gömülü kart / laboratuvar cihazı (5V DC)"
      ],
      [
        "Protokoller",
        "300+ PLC sürücüsü, Modbus RTU/TCP, OPC-UA, MQTT",
        "Yalnızca TTL UART (9600–115200 baud)"
      ],
      [
        "İç Bellek",
        "LB (Bit), LW (16-bit), RW (Kalıcı Reçete)",
        "Bileşen özellikleri (`n0.val`, `t0.txt`)"
      ],
      [
        "Uzaktan Erişim",
        "EasyAccess 2.0 VPN / VNC / cMT Viewer",
        "Yok (MCU üzerinden Web/Wi-Fi gerekir)"
      ]
    ],
    "codeLang": "Weintek EasyBuilder Pro Macro — Sıcaklık Dönüşümü ve Alarm Bayrağı",
    "code": "macro_command main()\n  short ham_isi = 0\n  float gercek_isi = 0.0\n  bool alarm_aktif = false\n\n  // PLC Modbus Holding Register 4x-100 adresinden ham veriyi oku\n  GetData(ham_isi, \"MODBUS_RTU\", 4x, 100, 1)\n  gercek_isi = ham_isi / 10.0\n\n  // Panel yerel kayan nokta ekrani icin LW-200 adresine yaz\n  SetData(gercek_isi, \"Local HMI\", LW, 200, 1)\n\n  if gercek_isi > 85.0 then\n    alarm_aktif = true\n  end if\n  SetData(alarm_aktif, \"Local HMI\", LB, 50, 1) // Alarm lambasi & Event Log tetigi\nend macro_command",
    "pitfalls": [
      "Weintek'te 32-bit `float` veya `DWORD` verileri arka arkaya 2 adet 16-bit LW adresi kaplar (`LW-200` ve `LW-201`); bir sonraki değişkeni `LW-201`'e koyarsanız veri üst üste binip bozulur!",
      "Nextion ekranlar 5V besleme ister ama TX/RX seviyeleri 3.3V'luk ESP32/STM32 ile çalışırken Nextion TX -> MCU RX hattına 1kΩ koruma veya seviye çevirici eklemek güvenlidir."
    ],
    "relatedIds": [
      "rs485",
      "modbus-tcp",
      "plc-scada"
    ],
    "widget": null
  },
  {
    "id": "plc-scada",
    "num": "23",
    "group": "HMI & Saha Kontrol",
    "groupKey": "hmi",
    "metric": "IEC 61131-3 • 24V Endüstriyel Otomasyon",
    "title": "PLC, SCADA, RTU ve HMI Arasındaki Rol Ayrımı",
    "shortDesc": "Endüstriyel tesislerde saha kontrolü (PLC), makine ekranı (HMI), uzak istasyon (RTU) ve fabrika üst denetimi (SCADA) katmanlarının net görev dağılımı.",
    "contribution": "Bir otomasyon projesinde hangi görevin PLC'de, hangisinin HMI'da, hangisinin veritabanı/SCADA katmanında çözülmesi gerektiğini profesyonelce planlamanı sağlar.",
    "whatIsIt": "Endüstriyel projelerde sıkça birbirine karıştırılan dört temel katman vardır:\n• **PLC (Programmable Logic Controller):** 24V DC giriş/çıkışlı, yüksek EMI dayanımlı, milisaniyelik tarama döngüsüyle (Scan Cycle) motorları, valfleri ve emniyet kilitlerini yöneten gerçek zamanlı beyindir.\n• **HMI:** Tek bir makinenin başında duran operatörün dokunmatik panelidir.\n• **RTU (Remote Terminal Unit):** Coğrafi olarak uzak su deposu, pompa istasyonu veya trafo merkezlerinde GSM/LoRa ile çalışan saha kontrol ünitesidir.\n• **SCADA:** Tüm fabrikadaki onlarca PLC/HMI/RTU'yu tek kontrol odasında toplayan, tarihsel veritabanı tutan ve rapor üreten üst yönetim yazılımıdır.",
    "architecture": "Altın otomasyon kuralı **Güvenlik ve Gerçek Zamanlı Kontrol Aşağıda Kalır** ilkesidir: Motor acil durdurması, kapak emniyet switch'i veya kazan aşırı basınç kesmesi ASLA SCADA veya bulut sunucusu üzerinden yapılmaz; doğrudan donanım rölesi + PLC içinde yürütülür. HMI ve SCADA yalnızca parametre verir, izler ve raporlar.",
    "howItWorks": [
      "1. PLC Tarama Döngüsü (Scan Cycle): Girişleri Oku -> Programı (Ladder/ST) Çalıştır -> Çıkışları Güncelle -> Haberleşme/Tanı (tipik 1–10 ms).",
      "2. 24V PNP / NPN Sinyal Standardı: 5V/3.3V yerine gürültüye dayanıklı 24V DC lojik ve 4–20 mA analog akım döngüsü (kablo kopması 0 mA ile hemen anlaşılır!) kullanılır.",
      "3. İletişim Köprüsü: PLC sahayı yönetir; Modbus/OPC-UA/MQTT ile HMI'ya ve merkezi veritabanına veri sunar.",
      "4. Görev Ayrımı: Reçete & geçmiş kayıt HMI/SCADA'da; anlık kilitleme (Interlock) ve sıralı kontrol PLC'de durur."
    ],
    "useCases": [
      "Endüstriyel çamaşırhane/tekstil hatlarında PLC + Weintek HMI + merkezi üretim izleme",
      "Belediye su depoları ve terfi istasyonlarında RTU + SCADA merkezi yönetimi",
      "Gömülü STM32/ESP32 kartlarının Modbus Slave olarak mevcut PLC ağına entegrasyonu"
    ],
    "tableTitle": "Otomasyon Piramidi Katmanları (ISA-95 Özeti)",
    "tableHeaders": [
      "Katman",
      "Cihaz / Yazılım",
      "Tepki Süresi",
      "Temel Sorumluluk"
    ],
    "tableRows": [
      [
        "Seviye 0 (Saha)",
        "Sensörler, Valf, VFD, Motor",
        "Anlık (Fiziksel)",
        "Ölçüm ve mekanik hareket"
      ],
      [
        "Seviye 1 (Kontrol)",
        "PLC / STM32 Kontrol Kartı",
        "1 – 20 ms",
        "Gerçek zamanlı mantık, PID, güvenlik kilidi"
      ],
      [
        "Seviye 2 (İzleme)",
        "Weintek HMI / SCADA",
        "100 ms – 1 sn",
        "Operatör ekranı, reçete, alarm, trend"
      ],
      [
        "Seviye 3–4 (Veri)",
        "MySQL / MES / ERP",
        "Saniye – Dakika",
        "Milyar satırlık analiz, raporlama, planlama"
      ]
    ],
    "codeLang": "IEC 61131-3 Structured Text (ST) — Emniyet Kilitli Pompa Kontrolü",
    "code": "(* PLC Structured Text: Kuru calisma + Acil Stop korumali histerezis kontrol *)\nIF AcilStop_NC = FALSE OR KuruCalismaSensor = TRUE THEN\n    PompaCikis := FALSE;\n    ArizaBayragi := TRUE;\nELSE\n    IF SeviyeYuzde < 30.0 THEN\n        PompaCikis := TRUE;\n    ELSIF SeviyeYuzde >= 90.0 THEN\n        PompaCikis := FALSE;\n    END_IF;\nEND_IF;",
    "pitfalls": [
      "Acil durdurma (E-Stop) butonunu sadece yazılımla veya NO (Normalde Açık) kontakla bağlamak tehlikelidir; kablo koparsa sistem durmaz! E-Stop daima **NC (Normalde Kapalı)** ve donanımsal güvenlik devresiyle bağlanır.",
      "0–10V yerine uzun mesafede **4–20 mA** sensör tercih edin: 4–20 mA kablo direncinden etkilenmez ve 0 mA okunduğunda kablo kopuk arızası anında tespit edilir."
    ],
    "relatedIds": [
      "hmi",
      "rs485",
      "modbus-tcp"
    ],
    "widget": null
  },
  {
    "id": "pid-kontrol",
    "num": "24",
    "group": "HMI & Saha Kontrol",
    "groupKey": "hmi",
    "metric": "Oransal (P) + İntegral (I) + Türev (D)",
    "title": "PID Kapalı Çevrim Kontrolü ve Anti-Windup Ayarı",
    "shortDesc": "Fırın sıcaklığı, motor devri ve denge sistemlerinde hedef değere salınım yapmadan hızla oturan PID algoritmasının sezgisel matematiği ve ayar adımları.",
    "contribution": "Basit aç-kapa (On-Off) kontrolünün yarattığı aşırı ısınma ve dalgalanmayı bitirip hassas sıcaklık ve motor hızı kontrolü kurmanı sağlar.",
    "whatIsIt": "Bir fırını 200°C'de tutmak için basitçe `isi < 200 ise ısıtıcıyı aç, >= 200 ise kapat` derseniz, rezistansın termal ataleti yüzünden sıcaklık 218°C'ye fırlar, sonra 185°C'ye düşer. **PID (Proportional – Integral – Derivative)** kontrolörü ise hedef (`Setpoint`) ile ölçülen değer (`Process Variable`) arasındaki hatayı (`e = SP − PV`) üç terimle işleyerek çıkış gücünü (`0–100% PWM / SSR`) akıllıca ayarlar:\n• **P (Oransal):** Hata ne kadar büyükse o kadar güçlü tepki verir.\n• **I (İntegral):** Geçmişteki küçük kalıcı hatayı (Steady-State Error) biriktirerek tam hedefe sıfır sapmayla oturtur.\n• **D (Türev):** Hatanın değişim hızına bakıp hedefe yaklaşırken erken fren yaparak aşımı (Overshoot) engeller.",
    "architecture": "Mikrodenetleyicide PID mutlaka **sabit bir örnekleme periyodu (`dt`)** ile çalıştırılmalıdır (ör. Timer ISR ile her 100 ms). Çıkış %100'e dayandığında İntegral toplamının sonsuza şişmesini önlemek için **Anti-Windup (Clamping)** sınırlandırması şarttır; ayrıca sensör gürültüsü D terimini zıplatmasın diye türev yalnızca ölçülen değer üzerinden (`Derivative on Measurement`) ve filtrelenerek alınır.",
    "howItWorks": [
      "1. Sabit Örnekleme Aralığı (`dt`): Sıcaklık kontrolünde 200–1000 ms, DC motor hızında 5–20 ms sabit aralık seçin.",
      "2. Önce Sadece `Kp` Ayarlayın (`Ki=0, Kd=0`): Hedefe makul hızda yaklaşıp hafif salınım başlayana kadar `Kp` değerini artırın.",
      "3. Kalıcı Hatayı `Ki` ile Sıfırlayın: Hedefin 2–3°C altında kalıyorsa küçük adımlarla `Ki` ekleyip tam oturmasını sağlayın.",
      "4. Aşımı `Kd` ile Frenleyin: Hedefi geçip geri dönüyorsa dikkatlice küçük bir `Kd` ekleyerek sönümleyin.",
      "5. Anti-Windup Ekleyin: İntegral birikimini çıkış limitleriyle (`0 .. 100%`) sınırlayarak uzun ısınma sonrası dev aşımı engelleyin."
    ],
    "useCases": [
      "MAX6675 + SSR ile lehim fırını (Reflow) veya 3D yazıcı nozul sıcaklığı (±0.5°C)",
      "Enkoderli DC motorlarda yük değişse bile sabit RPM hız koruma",
      "Endüstriyel kazan basıncı ve karıştırıcı devir otomasyonu"
    ],
    "tableTitle": "PID Katsayılarının Sistem Tepkisine Etkisi",
    "tableHeaders": [
      "Parametre",
      "Yükselme Süresi",
      "Aşım (Overshoot)",
      "Kalıcı Hata",
      "Çok Artırılırsa Risk"
    ],
    "tableRows": [
      [
        "Kp (Oransal)",
        "Hızlandırır",
        "Artırır",
        "Azaltır (sıfırlamaz)",
        "Şiddetli salınım / kararsızlık"
      ],
      [
        "Ki (İntegral)",
        "Hafif hızlandırır",
        "Artırır",
        "Tamamen sıfırlar",
        "Yavaş geniş dalgalanma (Windup)"
      ],
      [
        "Kd (Türev)",
        "Az etkiler",
        "Azaltır (frenler)",
        "Etkilemez",
        "Sensör gürültüsünü büyütüp çıkış titretir"
      ]
    ],
    "codeLang": "C / C++ — STM32 & ESP32 İçin Anti-Windup Korumalı PID Fonksiyonu",
    "code": "typedef struct {\n  float kp, ki, kd;\n  float integral, oncekiOlcum;\n  float minOut, maxOut;\n} PID_t;\n\nfloat pidHesapla(PID_t* p, float hedef, float olcum, float dt) {\n  float hata = hedef - olcum;\n  p->integral += hata * p->ki * dt;\n  // Anti-Windup: Integrali cikis limitlerinde kilitle\n  if (p->integral > p->maxOut) p->integral = p->maxOut;\n  if (p->integral < p->minOut) p->integral = p->minOut;\n\n  // Derivative on Measurement (hedef degisiminde ani ziplamayi onler)\n  float turev = -p->kd * (olcum - p->oncekiOlcum) / dt;\n  p->oncekiOlcum = olcum;\n\n  float cikis = (p->kp * hata) + p->integral + turev;\n  if (cikis > p->maxOut) cikis = p->maxOut;\n  if (cikis < p->minOut) cikis = p->minOut;\n  return cikis;\n}",
    "pitfalls": [
      "Yüksek gürültülü ham ADC verisiyle büyük `Kd` kullanmak çıkışı çılgınca titretir; önce EMA filtresi uygulayın veya birçok termal sistemde sadece **PI** (`Kd=0`) kullanın.",
      "Röleli (mekanik) ısıtıcıyı 1 saniyelik hızlı PWM ile sürmek röle kontaklarını birkaç günde yakar; PID ısıtma kontrolünde mutlaka **SSR (Solid State Relay)** veya MOSFET kullanın."
    ],
    "relatedIds": [
      "pwm-timer",
      "adc-filtre",
      "mosfet-role"
    ],
    "widget": null
  },
  {
    "id": "arduino",
    "num": "25",
    "group": "HMI & Saha Kontrol",
    "groupKey": "hmi",
    "metric": "Arduino IDE 2.x • ESP32 Core 3.x",
    "title": "Arduino IDE 2.x, ESP32 Core 3.x ve Kart Yöneticisi Kurulumu",
    "shortDesc": "ESP32 ve ESP8266 kartlarını tek seferde hatasız derlemek için resmi JSON URL ayarları, Core 3.x API değişiklikleri ve USB-UART sürücü çözümleri.",
    "contribution": "Kart görünmüyor, COM port açılmıyor veya `ledcSetup not declared` gibi zaman kaybettiren kurulum hatalarını sıfırdan çözmeni sağlar.",
    "whatIsIt": "**Arduino IDE 2.x**, ESP32 ve ESP8266 geliştirme kartlarını C++ ile en hızlı prototipleme ortamıdır. Ancak varsayılan kurulumda yalnızca AVR (Uno/Nano) kartları gelir; ESP32 ve ESP8266 paketlerini resmi Espressif ve ESP8266 Community JSON adreslerinden eklemek gerekir.\n\n**ESP32 Arduino Core 3.x** (ESP-IDF 5.x tabanlı) ile birlikte eski `ledcSetup()` / `ledcAttachPin()` fonksiyonları kaldırıldı; yerine çok daha sade olan standart `analogWrite(pin, 0..255)` veya yeni `ledcAttach(pin, freq, res)` API'si getirildi.",
    "architecture": "PC'nin ESP kartına kod yükleyebilmesi için USB-UART köprü çipi (**CP2102** veya **CH340**) üzerinden sanal COM port açması gerekir. Yükleme anında `RTS/DTR` hatları kartın `EN` ve `GPIO 0 (BOOT)` pinlerini otomatik tetikleyerek kartı Flash moduna alır.",
    "howItWorks": [
      "1. Resmi Board Manager URL'leri: `File -> Preferences -> Additional Boards Manager URLs` kutusuna şu iki satırı ekleyin:\n`https://espressif.github.io/arduino-esp32/package_esp32_index.json`\n`http://arduino.esp8266.com/stable/package_esp8266com_index.json`",
      "2. Kart Paketlerini Yükleyin: Sol menüdeki Boards Manager'dan `esp32 by Espressif Systems` (3.x) ve `esp8266 by ESP8266 Community` paketlerini kurun.",
      "3. Sürücü & Veri Kablosu: Windows Aygıt Yöneticisi'nde COM port görünmüyorsa önce telefon şarj kablosu değil **veri destekli USB kablo** deneyin, ardından CP2102 veya CH340 sürücüsünü kurun.",
      "4. Kart & Port Seçimi: ESP32 için `ESP32 Dev Module`, ESP8266 için `NodeMCU 1.0 (ESP-12E Module)` ve seri monitörde `115200 baud` seçin.",
      "5. Yükleme Takılırsa (`Connecting...`): Kart üzerindeki **BOOT** tuşuna basılı tutup Upload başlatın, `Writing at 0x...` yazısını görünce bırakın."
    ],
    "useCases": [
      "Sitedeki 40 doğrulanmış ESP32 & ESP8266 projesini tek tıkla derleyip yükleme",
      "Kütüphane Yöneticisi (Library Manager) ile sensör sürücülerini çakışmasız yönetme",
      "Seri Çizici (Serial Plotter) ile canlı sensör dalga formlarını anlık gözlemleme"
    ],
    "tableTitle": "ESP32 Core 2.x -> Core 3.x En Önemli API Değişiklikleri",
    "tableHeaders": [
      "Özellik",
      "Eski Core 2.x (Artık Hata Verir)",
      "Güncel Core 3.x Doğrusu"
    ],
    "tableRows": [
      [
        "Basit PWM",
        "ledcSetup(0,5000,8); ledcAttachPin(p,0);",
        "analogWrite(pin, 0..255);"
      ],
      [
        "Özel Frekans PWM",
        "ledcSetup + ledcAttachPin + ledcWrite(ch,v)",
        "ledcAttach(pin, freq, bits); ledcWrite(pin, v);"
      ],
      [
        "Hardware Timer",
        "timerBegin(0, 80, true);",
        "timerBegin(1000000); // Doğrudan Hz"
      ],
      [
        "ESP-NOW Callback",
        "OnDataRecv(const uint8_t* mac, ...)",
        "OnDataRecv(const esp_now_recv_info* info, ...)"
      ]
    ],
    "codeLang": "ESP32 Core 3.x — Güncel ve Hatasız PWM + Seri Port Test Kodu",
    "code": "#define LED_PIN 2\n\nvoid setup() {\n  Serial.begin(115200);\n  ledcAttach(LED_PIN, 5000, 8); // Core 3.x: Pin 2, 5 kHz, 8-bit (0..255)\n  Serial.println(\"ESP32 Core 3.x hazir!\");\n}\n\nvoid loop() {\n  for (int d = 0; d <= 255; d += 5) { ledcWrite(LED_PIN, d); delay(15); }\n  for (int d = 255; d >= 0; d -= 5) { ledcWrite(LED_PIN, d); delay(15); }\n}",
    "pitfalls": [
      "Eski bloglardan kopyalanan `ledcSetup()` kodları ESP32 Core 3.x'te derleme hatası verir; sitedeki tüm 40 ESP projesi Core 3.x uyumlu `analogWrite` / `ledcAttach` ile doğrulandı.",
      "Sadece şarj uçları bağlı ucuz USB kabloları kartın ışığını yakar ama PC'de hiç COM portu açmaz!"
    ],
    "relatedIds": [
      "stm32cubeide",
      "guvenlik",
      "firebase"
    ],
    "widget": null
  },
  {
    "id": "stm32cubeide",
    "num": "26",
    "group": "HMI & Saha Kontrol",
    "groupKey": "hmi",
    "metric": "CubeMX (.ioc) • ST-LINK SWD Debug",
    "title": "STM32CubeIDE, CubeMX Pinout ve ST-LINK Hata Ayıklama",
    "shortDesc": "STM32F401RETx için STM32CubeIDE kurulumu, görsel `.ioc` pin/clock yapılandırması, HAL kod üretimi, Breakpoint Debug ve `printf` UART yönlendirme.",
    "contribution": "STM32 projelerini sıfırdan açıp satır satır gerçek zamanlı donanım hata ayıklaması (Live Expressions & Breakpoint) yapabilmeni sağlar.",
    "whatIsIt": "**STM32CubeIDE**, STMicroelectronics'in resmi, ücretsiz ve hepsi bir arada geliştirme ortamıdır. İçinde görsel pin/saat yapılandırıcısı (**STM32CubeMX**), ARM GCC derleyicisi ve **ST-LINK SWD** gerçek zamanlı donanım hata ayıklayıcısı (Debugger) tek pencerede bütünleşik gelir.\n\nArduino'daki `Serial.println()` ile tahmin yürütmenin aksine, STM32CubeIDE ile kod çalışırken **Live Expressions** penceresinden değişkenleri anlık izleyebilir, **Breakpoint** koyup işlemci register'larını durdurarak inceleyebilirsiniz.",
    "architecture": "CubeMX `.ioc` dosyasında yaptığınız her görsel pin ve çevre birimi ayarı kaydedildiğinde (`Ctrl+S`), IDE otomatik olarak `Core/Src/main.c` içine `MX_GPIO_Init()`, `MX_USART2_UART_Init()`, `MX_TIM2_Init()` gibi donanım başlangıç fonksiyonlarını üretir. Kullanıcı kodu yalnızca `/* USER CODE BEGIN ... */` ile `/* USER CODE END ... */` arasına yazılır; böylece `.ioc` sonradan değişse bile kendi kodunuz asla kaybolmaz.",
    "howItWorks": [
      "1. Proje Oluşturma: `File -> New -> STM32 Project` -> **Board Selector** sekmesinde `NUCLEO-F401RE` seçilir ve `Initialize all peripherals with their default Mode -> Yes` denir.",
      "2. Clock & Pinout (`.ioc`): Clock Configuration sekmesinde HCLK **84 MHz** ayarlanır; kullanılacak GPIO/I2C/SPI/ADC/TIM birimleri sol panelden aktif edilir.",
      "3. Kod Üretimi (`Ctrl+S`): Kaydetme anında CubeMX HAL başlangıç kodlarını üretir; kodunuzu `Core/Src/main.c` içindeki `USER CODE` bloklarına yazarsınız.",
      "4. Build & ST-LINK Yükleme: Çekiç ikonu (`Ctrl+B`) ile 0 Error / 0 Warning derlenir; yeşil `Run` veya böcek `Debug` tuşuyla USB CN1 üzerinden doğrudan karta yüklenir.",
      "5. `printf` Float Desteği: `Project -> Properties -> C/C++ Build -> Settings -> MCU Settings` içinden `Use float with printf` kutucuğu işaretlenip `_write()` fonksiyonu `huart2`'ye yönlendirilir."
    ],
    "useCases": [
      "Sitedeki 20 doğrulanmış STM32F401RETx projesini NUCLEO-F401RE kartına dakikalar içinde yükleme",
      "Live Expressions ile çalışan bir PID veya sensör değişkenini seri port yavaşlatması olmadan canlı izleme",
      "ST-LINK Utility / CubeProgrammer ile seri üretim yazılımı basma"
    ],
    "tableTitle": "STM32CubeIDE Temel Pencere ve Kısayollar",
    "tableHeaders": [
      "Bileşen / Kısayol",
      "Görevi",
      "Saha İpucu"
    ],
    "tableRows": [
      [
        "`proje.ioc`",
        "Görsel Pinout, Clock Tree ve Middleware editörü",
        "Değişiklikten sonra Ctrl+S ile kodu yenile"
      ],
      [
        "`Ctrl + B`",
        "Projeyi ARM-GCC ile derle (Build)",
        "Alt konsolda 0 errors hedefle"
      ],
      [
        "`F11` (Debug)",
        "ST-LINK SWD ile yükle ve hata ayıklamaya gir",
        "F8 (Resume), F6 (Step Over)"
      ],
      [
        "Live Expressions",
        "MCU durmadan RAM değişkenlerini canlı izle",
        "Global değişkenleri ekleyip anlık takip et"
      ],
      [
        "`SWV / USART2`",
        "Seri terminal veya SWO izleme çıktısı",
        "PuTTY / TeraTerm 115200 8N1"
      ]
    ],
    "codeLang": "STM32CubeIDE — `printf()` Çıktısını ST-LINK USART2'ye Yönlendirme",
    "code": "/* main.c -> USER CODE BEGIN 0 icine ekleyin */\n#include <stdio.h>\n\nint _write(int file, char *ptr, int len) {\n  (void)file;\n  HAL_UART_Transmit(&huart2, (uint8_t*)ptr, (uint16_t)len, HAL_MAX_DELAY);\n  return len;\n}\n/* Not: Float yazdirmak icin Project Properties -> MCU Settings ->\n   'Use float with printf from newlib-nano' secenegini isaretleyin! */",
    "pitfalls": [
      "CubeIDE'de `printf(\"%.2f\", val)` boş basıyorsa sebebi `newlib-nano`'da float desteğinin varsayılan kapalı olmasıdır; MCU Settings'ten açın veya `snprintf` ile tam/ondalık ayırın.",
      "NUCLEO-F401RE üzerinde `CN2` (ST-LINK) jumper'ları takılı değilse IDE kartı göremez; her iki CN2 jumper'ının da takılı olduğunu kontrol edin."
    ],
    "relatedIds": [
      "stm32",
      "arduino",
      "interrupt-dma"
    ],
    "widget": null
  },
  {
    "id": "guvenlik",
    "num": "27",
    "group": "Elektronik & Güç",
    "groupKey": "power",
    "metric": "Maks. 3.3V Lojik • Ortak GND • Bölücü",
    "title": "3.3V / 5V Lojik Güvenliği, Gerilim Bölücü ve Seviye Dönüştürücü",
    "shortDesc": "ESP32, ESP8266 ve STM32 analog pinlerini 5V sensör çıkışlarından koruyan 1kΩ+2kΩ gerilim bölücü hesabı, ortak şase (GND) ve canlı hesaplayıcılar.",
    "contribution": "Yanlış voltaj bağlantısıyla mikrodenetleyici pinlerini yakmaktan kurtulup her devreyi güvenli elektriksel sınırlar içinde kurmanı sağlar.",
    "whatIsIt": "Arduino Uno 5V lojik ile çalışırken, modern **ESP32**, **ESP8266** ve **STM32** işlemcilerinin tamamı **3.3V** lojik seviyesinde çalışır. 5V çıkış veren bir sensörü (ör. HC-SR04 ultrasonik `ECHO` pini veya 5V UART TX) doğrudan 3.3V bir GPIO pinine bağlamak, pinin iç koruma diyotunu aşırı akıma maruz bırakarak kartı kalıcı olarak bozabilir.\n\nTek yönlü 5V -> 3.3V düşürme için iki basit dirençle kurulan **Gerilim Bölücü (`R1=1kΩ` seri, `R2=2kΩ` GND'ye -> `3.33V`)** anında çözüm üretir. Çift yönlü I2C gibi hatlarda ise MOSFET tabanlı **4-Kanal Bidirectional Logic Level Shifter** kullanılır.",
    "architecture": "Gerilim bölücü formülü `Vout = Vin × R2 / (R1 + R2)` şeklindedir. `Vin=5V`, `R1=1000Ω`, `R2=2000Ω` için `Vout = 5 × 2000 / 3000 = 3.33V` elde edilir — bu değer 3.3V girişin `HIGH` eşiğinin (~2.3V) üzerinde ve güvenli sınırın (3.6V) altındadır. Ayrıca harici güç kaynağı kullanılan her devrede **Ortak GND (Common Ground)** bağlanmadan hiçbir dijital sinyal karşı tarafta anlamlı okunmaz!",
    "howItWorks": [
      "1. 5V Sensör Çıkışı Kuralı: HC-SR04 `ECHO` gibi 5V çıkışları `1kΩ` + `2kΩ` gerilim bölücü ile `3.33V`'a indirip ESP32/ESP8266 pinine girin.",
      "2. Ortak Şase (Common GND): Harici 5V/12V/24V adaptörlerin eksisi (`-`) ile MCU'nun `GND` ucu (optokuplörle tam izole değilse) mutlaka birleştirilmelidir.",
      "3. Pin Akım Limiti: Bir ESP32/STM32 GPIO pini en fazla ~12–20 mA verebilir; röle bobini, motor veya uzun LED şerit asla doğrudan pinden sürülmez!",
      "4. LED Seri Direnci: Her LED'e `R = (Vs − Vf) / I` formülüyle seri direnç (3.3V için genelde `220 Ω`) takın.",
      "5. Canlı Hesaplayıcıyı Kullanın: Aşağıdaki araçla gerilim bölücü, LED direnci ve tahmini pil çalışma süresini anında doğrulayın."
    ],
    "useCases": [
      "HC-SR04 ultrasonik sensörün 5V ECHO ucunu ESP8266/ESP32'ye güvenli bağlama",
      "12V/24V araç veya akü gerilimini 3.3V ADC aralığına düşürüp ölçme",
      "Farklı renk LED'ler için güvenli akım sınırlama direnci seçimi"
    ],
    "tableTitle": "Kartı Koruyan 5 Kritik Donanım Güvenlik Kuralı",
    "tableHeaders": [
      "Kural",
      "Yanlış Uygulama",
      "Doğru ve Güvenli Uygulama"
    ],
    "tableRows": [
      [
        "5V Sensör Çıkışı",
        "HC-SR04 ECHO -> doğrudan ESP pinine",
        "ECHO -> 1kΩ + 2kΩ bölücü (3.33V) -> ESP"
      ],
      [
        "Motor / Servo / Pompa",
        "MCU 3V3 pininden motor besleme",
        "Harici 5V/12V adaptör + MCU ile ortak GND"
      ],
      [
        "Röle / Bobin / Solenoid",
        "Diyotsuz doğrudan transistörle anahtarlama",
        "Bobine ters paralel 1N4007 geri dönüş diyotu"
      ],
      [
        "ESP32 Wi-Fi + ADC",
        "GPIO 4 veya 25'te (ADC2) analogRead",
        "Daima ADC1 (GPIO 32, 33, 34, 35, 36, 39)"
      ],
      [
        "STM32 Analog Pin",
        "5V FT olmayan veya ADC pinine 5V verme",
        "Analog modda kesinlikle maks. 3.3V"
      ]
    ],
    "codeLang": "ESP32 — Gerilim Bölücü ile 12V Akü Gerilimini Güvenli Ölçme (R1=100k, R2=22k)",
    "code": "#define AKU_ADC_PIN 34 // Wi-Fi acikken calisan ADC1 pini\nconst float R1 = 100000.0f; // 100 kOhm (Aku + ile GPIO 34 arasi)\nconst float R2 =  22000.0f; //  22 kOhm (GPIO 34 ile GND arasi -> 14.4V -> 2.60V)\n\nfloat akuVoltuOku() {\n  float pinV = analogReadMilliVolts(AKU_ADC_PIN) / 1000.0f;\n  return pinV * ((R1 + R2) / R2); // Bolucu oranini geri carp\n}",
    "pitfalls": [
      "Gerilim bölücüyü asla bir sensöre **güç kaynağı** (VCC) olarak kullanmayın! Bölücü yalnızca yüksek empedanslı dijital/analog **sinyal girişleri** içindir; akım çekildiğinde voltajı çöker.",
      "R1 ile R2'yi ters bağlarsanız (üstte 2kΩ, altta 1kΩ yerine tam tersi değil de küçük direnç üstte kalırsa) çıkış 3.33V yerine **4V+** olup pini riske atar; mutlaka multimetreyle veya aşağıdaki hesaplayıcıyla kontrol edin."
    ],
    "relatedIds": [
      "mosfet-role",
      "buck-ldo",
      "emc-topraklama"
    ],
    "widget": "calcSuite"
  },
  {
    "id": "mosfet-role",
    "num": "28",
    "group": "Elektronik & Güç",
    "groupKey": "power",
    "metric": "Logic-Level MOSFET • Optokuplör • SSR",
    "title": "MOSFET, Transistör, Mekanik Röle ve SSR Yük Sürme",
    "shortDesc": "3.3V mikrodenetleyici piniyle 12V motor, 24V selenoid valf veya 220V ısıtıcı/lamba sürmenin güvenli yolları ve doğru anahtarlama elemanı seçimi.",
    "contribution": "Mikrodenetleyiciyi yakmadan yüksek akımlı DC ve AC yükleri sessiz, uzun ömürlü ve emniyetli şekilde kontrol etmeni sağlar.",
    "whatIsIt": "Bir ESP32 veya STM32 pini yalnızca ~15 mA akım verebilir; bir röle bobini 70 mA, bir DC motor 2–10 A, bir ısıtıcı ise 220V AC çeker. Bu yüzden mikrodenetleyici ile yük arasına mutlaka bir **güç anahtarlama katı** konur:\n• **Logic-Level N-MOSFET (ör. IRLZ44N, AO3400):** 3.3V kapı gerilimiyle dahi tam iletime geçer, çok hızlı PWM (motor hızı/LED dim) yapar ve aşınmaz.\n• **Optokuplörlü Mekanik Röle:** AC/DC her türlü yükü tam galvanik izolasyonla açıp kapatır ama saniyede çok sık anahtarlama yapamaz.\n• **SSR (Solid State Relay):** İçinde hareketli kontak yoktur; sıfır geçişli (Zero-Cross) optotriyak ile 220V AC ısıtıcıları sessizce ve milyonlarca kez anahtarlar.",
    "architecture": "N-Kanal MOSFET devresinde yük `V+` ile `Drain` arasına, `Source` ise `GND`'ye bağlanır (Low-Side Switching). `Gate` pinine `100–220 Ω` seri direnç (ani şarj akımını sınırlamak için) ve Gate-GND arasına `10 kΩ` pull-down direnci (MCU reset anında motor kendiliğinden dönmesin diye!) eklenir. Endüktif yüklerde (motor, bobin, valf) yük uçlarına ters paralel **Flyback Diyot (1N4007 / SS34)** bağlamak zorunludur.",
    "howItWorks": [
      "1. 3.3V İçin Logic-Level Seçin: Klasik `IRF540N` veya `IRF3205` tam açılmak için 10V Gate ister; 3.3V ile yarı açık kalıp aşırı ısınır! 3.3V'ta **IRLZ44N**, **IRL540N** veya MOSFET sürücü (TC4427) kullanın.",
      "2. 10 kΩ Gate Pull-Down Unutmayın: Kart açılışında pinler yüksek empedanstadır; 10 kΩ direnç MOSFET'i kesin kapalı tutar.",
      "3. Active-LOW Röle Modülleri: Piyasadaki çoğu optokuplörlü röle kartı `LOW` (0V) ile çeker, `HIGH` ile bırakır; açılışta yanlış çekmeyi önlemek için `pinMode` öncesi `digitalWrite(pin, HIGH)` yapın.",
      "4. AC Yükte Güvenlik: 220V AC hatlarını breadboard üzerinde asla kurmayın; klemensli izole kutu, sigorta ve mesafe kurallarına uyun."
    ],
    "useCases": [
      "12V DC su pompası, fan veya LED şerit PWM hız/parlaklık kontrolü (IRLZ44N MOSFET)",
      "220V AC fırın/rezistans PID sıcaklık kontrolü (Fotek SSR-40DA)",
      "Akıllı ev priz ve aydınlatma anahtarlama (Optokuplörlü 5V Röle + JD-VCC izolasyon)"
    ],
    "tableTitle": "Güç Anahtarlama Elemanları Karşılaştırması",
    "tableHeaders": [
      "Eleman",
      "Uygun Yük",
      "PWM Desteği",
      "İzolasyon / Ömür"
    ],
    "tableRows": [
      [
        "Logic-Level MOSFET",
        "DC Motor, LED, 12/24V Valf",
        "Çok Yüksek (100+ kHz)",
        "İzole değil / Sınırsız mekanik ömür"
      ],
      [
        "Mekanik Röle",
        "AC ve DC Genel Yükler",
        "Yok (Sadece aç/kapa)",
        "Tam izolasyon / ~100.000 çevrim"
      ],
      [
        "AC SSR (Zero-Cross)",
        "220V AC Rezistans / Isıtıcı",
        "Yavaş PID (0.5–2 sn)",
        "Optik izolasyon / Sessiz, çok uzun ömür"
      ],
      [
        "BJT (2N2222 / TIP122)",
        "Küçük röle bobini / buzzer",
        "Orta",
        "MOSFET'e göre daha yüksek ısı kaybı"
      ]
    ],
    "codeLang": "ESP32 / Arduino — Active-LOW Röleyi Açılışta Tık Etmeden Başlatma",
    "code": "#define ROLE_PIN 26\n\nvoid setup() {\n  // Active-LOW role kartinda pinMode'dan ONCE HIGH yazmak acilista anlik cekmeyi onler!\n  digitalWrite(ROLE_PIN, HIGH);\n  pinMode(ROLE_PIN, OUTPUT);\n}\n\nvoid roleKontrol(bool acik) {\n  digitalWrite(ROLE_PIN, acik ? LOW : HIGH);\n}",
    "pitfalls": [
      "Röle bobinine veya DC motora ters paralel Flyback diyodu takmazsanız, akım kesildiği an oluşan yüzlerce voltluk ters EMK piki MOSFET'i veya mikrodenetleyiciyi anında resetler/yakar.",
      "AC tipi (triyaklı) SSR ile DC motor sürülmez — triyak DC'de bir kez iletime geçince enerji kesilene kadar kapanmaz! DC yük için DC-DC SSR veya MOSFET gerekir."
    ],
    "relatedIds": [
      "guvenlik",
      "emc-topraklama",
      "pid-kontrol"
    ],
    "widget": null
  },
  {
    "id": "buck-ldo",
    "num": "29",
    "group": "Elektronik & Güç",
    "groupKey": "power",
    "metric": "LDO (%40 Verim) vs Buck (%90+ Verim)",
    "title": "LDO vs Buck/Boost (DC-DC) Regülatörler ve Dekuplaj",
    "shortDesc": "12V/24V endüstriyel beslemeden 5V ve 3.3V elde ederken ısınma ve reset sorunlarını bitiren anahtarlamalı regülatör seçimi ve kapasitör kuralları.",
    "contribution": "Cihazının sahada ısınmadan, Wi-Fi açıldığında reset atmadan ve yüksek pil verimliliğiyle çalışmasını sağlayan temiz güç katı kurmanı sağlar.",
    "whatIsIt": "Bir mikrodenetleyiciye 12V veya 24V kaynaktan 3.3V/5V sağlamak için iki temel regülatör ailesi vardır:\n• **LDO (Lineer Regülatör — ör. AMS1117, 7805):** Aradaki fazla voltajı doğrudan **ısıya** çevirir! `12V -> 5V` düşürürken 0.5 A çeken bir devrede `(12 − 5) × 0.5 = 3.5 Watt` ısı oluşur ve çip birkaç saniyede el yakar/kapanır.\n• **Buck (Step-Down DC-DC — ör. MP1584, LM2596, TPS5430):** Bobin ve yüksek hızlı anahtarlama kullanarak voltajı **%85–94 verimle** düşürür; 12V veya 24V'tan 5V/3.3V üretirken neredeyse hiç ısınmaz!",
    "architecture": "En temiz endüstriyel güç mimarisi **İki Kademeli Hibrit Besleme**dir: Önce yüksek verimli bir **Buck** konvertör `24V/12V -> 5V` düşürür; hassas analog/RF devreler için bu 5V'tan düşük gürültülü bir **LDO** `3.3V` üretir. Ayrıca her mikrodenetleyici ve sensörün `VCC-GND` pinlerine mümkün olan en yakın noktaya **100 nF seramik** (yüksek frekanslı ani akım için) + **10–470 µF elektrolitik** (büyük akım dalgası için) dekuplaj kondansatörü yerleştirilir.",
    "howItWorks": [
      "1. Isı Hesabı Yapın: `P_isi = (Vin − Vout) × I` değeri `0.5W` üstüne çıkıyorsa Lineer LDO değil mutlaka **Buck DC-DC** kullanın.",
      "2. Ayarlı Buck Modülü Uyarısı: Ayarlı LM2596/MP1584 modülünü karta bağlamadan ÖNCE çıkışını multimetreyle ölçüp tam `5.0V` veya `3.3V`'a ayarlayın!",
      "3. ESP32 / SIM800L Tepe Akımları: ESP32 Wi-Fi açılışında ~400 mA, SIM800L GSM şebeke bağlantısında anlık **2 A** çeker; güç hattına `470–1000 µF` Low-ESR kondansatör ekleyin.",
      "4. Dekuplaj Kuralı: Her IC besleme pinine 5 mm mesafede `100 nF` seramik kondansatör koymak açıklanamayan rastgele kilitlenmeleri ortadan kaldırır."
    ],
    "useCases": [
      "24V PLC panosundan beslenen STM32/ESP32 saha kontrol kartları",
      "12V araç aküsünden beslenen GPS/GSM takip ve OBD-II donanımları",
      "Tek 3.7V Li-Ion pilden 5V sensör besleyen Boost (MT3608) güç devreleri"
    ],
    "tableTitle": "Lineer (LDO) vs Anahtarlamalı (Buck DC-DC) Karşılaştırması",
    "tableHeaders": [
      "Kriter",
      "Lineer Regülatör (AMS1117 / 7805)",
      "Buck DC-DC (MP1584 / LM2596)"
    ],
    "tableRows": [
      [
        "Verimlilik (12V -> 3.3V)",
        "~%27 (Kalan %73 ısıya gider!)",
        "%85 – %93 (Çok serin çalışır)"
      ],
      [
        "Çıkış Gürültüsü (Ripple)",
        "Çok düşük (Hassas ADC/RF için harika)",
        "Orta (20–50 mV anahtarlama dalgası)"
      ],
      [
        "Maliyet & Boyut",
        "Çok küçük, 2 kondansatör yeter",
        "Bobin + diyot gerekir (hazır modül kolay)"
      ],
      [
        "İdeal Görev",
        "5V -> 3.3V (düşük fark, temiz besleme)",
        "12V / 24V -> 5V veya 3.3V (yüksek akım)"
      ]
    ],
    "codeLang": "Güç Bütçesi & LDO Isı Kontrol Formülleri (Tasarım Notu)",
    "code": "// 1) Lineer Regülatör (LDO) Isı Kaybı:\n//    P_kayip (W) = (V_giris - V_cikis) * I_yuk\n//    Ornek: 12V -> 3.3V @ 0.30A => (12 - 3.3) * 0.30 = 2.61 W (ASIRI ISINIR -> BUCK KULLAN!)\n//    Ornek:  5V -> 3.3V @ 0.25A => ( 5 - 3.3) * 0.25 = 0.42 W (AMS1117 icin guvenli)\n//\n// 2) Buck DC-DC Giris Akimi (%88 verim ile):\n//    I_giris = (V_cikis * I_cikis) / (V_giris * 0.88)\n//    Ornek: 24V -> 5V @ 1.0A => I_giris = 5.0 / (24 * 0.88) = 0.237 A!",
    "pitfalls": [
      "ESP32 veya STM32'nin kendi `3V3` çıkış pininden 4'lü röle kartı, servo motor veya SIM800L beslemek regülatörü aşırı ısıtıp anında kartı resetler.",
      "Breadboard güç rayları ince yaylı kontaklara sahiptir; 1A üstü motor veya GSM akımını breadboard üzerinden değil kalın doğrudan kabloyla taşıyın."
    ],
    "relatedIds": [
      "guvenlik",
      "lowpower",
      "emc-topraklama"
    ],
    "widget": null
  },
  {
    "id": "emc-topraklama",
    "num": "30",
    "group": "Elektronik & Güç",
    "groupKey": "power",
    "metric": "Flyback • TVS • Yıldız Şase • RC Snubber",
    "title": "Gürültü Bastırma, Flyback, TVS ve Saha EMC Kuralları",
    "shortDesc": "Kontaktör çektiğinde veya motor durduğunda donan/reset atan kartların gerçek sebebi olan EMI parazitlerini yok eden endüstriyel koruma teknikleri.",
    "contribution": "Masaüstünde sorunsuz çalışıp fabrika panosuna takılınca reset atan devreleri sahada kaya gibi dayanıklı hale getirmeni sağlar.",
    "whatIsIt": "Gömülü geliştiricilerin sahada en sık yaşadığı kabus şudur: Kart atölyede günlerce hatasız çalışır, ama fabrika panosuna takılıp yakındaki 220V kontaktör veya motor devreye girdiği anda LCD ekran bozulur ya da MCU reset atar. Bunun nedeni **EMI (Elektromanyetik Girişim)** ve **endüktif voltaj sıçramaları**dır.\n\n**EMC (Elektromanyetik Uyumluluk)** tasarımı; parazitin karta girmesini engellemek (**Bağışıklık**) ve kartın etrafa parazit yaymasını azaltmak (**Emisyon**) için uygulanan fiziksel koruma, filtreleme ve topraklama kurallarının bütünüdür.",
    "architecture": "Paraziti kaynağında kesmek her zaman en ucuz ve etkili yöntemdir: DC bobin/röle uçlarına **Flyback Diyot**, AC kontaktör bobinlerine **RC Snubber (100Ω + 100nF X2)** veya **Varistör (MOV)**, dış dünyaya açılan RS-485/CAN/besleme girişlerine **TVS Diyot (SMBJ / SMB6J)** ve yüksek akımlı dönüş yolları ile hassas sensör şaselerini tek noktada buluşturan **Yıldız Topraklama (Star Ground)** uygulanır.",
    "howItWorks": [
      "1. Kaynakta Bastırma: DC motor/selenoid uçlarına `1N4007`/Schottky diyot + `100 nF` seramik, AC kontaktör bobinine hazır RC Snubber modülü takın.",
      "2. Yıldız Topraklama: Motor sürücüsünün yüksek akımlı GND dönüş kablosunu sensör/MCU GND yolunun üstünden geçirmeyin; ikisini doğrudan güç kaynağı eksi klemensinde buluşturun.",
      "3. Kablo Ayırma: 220V/380V güç kabloları ile düşük voltajlı sensör/RS-485/I2C kablolarını asla aynı kanalda paralel yürütmeyin; kesişmeleri gerekiyorsa 90° dik geçirin.",
      "4. Giriş Koruma: Uzun saha buton/sensör girişlerine `1 kΩ` seri direnç + `100 nF` kondansatör + TVS diyot (veya optokuplör) ekleyin.",
      "5. Ekranlı Kablo (Shield): Ekran örgüsünü (Shield) toprak döngüsü (Ground Loop) yaratmamak için yalnızca pano tarafındaki tek bir uçtan şaseye bağlayın."
    ],
    "useCases": [
      "İnverter (VFD) ve kontaktör bulunan elektrik panolarında çalışan STM32/ESP32 kartları",
      "16x2 I2C LCD ekranın röle çekince bozuk karakter basmasını kalıcı olarak çözme",
      "Otomotiv 12V hattında marş/alternatör kaynaklı ±60V geçici darbelere (Load Dump) dayanıklılık"
    ],
    "tableTitle": "Saha Parazit Türleri ve Hızlı Çözüm Elemanları",
    "tableHeaders": [
      "Sorun / Parazit",
      "Koruma Elemanı",
      "Bağlantı Noktası"
    ],
    "tableRows": [
      [
        "DC Röle / Valf Kapanma Piki",
        "Flyback Diyot (1N4007 / SS34)",
        "Bobin uçlarına ters paralel (Katot V+'ya)"
      ],
      [
        "220V AC Kontaktör Arkı",
        "RC Snubber (100Ω + 0.1µF 275VAC)",
        "Kontaktör bobini veya kontak uçlarına paralel"
      ],
      [
        "ESD / Statik & Yıldırım Darbesi",
        "TVS Diyot (ör. SMBJ5.0A / PESD)",
        "RS-485 A/B, USB ve güç girişine en yakın nokta"
      ],
      [
        "Yüksek Frekans RF Gürültüsü",
        "Ferrit Boncuk + 100 nF Seramik",
        "MCU besleme girişi ve uzun kablo çıkışları"
      ]
    ],
    "codeLang": "Yazılımsal EMC Desteği — LCD / I2C Hattı Çökerse Otomatik Kurtarma",
    "code": "// Saha paraziti I2C LCD'yi bozarsa periyodik yeniden baslatma + Watchdog guvencesi\nvoid sahaI2cSaglikKontrol() {\n  Wire.beginTransmission(0x27);\n  if (Wire.endTransmission() != 0) {\n    Wire.end();\n    delay(5);\n    Wire.begin(); // I2C hattini yeniden kur\n    // lcd.init(); // Ekrani temizleyip yeniden yaz\n  }\n}",
    "pitfalls": [
      "Motor gücünü kesen mekanik röle kartını mikrodenetleyicinin tam üstüne veya aynı kablo demetine yapıştırmak, röle kontak arkının doğrudan MCU'yu resetlemesine neden olur.",
      "Sadece yazılımda filtre eklemek donanımsal EMI resetini çözmez; önce Snubber/Flyback ve güç hattı kondansatörleriyle fiziksel kaynağı bastırın."
    ],
    "relatedIds": [
      "mosfet-role",
      "buck-ldo",
      "rs485"
    ],
    "widget": null
  },
  {
    "id": "pcb-tasarim",
    "num": "31",
    "group": "Elektronik & Güç",
    "groupKey": "power",
    "metric": "KiCad • 2/4 Katman • IPC-2221",
    "title": "Breadboard'dan PCB'ye Geçiş ve Temel Tasarım Kuralları",
    "shortDesc": "Jumper kablolu prototipleri profesyonel, lehimlenebilir ve gürültüsüz baskı devreye (PCB) dönüştürmenin yol genişliği, GND düzlemi ve anten kuralları.",
    "contribution": "Kablo temassızlığı yaşayan prototipleri gerçek ürün kalitesinde güvenilir, tekrar üretilebilir elektronik kartlara dönüştürmeni sağlar.",
    "whatIsIt": "Breadboard hızlı deneme için harikadır, ancak gevşek yay kontakları, yüksek parazitik kapasitansı ve sınırlı akım kapasitesi yüzünden asla kalıcı bir ürün veya saha çözümü değildir. **KiCad** (ücretsiz ve endüstri standartlı) ile şema çizip **PCB (Printed Circuit Board)** tasarlamak, devreyi titreşime, gürültüye ve yıllarca çalışmaya dayanıklı hale getirir.\n\nDoğru bir 2 katmanlı PCB'nin altın kuralı şudur: Üst katmanda sinyal ve güç yollarını olabildiğince kısa ve temiz çizin, alt katmanı ise neredeyse kesintisiz tek bir **GND Düzlemi (Ground Plane)** olarak bırakın.",
    "architecture": "Bakır yol genişliği geçecek akıma (IPC-2221 standardı) göre belirlenir: 1 oz (35 µm) bakır kalınlığında `0.25 mm` yol dijital sinyaller (~0.5 A) için yeterliyken, `1 A` güç hattı için en az `0.5–0.8 mm`, `3 A` için `1.5–2.0 mm` yol genişliği seçilir. **ESP32/ESP8266** PCB anteninin altında ve çevresinde kesinlikle bakır/GND düzlemi olmamalı, anten kartın dış kenarına taşırılmalıdır!",
    "howItWorks": [
      "1. Şematik & ERC Kontrolü: Tüm güç etiketleri (`3V3`, `5V`, `GND`), dekuplaj kondansatörleri ve koruma dirençleri şemada eksiksiz bağlanıp ERC (Electrical Rules Check) sıfır hatayla geçilir.",
      "2. Mantıklı Yerleşim (Placement): Önce klemensler, USB, anten ve montaj delikleri yerleştirilir; güç katı bir köşede, hassas analog/sensör katı diğer tarafta tutulur.",
      "3. Kesintisiz GND Plane & 45° Köşeler: 90° keskin köşeler yerine 45° kıvrımlar kullanın; alt katmanı geniş GND poligonu yapıp bol stitching via ile üst GND'ye bağlayın.",
      "4. Anten Keep-Out Bölgesi: ESP32/ESP8266 modülünün seramik/PCB anten kısmının altındaki TÜM bakır katmanları boşaltın; aksi halde Wi-Fi menzili %80 düşer.",
      "5. Test Noktaları & Silkscreen: Kart üzerine `3V3`, `GND`, `TX/RX`, `SWDIO/SWCLK` pin etiketlerini ve kart sürümünü (`v1.0`) okunaklı yazıp DRC (Design Rules Check) kontrolüyle Gerber dosyası alın."
    ],
    "useCases": [
      "STM32F401RE veya ESP32-WROOM-32 tabanlı özel endüstriyel kontrol kartı üretimi",
      "Klemensli, optokuplörlü ve RS-485 korumalı saha arayüz (Shield/Carrier) kartları",
      "Fabrika test konsolları ve seri üretim IoT sensör düğümleri"
    ],
    "tableTitle": "1 oz (35 µm) Bakır Kalınlığında Pratik PCB Yol Genişlikleri (ΔT=10°C)",
    "tableHeaders": [
      "Hat Türü",
      "Tipik Akım",
      "Önerilen Yol Genişliği",
      "Via Çapı (Delik/Pad)"
    ],
    "tableRows": [
      [
        "Dijital Sinyal (I2C/SPI/UART)",
        "< 50 mA",
        "0.20 – 0.25 mm (8–10 mil)",
        "0.3 mm / 0.6 mm"
      ],
      [
        "MCU Besleme (3.3V / 5V)",
        "0.5 – 1.0 A",
        "0.50 – 0.80 mm (20–32 mil)",
        "0.4 mm / 0.8 mm"
      ],
      [
        "Güç / Motor / Röle Hattı",
        "2.0 – 3.0 A",
        "1.50 – 2.20 mm (60–85 mil)",
        "Çoklu paralel via"
      ],
      [
        "220V AC Şebeke Hattı",
        "Yüksek Voltaj",
        "En az 2.5–3.0 mm boşluk (Clearance) + slot",
        "İzolasyon kuralı şart"
      ]
    ],
    "codeLang": "Gerber Çıkışı Öncesi 6 Maddelik PCB Kontrol Listesi (DRC Checklist)",
    "code": "1. [ ] ESP32 / Wi-Fi / LoRa anten altinda tum katmanlarda bakir temizlendi mi?\n2. [ ] Her IC VCC-GND pininin <5 mm yaninda 100 nF dekuplaj kondansatoru var mi?\n3. [ ] ST-LINK SWD (SWDIO, SWCLK, NRST, GND) veya UART (TX, RX, EN, IO0) programlama pinleri disari alindi mi?\n4. [ ] Ters voltaj korumasi (Schottky diyot veya P-MOSFET) ve sigorta eklendi mi?\n5. [ ] Montaj delikleri (M3) etrafinda somun/vida carpmayacak guvenli bosluk var mi?\n6. [ ] KiCad ERC ve DRC kontrolleri 0 Hata (0 Errors) ile gecti mi?",
    "pitfalls": [
      "ESP32 PCB anteninin altına GND bakır döşemek en yaygın ilk PCB hatasıdır; kart çalışır ama Wi-Fi 2 metreden öteyi çekmez.",
      "Montaj deliklerini (M3) en sona bırakıp bileşenlere çok yakın koymak, metal vida takıldığında 3.3V ile GND'yi kısa devre ettirir."
    ],
    "relatedIds": [
      "emc-topraklama",
      "buck-ldo",
      "guvenlik"
    ],
    "widget": null
  },
  {
    "id": "sensor-secimi",
    "num": "32",
    "group": "Elektronik & Güç",
    "groupKey": "power",
    "metric": "NTC • PT100 • K-Tipi • Load Cell • Radar",
    "title": "Saha ve Hobi Projelerinde Doğru Sensör Seçimi",
    "shortDesc": "Sıcaklık, mesafe, ağırlık, insan varlığı ve akım ölçümünde projenin ortamına, hassasiyetine ve bütçesine göre en doğru sensör teknolojisini seçme rehberi.",
    "contribution": "Yanlış sensör alıp günlerce kalibrasyonla uğraşmak yerine ilk seferde ortama tam uyan dayanıklı ve doğru sensörü seçmeni sağlar.",
    "whatIsIt": "Bir gömülü projenin kalitesi, ölçtüğü sensörün doğruluğu kadardır. Örneğin 300°C fırına DHT22 takılmaz, hareketsiz oturan insanı tespit etmek için klasik PIR sensörü yetmez, su buharlı depoda açık HC-SR04 birkaç haftada oksitlenir.\n\nDoğru sensör seçimi şu 5 soruya göre yapılır: **Ölçüm aralığı nedir?**, **Ortamda nem/toz/sıcaklık/titreşim var mı?**, **Hangi haberleşme/voltajla konuşuyor?**, **Tepki hızı ne olmalı?** ve **Kalibrasyon/sürüklenme ihtiyacı nedir?**",
    "architecture": "Sıcaklıkta oda içi nem+ısı için **SHT31 / BME280**, su içi için **DS18B20**, endüstriyel hassasiyet için **PT100 (MAX31865)**, 150–1000°C yüksek ısı için **K-Tipi Termokupl (MAX6675/MAX31855)** seçilir. Mesafede ucuz kaba ölçüm için **HC-SR04**, su geçirmez depo için **JSN-SR04T**, milimetrik lazer için **VL53L0X** kullanılır. İnsan varlığında hareketli geçiş için **PIR**, hareketsiz oturan kişiyi nefesten yakalamak için **24 GHz mmWave Radar (HLK-LD2410C)** açık ara liderdir.",
    "howItWorks": [
      "1. Sıcaklık Aralığını Doğrula: 0–80°C (BME280/SHT31), -55..125°C sıvı (DS18B20), -200..500°C endüstriyel (PT100), 0..1000°C fırın (K-Tipi).",
      "2. Ortam Koşulunu Düşün: Dış mekan veya nemli depoda mutlaka IP65/IP67 korumalı veya temassız (lazer/ultrasonik/radar) sensör seçin.",
      "3. Sinyal Tipi: Uzun kablolu endüstriyel sahada analog voltaj yerine **4–20 mA** veya **RS-485 Modbus** çıkışlı sensörler tercih edin.",
      "4. Ağırlık & Kuvvet: Strain-gauge Load Cell'in mikrovolt çıkışını doğrudan MCU'ya bağlayamazsınız; **HX711** 24-bit amplifikatör şarttır.",
      "5. Kalibrasyon Rutini: Gaz (MQ serisi), ağırlık (HX711) ve toprak nemi (kapasitif) sensörleri mutlaka boş/referans iki nokta kalibrasyonuyla devreye alınır."
    ],
    "useCases": [
      "Akıllı ofis aydınlatmasında hareketsiz oturan kişiyi kaçırmayan 24 GHz mmWave radar",
      "Kablo soymadan pano akımını ölçen SCT-013 kelepçe akım trafosu",
      "Paslanmaz çelik depolarda temassız su seviyesi ve korozyonsuz kapasitif toprak nemi ölçümü"
    ],
    "tableTitle": "Ölçüm Türüne Göre Doğru Sensör Seçim Matrisi",
    "tableHeaders": [
      "Ölçüm Türü",
      "Hobi / Prototip",
      "Hassas / Endüstriyel",
      "Arayüz / Sürücü"
    ],
    "tableRows": [
      [
        "Ortam Isı & Nem",
        "DHT22",
        "BME280 / SHT31 / SHT40",
        "I2C (Çok kararlı)"
      ],
      [
        "Sıvı / Yüksek Isı",
        "DS18B20 (-55..125°C)",
        "PT100 (MAX31865) / K-Tipi (MAX6675)",
        "1-Wire / SPI"
      ],
      [
        "Mesafe / Seviye",
        "HC-SR04 (2–400 cm)",
        "JSN-SR04T (Su geçirmez) / VL53L0X (Lazer)",
        "Trigger-Echo / I2C"
      ],
      [
        "İnsan Varlığı",
        "HC-SR501 PIR (Hareket)",
        "HLK-LD2410C 24 GHz mmWave (Nefes dahil)",
        "GPIO / UART"
      ],
      [
        "AC Elektrik Akımı",
        "ACS712 (Seri bağlanır)",
        "SCT-013 Kelepçe Trafo (Temassız) + ADS1115",
        "Analog / I2C ADC"
      ],
      [
        "Ağırlık / Stok",
        "Load Cell + HX711 (24-bit)",
        "Endüstriyel Load Cell + Modbus Transmitter",
        "2-Pin Dijital / RS-485"
      ]
    ],
    "codeLang": "Sensör Doğrulama Kalıbı — Geçersiz/Kopuk Okumayı Filtreleme",
    "code": "bool sensorDegeriGecerliMi(float deger, float minLimit, float maxLimit) {\n  if (isnan(deger) || isinf(deger)) return false;\n  if (deger < minLimit || deger > maxLimit) return false;\n  return true;\n}\n// Ornek: sicaklik okumasi -40..125 C disindaysa veya NaN ise\n// role/PID cikisini guvenli moda al ve 'SENSOR_HATASI' bildir!",
    "pitfalls": [
      "Direnç tabanlı (iki çatallı) ucuz toprak nemi sensörleri elektroliz yüzünden birkaç haftada paslanıp bozulur; daima **Kapasitif Toprak Nem Sensörü (v1.2 / v2.0)** kullanın.",
      "MQ-2 / MQ-135 gaz sensörlerinin içindeki ısıtıcı tel 5V'ta ~150 mA çeker ve doğru ölçüm için en az 2–3 dakika (ilk kullanımda 24 saat) ön ısınma süresi gerektirir."
    ],
    "relatedIds": [
      "adc-filtre",
      "i2c",
      "onewire"
    ],
    "widget": null
  }
];
