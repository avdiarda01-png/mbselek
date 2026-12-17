// 12 Derin Teknoloji, Bulut, Veritabanı ve Donanım Haberleşme Rehberi Verisi
window.TECH_CHAPTERS = [
  {
    id: "firebase",
    num: "01",
    group: "Bulut & Veritabanı",
    title: "Google Firebase (Realtime Database & Cloud Firestore)",
    shortDesc: "Sunucu kurmadan ESP32/ESP8266 verilerini milisaniyeler içinde web ve mobil ekranlara aktaran gerçek zamanlı bulut platformu.",
    metric: "Spark Plan: 1 GB / 10 GB Ay",
    whatIsIt: "Firebase, Google tarafından geliştirilen ve arka uç (backend) sunucusu kurma zahmetini ortadan kaldıran bir BaaS (Backend-as-a-Service) platformudur. IoT ve gömülü projelerde özellikle iki veritabanı hizmeti öne çıkar: devasa bir JSON ağacı gibi çalışan Realtime Database (RTDB) ve koleksiyon/belge mantığıyla çalışan Cloud Firestore. ESP32 bir sensör verisini güncellediğinde, bağlı web sayfası veya mobil uygulama sayfayı yenilemeye gerek kalmadan WebSocket üzerinden anında yeni değeri ekranda gösterir.",
    howItWorks: [
      "1. Proje ve Veritabanı Oluşturma: Firebase Console üzerinden proje açılır, Avrupa (europe-west1) bölgesinde Realtime Database etkinleştirilir.",
      "2. JSON Yolu (Path) Tasarımı: Veriler hiyerarşik anahtarlarla saklanır; örneğin /cihazlar/esp01/sicaklik adresine 24.8 yazılır.",
      "3. Donanım Bağlantısı: ESP32/ESP8266 üzerinden Mobizt 'FirebaseClient' kütüphanesi veya doğrudan HTTPS REST API (PUT/PATCH/GET) ile buluta veri gönderilir.",
      "4. Anlık Web/Mobil Dinleme: Web arayüzü ilgili JSON düğümünü dinler; değer değiştiği anda (genellikle 100–300 ms içinde) harita, sayaç veya röle ikonu otomatik güncellenir."
    ],
    tableTitle: "Firebase Ücretsiz Spark Planı: Realtime Database vs Cloud Firestore (ESP32 Karşılaştırması)",
    tableHeaders: ["Özellik / Kota", "Realtime Database (RTDB)", "Cloud Firestore"],
    tableRows: [
      ["Veri Modeli", "Tek bir büyük JSON ağacı (/cihaz/sensor)", "Koleksiyon → Belge → Alan yapısı"],
      ["Ücretsiz Depolama", "1 GB toplam veri", "1 GiB toplam veri"],
      ["Aylık İndirme (Egress)", "10 GB / ay", "10 GiB / ay"],
      ["Günlük Okuma / Yazma Sayacı", "Tekil istek sayılmaz (bant genişliği esaslı)", "50.000 okuma / 20.000 yazma / gün"],
      ["Eşzamanlı Bağlantı", "100 eşzamanlı cihaz (Spark)", "Kısa HTTP/gRPC istekleriyle yüksek ölçek"],
      ["ESP32 / ESP8266 Uyumu", "Çok yüksek — sık sensör akışı için ideal", "Orta — sık polling günlük yazma kotasını tüketir"]
    ],
    codeLang: "ESP32 C++ (HTTPS REST PATCH ile Firebase RTDB Yazma — Ek Kütüphanesiz)",
    code: `#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

const char* WIFI_SSID = "EV_WIFI";
const char* WIFI_PASS = "12345678";
// Firebase RTDB URL sonuna .json eklenir (Üretimde Auth Token kullanın)
const char* FIREBASE_URL = "https://proje-adiniz-default-rtdb.europe-west1.firebasedatabase.app/cihazlar/esp01.json";

void firebaseVeriGonder(float sicaklik, int nem, bool roleAcik) {
  if (WiFi.status() != WL_CONNECTED) return;

  WiFiClientSecure client;
  client.setInsecure(); // Test için; üretimde Google Root CA sertifikası eklenir

  HTTPClient http;
  http.begin(client, FIREBASE_URL);
  http.addHeader("Content-Type", "application/json");

  String json = "{\\"sicaklik\\":" + String(sicaklik, 1) +
                ",\\"nem\\":" + String(nem) +
                ",\\"role\\":" + String(roleAcik ? "true" : "false") + "}";

  int kod = http.PATCH(json); // PATCH sadece gönderilen alanları günceller, diğerlerini silmez
  Serial.printf("Firebase PATCH Yanit Kodu: %d\\n", kod);
  http.end();
}`,
    pitfalls: [
      "Test modunda açılan '.read: true, .write: true' güvenlik kuralları 30 gün sonra otomatik kapanır veya herkese açık kalır; mutlaka UID/Auth doğrulaması tanımlanmalıdır.",
      "PUT komutu hedef düğümün tamamını ezer, PATCH ise yalnızca gönderdiğiniz alanları günceller — kısmi güncellemede daima PATCH kullanın.",
      "Milyonlarca geçmiş satırda karmaşık JOIN/GROUP BY raporlaması gerekiyorsa Firebase yerine MySQL/PostgreSQL tercih edilmelidir."
    ],
    widget: "firebaseSim"
  },
  {
    id: "mqtt",
    num: "02",
    group: "Bulut & Veritabanı",
    title: "MQTT Protokolü ve Message Broker Mimarisi",
    shortDesc: "Yüzlerce sensör düğümünü 2 baytlık sabit başlıkla anlık konuşturabilen, düşük bant genişlikli Publish/Subscribe IoT standardı.",
    metric: "2 Byte Header • QoS 0/1/2",
    whatIsIt: "MQTT (Message Queuing Telemetry Transport), zayıf ağ bağlantıları ve düşük işlem gücüne sahip mikrodenetleyiciler için tasarlanmış hafif bir mesajlaşma protokolüdür. Cihazlar birbirini doğrudan aramak yerine merkezdeki bir 'Broker' (Mosquitto, EMQX, HiveMQ) sunucusuna bağlanır. Sensör veriyi bir konu başlığına (Topic) yayınlar (Publish); bu konuya abone olan (Subscribe) web panosu, veritabanı yazıcısı veya diğer ESP32 anında mesajı alır.",
    howItWorks: [
      "1. Topic Hiyerarşisi: Konular klasör yolu gibi yazılır: fabrika/hat1/motor3/sicaklik. '+' tek seviye, '#' tüm alt seviyeleri dinler.",
      "2. Kalıcı TCP Oturumu: HTTP'de her gönderimde TCP+TLS baştan kurulurken MQTT tek bağlantıyı açık tutar ve Keep-Alive paketleriyle hattı canlı tutar.",
      "3. Last Will & Testament (LWT): Cihaz bağlanırken Broker'a 'Vasiyet Mesajı' bırakır; ESP32'nin elektriği aniden kesilirse Broker otomatik olarak 'CİHAZ ÇEVRİMDIŞI' yayınlar.",
      "4. Retain Bayrağı: Retain=true ile yayınlanan son değer Broker belleğinde tutulur; yeni açılan mobil ekran beklemek zorunda kalmadan son sıcaklığı hemen görür."
    ],
    tableTitle: "MQTT Teslimat Kalitesi (QoS) Seviyeleri",
    tableHeaders: ["Seviye", "Adı", "Garanti Mantığı", "Ne Zaman Kullanılır?"],
    tableRows: [
      ["QoS 0", "At Most Once", "En fazla 1 kez gönderir, onay beklemez (En hızlı)", "Saniyede bir akan sıcaklık/nem telemetrisi"],
      ["QoS 1", "At Least Once", "PUBACK onayı gelene kadar tekrar dener (En az 1 kez)", "Kapı alarmı, motor durdurma, sayaç kayıtları"],
      ["QoS 2", "Exactly Once", "4 aşamalı el sıkışmayla tam 1 kez teslim (En ağır)", "Finansal/faturalama ve kritik vana komutları"]
    ],
    codeLang: "ESP32 MQTT (PubSubClient + Last Will + Bloklamayan Zamanlayıcı)",
    code: `#include <WiFi.h>
#include <PubSubClient.h>

WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);
unsigned long sonYayin = 0;

void brokerBaglan() {
  if (mqtt.connected()) return;
  // Last Will: Elektrik kesilirse 'saha/esp01/durum' konusuna OFFLINE yazılır
  if (mqtt.connect("ESP32_Saha01", "kullanici", "sifre", "saha/esp01/durum", 1, true, "OFFLINE")) {
    mqtt.publish("saha/esp01/durum", "ONLINE", true); // Retain = true
    mqtt.subscribe("saha/esp01/komut/#");
  }
}

void loop() {
  brokerBaglan();
  mqtt.loop(); // Gelen komutları kaçırmamak için delay() kullanmayın!

  if (millis() - sonYayin >= 2000) {
    sonYayin = millis();
    mqtt.publish("saha/esp01/sicaklik", "26.4");
  }
}`,
    pitfalls: [
      "loop() içinde uzun delay(5000) kullanmak mqtt.loop() çağrısını geciktirir ve Keep-Alive zaman aşımıyla bağlantının kopmasına neden olur.",
      "Aynı Broker üzerinde iki farklı ESP32'ye aynı Client ID (örneğin 'ESP32Client') verilirse cihazlar birbirini sürekli hattan düşürür; her cihaza MAC bazlı benzersiz ID verin."
    ]
  },
  {
    id: "mysql",
    num: "03",
    group: "Bulut & Veritabanı",
    title: "Navicat for MySQL ve SQL-First Yüksek Hızlı Veri Mimarisi",
    shortDesc: "Milyar satırlık geçmiş telemetri ve yönetim verilerini uygulama belleğini şişirmeden tek geçişte işleyen indeksli SQL mimarisi.",
    metric: "Covering Index • Tek Geçiş CTE",
    whatIsIt: "SQL-First yaklaşımı, milyonlarca satır veriyi Python/PHP/C# tarafına çekip döngülerle hesaplamak yerine tüm filtreleme, gruplama, pencereleme ve özetleme işini doğrudan veritabanı motorunun (InnoDB) optimize C++ çekirdeğinde çözmektir. Navicat for MySQL üzerinde sorgu planlarını (EXPLAIN ANALYZE) okuyarak doğru bileşik indeksler (Composite Covering Index) ve tarih bazlı bölümleme (Partitioning) kurulduğunda saniyeler süren raporlar milisaniyelere iner.",
    howItWorks: [
      "1. Covering Index (Kapsayan İndeks): Sorgunun WHERE ve SELECT kısımlarındaki tüm sütunlar aynı B-Tree indeksinde tutulursa MySQL ana tablo diskine hiç gitmeden cevabı RAM indeksinden verir.",
      "2. Sütun Sıralama Kuralı (ESR): Bileşik indekste önce Eşitlik (=) sütunları (tenant_id), sonra Sıralama/Aralık (>=, BETWEEN) sütunları (event_date), en sona okunan metrikler yazılır.",
      "3. Batch Insert (Toplu Yazım): Broker'dan saniyede 500 sensör paketi geliyorsa her satır için ayrı INSERT yerine 200–500 satırlık tek bir toplu INSERT ile disk I/O yükü %95 azaltılır.",
      "4. Tarih Bölümleme (RANGE Partitioning): Aylık bölümlenen tablolarda son 7 gün sorgulandığında veritabanı eski ayların dosyalarını tamamen atlar (Partition Pruning)."
    ],
    tableTitle: "Klasik Uygulama Döngüsü (N+1) vs SQL-First Mimari Farkı",
    tableHeaders: ["Kriter", "Klasik Uygulama Taraflı İşleme", "SQL-First Covering Index Mimarisi"],
    tableRows: [
      ["Ağ Trafiği", "Milyonlarca ham satır sunucuya taşınır", "Yalnızca özetlenmiş 10–50 sonuç satırı döner"],
      ["Disk Okuması", "Full Table Scan (Tüm tablo okunur)", "Index-Only Scan (RAM içindeki B-Tree taranır)"],
      ["Yanıt Süresi (10M+ Satır)", "8 – 45 saniye (RAM şişme riski)", "15 – 120 milisaniye (Sabit bellek kullanımı)"]
    ],
    codeLang: "Navicat for MySQL — Covering Index + Tek Geçişli CTE OEE Raporu",
    code: `-- 1. Kapsayan Bileşik İndeks (Eşitlik -> Aralık -> Metrik sırası)
CREATE INDEX idx_telemetry_cover
ON broker_telemetry (tenant_id, event_date, line_code, throughput_val, status_flag);

-- 2. Tek Geçişte Özetleyen SQL-First Sorgu
EXPLAIN ANALYZE
WITH hat_ozeti AS (
  SELECT
    line_code,
    COUNT(*) AS toplam_paket,
    ROUND(AVG(throughput_val), 2) AS ort_hiz,
    SUM(CASE WHEN status_flag = 1 THEN 1 ELSE 0 END) AS saglikli_adet
  FROM broker_telemetry FORCE INDEX (idx_telemetry_cover)
  WHERE tenant_id = 42
    AND event_date >= CURDATE() - INTERVAL 30 DAY
  GROUP BY line_code
)
SELECT
  line_code,
  toplam_paket,
  ort_hiz,
  ROUND((saglikli_adet / NULLIF(toplam_paket, 0)) * 100, 2) AS verimlilik_yuzde
FROM hat_ozeti
ORDER BY toplam_paket DESC;`,
    pitfalls: [
      "WHERE YEAR(event_date) = 2026 gibi sütunu fonksiyon içine almak (Non-SARGable) indeksi tamamen devre dışı bırakır; bunun yerine event_date >= '2026-01-01' AND event_date < '2027-01-01' yazın.",
      "Gereksiz yere her tekil sütuna ayrı indeks eklemek yazma (INSERT/UPDATE) performansını düşürür; sorgulara göre hedefli bileşik indeksler tasarlayın."
    ]
  },
  {
    id: "i2c",
    num: "04",
    group: "Donanım Protokolleri",
    title: "I2C (Inter-Integrated Circuit) Çoklu Sensör Veri Yolu",
    shortDesc: "Sadece 2 kabloyla (SDA ve SCL) OLED ekran, BME280, MPU6050 ve ADS1115 gibi onlarca sensörü adresleyerek bağlayan senkron protokol.",
    metric: "2 Hat (SDA/SCL) • 100–400 kHz",
    whatIsIt: "I2C, kart üzerinde kısa mesafedeki sensör ve ekranları mikrodenetleyiciye bağlamanın en ekonomik yoludur. Her sensörün 7-bitlik benzersiz bir adresi vardır (örneğin SSD1306 OLED: 0x3C, BME280: 0x76, 16x2 LCD: 0x27). Master (ESP32/ESP8266) saat sinyalini (SCL) üretir, adresi çağırır ve ilgili sensör ACK bitiyle yanıt verip ölçümünü gönderir.",
    howItWorks: [
      "1. Open-Drain ve Pull-Up Mantığı: I2C cihazları hattı sadece 0V'a (LOW) çekebilir; hattı tekrar 3.3V'a (HIGH) yükselten şey 4.7kΩ Pull-Up dirençleridir.",
      "2. Paralel Bağlantı: Birden fazla I2C modülü (örneğin OLED + BME280 + INA219) adresleri farklı olduğu sürece aynı SDA ve SCL pinlerine paralel bağlanır.",
      "3. Donanımsal Pinler: ESP32 varsayılan I2C pinleri GPIO 21 (SDA) ve GPIO 22 (SCL); ESP8266 NodeMCU pinleri ise D2/GPIO4 (SDA) ve D1/GPIO5 (SCL)'dir.",
      "4. Hız Uyumu: Çoğu sensör 400 kHz Fast-Mode destekler, ancak MLX90614 gibi SMBus tabanlı sensörler 100 kHz (Standard Mode) hızında çalıştırılmalıdır."
    ],
    tableTitle: "En Yaygın Modüllerin I2C Adres Haritası",
    tableHeaders: ["Sensör / Ekran", "Varsayılan Adres", "Alternatif Adres", "Çalışma Voltajı"],
    tableRows: [
      ["SSD1306 / SH1106 OLED", "0x3C", "0x3D (arka dirençle)", "3.3V"],
      ["BME280 / BMP280", "0x76 (SDO→GND)", "0x77 (SDO→3V3)", "3.3V"],
      ["16x2 I2C LCD (PCF8574)", "0x27", "0x3F", "5V (Arka ışık için)"],
      ["MPU6050 İvme/Gyro", "0x68 (AD0→GND)", "0x69 (AD0→3V3)", "3.3V"],
      ["ADS1115 16-Bit ADC", "0x48 (ADDR→GND)", "0x49 / 0x4A / 0x4B", "3.3V – 5V"],
      ["MAX30102 / MLX90614", "0x57 / 0x5A", "Sabit adres", "3.3V"]
    ],
    codeLang: "ESP32 & ESP8266 Evrensel I2C Adres Tarayıcı (I2C Scanner)",
    code: `#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22); // ESP8266 için: Wire.begin(D2, D1);
  Serial.println("I2C Hatti Taraniyor...");

  int bulunan = 0;
  for (byte adres = 1; adres < 127; adres++) {
    Wire.beginTransmission(adres);
    if (Wire.endTransmission() == 0) {
      Serial.printf("Cihaz Bulundu -> 0x%02X\\n", adres);
      bulunan++;
    }
  }
  if (bulunan == 0) Serial.println("Hicbir I2C cihazi yanit vermedi! SDA/SCL kontrol edin.");
}

void loop() {}`,
    pitfalls: [
      "50 cm'den uzun kablolarda kapasitif yük I2C kare dalgasını yuvarlar ve iletişim kilitlenir; uzun mesafede RS485 veya CAN-Bus kullanılmalıdır.",
      "Aynı sabit adrese sahip iki sensör (örneğin 2 adet VL53L0X) aynı hatta takılacaksa TCA9548A I2C çoğullayıcı veya XSHUT pini kullanılmalıdır."
    ]
  },
  {
    id: "spi",
    num: "05",
    group: "Donanım Protokolleri",
    title: "SPI (Serial Peripheral Interface) Yüksek Hızlı Veri Yolu",
    shortDesc: "MicroSD kart, LoRa SX1278, MFRC522 RFID ve TFT renkli ekranlar için 80 MHz'e kadar çıkan tam çift yönlü seri iletişim.",
    metric: "4 Hat • 1 – 80 MHz Full-Duplex",
    whatIsIt: "SPI, I2C gibi adres göndermeye vakit kaybetmeden doğrudan donanımsal Chip Select (CS) piniyle hedef modülü seçen ve aynı anda hem veri gönderip (MOSI) hem veri alabilen (MISO) çok hızlı bir protokoldür. Push-pull sürücü yapısı sayesinde sinyal kenarları keskindir; büyük grafik buffer'ı taşıyan TFT ekranlar ve MicroSD dosya sistemleri bu yüzden SPI kullanır.",
    howItWorks: [
      "1. Dört Temel Hat: SCK (Saat), MOSI (Master'dan modüle), MISO (Modülden Master'a) ve CS/SS (Hangi modülün konuşacağını seçen pin).",
      "2. Çoklu Modül Paylaşımı: Örneğin ESP32'de hem LoRa hem SD Kart aynı SCK (18), MISO (19) ve MOSI (23) hatlarını paylaşır; sadece her birinin CS pini farklı GPIO'ya bağlanır.",
      "3. Aktif-LOW Seçim: Master hangi modülle konuşacaksa onun CS pinini LOW'a çeker, diğer tüm modüllerin CS pinleri HIGH bekler.",
      "4. ESP32 VSPI Pinleri: SCK=GPIO 18, MISO=GPIO 19, MOSI=GPIO 23, varsayılan CS=GPIO 5. NodeMCU ESP8266: SCK=D5, MISO=D6, MOSI=D7, CS=D8."
    ],
    tableTitle: "ESP32 vs ESP8266 Donanımsal SPI Pin Karşılaştırması",
    tableHeaders: ["SPI Sinyali", "Görevi", "ESP32 (VSPI)", "ESP8266 (NodeMCU)"],
    tableRows: [
      ["SCK / CLK", "Saat Darbesi", "GPIO 18", "D5 (GPIO 14)"],
      ["MISO / DO", "Modül → ESP Veri", "GPIO 19", "D6 (GPIO 12)"],
      ["MOSI / DI", "ESP → Modül Veri", "GPIO 23", "D7 (GPIO 13)"],
      ["CS / SS / NSS", "Modül Seçimi (Aktif LOW)", "GPIO 5 (veya boş GPIO)", "D8 (GPIO 15)"]
    ],
    codeLang: "ESP32 Aynı SPI Hattında İki Modülün (SD Kart + LoRa) Çakışmasız Başlatılması",
    code: `#include <SPI.h>

#define SD_CS_PIN   5
#define LORA_CS_PIN 15

void setup() {
  // İki modülün de CS pinlerini başlangıçta HIGH yap ki hat çakışmasın!
  pinMode(SD_CS_PIN, OUTPUT);
  pinMode(LORA_CS_PIN, OUTPUT);
  digitalWrite(SD_CS_PIN, HIGH);
  digitalWrite(LORA_CS_PIN, HIGH);

  SPI.begin(18, 19, 23, SD_CS_PIN);
  // Artık sırayla SD.begin(SD_CS_PIN) ve LoRa.begin(433E6) güvenle çağrılır.
}

void loop() {}`,
    pitfalls: [
      "Ucuz 5V MicroSD kart modüllerinin bazıları CS pini HIGH iken bile MISO hattını serbest bırakmaz; aynı hatta ikinci bir SPI modül varsa çakışmaya yol açabilir.",
      "SPI sadece kısa kablolar (≤20 cm) için tasarlanmıştır; uzun kablolarda sinyal yansıması (ringing) veriyi bozar."
    ]
  },
  {
    id: "rs485",
    num: "06",
    group: "Donanım Protokolleri",
    title: "UART, RS485 ve Endüstriyel Modbus RTU Haberleşmesi",
    shortDesc: "Fabrika gürültüsü altında 1200 metreye kadar PLC, inverter ve enerji analizörleriyle hatasız konuşan diferansiyel saha standardı.",
    metric: "1200 m Menzil • CRC16 Doğrulama",
    whatIsIt: "UART, iki cihaz arasında TX → RX ve RX → TX çapraz bağlantısıyla çalışan temel asenkron seri haberleşmedir (GPS, parmak izi, radar modülleri). Ancak 3.3V TTL UART birkaç metreden sonra motor ve inverter parazitinden bozulur. MAX485 çipi bu UART sinyalini A(+) ve B(-) adlı iki telli diferansiyel RS485 hattına çevirir; parazit her iki tele eşit bindiği için fark alındığında gürültü tamamen yok olur.",
    howItWorks: [
      "1. Diferansiyel Gürültü Bastırma: Alıcı voltajın yere göre seviyesine değil, (VA - VB) farkına bakar; bu sayede sanayi ortamında 1200 metreye ulaşır.",
      "2. Yarı Çift Yönlü (Half-Duplex) Yön Kontrolü: MAX485'te DE ve RE pinleri birleştirilir; gönderim öncesi HIGH yapılır, Serial2.flush() ile son bit çıktığı kesinleşince LOW'a çekilir.",
      "3. Modbus RTU Paket Çerçevesi: [Slave Adresi: 1B] + [Fonksiyon Kodu: 0x03 Okuma / 0x06 Yazma] + [Register Adresi: 2B] + [Adet: 2B] + [CRC16: 2B].",
      "4. 120Ω Sonlandırma: Uzun burgu çiftli (twisted-pair) kablonun en başı ve en sonuna A-B arasına 120Ω direnç takılarak sinyal yansıması engellenir."
    ],
    tableTitle: "Temel Modbus RTU Fonksiyon Kodları",
    tableHeaders: ["Kod (Hex)", "Register Türü", "İşlem", "Tipik Kullanım"],
    tableRows: [
      ["0x01 / 0x05", "Coil (0x)", "1-Bit Dijital Çıkış Oku/Yaz", "PLC röle, fan veya start/stop bobini"],
      ["0x02", "Discrete Input (1x)", "1-Bit Dijital Giriş Oku", "Acil stop butonu, kapak sensörü durumu"],
      ["0x03 / 0x06", "Holding Register (4x)", "16-Bit Veri Oku / Tek Yaz", "Sıcaklık set değeri, motor frekansı (Hz)"],
      ["0x04", "Input Register (3x)", "16-Bit Salt Okunur Ölçüm", "Enerji analizörü voltaj, akım, kWh"]
    ],
    codeLang: "ESP32 UART2 + MAX485 Yön Kontrolü ve Modbus RTU Holding Register Okuma",
    code: `#include <ModbusMaster.h>

#define MAX485_DE_RE 4
ModbusMaster modbus;

void gonderimOncesi() { digitalWrite(MAX485_DE_RE, HIGH); }
void gonderimSonrasi() {
  Serial2.flush(); // Son stop biti fiziki hattan çıkana kadar bekle!
  digitalWrite(MAX485_DE_RE, LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(MAX485_DE_RE, OUTPUT);
  digitalWrite(MAX485_DE_RE, LOW);

  Serial2.begin(9600, SERIAL_8N1, 16, 17); // RX2=16 (RO), TX2=17 (DI)
  modbus.begin(1, Serial2); // Slave ID = 1
  modbus.preTransmission(gonderimOncesi);
  modbus.postTransmission(gonderimSonrasi);
}`,
    pitfalls: [
      "Serial2.flush() çağırmadan DE/RE pinini LOW yaparsanız CRC16 baytları henüz hattan çıkmadan kesilir ve PLC yanıt vermez.",
      "A(+) ve B(-) uçları ters bağlanırsa cihaz yanmaz ama tamamen anlamsız framing hatası döner; iletişim yoksa ilk olarak A/B polaritesini kontrol edin."
    ]
  },
  {
    id: "canbus",
    num: "07",
    group: "Donanım Protokolleri",
    title: "CAN-Bus 2.0B ve Otomotiv OBD-II İletişimi",
    shortDesc: "Otomobillerde motor ECU, ABS ve gösterge panelinin 500 kbps hızda çarpışmasız haberleşmesini sağlayan öncelik tabanlı ağ.",
    metric: "500 kbps • Donanımsal TWAI",
    whatIsIt: "CAN-Bus (Controller Area Network), tek bir burgu çift kablo (CAN_H ve CAN_L) üzerinden onlarca elektronik kontrol ünitesini (ECU) birbirine bağlar. Merkezi bir yöneticisi yoktur; iki düğüm aynı anda konuşursa daha düşük ID'ye (daha yüksek önceliğe, örneğin Fren/ABS) sahip mesaj hiç kesintiye uğramadan hattı kazanır (Non-Destructive Arbitration). ESP32 kendi çipi içinde donanımsal CAN kontrolcüsü (TWAI) barındırır.",
    howItWorks: [
      "1. 3.3V Transceiver Şartı: ESP32'nin TWAI birimi mantık sinyali üretir; araç hattına bağlanmak için mutlaka 3.3V uyumlu SN65HVD230 alıcı-verici modülü gerekir.",
      "2. OBD-II Soket Pinleri: Modern araçların direksiyon altındaki 16 pinli OBD-II portunda Pin 6 = CAN_H, Pin 14 = CAN_L, Pin 4/5 = Şase (GND)'dir.",
      "3. SAE J1979 PID Sorgusu: 0x7DF yayın ID'sine [02, 01, PID] gönderildiğinde motor beyni 0x7E8 ID'siyle anlık veriyi döndürür.",
      "4. Donanımsal Hata Yönetimi: Her CAN paketi 15-bit CRC ile korunur; bozuk çerçeveler otomatik yeniden gönderilir."
    ],
    tableTitle: "Standart Otomotiv OBD-II Mode 01 PID Formülleri",
    tableHeaders: ["PID (Hex)", "Parametre", "Dönen Veri Baytları", "Hesaplama Formülü"],
    tableRows: [
      ["0x0C", "Motor Devri (RPM)", "A, B (2 Byte)", "((A × 256) + B) / 4"],
      ["0x0D", "Araç Hızı (km/s)", "A (1 Byte)", "Doğrudan A değeri (0–255 km/s)"],
      ["0x05", "Soğutma Suyu Isısı", "A (1 Byte)", "A − 40 (°C cinsinden)"],
      ["0x11", "Gaz Kelebeği Konumu", "A (1 Byte)", "(A × 100) / 255 (%)"]
    ],
    codeLang: "ESP32 Dahili TWAI (CAN 2.0B) 500 kbps Başlatma ve RPM Sorgulama",
    code: `#include "driver/twai.h"

void setup() {
  twai_general_config_t g = TWAI_GENERAL_CONFIG_DEFAULT(GPIO_NUM_5, GPIO_NUM_4, TWAI_MODE_NORMAL);
  twai_timing_config_t  t = TWAI_TIMING_CONFIG_500KBITS();
  twai_filter_config_t  f = TWAI_FILTER_CONFIG_ACCEPT_ALL();
  twai_driver_install(&g, &t, &f);
  twai_start();
}

void rpmIste() {
  twai_message_t tx = {};
  tx.identifier = 0x7DF; tx.data_length_code = 8;
  tx.data[0] = 0x02; tx.data[1] = 0x01; tx.data[2] = 0x0C; // 0x0C = Engine RPM
  twai_transmit(&tx, pdMS_TO_TICKS(50));
}`,
    pitfalls: [
      "5V ile çalışan MCP2551/TJA1050 transceiver'lar doğrudan ESP32 3.3V RX pinine bağlanmamalıdır; daima 3.3V SN65HVD230 kullanın.",
      "Araç CAN hattında bilinmeyen ID'lere yazma komutu göndermek araç arıza lambası yakabilir; yalnızca standart Mode 01 okuma sorguları kullanın."
    ]
  },
  {
    id: "wireless",
    num: "08",
    group: "Kablosuz & Saha Ağları",
    title: "ESP-NOW ve LoRa (433/868 MHz) Modemsiz Kablosuz Ağlar",
    shortDesc: "Wi-Fi yönlendiricisi veya GSM operatörü olmadan yüzlerce metreden kilometrelerce menzile pille çalışan haberleşme teknolojileri.",
    metric: "ESP-NOW 1ms • LoRa 5–15 km",
    whatIsIt: "İnternetin çekmediği tarlalarda, ormanlarda veya anlık tepki gereken robotik kontrolcülerde klasik Wi-Fi bağlantısı kurmak (DHCP + WPA el sıkışması) 2–4 saniye sürer ve pili hızla tüketir. ESP-NOW, iki ESP kartının doğrudan MAC adresleriyle 1 milisaniyede konuşmasını sağlar. LoRa (Long Range) ise 433/868 MHz alt-GHz frekansında Chirp Spread Spectrum modülasyonuyla gürültü tabanının altından bile 5–15 km mesafeye küçük sensör paketleri taşır.",
    howItWorks: [
      "1. ESP-NOW Avantajı: Deep-Sleep'ten uyanıp BME280 okuyarak paketi yollayıp tekrar uyuması ~25 milisaniye sürer; tek 18650 pille aylar boyunca çalışır.",
      "2. LoRa Spreading Factor (SF7 – SF12): SF büyüdükçe veri hızı düşer ama sinyal hassasiyeti katlanarak artar ve menzil kilometrelerce uzar.",
      "3. Paket Boyutu Disiplini: ESP-NOW tek seferde en fazla 250 byte, LoRa ise pratikte 20–50 byte'lık kısa metin veya binary struct paketleri için tasarlanmıştır.",
      "4. Anten Kuralı: SX1278 / SX1262 LoRa modülleri kesinlikle uygun frekansta (433MHz veya 868MHz) anten takılıyken çalıştırılmalıdır."
    ],
    tableTitle: "Wi-Fi vs ESP-NOW vs LoRa Karşılaştırması",
    tableHeaders: ["Teknoloji", "Frekans", "Açık Alan Menzil", "Gecikme / Hız", "İdeal Kullanım"],
    tableRows: [
      ["Wi-Fi (802.11n)", "2.4 GHz", "30 – 80 m", "Yüksek hız (Mbps)", "Web sunucu, kamera, Firebase, MQTT"],
      ["ESP-NOW", "2.4 GHz", "200 – 450 m", "~1–2 ms (≤250 B)", "Modemsiz RC kumanda, sera düğümü, mesh"],
      ["LoRa (SX1278)", "433 / 868 MHz", "3 – 15 km", "0.3 – 37 kbps", "Orman yangını, uzak depo, akıllı tarım"]
    ],
    codeLang: "ESP32 LoRa SX1278 Uzun Menzil SF10 Paket Yayını",
    code: `#include <SPI.h>
#include <LoRa.h>

void setup() {
  SPI.begin(18, 19, 23, 5);
  LoRa.setPins(5, 14, 2); // SS=5, RST=14, DIO0=2
  if (LoRa.begin(433E6)) {
    LoRa.setSpreadingFactor(10); // SF7 (Hızlı) .. SF12 (Maksimum Menzil)
    LoRa.setTxPower(17);         // dBm çıkış gücü (Anten mutlaka takılı olmalı!)
  }
}`,
    pitfalls: [
      "LoRa modülüne anten takılmadan Tx (gönderim) yapılırsa geri yansıyan RF enerjisi (yüksek SWR) güç amplifikatörünü yakar.",
      "ESP-NOW ile aynı anda Wi-Fi STA (modem bağlantısı) kullanılıyorsa alıcı ve vericinin aynı Wi-Fi kanalında sabitlenmesi gerekir."
    ]
  },
  {
    id: "stm32",
    num: "09",
    group: "Gömülü & Endüstriyel Ekran",
    title: "STM32 (ARM Cortex-M4), DMA Kesmeleri ve TouchGFX",
    shortDesc: "İşlemciyi meşgul etmeden donanımsal bellek aktarımı (DMA) yapan ve 60 FPS akıcı endüstriyel grafikler çizen 32-bit mimari.",
    metric: "168/180 MHz • DMA2D 60 FPS",
    whatIsIt: "STM32F4 serisi (STM32F401RE, STM32F429 Discovery) donanımsal Kayan Nokta Birimi (FPU) ve zengin çevre birimleriyle endüstriyel ürünlerin omurgasıdır. Basit hobi projelerindeki gibi CPU'yu delay() ile bekletmek yerine; ADC örneklemeleri ve UART haberleşmesi DMA (Direct Memory Access) ile arka planda RAM'e akar, zaman-kritik filtreler ise Timer Kesmesi (ISR) içinde mikrosaniye determinizmiyle çalışır.",
    howItWorks: [
      "1. DMA Ring Buffer: Sensör veya seri porttan gelen veriler CPU'ya dokunmadan doğrudan dairesel tampon belleğe yazılır; böylece yüksek hızda tek bayt bile kaçmaz.",
      "2. Hardware Timer Kesmesi (ISR): Örneğin 200 Hz'lik TIM2 kesmesi tam her 5.000 mikrosaniyede bir tetiklenerek PPG nabız ve MPU6050 açı füzyonunu sapmasız hesaplar.",
      "3. TouchGFX & Chrom-ART (DMA2D): STM32F429 üzerindeki LTDC ekran sürücüsü ve DMA2D grafik hızlandırıcı, şeffaf katmanları ve geçiş animasyonlarını CPU yükü %10'un altındayken 60 FPS çizer.",
      "4. FreeRTOS Mesaj Kuyruğu: Sensör görevleri ekran nesnelerini doğrudan değiştirmemek için veriyi xQueueSend() ile GUI görevindeki Model::tick() döngüsüne aktarır."
    ],
    tableTitle: "Polling (Beklemeli) vs DMA + Kesme (ISR) Yaklaşımı",
    tableHeaders: ["Özellik", "Klasik Polling + delay()", "Donanımsal DMA + Timer ISR"],
    tableRows: [
      ["CPU Kullanımı", "%95+ boşa beklemede harcanır", "%5 – %15 (İşlemci ekran ve ağa serbest kalır)"],
      ["Zamanlama Kararlılığı", "Döngü süresine göre sapar", "Mikrosaniye düzeyinde deterministik örnekleme"],
      ["Veri Kaybı Riski", "Yüksek baud hızında bayt kaçar", "Ring Buffer ile sıfır paket kaybı"]
    ],
    codeLang: "STM32 HAL — 200 Hz Donanımsal Timer Kesmesi ile Sensör Paketleme",
    code: `void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim) {
  if (htim->Instance == TIM2) {
    uint16_t ppgHam = adc_dma_buffer[0]; // DMA tarafından güncellenen son örnek
    float egimAci   = TamamlayiciFiltre_Guncelle(0.005f); // 5ms sabit adım

    TelemetriPaketi_t pkt = { 0xAA55, ppgHam, egimAci };
    RingBuffer_EkleISR(&uartTxRing, &pkt); // Ana döngüyü bloklamadan sıraya al
  }
}`,
    pitfalls: [
      "Kesme fonksiyonları (ISR) içinde HAL_Delay() veya printf() gibi bloklayıcı/ağır çağrılar kesinlikle yapılmamalıdır; sadece bayrak kurun veya kuyruğa atın.",
      "TouchGFX ekranında yırtılma (tearing) olmaması için çift framebuffer ve harici SDRAM zamanlaması doğru ayarlanmalıdır."
    ]
  },
  {
    id: "hmi",
    num: "10",
    group: "Gömülü & Endüstriyel Ekran",
    title: "Weintek EasyBuilder Pro ve Nextion Endüstriyel HMI",
    shortDesc: "Fabrika makinelerinde operatörün reçete, alarm ve canlı proses verilerini dokunmatik ekrandan yönettiği pano arayüzleri.",
    metric: "Modbus RTU/TCP • Makro Script",
    whatIsIt: "HMI (Human-Machine Interface), makine operatörü ile PLC veya mikrodenetleyici arasındaki görsel köprüdür. Tolkar Ar-Ge sahasında yaygın kullanılan Weintek paneller EasyBuilder Pro yazılımıyla yüzlerce PLC markasına hazır sürücü üzerinden bağlanır; dahili C-benzeri makro motoruyla register ölçekleme, vardiya hesaplama ve güvenlik kilitlemeleri yapar. Küçük gömülü cihazlarda ise kendi işlemcisine sahip Nextion UART ekranlar MCU yükünü sıfırlar.",
    howItWorks: [
      "1. Bellek Haritalama: PLC'nin Modbus 4x Holding Register'ları panel üzerindeki yerel LW (Local Word) veya LB (Local Bit) adresleriyle eşleştirilir.",
      "2. Makro Otomasyonu: EasyBuilder Pro içindeki GetData() ve SetData() fonksiyonlarıyla PLC ham verisi (örn. 854 -> 85.4°C) dönüştürülür ve eşik aşımında alarm biti tetiklenir.",
      "3. Reçete ve Alarm Günlüğü: Yıkama/üretim programları dahili reçete belleğinde saklanır, operatör tek dokunuşla tüm parametreleri makineye yükler.",
      "4. Nextion UART Protokolü: Nextion ekranına gönderilen her metin/sayı komutunun sonuna mutlaka üç adet 0xFF sonlandırıcı baytı eklenir."
    ],
    tableTitle: "Weintek Endüstriyel HMI vs Nextion Gömülü HMI",
    tableHeaders: ["Özellik", "Weintek (EasyBuilder Pro)", "Nextion UART Akıllı Ekran"],
    tableRows: [
      ["Hedef Alan", "Ağır sanayi panoları, PLC makineleri", "ESP32 / STM32 / Arduino özel cihazlar"],
      ["Haberleşme", "Ethernet Modbus TCP, RS485, CANopen, Siemens S7", "2 telli TTL UART (TX / RX)"],
      ["Koruma Sınıfı", "IP65 su/toz korumalı ön panel", "Açık modül (Kutu montajı gerektirir)"]
    ],
    codeLang: "Weintek EasyBuilder Pro Makrosu + Nextion UART Komut Gönderimi",
    code: `// 1. Weintek EasyBuilder Pro Makro Örneği
macro_command main()
  short hamIsi = 0
  float gercekIsi = 0.0
  GetData(hamIsi, "MODBUS_PLC", 4x, 1, 1)
  gercekIsi = hamIsi / 10.0
  SetData(gercekIsi, "Local HMI", LW, 100, 1)
end macro_command

// 2. ESP32 -> Nextion UART Ekran Güncelleme
void nextionSayiYaz(const char* nesne, int deger) {
  Serial2.printf("%s.val=%d", nesne, deger);
  Serial2.write(0xFF); Serial2.write(0xFF); Serial2.write(0xFF); // Zorunlu 3x 0xFF!
}`,
    pitfalls: [
      "Nextion UART komutlarında sondaki üç adet 0xFF baytından biri eksik giderse ekran komutu işleme almaz.",
      "Weintek panellerde PLC ile Baud Rate, Parity (Even/None) ve Stop Bit ayarlarının birebir aynı olması zorunludur."
    ]
  },
  {
    id: "arduino",
    num: "11",
    group: "Yazılım & Geliştirme",
    title: "Arduino IDE, ESP32 Core 3.x ve Kart Yöneticisi Kurulumu",
    shortDesc: "Sıfırdan hatasız ESP32 ve ESP8266 geliştirme ortamı kurulumu, güncel Core 3.x API değişiklikleri ve yükleme hatalarının çözümü.",
    metric: "ESP32 Core 3.x • analogWrite",
    whatIsIt: "Arduino IDE 2.x, hem ESP32 hem ESP8266 kartlarını C++ diliyle hızlıca programlamak için en yaygın ortamdır. Ancak eski internetteki rehberlerin çoğu artık kaldırılmış eski JSON linklerini ve ESP32 Core 2.x fonksiyonlarını (ledcSetup gibi) gösterir. Güncel Espressif 3.x çekirdeğiyle tam uyumlu kurulum yaparak derleme hatalarını baştan önleyebilirsiniz.",
    howItWorks: [
      "1. Board Manager URL Ekleme: File → Preferences → Additional Boards Manager URLs kısmına ESP32 ve ESP8266 resmi JSON adreslerini virgülle veya alt alta ekleyin.",
      "2. Paket Kurulumu: Tools → Board → Boards Manager üzerinden 'esp32 by Espressif Systems' ve 'esp8266 by ESP8266 Community' paketlerini kurun.",
      "3. USB-UART Sürücü Kontrolü: Kart bilgisayarda COM port olarak görünmüyorsa kart üzerindeki siyah kare çipe bakın (Silabs CP2102 veya dikdörtgen CH340) ve sürücüsünü yükleyin.",
      "4. Core 3.x PWM Yeniliği: Eski ledcSetup() ve ledcAttachPin() fonksiyonları Core 3.x'te kaldırıldı; artık doğrudan analogWrite(pin, 0..255) veya ledcAttach(pin, freq, bit) kullanılır."
    ],
    tableTitle: "Resmi Board Manager JSON URL Adresleri ve Kart Ayarları",
    tableHeaders: ["Platform", "Resmi Board Manager JSON URL", "Seçilecek Kart & Baud"],
    tableRows: [
      ["ESP32 (Güncel 3.x)", "https://espressif.github.io/arduino-esp32/package_esp32_index.json", "ESP32 Dev Module • 115200"],
      ["ESP8266 NodeMCU", "http://arduino.esp8266.com/stable/package_esp8266com_index.json", "NodeMCU 1.0 (ESP-12E) • 115200"]
    ],
    codeLang: "ESP32 Core 3.x Güncel PWM (analogWrite ve ledcAttach)",
    code: `// ESP32 Core 3.x'te ledcSetup() yerine artık standart analogWrite() doğrudan çalışır!
#define LED_PIN 26

void setup() {
  analogWriteFrequency(LED_PIN, 5000); // İsteğe bağlı: 5 kHz PWM frekansı
  analogWriteResolution(LED_PIN, 8);   // 8-bit çözünürlük (0 - 255)
}

void loop() {
  for (int parlaklik = 0; parlaklik <= 255; parlaklik += 5) {
    analogWrite(LED_PIN, parlaklik);
    delay(20);
  }
}`,
    pitfalls: [
      "'A fatal error occurred: Failed to connect to ESP32' hatası alıyorsanız yükleme aşamasında 'Connecting.....' yazısı çıkarken karttaki BOOT butonuna 2 saniye basılı tutun.",
      "Şarj kablosu (sadece güç taşıyan, veri damarı olmayan USB kablo) kullanılırsa kartın ışığı yanar ama bilgisayarda hiç COM port açılmaz!"
    ]
  },
  {
    id: "guvenlik",
    num: "12",
    group: "Donanım Güvenliği",
    title: "3.3V / 5V Lojik Güvenliği, Gerilim Bölücü ve Güç Kuralları",
    shortDesc: "ESP32 ve ESP8266 kartlarının yanmasını önleyen altın elektronik kuralları: direnç bölücü, ortak şase, ADC1 kuralı ve ters diyot.",
    metric: "Max 3.3V Lojik • Ortak GND",
    whatIsIt: "Arduino Uno 5V lojikle çalışırken ESP32 ve ESP8266 işlemcilerinin GPIO pinleri kesinlikle 3.3V lojik seviyesindedir (5V dayanıklı değildir!). 5V ile çalışan HC-SR04 ultrasonik sensörün ECHO ucu veya MQ gaz sensörünün 5V analog çıkışı doğrudan ESP pinine bağlanırsa çip zamanla bozulur. İki ucuz dirençle (1kΩ + 2kΩ) kurulan gerilim bölücü bu riski %100 ortadan kaldırır.",
    howItWorks: [
      "1. Gerilim Bölücü Formülü: Vout = Vin × R2 / (R1 + R2). Örneğin 5V sinyal, R1=1kΩ ve R2=2kΩ ile tam 3.33V güvenli seviyeye iner.",
      "2. Ortak Şase (Common GND) Kuralı: Motor, röle veya LED şerit harici 5V/12V adaptörden besleniyorsa adaptörün (-) ucu ile ESP'nin GND pini mutlaka birbirine bağlanmalıdır.",
      "3. ADC1 vs ADC2 Kuralı (ESP32): ESP32'de Wi-Fi aktifken ADC2 pinleri (GPIO 0, 2, 4, 12–15, 25–27) analogRead() okuyamaz! Analog sensörleri daima ADC1 pinlerine (GPIO 32, 33, 34, 35, 36, 39) bağlayın.",
      "4. Giriş-Sadece Pinler & Boot Pinleri: ESP32'de GPIO 34, 35, 36, 39 yalnızca GİRİŞTİR (çıkış ve dahili pull-up yoktur). GPIO 12 ise açılışta HIGH çekilirse flash voltajı bozulup kart açılmaz."
    ],
    tableTitle: "Kartı Koruyan 5 Kritik Donanım Kuralı Özeti",
    tableHeaders: ["Kural", "Yanlış Uygulama", "Doğru ve Güvenli Uygulama"],
    tableRows: [
      ["5V Sensör Çıkışı", "HC-SR04 ECHO → doğrudan ESP pinine", "ECHO → 1kΩ + 2kΩ bölücü (3.33V) → ESP"],
      ["Servo / Pompa / Matris", "ESP32 3V3 pininden motor besleme", "Harici 5V adaptör + ESP ile ortak GND"],
      ["Röle / Bobin / Solenoid", "Diyotsuz doğrudan bobin anahtarlama", "Bobine ters paralel 1N4007 geri dönüş diyotu"],
      ["Wi-Fi + Analog Okuma", "ESP32 GPIO 4 veya 25'te analogRead", "Daima ADC1 (GPIO 32, 33, 34, 35, 36, 39)"],
      ["DS18B20 / I2C Hattı", "Pull-up direnci olmadan uzun hat", "Veri hattı ile 3.3V arasına 4.7kΩ direnç"]
    ],
    codeLang: "ESP32 Güvenli ADC1 Gerilim Okuma (mV Hassasiyetli Kalibrasyon)",
    code: `#define SENSOR_ADC1_PIN 34 // Wi-Fi açıkken dahi sorunsuz çalışan ADC1 pini

void setup() {
  Serial.begin(115200);
  analogReadResolution(12); // 0 .. 4095
}

void loop() {
  // analogReadMilliVolts() ESP32 fabrika kalibrasyonunu kullanarak doğru mV döndürür!
  uint32_t mv = analogReadMilliVolts(SENSOR_ADC1_PIN);
  float volt = mv / 1000.0f;
  Serial.printf("Olculen Gerilim: %.3f V (%u mV)\\n", volt, mv);
  delay(500);
}`,
    pitfalls: [
      "Harici adaptör ve USB kablosu aynı anda bağlıyken 5V hatlarını diyotsuz çakıştırmayın; sadece GND'leri birleştirip yüksek akımlı yükleri harici 5V'tan besleyin.",
      "ESP8266 NodeMCU'da D8 (GPIO 15) açılışta HIGH çekilirse, D3 (GPIO 0) LOW çekilirse kart normal modda başlamaz."
    ],
    widget: "calcSuite"
  }
];
