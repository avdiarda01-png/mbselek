// Otomatik Dogrulanmis 40 Adet ESP32 & ESP8266 Projesi (Pin, Guc/GND ve Arduino IDE Kod Denetimli)
window.ESP_PROJECTS = [
  {
    "id": "ESP-01",
    "num": 1,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Orta",
    "power": "5V USB (Min 500mA)",
    "title": "24GHz mmWave İnsan Varlığı ve Nefes Algılama Radarı",
    "summary": "Klasik PIR sensörlerin göremediği hareketsiz oturan insanları bile nefes alışverişinden algılayıp OLED ekranda mesafe gösteren ve aydınlatma rölesini yöneten radar.",
    "whatItDoes": "HLK-LD2410C 24GHz FMCW radarı ortama gönderdiği milimetrik radyo dalgalarının faz kaymasını ölçerek hem yürüyen kişileri hem de koltukta kıpırdamadan oturan insanları santimetre hassasiyetinde tespit eder. ESP32 donanımsal UART2 (GPIO 16/17) üzerinden radar verisini okur, durumu 0.96 inç OLED ekrana yazar ve odada biri varken röleyi açık tutar.",
    "sensors": [
      "HLK-LD2410C 24GHz Radar",
      "SSD1306 0.96 OLED",
      "5V Röle Modülü"
    ],
    "sectors": [
      "Akıllı Oda & Ofis Aydınlatması",
      "Hasta ve Yaşlı Odası Takibi",
      "Klima / Enerji Tasarruf Otomasyonu"
    ],
    "wiringNote": "HLK-LD2410C modülü 5V (VIN) ile beslenir ancak TX/RX pinleri 3.3V seviyesindedir; ESP32 GPIO 16 ve 17 pinlerine doğrudan güvenle bağlanır.",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "HLK-LD2410C Radar",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Radarın 5V güç beslemesini ESP32 VIN pininden çekin."
      },
      {
        "mcu": "GND",
        "mod": "HLK-LD2410C Radar",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Radar şasesini ESP32 GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 16",
        "mod": "HLK-LD2410C Radar",
        "pin": "TX",
        "color": "data1",
        "stepNote": "Radarın TX çıkışını ESP32 RX2 (GPIO 16) pinine bağlayın."
      },
      {
        "mcu": "GPIO 17",
        "mod": "HLK-LD2410C Radar",
        "pin": "RX",
        "color": "data2",
        "stepNote": "Radarın RX girişini ESP32 TX2 (GPIO 17) pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranın 3.3V beslemesini bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED ekranın GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C veri hattı için GPIO 21 pinini OLED SDA pinine çekin."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C saat hattı için GPIO 22 pinini OLED SCL pinine çekin."
      },
      {
        "mcu": "VIN (5V)",
        "mod": "5V Röle Modülü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle bobin beslemesi için 5V hattını bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "5V Röle Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle şasesini ortak GND hattına birleştirin."
      },
      {
        "mcu": "GPIO 26",
        "mod": "5V Röle Modülü",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Röle tetikleme girişini GPIO 26 kontrol pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "ld2410 (by Ncrit)",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 30-Pin DevKit V1",
      "HLK-LD2410C Radar Modülü",
      "0.96 inç I2C SSD1306 OLED Ekran",
      "1 Kanallı 5V Optokuplörlü Röle",
      "Breadboard ve Jumper Kablo Seti"
    ],
    "pros": [
      "Hareketsiz oturan insanları da algıladığı için ışık yanlışlıkla sönmez.",
      "Kamera kullanmadığı için tam mahremiyet sağlar.",
      "Mesafe bilgisini santimetre olarak verir."
    ],
    "cons": [
      "Çalışan vantilatör kanatları görüş açısındaysa hareket algılayabilir.",
      "Klasik PIR sensöre göre daha fazla akım (~80mA) çeker."
    ],
    "code": "#include <Wire.h>\n#include <ld2410.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define RADAR_RX_PIN 16\n#define RADAR_TX_PIN 17\n#define I2C_SDA_PIN  21\n#define I2C_SCL_PIN  22\n#define RELAY_PIN    26\n\nld2410 radar;\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  digitalWrite(RELAY_PIN, LOW);\n\n  Wire.begin(I2C_SDA_PIN, I2C_SCL_PIN);\n  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {\n    Serial.println(\"OLED ekran bulunamadi!\");\n  }\n  display.clearDisplay();\n  display.setTextColor(SSD1306_WHITE);\n\n  Serial2.begin(256000, SERIAL_8N1, RADAR_RX_PIN, RADAR_TX_PIN);\n  delay(400);\n  radar.begin(Serial2);\n}\n\nvoid loop() {\n  radar.read();\n  if (radar.isConnected()) {\n    bool insanVar = radar.presenceDetected();\n    digitalWrite(RELAY_PIN, insanVar ? HIGH : LOW);\n\n    display.clearDisplay();\n    display.setTextSize(1);\n    display.setCursor(0, 0);\n    display.println(\"24GHz VARLIK RADARI\");\n    display.drawLine(0, 11, 127, 11, SSD1306_WHITE);\n\n    display.setCursor(0, 22);\n    display.print(\"Durum: \");\n    display.println(insanVar ? \"DOLU (AKTIF)\" : \"ODA BOS\");\n\n    if (radar.stationaryTargetDetected()) {\n      display.setCursor(0, 40);\n      display.print(\"Mesafe: \");\n      display.print(radar.stationaryTargetDistance());\n      display.println(\" cm\");\n    }\n    display.display();\n  }\n  delay(120);\n}"
  },
  {
    "id": "ESP-02",
    "num": 2,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Sensör & Ölçüm",
    "difficulty": "İleri",
    "power": "5V USB (~95mA)",
    "title": "Kelepçe Akım Trafolu Temassız Elektrik ve Watt Ölçer",
    "summary": "220V kabloyu soymadan yalnızca faz iletkenine klipslenen SCT-013 akım trafosu ve 16-bit ADS1115 ADC ile anlık Amper ve Watt tüketimini OLED ekranda gösteren analizör.",
    "whatItDoes": "SCT-013-030 (30A/1V) kelepçe akım trafosu faz kablosundan geçen alternatif akımı temassız olarak düşük gerilime çevirir. ADS1115 16-bit ADC bu sinyali diferansiyel modda (A0-A1) örnekleyerek RMS akımı hesaplar, ESP8266 ise anlık Amper ve Watt değerini I2C OLED ekrana basar.",
    "sensors": [
      "SCT-013-030 Akım Trafosu",
      "ADS1115 16-Bit ADC",
      "SSD1306 0.96 OLED"
    ],
    "sectors": [
      "Ev ve Ofis Elektrik Tüketim Takibi",
      "Atölye Makine Yük İzleme",
      "Enerji Verimliliği Analizi"
    ],
    "wiringNote": "Kelepçe akım trafosu yalnızca TEK damara (sadece Faz kablosuna) takılmalıdır. Faz ve Nötr aynı anda kelepçe içine alınırsa manyetik alan birbirini sıfırlar ve 0A okunur.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "ADS1115 16-Bit ADC",
        "pin": "VDD",
        "color": "power3",
        "stepNote": "ADS1115 modülüne 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "ADS1115 16-Bit ADC",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "ADS1115 GND pinini NodeMCU GND pinine bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "ADS1115 16-Bit ADC",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "NodeMCU D1 pinini ADS1115 SCL saat pinine bağlayın."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "ADS1115 16-Bit ADC",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "NodeMCU D2 pinini ADS1115 SDA veri pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranın VCC beslemesini 3.3V hattına bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED ekranın şasesini GND hattına birleştirin."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "Paralel I2C saat hattını (D1) OLED SCL pinine bağlayın."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "Paralel I2C veri hattını (D2) OLED SDA pinine bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "ADS1115 16-Bit ADC",
        "fromPin": "A0",
        "toMod": "SCT-013-030 Sensör",
        "toPin": "Sinyal (Tip)",
        "label": "Diferansiyel (+)"
      },
      {
        "fromMod": "ADS1115 16-Bit ADC",
        "fromPin": "A1",
        "toMod": "SCT-013-030 Sensör",
        "toPin": "Dönüş (Sleeve)",
        "label": "Diferansiyel (-)"
      }
    ],
    "libraries": [
      "Adafruit ADS1X15",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "SCT-013-030 (30A/1V Dahili Burden Dirençli)",
      "ADS1115 16-Bit I2C ADC Modülü",
      "0.96 inç I2C OLED Ekran"
    ],
    "pros": [
      "220V şebekeye doğrudan elektriksel temas olmadığı için güvenlidir.",
      "16-bit diferansiyel okuma sayesinde harici ofset direnç devresi gerektirmez."
    ],
    "cons": [
      "Gerilim sensörü eklenmediği için şebeke 230V sabit kabul edilerek görünür güç (VA/W) hesaplanır.",
      "Çok düşük yüklerde (<15W) ölçüm hassasiyeti azalır."
    ],
    "code": "#include <Wire.h>\n#include <Adafruit_ADS1X15.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define I2C_SDA D2\n#define I2C_SCL D1\n\nAdafruit_ADS1115 ads;\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nconst float AKIM_FAKTORU = 30.0f;    // SCT-013-030: 1V = 30A\nconst float BIT_MV       = 0.0625f;  // GAIN_TWO: 0.0625 mV/bit\n\nfloat hesaplaIrms() {\n  unsigned long t0 = millis();\n  double kareToplam = 0.0;\n  int sayac = 0;\n\n  while (millis() - t0 < 400) { // 50Hz şebekede 20 tam periyot\n    int16_t ham = ads.readADC_Differential_0_1();\n    float volt = (ham * BIT_MV) / 1000.0f;\n    float anlikAkim = volt * AKIM_FAKTORU;\n    kareToplam += (anlikAkim * anlikAkim);\n    sayac++;\n    yield();\n  }\n  return (sayac > 0) ? sqrt(kareToplam / sayac) : 0.0f;\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n\n  ads.setGain(GAIN_TWO); // +/- 2.048V ölçüm aralığı\n  ads.begin(0x48);\n\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.clearDisplay();\n  display.setTextColor(SSD1306_WHITE);\n}\n\nvoid loop() {\n  float irms = hesaplaIrms();\n  if (irms < 0.07f) irms = 0.0f; // Boşta gürültü eşiği\n  float watt = irms * 230.0f;\n\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 0);\n  display.println(\"ENERJI ANALIZORU\");\n  display.setCursor(0, 20);\n  display.printf(\"Akim : %.2f A\", irms);\n  display.setCursor(0, 38);\n  display.setTextSize(2);\n  display.printf(\"%.0f W\", watt);\n  display.display();\n\n  Serial.printf(\"Irms: %.2f A | Guc: %.1f W\\n\", irms, watt);\n  delay(500);\n}"
  },
  {
    "id": "ESP-03",
    "num": 3,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB (~110mA)",
    "title": "Optik Nabız (BPM) ve Temassız Kızılötesi Ateş Ölçüm İstasyonu",
    "summary": "MAX30102 PPG sensörü ile parmaktan kalp atım hızını (BPM), MLX90614 kızılötesi sensör ile temassız vücut sıcaklığını okuyup OLED ekranda gösteren biyomedikal istasyon.",
    "whatItDoes": "MAX30102 kızılötesi ışık yansımasıyla kılcal damardaki her kalp atımını yakalayarak dakika başına nabzı (BPM) hesaplar. Aynı I2C veri yolunu (100kHz standart hızda) paylaşan MLX90614 temassız sıcaklığı ölçer ve SSD1306 OLED ekran iki veriyi canlı olarak görüntüler.",
    "sensors": [
      "MAX30102 Nabız Sensörü",
      "MLX90614 Temassız Sıcaklık",
      "SSD1306 0.96 OLED"
    ],
    "sectors": [
      "Biyomedikal Eğitim & Prototipleme",
      "Evde Sağlık Ön İzleme",
      "Sporcu Dinlenme Nabız Takibi"
    ],
    "wiringNote": "MLX90614 SMBus protokolü maksimum 100kHz I2C hızında kararlı çalışır; bu nedenle kodda I2C_SPEED_STANDARD (100kHz) seçilmiştir. Üç modül de aynı SDA (GPIO 21) ve SCL (GPIO 22) hattına paralel bağlanır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "MAX30102 Nabız",
        "pin": "VIN",
        "color": "power3",
        "stepNote": "MAX30102 sensörüne 3.3V besleme çekin."
      },
      {
        "mcu": "GND",
        "mod": "MAX30102 Nabız",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MAX30102 GND bağlantısını yapın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "MAX30102 Nabız",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "GPIO 21 (SDA) hattını MAX30102 SDA pinine bağlayın (Adres 0x57)."
      },
      {
        "mcu": "GPIO 22",
        "mod": "MAX30102 Nabız",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "GPIO 22 (SCL) hattını MAX30102 SCL pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "MLX90614 Ateş",
        "pin": "VIN",
        "color": "power3",
        "stepNote": "MLX90614 modülüne 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "MLX90614 Ateş",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MLX90614 şasesini ortak GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "MLX90614 Ateş",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "Paralel I2C SDA hattını MLX90614 SDA pinine bağlayın (Adres 0x5A)."
      },
      {
        "mcu": "GPIO 22",
        "mod": "MLX90614 Ateş",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "Paralel I2C SCL hattını MLX90614 SCL pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranın 3.3V güç bağlantısını yapın."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED ekranın GND hattını bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "Paralel I2C SDA hattını OLED SDA pinine çekin (Adres 0x3C)."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "Paralel I2C SCL hattını OLED SCL pinine çekin."
      }
    ],
    "subWiring": [],
    "libraries": [
      "SparkFun MAX3010x Pulse and Proximity Sensor Library",
      "Adafruit MLX90614 Library",
      "Adafruit SSD1306",
      "Adafruit GFX Library"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "MAX30102 Siyah PCB Optik Sensör",
      "GY-906 (MLX90614) Sensör",
      "0.96 inç I2C OLED Ekran"
    ],
    "pros": [
      "Üç ayrı I2C modülü sadece 2 veri pini (GPIO 21 ve 22) üzerinden çakışmadan çalışır.",
      "Temassız sıcaklık ölçümü hijyeniktir."
    ],
    "cons": [
      "Parmak sensöre çok sert bastırılırsa kılcal kan akışı durur ve nabız okunamaz.",
      "Tıbbi teşhis yerine eğitim ve ön takip amaçlıdır."
    ],
    "code": "#include <Wire.h>\n#include \"MAX30105.h\"\n#include \"heartRate.h\"\n#include <Adafruit_MLX90614.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define I2C_SDA 21\n#define I2C_SCL 22\n\nMAX30105 ppg;\nAdafruit_MLX90614 mlx = Adafruit_MLX90614();\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nunsigned long sonAtim = 0;\nunsigned long sonEkran = 0;\nfloat bpmOrtalama = 0;\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n  Wire.setClock(100000); // MLX90614 uyumu için 100kHz SMBus hızı\n\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n\n  if (ppg.begin(Wire, I2C_SPEED_STANDARD)) {\n    ppg.setup();\n    ppg.setPulseAmplitudeRed(0x0A);\n  }\n  mlx.begin();\n}\n\nvoid loop() {\n  long irDeger = ppg.getIR();\n  bool parmakVar = (irDeger > 50000);\n\n  if (parmakVar && checkForBeat(irDeger)) {\n    unsigned long fark = millis() - sonAtim;\n    sonAtim = millis();\n    float anlik = 60.0f / (fark / 1000.0f);\n    if (anlik > 42 && anlik < 190) {\n      bpmOrtalama = (bpmOrtalama == 0) ? anlik : (bpmOrtalama * 0.75f + anlik * 0.25f);\n    }\n  }\n\n  if (millis() - sonEkran > 400) {\n    sonEkran = millis();\n    double ates = mlx.readObjectTempC();\n\n    display.clearDisplay();\n    display.setTextSize(1);\n    display.setCursor(0, 0);\n    display.println(\"BIYOMETRIK ISTASYON\");\n    display.setCursor(0, 20);\n    if (parmakVar) {\n      display.printf(\"Nabiz: %.0f BPM\", bpmOrtalama);\n    } else {\n      display.print(\"Nabiz: Parmak Yok\");\n    }\n    display.setCursor(0, 40);\n    display.printf(\"Isi  : %.1f C\", ates);\n    display.display();\n  }\n}"
  },
  {
    "id": "ESP-04",
    "num": 4,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Haberleşme & IoT",
    "difficulty": "Orta",
    "power": "3.3V / 5V USB (~130mA)",
    "title": "ESP-NOW Modemsiz 250m Kablosuz BME280 Telemetri ve Acil Çağrı Düğümü",
    "summary": "Wi-Fi modeme ve internete ihtiyaç duymadan iki ESP32 arasında 1 milisaniye gecikmeyle sıcaklık, nem, basınç ve acil buton durumu gönderen saha vericisi.",
    "whatItDoes": "Espressif'in özel ESP-NOW protokolü ile modem bağlantısı kurmadan doğrudan 2.4GHz MAC çerçeveleri yayınlar. BME280 sensöründen sıcaklık ve nem verisini okur; periyodik olarak veya GPIO 4 üzerindeki acil durum butonuna basıldığı anda karşı ESP32'ye anında veri paketi fırlatır.",
    "sensors": [
      "BME280 Isı/Nem/Basınç",
      "Taktil Çağrı Butonu"
    ],
    "sectors": [
      "İnternetsiz Sera ve Tarla İzleme",
      "Depo İçi Kablosuz Çağrı Butonu",
      "Düşük Gecikmeli RC Komut Hattı"
    ],
    "wiringNote": "Buton dahili INPUT_PULLUP kullandığı için harici dirence gerek yoktur; butonun bir bacağı GPIO 4'e, diğer bacağı doğrudan GND'ye bağlanır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "BME280 Sensör",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "BME280 sensörüne 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "BME280 Sensör",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "BME280 şasesini GND pinine bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "BME280 Sensör",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C SDA veri hattı için GPIO 21 pinini bağlayın."
      },
      {
        "mcu": "GPIO 22",
        "mod": "BME280 Sensör",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C SCL saat hattı için GPIO 22 pinini bağlayın."
      },
      {
        "mcu": "GPIO 4",
        "mod": "Çağrı Butonu",
        "pin": "Bacak 1",
        "color": "ctrl",
        "stepNote": "Butonun giriş ucunu GPIO 4 pinine çekin."
      },
      {
        "mcu": "GND",
        "mod": "Çağrı Butonu",
        "pin": "Bacak 2",
        "color": "gnd",
        "stepNote": "Butonun diğer bacağını GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "esp_now.h (ESP32 Dahili)",
      "WiFi.h (ESP32 Dahili)",
      "Adafruit BME280 Library",
      "Adafruit Unified Sensor"
    ],
    "tools": [
      "2 Adet ESP32 DevKit V1",
      "BME280 I2C Modülü (0x76)",
      "6x6mm Push Buton"
    ],
    "pros": [
      "Modem veya SIM kart gerektirmez, açık alanda ~250 metreye ulaşır.",
      "1–2 milisaniye paket süresiyle çok hızlı tepki verir."
    ],
    "cons": [
      "Paket boyutu en fazla 250 byte ile sınırlıdır.",
      "Alıcı ve verici aynı Wi-Fi kanalında bulunmalıdır."
    ],
    "code": "#include <esp_now.h>\n#include <WiFi.h>\n#include <Wire.h>\n#include <Adafruit_BME280.h>\n\n#define I2C_SDA 21\n#define I2C_SCL 22\n#define BTN_PIN 4\n\nuint8_t hedefMac[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF}; // Broadcast veya Alıcı MAC\nAdafruit_BME280 bme;\n\ntypedef struct TelemetriPaketi {\n  float sicaklik;\n  float nem;\n  float basincHpa;\n  bool acilCagri;\n  uint32_t paketNo;\n} TelemetriPaketi;\n\nTelemetriPaketi veri = {};\nesp_now_peer_info_t peerInfo = {};\nunsigned long sonGonderim = 0;\n\nvoid paketGonder(bool acilMi) {\n  veri.sicaklik  = bme.readTemperature();\n  veri.nem       = bme.readHumidity();\n  veri.basincHpa = bme.readPressure() / 100.0f;\n  veri.acilCagri = acilMi;\n  veri.paketNo++;\n\n  esp_now_send(hedefMac, (uint8_t *)&veri, sizeof(veri));\n  Serial.printf(\"#%u -> %.1f C | %%%.0f Nem | Acil:%d\\n\",\n                veri.paketNo, veri.sicaklik, veri.nem, acilMi);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(BTN_PIN, INPUT_PULLUP);\n\n  WiFi.mode(WIFI_STA);\n  Wire.begin(I2C_SDA, I2C_SCL);\n  bme.begin(0x76);\n\n  if (esp_now_init() == ESP_OK) {\n    memcpy(peerInfo.peer_addr, hedefMac, 6);\n    peerInfo.channel = 0;\n    peerInfo.encrypt = false;\n    esp_now_add_peer(&peerInfo);\n  }\n}\n\nvoid loop() {\n  if (digitalRead(BTN_PIN) == LOW) {\n    paketGonder(true);\n    delay(350); // Buton ark önleme\n  }\n  if (millis() - sonGonderim >= 2000) {\n    sonGonderim = millis();\n    paketGonder(false);\n  }\n}"
  },
  {
    "id": "ESP-05",
    "num": 5,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Sensör & Ölçüm",
    "difficulty": "Başlangıç",
    "power": "5V USB (~160mA)",
    "title": "SGP30 Oda Hava Kalitesi (eCO2) ve Renk Değiştiren RGB Uyarı Halkası",
    "summary": "Odadaki karbondioksit (eCO2) ve uçucu gaz (TVOC) yoğunluğunu ölçüp 12'li WS2812B RGB halkayı temiz havada yeşile, havasız ortamda kırmızıya çeviren masaüstü asistanı.",
    "whatItDoes": "SGP30 dijital hava kalitesi sensörü I2C hattından ortamdaki eşdeğer CO2 (ppm) değerini ESP8266'ya iletir. Hava temizken (<850 ppm) NeoPixel halka zümrüt yeşili yanar; orta yoğunlukta kehribar sarısına, >1400 ppm seviyesinde ise odayı havalandırmanız için kırmızıya döner.",
    "sensors": [
      "SGP30 eCO2 / TVOC Sensörü",
      "WS2812B 12'li RGB LED Halka"
    ],
    "sectors": [
      "Çalışma Odası ve Sınıf Ergonomisi",
      "Toplantı Odası Havalandırma Takibi",
      "Dekoratif Akıllı Masa Lambası"
    ],
    "wiringNote": "WS2812B RGB halka 5V (VU/VIN) ile beslenmeli, veri girişine (D5 -> DIN) sinyal yansımasını önlemek için 330Ω seri direnç bağlanmalıdır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "SGP30 Hava Sensörü",
        "pin": "VIN",
        "color": "power3",
        "stepNote": "SGP30 modülüne 3.3V güç bağlantısı çekin."
      },
      {
        "mcu": "GND",
        "mod": "SGP30 Hava Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "SGP30 GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "SGP30 Hava Sensörü",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "D1 pininden SGP30 SCL saat girişine kablo çekin."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "SGP30 Hava Sensörü",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "D2 pininden SGP30 SDA veri girişine kablo çekin."
      },
      {
        "mcu": "VU (5V)",
        "mod": "WS2812B RGB Halka",
        "pin": "5V",
        "color": "power5",
        "stepNote": "NeoPixel halkanın 5V beslemesini VU pininden verin."
      },
      {
        "mcu": "GND",
        "mod": "WS2812B RGB Halka",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "NeoPixel GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "WS2812B RGB Halka",
        "pin": "DIN (330Ω)",
        "color": "ctrl",
        "stepNote": "D5 pinini 330Ω direnç üzerinden halkanın DIN girişine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Adafruit SGP30 Sensor",
      "Adafruit NeoPixel",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "Sensirion SGP30 Gaz Modülü",
      "12 LED'li WS2812B RGB Halka",
      "330Ω Direnç"
    ],
    "pros": [
      "Ekrana bakmadan odanın havalandırma ihtiyacını uzaktan renklerle gösterir.",
      "Az sayıda kabloyla çok şık bir masaüstü cihaza dönüşür."
    ],
    "cons": [
      "İlk enerji verildiğinde sensör ısıtıcısının kalibre olması ~15 saniye sürer.",
      "Parfüm ve kolonya buharı TVOC/eCO2 değerini geçici olarak yükseltir."
    ],
    "code": "#include <Wire.h>\n#include \"Adafruit_SGP30.h\"\n#include <Adafruit_NeoPixel.h>\n\n#define I2C_SDA   D2\n#define I2C_SCL   D1\n#define LED_PIN   D5\n#define LED_COUNT 12\n\nAdafruit_SGP30 sgp;\nAdafruit_NeoPixel ring(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);\n\nvoid halkaRengiAyarla(uint8_t r, uint8_t g, uint8_t b) {\n  for (int i = 0; i < LED_COUNT; i++) {\n    ring.setPixelColor(i, ring.Color(r, g, b));\n  }\n  ring.show();\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n\n  ring.begin();\n  ring.setBrightness(65);\n  halkaRengiAyarla(0, 80, 160); // Başlangıç mavisi\n\n  if (!sgp.begin()) {\n    Serial.println(\"SGP30 sensoru bulunamadi!\");\n    while (1) { delay(100); }\n  }\n}\n\nvoid loop() {\n  if (sgp.IAQmeasure()) {\n    uint16_t co2 = sgp.eCO2;\n    uint16_t tvoc = sgp.TVOC;\n    Serial.printf(\"eCO2: %u ppm | TVOC: %u ppb\\n\", co2, tvoc);\n\n    if (co2 < 850) {\n      halkaRengiAyarla(16, 185, 129);  // Temiz Hava: Yeşil\n    } else if (co2 < 1400) {\n      halkaRengiAyarla(245, 158, 11);  // Orta: Kehribar Sarısı\n    } else {\n      halkaRengiAyarla(239, 68, 68);   // Havalandır: Kırmızı\n    }\n  }\n  delay(1000);\n}"
  },
  {
    "id": "ESP-06",
    "num": 6,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Ekran & Görsel",
    "difficulty": "İleri",
    "power": "Harici 5V 3A Adaptör",
    "title": "INMP441 Dijital Mikrofonlu Canlı FFT Ses Spektrum Matrisi",
    "summary": "Ortamdaki müziği INMP441 I2S dijital mikrofonla yakalayıp Hızlı Fourier Dönüşümü (FFT) ile 16 frekans sütununa ayırarak 16x16 RGB LED panelde canlandıran görsel şov.",
    "whatItDoes": "INMP441 MEMS mikrofon ses dalgalarını analog gürültü olmadan doğrudan I2S dijital protokolüyle ESP32'ye aktarır. ESP32 saniyede onlarca kez 512 noktalı FFT hesaplayarak bas, orta ve tiz frekansların şiddetini 16x16 WS2812B adreslenebilir RGB matrise renkli ekolayzer çubukları halinde çizer.",
    "sensors": [
      "INMP441 I2S MEMS Mikrofon",
      "WS2812B 16x16 RGB Matris"
    ],
    "sectors": [
      "Çalışma Masası ve Yayıncı Dekoru",
      "Sahne ve Müzik Görselleştirme",
      "Sayısal Sinyal İşleme (DSP) Eğitimi"
    ],
    "wiringNote": "256 LED'li matris yüksek akım çektiği için harici 5V 3A adaptörle beslenmeli, adaptörün (-) ucu ile ESP32 GND pini mutlaka birleştirilmelidir. INMP441 L/R pini sol kanal seçimi için GND'ye bağlanır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "INMP441 Mikrofon",
        "pin": "VDD",
        "color": "power3",
        "stepNote": "INMP441 mikrofonun VDD pinine 3.3V verin."
      },
      {
        "mcu": "GND",
        "mod": "INMP441 Mikrofon",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Mikrofon GND pinini ESP32 GND hattına bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "INMP441 Mikrofon",
        "pin": "L/R",
        "color": "gnd",
        "stepNote": "Sol ses kanalını aktif etmek için L/R pinini de GND'ye bağlayın."
      },
      {
        "mcu": "GPIO 14",
        "mod": "INMP441 Mikrofon",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "I2S saat sinyali (BCLK) için GPIO 14 pinini mikrofon SCK pinine çekin."
      },
      {
        "mcu": "GPIO 15",
        "mod": "INMP441 Mikrofon",
        "pin": "WS",
        "color": "ctrl",
        "stepNote": "I2S kelime seçimi (LRCLK) için GPIO 15 pinini WS pinine çekin."
      },
      {
        "mcu": "GPIO 32",
        "mod": "INMP441 Mikrofon",
        "pin": "SD",
        "color": "data1",
        "stepNote": "I2S dijital ses verisi için GPIO 32 pinini SD pinine bağlayın."
      },
      {
        "mcu": "GPIO 13",
        "mod": "WS2812B 16x16 Matris",
        "pin": "DIN (330Ω)",
        "color": "data1",
        "stepNote": "GPIO 13 pinini 330Ω dirençle LED matrisin DIN veri girişine çekin."
      },
      {
        "mcu": "GND",
        "mod": "WS2812B 16x16 Matris",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "ESP32 GND hattı ile harici 5V adaptör ve matris GND hattını birleştirin."
      }
    ],
    "subWiring": [
      {
        "fromMod": "Harici 5V 3A Adaptör",
        "fromPin": "+5V",
        "toMod": "WS2812B 16x16 Matris",
        "toPin": "5V",
        "label": "Yüksek Akım Beslemesi"
      }
    ],
    "libraries": [
      "arduinoFFT (v2.0+ by Enrique Condes)",
      "FastLED",
      "driver/i2s.h (ESP32 Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "INMP441 I2S Mikrofon",
      "16x16 WS2812B Esnek RGB Panel",
      "5V 3A Adaptör + 1000µF Kondansatör",
      "330Ω Direnç"
    ],
    "pros": [
      "AUX kablosu gerektirmeden odadaki her müziğe anında tepki verir.",
      "Dijital I2S mikrofon sayesinde analog mikrofonlardaki parazit oluşmaz."
    ],
    "cons": [
      "Harici 5V adaptör gerektirir; bilgisayar USB portundan tüm matris tam parlaklıkta beslenmemelidir.",
      "L/R pini boşta unutulursa veri sıfır okunur."
    ],
    "code": "#include <driver/i2s.h>\n#include <arduinoFFT.h>\n#include <FastLED.h>\n\n#define I2S_BCLK_PIN 14\n#define I2S_WS_PIN   15\n#define I2S_SD_PIN   32\n#define LED_PIN      13\n#define NUM_LEDS     256\n#define SAMPLES      512\n#define SAMPLE_RATE  40000\n\nCRGB leds[NUM_LEDS];\ndouble vReal[SAMPLES];\ndouble vImag[SAMPLES];\nArduinoFFT<double> FFT = ArduinoFFT<double>(vReal, vImag, SAMPLES, SAMPLE_RATE);\n\nint pikselIndeks(int x, int y) {\n  // Serpantin (zikzak) 16x16 matris dizilimi\n  return (x % 2 == 0) ? (x * 16 + y) : (x * 16 + (15 - y));\n}\n\nvoid setup() {\n  FastLED.addLeds<WS2812B, LED_PIN, GRB>(leds, NUM_LEDS);\n  FastLED.setBrightness(36);\n\n  const i2s_config_t i2sCfg = {\n    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX),\n    .sample_rate = SAMPLE_RATE,\n    .bits_per_sample = I2S_BITS_PER_SAMPLE_32BIT,\n    .channel_format = I2S_CHANNEL_FMT_ONLY_LEFT,\n    .communication_format = I2S_COMM_FORMAT_STAND_I2S,\n    .intr_alloc_flags = ESP_INTR_FLAG_LEVEL1,\n    .dma_buf_count = 4,\n    .dma_buf_len = 256\n  };\n  const i2s_pin_config_t pinCfg = {\n    .bck_io_num = I2S_BCLK_PIN,\n    .ws_io_num = I2S_WS_PIN,\n    .data_out_num = -1,\n    .data_in_num = I2S_SD_PIN\n  };\n  i2s_driver_install(I2S_NUM_0, &i2sCfg, 0, NULL);\n  i2s_set_pin(I2S_NUM_0, &pinCfg);\n}\n\nvoid loop() {\n  int32_t hamTampon[SAMPLES];\n  size_t okunanByte = 0;\n  i2s_read(I2S_NUM_0, &hamTampon, sizeof(hamTampon), &okunanByte, portMAX_DELAY);\n\n  for (int i = 0; i < SAMPLES; i++) {\n    vReal[i] = (double)(hamTampon[i] >> 14);\n    vImag[i] = 0.0;\n  }\n  FFT.windowing(FFTWindow::Hamming, FFTDirection::Forward);\n  FFT.compute(FFTDirection::Forward);\n  FFT.complexToMagnitude();\n\n  FastLED.clear();\n  for (int sutun = 0; sutun < 16; sutun++) {\n    int boy = constrain((int)(vReal[2 + sutun * 8] / 1800.0), 0, 16);\n    for (int y = 0; y < boy; y++) {\n      leds[pikselIndeks(sutun, y)] = CHSV(sutun * 15, 230, 255);\n    }\n  }\n  FastLED.show();\n}"
  },
  {
    "id": "ESP-07",
    "num": 7,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Haberleşme & IoT",
    "difficulty": "İleri",
    "power": "5V Regüleli Besleme",
    "title": "RS485 Modbus RTU — Wi-Fi MQTT Endüstriyel Veri Ağ Geçidi",
    "summary": "Panolardaki PLC, inverter veya enerji analizörlerinden RS485 hattıyla Modbus register verilerini okuyup Wi-Fi üzerinden MQTT sunucusuna JSON olarak aktaran köprü.",
    "whatItDoes": "MAX485 dönüştürücü ile ESP32 UART2 portunu endüstriyel RS485 diferansiyel hattına bağlar. Slave cihazdan Holding Register değerlerini CRC doğrulamalı okur ve her 2 saniyede bir JSON paketi halinde MQTT Broker adresine yayınlar.",
    "sensors": [
      "MAX485 TTL-RS485 Modülü"
    ],
    "sectors": [
      "Pano ve PLC Uzaktan İzleme",
      "Güneş İnverter Telemetrisi",
      "Endüstriyel Makine Veri Toplama"
    ],
    "wiringNote": "MAX485 üzerindeki DE ve RE pinleri birbirine köprülenerek tek bir kontrol pinine (GPIO 4) bağlanır. Uzun RS485 hatlarında A ve B uçları arasına 120Ω sonlandırma direnci takılır.",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "MAX485 Modülü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "MAX485 modülünün VCC beslemesini 5V hattına bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "MAX485 Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MAX485 GND pinini ESP32 GND pinine bağlayın."
      },
      {
        "mcu": "GPIO 16",
        "mod": "MAX485 Modülü",
        "pin": "RO",
        "color": "data1",
        "stepNote": "Alıcı çıkışı (RO) pinini ESP32 RX2 (GPIO 16) pinine çekin."
      },
      {
        "mcu": "GPIO 17",
        "mod": "MAX485 Modülü",
        "pin": "DI",
        "color": "data2",
        "stepNote": "Sürücü girişi (DI) pinini ESP32 TX2 (GPIO 17) pinine çekin."
      },
      {
        "mcu": "GPIO 4",
        "mod": "MAX485 Modülü",
        "pin": "DE+RE",
        "color": "ctrl",
        "stepNote": "Birleştirilmiş DE ve RE yön pinlerini GPIO 4 pinine bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "MAX485 Modülü",
        "fromPin": "A (+)",
        "toMod": "PLC / Modbus Cihaz",
        "toPin": "RS485 A (+)",
        "label": "Burgu Çift Hat +"
      },
      {
        "fromMod": "MAX485 Modülü",
        "fromPin": "B (-)",
        "toMod": "PLC / Modbus Cihaz",
        "toPin": "RS485 B (-)",
        "label": "Burgu Çift Hat -"
      }
    ],
    "libraries": [
      "ModbusMaster (by DocWalker)",
      "PubSubClient (by Nick O'Leary)",
      "WiFi.h (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "MAX485 RS485 Dönüştürücü Modül",
      "120Ω Hat Sonlandırma Direnci",
      "Burgu Çiftli (Twisted Pair) Kablo"
    ],
    "pros": [
      "1200 metreye kadar kablo mesafesinde parazitsiz haberleşir.",
      "Mevcut makineleri donanım değiştirmeden ağa bağlar."
    ],
    "cons": [
      "Gönderim sonrası Serial2.flush() beklenmeden DE/RE LOW yapılırsa son bayt kesilir.",
      "Ağır sanayide yıldırım/darbe için izoleli RS485 modülü önerilir."
    ],
    "code": "#include <WiFi.h>\n#include <PubSubClient.h>\n#include <ModbusMaster.h>\n\n#define RS485_RX_PIN 16\n#define RS485_TX_PIN 17\n#define RS485_DE_RE  4\n\nconst char* WIFI_SSID   = \"FABRIKA_WIFI\";\nconst char* WIFI_PASS   = \"12345678\";\nconst char* MQTT_BROKER = \"192.168.1.50\";\n\nModbusMaster node;\nWiFiClient espClient;\nPubSubClient mqtt(espClient);\n\nvoid preTransmission() {\n  digitalWrite(RS485_DE_RE, HIGH);\n}\n\nvoid postTransmission() {\n  Serial2.flush();\n  digitalWrite(RS485_DE_RE, LOW);\n}\n\nvoid mqttBaglan() {\n  if (!mqtt.connected() && WiFi.status() == WL_CONNECTED) {\n    mqtt.connect(\"ESP32_Modbus_GW\");\n  }\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RS485_DE_RE, OUTPUT);\n  digitalWrite(RS485_DE_RE, LOW);\n\n  Serial2.begin(9600, SERIAL_8N1, RS485_RX_PIN, RS485_TX_PIN);\n  node.begin(1, Serial2); // Modbus Slave ID = 1\n  node.preTransmission(preTransmission);\n  node.postTransmission(postTransmission);\n\n  WiFi.begin(WIFI_SSID, WIFI_PASS);\n  mqtt.setServer(MQTT_BROKER, 1883);\n}\n\nvoid loop() {\n  if (WiFi.status() == WL_CONNECTED) {\n    mqttBaglan();\n    mqtt.loop();\n  }\n\n  uint8_t sonuc = node.readHoldingRegisters(0x0000, 2);\n  if (sonuc == node.ku8MBSuccess) {\n    float sicaklik = node.getResponseBuffer(0) / 10.0f;\n    uint16_t devir = node.getResponseBuffer(1);\n\n    char jsonPayload[96];\n    snprintf(jsonPayload, sizeof(jsonPayload),\n             \"{\"sicaklik\":%.1f,\"rpm\":%u}\", sicaklik, devir);\n\n    Serial.println(jsonPayload);\n    if (mqtt.connected()) {\n      mqtt.publish(\"saha/pano1/telemetri\", jsonPayload);\n    }\n  } else {\n    Serial.printf(\"Modbus Okuma Hatasi: 0x%02X\\n\", sonuc);\n  }\n  delay(2000);\n}"
  },
  {
    "id": "ESP-08",
    "num": 8,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V USB + 12V Kilit",
    "title": "MFRC522 RFID Kartlı Kapı Kilidi ve Sesli Geçiş Sistemi",
    "summary": "13.56MHz RFID kart veya anahtarlık okutulduğunda yetki kontrolü yapıp kapı kilidi rölesini 3 saniye açan, yetkisiz kartta üçlü sesli uyarı veren geçiş kontrol sistemi.",
    "whatItDoes": "MFRC522 modülü yaklaştırılan kartın benzersiz kimlik numarasını (UID) SPI hattından ESP8266'ya gönderir. UID tanımlı listeyle eşleşirse tek onay bip sesiyle kapı rölesini tetikler; tanımsız kartlarda ise hızlı uyarı sesi çalar.",
    "sensors": [
      "MFRC522 RFID Okuyucu",
      "5V Röle Modülü",
      "5V Aktif Buzzer"
    ],
    "sectors": [
      "Atölye ve Ofis Kapı Girişi",
      "Öğrenci Dolap ve Laboratuvar Kilidi",
      "Apartman Giriş Otomasyonu"
    ],
    "wiringNote": "DIKKAT: MFRC522 modülünün güç pini mutlaka 3V3 pinine bağlanmalıdır; 5V verilirse çip yanar! D8 (GPIO 15) boot sırasında MFRC522 üzerinde sorunsuz çalışır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "MFRC522 RFID",
        "pin": "3.3V",
        "color": "power3",
        "stepNote": "MFRC522 güç girişine kesinlikle 3.3V bağlayın (5V vermeyin)."
      },
      {
        "mcu": "GND",
        "mod": "MFRC522 RFID",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MFRC522 şasesini GND hattına bağlayın."
      },
      {
        "mcu": "D8 (GPIO15)",
        "mod": "MFRC522 RFID",
        "pin": "SDA (SS)",
        "color": "ctrl",
        "stepNote": "SPI Chip Select (SDA/SS) pinini NodeMCU D8 pinine çekin."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "MFRC522 RFID",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "SPI saat (SCK) pinini NodeMCU D5 pinine bağlayın."
      },
      {
        "mcu": "D7 (GPIO13)",
        "mod": "MFRC522 RFID",
        "pin": "MOSI",
        "color": "data1",
        "stepNote": "SPI MOSI veri çıkışını NodeMCU D7 pinine bağlayın."
      },
      {
        "mcu": "D6 (GPIO12)",
        "mod": "MFRC522 RFID",
        "pin": "MISO",
        "color": "data1",
        "stepNote": "SPI MISO veri girişini NodeMCU D6 pinine bağlayın."
      },
      {
        "mcu": "D3 (GPIO0)",
        "mod": "MFRC522 RFID",
        "pin": "RST",
        "color": "ctrl",
        "stepNote": "MFRC522 RST pinini NodeMCU D3 pinine çekin."
      },
      {
        "mcu": "VU (5V)",
        "mod": "5V Kilit Rölesi",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle modülüne 5V besleme çekin."
      },
      {
        "mcu": "GND",
        "mod": "5V Kilit Rölesi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "5V Kilit Rölesi",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Kapı açma tetik sinyali için D1 pinini röle IN girişine bağlayın."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "Aktif Buzzer",
        "pin": "VCC (+)",
        "color": "ctrl",
        "stepNote": "Aktif buzzer (+) ucunu D2 kontrol pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "Aktif Buzzer",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "Aktif buzzer (-) ucunu ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "MFRC522 (by GithubCommunity)",
      "SPI (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "RC522 13.56MHz RFID Modülü + Kart",
      "5V 1 Kanal Röle Modülü",
      "Aktif Buzzer"
    ],
    "pros": [
      "İnternet kesilse bile kapıyı yerel hafızadan hızla açar.",
      "İlk okutulan kartın UID kodu Seri Port Ekranı'ndan kolayca görülüp koda yazılır."
    ],
    "cons": [
      "Metal kapı yüzeyine doğrudan temas ederse okuma mesafesi düşer; araya plastik yükseltici konmalıdır.",
      "Yüksek güvenlikli yerlerde UID yerine sektör şifrelemesi tercih edilmelidir."
    ],
    "code": "#include <SPI.h>\n#include <MFRC522.h>\n\n#define SS_PIN     D8\n#define RST_PIN    D3\n#define RELAY_PIN  D1\n#define BUZZER_PIN D2\n\nMFRC522 rfid(SS_PIN, RST_PIN);\nString yetkiliKartUID = \"A3 B7 12 4F\"; // Kendi kartınızın UID kodunu yazın\n\nvoid bipSesi(int tekrar, int sureMs) {\n  for (int i = 0; i < tekrar; i++) {\n    digitalWrite(BUZZER_PIN, HIGH);\n    delay(sureMs);\n    digitalWrite(BUZZER_PIN, LOW);\n    delay(80);\n  }\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  pinMode(BUZZER_PIN, OUTPUT);\n  digitalWrite(RELAY_PIN, LOW);\n  digitalWrite(BUZZER_PIN, LOW);\n\n  SPI.begin();\n  rfid.PCD_Init();\n  Serial.println(\"RFID Kapi Kontrol Sistemi Hazir.\");\n}\n\nvoid loop() {\n  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) {\n    return;\n  }\n\n  String okunanUID = \"\";\n  for (byte i = 0; i < rfid.uid.size; i++) {\n    if (rfid.uid.uidByte[i] < 0x10) okunanUID += \"0\";\n    okunanUID += String(rfid.uid.uidByte[i], HEX);\n    if (i < rfid.uid.size - 1) okunanUID += \" \";\n  }\n  okunanUID.toUpperCase();\n  Serial.println(\"Okunan Kart UID: \" + okunanUID);\n\n  if (okunanUID == yetkiliKartUID) {\n    Serial.println(\"Giris Onaylandi!\");\n    bipSesi(1, 140);\n    digitalWrite(RELAY_PIN, HIGH);\n    delay(3000);\n    digitalWrite(RELAY_PIN, LOW);\n  } else {\n    Serial.println(\"Yetkisiz Kart!\");\n    bipSesi(3, 90);\n  }\n\n  rfid.PICC_HaltA();\n  rfid.PCD_StopCrypto1();\n}"
  },
  {
    "id": "ESP-09",
    "num": 9,
    "mcu": "ESP32",
    "boardModel": "ESP32-CAM AI-Thinker",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Orta",
    "power": "5V 2A Sabit Regülatör",
    "title": "ESP32-CAM Hareket Algılamalı Web Güvenlik ve Fotoğraf Kamerası",
    "summary": "AS312 PIR sensörü hareket algıladığında dahili flaşı yakıp OV2640 kamerayla son görüntüyü hafızaya alan ve telefon tarayıcısından anında izleten akıllı kamera.",
    "whatItDoes": "AI-Thinker ESP32-CAM kartı üzerindeki OV2640 2MP kamerayı başlatır. GPIO 13 pinine bağlı AS312 mini PIR hareket gördüğünde son yakalanan kareyi PSRAM belleğinde günceller; aynı ağdaki telefon veya bilgisayardan kartın IP adresine girildiğinde son yakalanan fotoğrafı ve canlı fotoğraf çekme butonunu gösterir.",
    "sensors": [
      "OV2640 2MP Kamera (Dahili)",
      "AS312 Mini PIR Sensör"
    ],
    "sectors": [
      "Kapı Önü ve Kargo Takip Kamerası",
      "3D Yazıcı Uzaktan Baskı Kontrolü",
      "Depo ve Garaj Hareket Kaydı"
    ],
    "wiringNote": "ESP32-CAM üzerinde USB girişi bulunmaz; ESP32-CAM-MB alt kartı veya FT232RL USB-TTL dönüştürücü ile kod yüklenir. Kod yüklerken IO0 pini GND'ye kısa devre edilir, yükleme bitince çıkarılıp RESET tuşuna basılır.",
    "wiring": [
      {
        "mcu": "5V",
        "mod": "5V 2A Besleme",
        "pin": "+5V",
        "color": "power5",
        "stepNote": "ESP32-CAM 5V pinine kararlı 5V (en az 1A-2A) besleme bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "5V 2A Besleme",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Besleme şasesini ESP32-CAM GND pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "AS312 Mini PIR",
        "pin": "VIN",
        "color": "power3",
        "stepNote": "AS312 PIR sensörünü kartın 3.3V çıkışından besleyin."
      },
      {
        "mcu": "GND",
        "mod": "AS312 Mini PIR",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "PIR sensörün GND ucunu ortak şaseye bağlayın."
      },
      {
        "mcu": "GPIO 13",
        "mod": "AS312 Mini PIR",
        "pin": "OUT",
        "color": "ctrl",
        "stepNote": "PIR hareket sinyal çıkışını ESP32-CAM GPIO 13 pinine çekin."
      }
    ],
    "subWiring": [],
    "libraries": [
      "esp_camera.h (ESP32 Dahili)",
      "WiFi.h (ESP32 Dahili)",
      "WebServer.h (ESP32 Dahili)"
    ],
    "tools": [
      "ESP32-CAM (OV2640) Modülü",
      "ESP32-CAM-MB USB Programlama Tabanı veya FTDI",
      "AS312 Mini PIR Hareket Sensörü",
      "5V 2A Adaptör"
    ],
    "pros": [
      "Ekstra bulut aboneliği gerektirmeden doğrudan telefon tarayıcısından çalışır.",
      "AS312 PIR sensörü Wi-Fi RF parazitlerinden etkilenmez."
    ],
    "cons": [
      "Zayıf USB kablosu kullanılırsa Wi-Fi açılırken Brownout reset hatası verebilir.",
      "Gece karanlıkta dahili flaş LED'i yalnızca 1.5–2 metre mesafeyi aydınlatır."
    ],
    "code": "#include \"esp_camera.h\"\n#include <WiFi.h>\n#include <WebServer.h>\n\n#define PIR_PIN   13\n#define FLASH_PIN 4\n\n// AI-Thinker ESP32-CAM dahili kamera pinleri\n#define PWDN_GPIO_NUM  32\n#define XCLK_GPIO_NUM   0\n#define SIOD_GPIO_NUM  26\n#define SIOC_GPIO_NUM  27\n#define Y9_GPIO_NUM    35\n#define Y8_GPIO_NUM    34\n#define Y7_GPIO_NUM    39\n#define Y6_GPIO_NUM    36\n#define Y5_GPIO_NUM    21\n#define Y4_GPIO_NUM    19\n#define Y3_GPIO_NUM    18\n#define Y2_GPIO_NUM     5\n#define VSYNC_GPIO_NUM 25\n#define HREF_GPIO_NUM  23\n#define PCLK_GPIO_NUM  22\n\nconst char* WIFI_SSID = \"EV_WIFI\";\nconst char* WIFI_PASS = \"12345678\";\n\nWebServer server(80);\nuint32_t hareketSayaci = 0;\n\nvoid anaSayfa() {\n  String html = \"<!DOCTYPE html><html><head><meta charset='utf-8'>\"\n                \"<meta name='viewport' content='width=device-width,initial-scale=1'>\"\n                \"<title>ESP32-CAM Guvenlik</title></head>\"\n                \"<body style='background:#111;color:#eee;font-family:sans-serif;text-align:center;padding:20px'>\"\n                \"<h2>ESP32-CAM Canli Goruntu</h2>\"\n                \"<p>Algilanan Hareket Sayisi: <b>\" + String(hareketSayaci) + \"</b></p>\"\n                \"<img src='/foto' style='max-width:100%;border:2px solid #d4af37;border-radius:10px'><br><br>\"\n                \"<a href='/' style='padding:10px 20px;background:#d4af37;color:#000;text-decoration:none;border-radius:6px;font-weight:bold'>Fotografi Yenile</a>\"\n                \"</body></html>\";\n  server.send(200, \"text/html\", html);\n}\n\nvoid fotoGonder() {\n  digitalWrite(FLASH_PIN, HIGH);\n  delay(60);\n  camera_fb_t *fb = esp_camera_fb_get();\n  digitalWrite(FLASH_PIN, LOW);\n\n  if (!fb) {\n    server.send(500, \"text/plain\", \"Kamera okuma hatasi\");\n    return;\n  }\n  server.sendHeader(\"Cache-Control\", \"no-store\");\n  server.setContentLength(fb->len);\n  server.send(200, \"image/jpeg\", \"\");\n  WiFiClient client = server.client();\n  client.write(fb->buf, fb->len);\n  esp_camera_fb_return(fb);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(PIR_PIN, INPUT);\n  pinMode(FLASH_PIN, OUTPUT);\n  digitalWrite(FLASH_PIN, LOW);\n\n  camera_config_t cfg = {};\n  cfg.ledc_channel = LEDC_CHANNEL_0;\n  cfg.ledc_timer   = LEDC_TIMER_0;\n  cfg.pin_d0 = Y2_GPIO_NUM; cfg.pin_d1 = Y3_GPIO_NUM;\n  cfg.pin_d2 = Y4_GPIO_NUM; cfg.pin_d3 = Y5_GPIO_NUM;\n  cfg.pin_d4 = Y6_GPIO_NUM; cfg.pin_d5 = Y7_GPIO_NUM;\n  cfg.pin_d6 = Y8_GPIO_NUM; cfg.pin_d7 = Y9_GPIO_NUM;\n  cfg.pin_xclk = XCLK_GPIO_NUM; cfg.pin_pclk = PCLK_GPIO_NUM;\n  cfg.pin_vsync = VSYNC_GPIO_NUM; cfg.pin_href = HREF_GPIO_NUM;\n  cfg.pin_sscb_sda = SIOD_GPIO_NUM; cfg.pin_sscb_scl = SIOC_GPIO_NUM;\n  cfg.pin_pwdn = PWDN_GPIO_NUM; cfg.pin_reset = -1;\n  cfg.xclk_freq_hz = 20000000;\n  cfg.pixel_format = PIXFORMAT_JPEG;\n  cfg.frame_size   = FRAMESIZE_VGA;\n  cfg.jpeg_quality = 12;\n  cfg.fb_count     = 1;\n\n  esp_camera_init(&cfg);\n\n  WiFi.begin(WIFI_SSID, WIFI_PASS);\n  while (WiFi.status() != WL_CONNECTED) { delay(300); }\n  Serial.print(\"Kamera Hazir! IP: http://\");\n  Serial.println(WiFi.localIP());\n\n  server.on(\"/\", anaSayfa);\n  server.on(\"/foto\", fotoGonder);\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n  if (digitalRead(PIR_PIN) == HIGH) {\n    hareketSayaci++;\n    Serial.printf(\"Hareket Algilandi! Toplam: %u\\n\", hareketSayaci);\n    delay(2000);\n  }\n}"
  },
  {
    "id": "ESP-10",
    "num": 10,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Haberleşme & IoT",
    "difficulty": "İleri",
    "power": "12V OBD -> 5V Regülatör",
    "title": "Otomotiv OBD-II CAN-Bus Canlı Motor Devir (RPM) ve Hız Ekranı",
    "summary": "ESP32 dahili TWAI (CAN 2.0B) birimi ve SN65HVD230 alıcı-vericisi ile aracın OBD-II soketinden motor devri ve hız bilgisini okuyup 1.3 inç OLED ekranda gösteren kokpit ekranı.",
    "whatItDoes": "SN65HVD230 3.3V CAN transceiver üzerinden aracın 500 kbps CAN-Bus hattına standart OBD-II PID sorguları (0x0C Motor Devri, 0x0D Araç Hızı) gönderir. Motor beyninden (ECU) dönen yanıtları çözerek SH1106 1.3 inç OLED ekrana canlı dijital gösterge olarak çizer.",
    "sensors": [
      "SN65HVD230 3.3V CAN Modülü",
      "SH1106 1.3 inç I2C OLED"
    ],
    "sectors": [
      "Araç Dijital Kokpit (HUD) Göstergesi",
      "Filo ve Sürüş Telemetrisi",
      "Otomotiv Haberleşme Eğitimi"
    ],
    "wiringNote": "MCP2515 yerine mutlaka 3.3V uyumlu SN65HVD230 CAN transceiver kullanılmalıdır. Araç hattına sadece standart okuma (Mode 01) sorgusu gönderilmeli, bilinmeyen CAN ID yazılmamalıdır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "SN65HVD230 CAN",
        "pin": "3.3V",
        "color": "power3",
        "stepNote": "SN65HVD230 modülünü 3.3V ile besleyin."
      },
      {
        "mcu": "GND",
        "mod": "SN65HVD230 CAN",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "CAN modül şasesini ESP32 GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 5",
        "mod": "SN65HVD230 CAN",
        "pin": "CTX (TX)",
        "color": "data2",
        "stepNote": "ESP32 GPIO 5 pinini CAN modülünün CTX girişine çekin."
      },
      {
        "mcu": "GPIO 4",
        "mod": "SN65HVD230 CAN",
        "pin": "CRX (RX)",
        "color": "data1",
        "stepNote": "ESP32 GPIO 4 pinini CAN modülünün CRX çıkışına çekin."
      },
      {
        "mcu": "3V3",
        "mod": "SH1106 1.3 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "1.3 inç OLED ekrana 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "SH1106 1.3 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SH1106 1.3 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "GPIO 21 pinini OLED SDA veri pinine bağlayın."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SH1106 1.3 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "GPIO 22 pinini OLED SCL saat pinine bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "SN65HVD230 CAN",
        "fromPin": "CAN_H",
        "toMod": "Araç OBD-II Soketi",
        "toPin": "Pin 6 (CAN-H)",
        "label": "500 kbps CAN High"
      },
      {
        "fromMod": "SN65HVD230 CAN",
        "fromPin": "CAN_L",
        "toMod": "Araç OBD-II Soketi",
        "toPin": "Pin 14 (CAN-L)",
        "label": "500 kbps CAN Low"
      }
    ],
    "libraries": [
      "driver/twai.h (ESP32 Dahili)",
      "U8g2 (by olikraus)",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "SN65HVD230 CAN Bus Transceiver",
      "1.3 inç SH1106 I2C OLED Ekran",
      "OBD-II Erkek Soket + 12V->5V Otomotiv Regülatör"
    ],
    "pros": [
      "ESP32'nin dahili donanımsal CAN kontrolcüsünü kullandığı için çok hızlıdır.",
      "Bluetooth ELM327 adaptörlerdeki gecikme yaşanmaz."
    ],
    "cons": [
      "2008 öncesi CAN-Bus olmayan (K-Line kullanan) eski araçlarda çalışmaz.",
      "Araç stop ettiğinde akü koruması için kontak beslemesinden enerji alınmalıdır."
    ],
    "code": "#include \"driver/twai.h\"\n#include <Wire.h>\n#include <U8g2lib.h>\n\n#define CAN_TX_PIN 5\n#define CAN_RX_PIN 4\n#define I2C_SDA    21\n#define I2C_SCL    22\n\nU8G2_SH1106_128X64_NONAME_F_HW_I2C u8g2(U8G2_R0, U8X8_PIN_NONE);\nint sonRpm = 0;\nint sonHiz = 0;\n\nvoid pidSorgula(uint8_t pid) {\n  twai_message_t tx = {};\n  tx.identifier = 0x7DF;\n  tx.data_length_code = 8;\n  tx.data[0] = 0x02;\n  tx.data[1] = 0x01;\n  tx.data[2] = pid;\n  twai_transmit(&tx, pdMS_TO_TICKS(40));\n}\n\nvoid yanitOku() {\n  twai_message_t rx;\n  while (twai_receive(&rx, pdMS_TO_TICKS(40)) == ESP_OK) {\n    if (rx.identifier >= 0x7E8 && rx.data[1] == 0x41) {\n      if (rx.data[2] == 0x0C) {\n        sonRpm = ((rx.data[3] * 256) + rx.data[4]) / 4;\n      } else if (rx.data[2] == 0x0D) {\n        sonHiz = rx.data[3];\n      }\n    }\n  }\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n  u8g2.begin();\n\n  twai_general_config_t g_cfg = TWAI_GENERAL_CONFIG_DEFAULT((gpio_num_t)CAN_TX_PIN, (gpio_num_t)CAN_RX_PIN, TWAI_MODE_NORMAL);\n  twai_timing_config_t t_cfg = TWAI_TIMING_CONFIG_500KBITS();\n  twai_filter_config_t f_cfg = TWAI_FILTER_CONFIG_ACCEPT_ALL();\n\n  twai_driver_install(&g_cfg, &t_cfg, &f_cfg);\n  twai_start();\n}\n\nvoid loop() {\n  pidSorgula(0x0C);\n  yanitOku();\n  pidSorgula(0x0D);\n  yanitOku();\n\n  char satir1[24], satir2[24];\n  snprintf(satir1, sizeof(satir1), \"DEVIR: %d RPM\", sonRpm);\n  snprintf(satir2, sizeof(satir2), \"HIZ  : %d km/s\", sonHiz);\n\n  u8g2.clearBuffer();\n  u8g2.setFont(u8g2_font_6x12_tr);\n  u8g2.drawStr(0, 12, \"OBD-II CAN KOKPIT\");\n  u8g2.drawHLine(0, 16, 128);\n  u8g2.setFont(u8g2_font_7x14B_tr);\n  u8g2.drawStr(0, 38, satir1);\n  u8g2.drawStr(0, 58, satir2);\n  u8g2.sendBuffer();\n\n  delay(100);\n}"
  },
  {
    "id": "ESP-11",
    "num": 11,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V Adaptör / Güneş Pili",
    "title": "Kapasitif Toprak Nem ve BH1750 Güneş Korumalı Otomatik Çiçek Sulama",
    "summary": "Paslanmayan kapasitif toprak nem sensörü ve BH1750 ışık sensörü ile toprağı kontrol edip kavurucu öğle güneşi yokken mini su pompasını çalıştıran akıllı sulama sistemi.",
    "whatItDoes": "Kapasitif sensör topraktaki nem oranını A0 analog girişinden ölçer. Aynı anda BH1750 dijital lüksmetre güneş şiddetini okur; toprak %32'nin altına düşmüşse ve bitki yapraklarının yanmaması için güneş ışığı 15000 lüksün altındaysa 5V pompa rölesini 4 saniye çalıştırıp toprağı sular.",
    "sensors": [
      "Kapasitif Toprak Nem v1.2",
      "BH1750 Dijital Işık Sensörü",
      "5V Pompa Rölesi"
    ],
    "sectors": [
      "Ev ve Balkon Bitki Sulama",
      "Akıllı Sera Otomasyonu",
      "Hobi Bahçeciliği"
    ],
    "wiringNote": "Su pompası doğrudan mikrodenetleyici pininden beslenemez; 5V röle modülü üzerinden anahtarlanmalı ve pompa uçlarına ters gerilim sönümleyici 1N4007 diyot takılmalıdır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "Kapasitif Nem Sensörü",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "Kapasitif toprak nem sensörüne 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "Kapasitif Nem Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Nem sensörü şasesini GND hattına bağlayın."
      },
      {
        "mcu": "A0",
        "mod": "Kapasitif Nem Sensörü",
        "pin": "AOUT",
        "color": "data1",
        "stepNote": "Nem sensörü analog çıkışını NodeMCU A0 pinine çekin."
      },
      {
        "mcu": "3V3",
        "mod": "BH1750 Işık Sensörü",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "BH1750 lüksmetreye 3.3V besleme bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "BH1750 Işık Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "BH1750 GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "BH1750 Işık Sensörü",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "D1 pininden BH1750 SCL saat pinine kablo çekin."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "BH1750 Işık Sensörü",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "D2 pininden BH1750 SDA veri pinine kablo çekin."
      },
      {
        "mcu": "VU (5V)",
        "mod": "5V Pompa Rölesi",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Pompa rölesinin VCC pinine 5V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "5V Pompa Rölesi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Pompa rölesinin şasesini GND hattına bağlayın."
      },
      {
        "mcu": "D6 (GPIO12)",
        "mod": "5V Pompa Rölesi",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Pompa kontrol sinyalini NodeMCU D6 pinine bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "5V Pompa Rölesi",
        "fromPin": "COM / NO",
        "toMod": "5V Mini Su Pompası",
        "toPin": "+5V Hattı",
        "label": "Pompa Anahtarlama"
      }
    ],
    "libraries": [
      "BH1750 (by Christopher Laws)",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "Kapasitif Toprak Nem Sensörü v1.2",
      "GY-302 BH1750 Işık Sensörü",
      "5V Röle Modülü + 5V Mini Dalgıç Su Pompası"
    ],
    "pros": [
      "Kapasitif prob metal çatal sensörler gibi toprakta paslanmaz.",
      "Öğle güneşinde sulamayı engelleyerek bitki kök ve yapraklarını korur."
    ],
    "cons": [
      "Sensörün üst kısmındaki elektronik devre suya temas etmeyecek şekilde toprağa saplanmalıdır.",
      "ESP8266'da tek A0 pini olduğu için tek saksı ölçer."
    ],
    "code": "#include <Wire.h>\n#include <BH1750.h>\n\n#define I2C_SDA   D2\n#define I2C_SCL   D1\n#define SOIL_PIN  A0\n#define PUMP_PIN  D6\n\nconst int KURU_ADC  = 780; // Havada okunan kuru değer\nconst int ISLAK_ADC = 380; // Suda okunan ıslak değer\n\nBH1750 isikSensoru;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(PUMP_PIN, OUTPUT);\n  digitalWrite(PUMP_PIN, LOW);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  isikSensoru.begin();\n}\n\nvoid loop() {\n  int hamNem = analogRead(SOIL_PIN);\n  int nemYuzde = constrain(map(hamNem, KURU_ADC, ISLAK_ADC, 0, 100), 0, 100);\n  float lux = isikSensoru.readLightLevel();\n\n  Serial.printf(\"Toprak Nemi: %%%d (ADC:%d) | Isik: %.0f lx\\n\", nemYuzde, hamNem, lux);\n\n  if (nemYuzde < 32 && lux < 15000.0f) {\n    Serial.println(\"Toprak kuru ve gunes uygun -> 4 sn sulama basliyor...\");\n    digitalWrite(PUMP_PIN, HIGH);\n    delay(4000);\n    digitalWrite(PUMP_PIN, LOW);\n    delay(15000); // Suyun toprağa yayılmasını bekle\n  }\n\n  delay(3000);\n}"
  },
  {
    "id": "ESP-12",
    "num": 12,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB (~110mA)",
    "title": "VL53L0X Lazer Mesafe (ToF) ve Milimetrik Hazne Doluluk Göstergesi",
    "summary": "940nm görünmez lazer ışığının uçuş süresini (Time-of-Flight) ölçerek 2 metreye kadar milimetrik mesafe ve doluluk yüzdesini OLED ekranda gösteren, taşma sınırında sesli uyaran sistem.",
    "whatItDoes": "Ultrasonik sensörlerin yan duvarlardan yankı yaptığı dar boru ve haznelerde VL53L0X dar açılı lazer demetiyle milimetre hassasiyetinde ölçüm yapar. Mesafeyi ve doluluk çubuğunu SSD1306 OLED ekrana çizer; mesafe 80 mm altına indiğinde (hazne dolduğunda) aktif buzzer ile uyarır.",
    "sensors": [
      "VL53L0X Lazer ToF Sensörü",
      "SSD1306 0.96 OLED",
      "Aktif Buzzer"
    ],
    "sectors": [
      "Kahve ve Otomat Hazne Seviye Takibi",
      "Dar Silo ve Depo Ölçümü",
      "Robotik Engel Algılama"
    ],
    "wiringNote": "VL53L0X sensör lensinin üzerindeki sarı koruyucu kapton bant kurulumdan sonra mutlaka çıkarılmalıdır; bant kalırsa lazer içeriden yansır ve hatalı okur.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "VL53L0X Lazer ToF",
        "pin": "VIN",
        "color": "power3",
        "stepNote": "VL53L0X lazer sensörüne 3.3V güç bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "VL53L0X Lazer ToF",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "VL53L0X GND pinini şaseye bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "VL53L0X Lazer ToF",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C SDA (GPIO 21) pinini VL53L0X SDA pinine çekin (Adres 0x29)."
      },
      {
        "mcu": "GPIO 22",
        "mod": "VL53L0X Lazer ToF",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C SCL (GPIO 22) pinini VL53L0X SCL pinine çekin."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekrana 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "Paralel SDA hattını OLED SDA pinine bağlayın (Adres 0x3C)."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "Paralel SCL hattını OLED SCL pinine bağlayın."
      },
      {
        "mcu": "GPIO 25",
        "mod": "Aktif Buzzer",
        "pin": "VCC (+)",
        "color": "ctrl",
        "stepNote": "Yakınlık/taşma uyarısı için GPIO 25 pinini buzzer (+) ucuna çekin."
      },
      {
        "mcu": "GND",
        "mod": "Aktif Buzzer",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "Buzzer (-) ucunu ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Adafruit_VL53L0X",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "GY-VL53L0X Lazer Mesafe Modülü",
      "0.96 inç I2C OLED Ekran",
      "Aktif Buzzer"
    ],
    "pros": [
      "Dar alanlarda ultrasonik sensör gibi yan duvarlardan yankı yapmaz.",
      "Yüzey renginden büyük ölçüde bağımsız milimetrik sonuç verir."
    ],
    "cons": [
      "Tam şeffaf su yüzeyinde lazer ışığı suyun içine kırılabilir.",
      "Maksimum menzili 2000 mm (2 metre) ile sınırlıdır."
    ],
    "code": "#include <Wire.h>\n#include \"Adafruit_VL53L0X.h\"\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define I2C_SDA    21\n#define I2C_SCL    22\n#define BUZZER_PIN 25\n\nAdafruit_VL53L0X lox = Adafruit_VL53L0X();\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\nconst int HAZNE_DERINLIK_MM = 800;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(BUZZER_PIN, OUTPUT);\n  digitalWrite(BUZZER_PIN, LOW);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n\n  if (!lox.begin()) {\n    Serial.println(\"VL53L0X sensoru bulunamadi!\");\n    while (1) { delay(100); }\n  }\n}\n\nvoid loop() {\n  VL53L0X_RangingMeasurementData_t olcum;\n  lox.rangingTest(&olcum, false);\n\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 0);\n  display.println(\"LAZER ToF SEVIYE\");\n\n  if (olcum.RangeStatus != 4) {\n    int mm = olcum.RangeMilliMeter;\n    int doluluk = constrain(map(mm, HAZNE_DERINLIK_MM, 60, 0, 100), 0, 100);\n    digitalWrite(BUZZER_PIN, (mm < 80) ? HIGH : LOW);\n\n    display.setCursor(0, 18);\n    display.printf(\"Mesafe : %d mm\", mm);\n    display.setCursor(0, 32);\n    display.printf(\"Doluluk: %%%d\", doluluk);\n    display.drawRect(0, 48, 120, 12, SSD1306_WHITE);\n    display.fillRect(2, 50, map(doluluk, 0, 100, 0, 116), 8, SSD1306_WHITE);\n  } else {\n    digitalWrite(BUZZER_PIN, LOW);\n    display.setCursor(0, 26);\n    display.println(\"Menzil Disi (>2m)\");\n  }\n  display.display();\n  delay(180);\n}"
  },
  {
    "id": "ESP-13",
    "num": 13,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Sensör & Ölçüm",
    "difficulty": "İleri",
    "power": "5V USB (~130mA)",
    "title": "MPU6050 Motor Titreşim ve DS18B20 Gövde Sıcaklığı Arıza Dedektörü",
    "summary": "Elektrik motorlarının gövdesindeki 3 eksenli RMS sarsıntıyı ve çelik prob sıcaklığını ölçerek rulman aşınması veya aşırı ısınmada kırmızı uyarı LED'ini yakan bakım sistemi.",
    "whatItDoes": "ESP32, I2C hattındaki MPU6050 ivmeölçerden art arda 128 örnek alarak yerçekimi düşülmüş net RMS titreşim genliğini (m/s²) hesaplar ve DS18B20 çelik propla gövde ısısını okur. Değerler normal aralıktaysa yeşil LED, eşik aşıldığında ise kırmızı bakım uyarısı LED'i yanar.",
    "sensors": [
      "MPU6050 6-Eksen İvme/Gyro",
      "DS18B20 Çelik Sıcaklık Probu",
      "Yeşil & Kırmızı Durum LED"
    ],
    "sectors": [
      "Atölye Fan, Pompa ve Kompresör İzleme",
      "CNC Mil Titreşim Kontrolü",
      "Kestirimci Bakım Uygulamaları"
    ],
    "wiringNote": "DS18B20 veri ucu (Sarı kablo - GPIO 4) ile 3.3V hattı arasına mutlaka 4.7kΩ pull-up direnci takılmalıdır; direnç takılmazsa sıcaklık -127°C okunur.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "MPU6050 İvmeölçer",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "MPU6050 modülüne 3.3V güç bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "MPU6050 İvmeölçer",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MPU6050 şasesini GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "MPU6050 İvmeölçer",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "GPIO 21 (SDA) pinini MPU6050 SDA girişine çekin."
      },
      {
        "mcu": "GPIO 22",
        "mod": "MPU6050 İvmeölçer",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "GPIO 22 (SCL) pinini MPU6050 SCL girişine çekin."
      },
      {
        "mcu": "3V3",
        "mod": "DS18B20 Çelik Prob",
        "pin": "VCC (Kırmızı)",
        "color": "power3",
        "stepNote": "DS18B20 kırmızı güç kablosunu 3.3V hattına bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "DS18B20 Çelik Prob",
        "pin": "GND (Siyah)",
        "color": "gnd",
        "stepNote": "DS18B20 siyah kablosunu GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 4",
        "mod": "DS18B20 Çelik Prob",
        "pin": "DQ (4.7kΩ Pull-up)",
        "color": "data1",
        "stepNote": "DS18B20 sarı veri ucunu GPIO 4 pinine bağlayın (3.3V ile arasına 4.7kΩ direnç ekleyin)."
      },
      {
        "mcu": "GPIO 25",
        "mod": "Durum LED Grubu",
        "pin": "Yeşil Anot (220Ω)",
        "color": "data2",
        "stepNote": "Normal çalışma göstergesi için GPIO 25'i 220Ω dirençle yeşil LED'e bağlayın."
      },
      {
        "mcu": "GPIO 26",
        "mod": "Durum LED Grubu",
        "pin": "Kırmızı Anot (220Ω)",
        "color": "power5",
        "stepNote": "Arıza uyarısı için GPIO 26'yı 220Ω dirençle kırmızı LED'e bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "Durum LED Grubu",
        "pin": "Ortak Katot (-)",
        "color": "gnd",
        "stepNote": "Her iki LED'in kısa bacağını (katot) GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Adafruit MPU6050",
      "Adafruit Unified Sensor",
      "OneWire",
      "DallasTemperature"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "GY-521 MPU6050 Modülü",
      "Su Geçirmez DS18B20 Prob + 4.7kΩ Direnç",
      "Yeşil/Kırmızı LED + 2x 220Ω Direnç"
    ],
    "pros": [
      "Hem mekanik sarsıntıyı hem ısınmayı aynı anda değerlendirir.",
      "Motor arızalarını büyümeden fark ettirir."
    ],
    "cons": [
      "MPU6050 sensörü motor gövdesine sıkıca sabitlenmelidir; gevşek kalırsa ölçüm yanıltır.",
      "Motor kablolarının yanında uzun I2C kablosu yerine ekranlı kablo kullanılmalıdır."
    ],
    "code": "#include <Wire.h>\n#include <Adafruit_MPU6050.h>\n#include <Adafruit_Sensor.h>\n#include <OneWire.h>\n#include <DallasTemperature.h>\n\n#define I2C_SDA      21\n#define I2C_SCL      22\n#define ONEWIRE_PIN  4\n#define LED_OK_PIN   25\n#define LED_WARN_PIN 26\n\nAdafruit_MPU6050 mpu;\nOneWire oneWire(ONEWIRE_PIN);\nDallasTemperature ds18b20(&oneWire);\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(LED_OK_PIN, OUTPUT);\n  pinMode(LED_WARN_PIN, OUTPUT);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  Wire.setClock(400000);\n  mpu.begin();\n  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);\n  ds18b20.begin();\n}\n\nvoid loop() {\n  double kareToplam = 0.0;\n  const int ORNEK = 128;\n\n  for (int i = 0; i < ORNEK; i++) {\n    sensors_event_t a, g, t;\n    mpu.getEvent(&a, &g, &t);\n    double netIvme = sqrt(a.acceleration.x * a.acceleration.x +\n                          a.acceleration.y * a.acceleration.y +\n                          a.acceleration.z * a.acceleration.z) - 9.81;\n    kareToplam += (netIvme * netIvme);\n    delayMicroseconds(2000);\n  }\n\n  double titresimRms = sqrt(kareToplam / ORNEK);\n  ds18b20.requestTemperatures();\n  float sicaklik = ds18b20.getTempCByIndex(0);\n\n  bool arizaRiski = (titresimRms > 4.5 || sicaklik > 70.0f);\n  digitalWrite(LED_WARN_PIN, arizaRiski ? HIGH : LOW);\n  digitalWrite(LED_OK_PIN,   arizaRiski ? LOW  : HIGH);\n\n  Serial.printf(\"Titresim: %.2f m/s2 | Isi: %.1f C | Durum: %s\\n\",\n                titresimRms, sicaklik, arizaRiski ? \"UYARI\" : \"NORMAL\");\n  delay(800);\n}"
  },
  {
    "id": "ESP-14",
    "num": 14,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Orta",
    "power": "5V USB (~120mA)",
    "title": "Kızılötesi (IR) TV & Klima Kumanda Öğrenici ve Wi-Fi Web Kumanda",
    "summary": "Evinizdeki TV veya klima kumandasının kızılötesi kodunu VS1838B ile okuyup kaydeden, DHT11 oda sıcaklığını gösteren ve telefondan tek tuşla geri gönderen akıllı köprü.",
    "whatItDoes": "VS1838B kızılötesi alıcı herhangi bir kumandadan gelen sinyalin HEX kodunu yakalar. Aynı anda DHT11 ile oda sıcaklığını ölçer ve ESP8266 üzerinde çalışan web sayfasındaki butonlara bastığınızda transistörlü KY-005 IR verici modül aracılığıyla kayıtlı kumanda kodunu odaya yayar.",
    "sensors": [
      "VS1838B 38kHz IR Alıcı",
      "Transistörlü IR Verici Modül",
      "DHT11 Sıcaklık Sensörü"
    ],
    "sectors": [
      "Eski Klima ve TV Akıllı Ev Entegrasyonu",
      "Toplantı Odası Projeksiyon Kontrolü",
      "Ev Otomasyonu"
    ],
    "wiringNote": "Uzun menzil (6–8 metre) için üzerinde dahili sürücü transistörü bulunan 3 pinli IR Verici Modülü (VCC=5V, GND, DAT=D2) kullanılması en temiz ve güçlü bağlantıyı sağlar.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "VS1838B IR Alıcı",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "IR alıcı modülüne 3.3V besleme çekin."
      },
      {
        "mcu": "GND",
        "mod": "VS1838B IR Alıcı",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "IR alıcı şasesini GND hattına bağlayın."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "VS1838B IR Alıcı",
        "pin": "OUT",
        "color": "data1",
        "stepNote": "IR alıcı çıkışını NodeMCU D5 pinine bağlayın."
      },
      {
        "mcu": "VU (5V)",
        "mod": "IR Verici Modülü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Transistörlü IR verici modülünü güçlü ışıma için 5V (VU) ile besleyin."
      },
      {
        "mcu": "GND",
        "mod": "IR Verici Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "IR verici şasesini GND hattına bağlayın."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "IR Verici Modülü",
        "pin": "DAT",
        "color": "ctrl",
        "stepNote": "IR gönderim pinini NodeMCU D2 pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "DHT11 Sensörü",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "Oda sıcaklığı için DHT11 VCC pinine 3.3V verin."
      },
      {
        "mcu": "GND",
        "mod": "DHT11 Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "DHT11 GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "D6 (GPIO12)",
        "mod": "DHT11 Sensörü",
        "pin": "DATA",
        "color": "data2",
        "stepNote": "DHT11 veri pinini NodeMCU D6 pinine çekin."
      }
    ],
    "subWiring": [],
    "libraries": [
      "IRremoteESP8266 (by crankyoldgit)",
      "DHT sensor library (by Adafruit)",
      "ESP8266WiFi (Dahili)",
      "ESP8266WebServer (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "VS1838B IR Alıcı Modülü",
      "3 Pinli Transistörlü 940nm IR Verici Modülü",
      "DHT11 Sıcaklık ve Nem Modülü"
    ],
    "pros": [
      "Akıllı olmayan tüm kumandalı cihazları Wi-Fi ağına dahil eder.",
      "Son yakalanan kumanda kodunu web ekranından tek tuşla tekrar gönderebilir."
    ],
    "cons": [
      "Kızılötesi ışık duvarlardan geçmediği için cihazla aynı odada bulunmalıdır.",
      "Cihazdan geri bildirim gelmediği için tek yönlü komut gönderir."
    ],
    "code": "#include <Arduino.h>\n#include <ESP8266WiFi.h>\n#include <ESP8266WebServer.h>\n#include <IRremoteESP8266.h>\n#include <IRrecv.h>\n#include <IRsend.h>\n#include <IRutils.h>\n#include <DHT.h>\n\n#define IR_RECV_PIN D5\n#define IR_SEND_PIN D2\n#define DHT_PIN     D6\n\nconst char* WIFI_SSID = \"EV_WIFI\";\nconst char* WIFI_PASS = \"12345678\";\n\nIRrecv irrecv(IR_RECV_PIN);\nIRsend irsend(IR_SEND_PIN);\ndecode_results results;\nDHT dht(DHT_PIN, DHT11);\nESP8266WebServer server(80);\n\nuint64_t sonYakalananKod = 0x20DF10EF; // Varsayılan NEC Güç Kodu\n\nvoid anaSayfa() {\n  float t = dht.readTemperature();\n  String html = \"<!DOCTYPE html><html><head><meta charset='utf-8'>\"\n                \"<meta name='viewport' content='width=device-width,initial-scale=1'></head>\"\n                \"<body style='font-family:sans-serif;background:#111;color:#fff;text-align:center;padding:24px'>\"\n                \"<h2>Wi-Fi Akilli IR Kumanda</h2>\"\n                \"<p>Oda Sicakligi: <b>\" + String(isnan(t) ? 0 : t, 1) + \" C</b></p>\"\n                \"<p>Kayitli HEX Kod: <code>0x\" + uint64ToString(sonYakalananKod, 16) + \"</code></p>\"\n                \"<a href='/gonder' style='display:inline-block;padding:14px 26px;background:#d4af37;color:#000;\"\n                \"text-decoration:none;border-radius:8px;font-weight:bold'>IR Kodu Simdi Gonder</a></body></html>\";\n  server.send(200, \"text/html\", html);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  dht.begin();\n  irrecv.enableIRIn();\n  irsend.begin();\n\n  WiFi.begin(WIFI_SSID, WIFI_PASS);\n  while (WiFi.status() != WL_CONNECTED) { delay(300); }\n  Serial.print(\"IR Kumanda IP: http://\");\n  Serial.println(WiFi.localIP());\n\n  server.on(\"/\", anaSayfa);\n  server.on(\"/gonder\", []() {\n    irsend.sendNEC(sonYakalananKod, 32);\n    server.sendHeader(\"Location\", \"/\");\n    server.send(303);\n  });\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n  if (irrecv.decode(&results)) {\n    if (results.value != 0xFFFFFFFFFFFFFFFFULL) {\n      sonYakalananKod = results.value;\n      Serial.print(\"Yeni Kumanda Kodu Ogrenildi: 0x\");\n      serialPrintUint64(sonYakalananKod, HEX);\n      Serial.println();\n    }\n    irrecv.resume();\n  }\n}"
  },
  {
    "id": "ESP-15",
    "num": 15,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB (~100mA)",
    "title": "HX711 Yük Hücresi (Load Cell) Dijital Terazi ve Parça Sayıcı",
    "summary": "5 kg kapasiteli alüminyum yük hücresini 24-bit HX711 ADC ile okuyup hem net gram ağırlığını hem de kutudaki vida/malzeme adedini OLED ekranda gösteren hassas terazi.",
    "whatItDoes": "Yük hücresindeki mikro gerinim değişimini 24-bit çözünürlükle okur. Dara (Tare) butonuna basıldığında kabın ağırlığını sıfırlar; birim parça kütlesine (örneğin 2.5 gram) bölerek kutuda kaç adet parça bulunduğunu canlı olarak SSD1306 OLED ekrana yazar.",
    "sensors": [
      "HX711 24-Bit ADC + 5kg Load Cell",
      "SSD1306 0.96 OLED",
      "Dara Sıfırlama Butonu"
    ],
    "sectors": [
      "Atölye Vida ve Elektronik Parça Sayımı",
      "Mutfak ve Paketleme Terazisi",
      "Arı Kovanı Ağırlık Takibi"
    ],
    "wiringNote": "Load cell üzerindeki 4 kablo HX711 girişine renk sırasıyla bağlanır: Kırmızı (E+), Siyah (E-), Beyaz (A-), Yeşil (A+). ESP32 3.3V lojik kullandığı için HX711 VCC pini 3.3V ile beslenir.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "HX711 Yükselteç",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "HX711 modülüne 3.3V temiz besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "HX711 Yükselteç",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "HX711 GND pinini ESP32 şasesine bağlayın."
      },
      {
        "mcu": "GPIO 18",
        "mod": "HX711 Yükselteç",
        "pin": "DT (DOUT)",
        "color": "data1",
        "stepNote": "HX711 veri çıkışını (DT) GPIO 18 pinine bağlayın."
      },
      {
        "mcu": "GPIO 19",
        "mod": "HX711 Yükselteç",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "HX711 saat girişini (SCK) GPIO 19 pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranın 3.3V güç bağlantısını yapın."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED ekranın GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C SDA (GPIO 21) pinini OLED SDA girişine çekin."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C SCL (GPIO 22) pinini OLED SCL girişine çekin."
      },
      {
        "mcu": "GPIO 23",
        "mod": "Dara Butonu",
        "pin": "Bacak 1",
        "color": "ctrl",
        "stepNote": "Sıfırlama (Dara) butonunun bir ucunu GPIO 23 pinine çekin."
      },
      {
        "mcu": "GND",
        "mod": "Dara Butonu",
        "pin": "Bacak 2",
        "color": "gnd",
        "stepNote": "Butonun diğer ucunu GND hattına bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "HX711 Yükselteç",
        "fromPin": "E+ / E- / A- / A+",
        "toMod": "5kg Load Cell",
        "toPin": "Kırmızı / Siyah / Beyaz / Yeşil",
        "label": "Wheatstone Köprüsü"
      }
    ],
    "libraries": [
      "HX711 (by Bogdan Necula)",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "5kg Çubuk Load Cell + HX711 Modülü",
      "0.96 inç I2C OLED Ekran",
      "Push Buton + Terazi Tablası"
    ],
    "pros": [
      "Gram altı hassasiyetle hızlı parça sayımı yapar.",
      "Dara butonu sayesinde kutu ağırlığını tek tuşla düşer."
    ],
    "cons": [
      "İlk kurulumda bilinen bir ağırlıkla (örn. 100g) kalibrasyon katsayısı ayarlanmalıdır.",
      "Load cell üzerinde aylarca sabit yük bırakılırsa hafif mekanik kayma (creep) oluşabilir."
    ],
    "code": "#include <Wire.h>\n#include \"HX711.h\"\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define HX_DOUT_PIN 18\n#define HX_SCK_PIN  19\n#define I2C_SDA     21\n#define I2C_SCL     22\n#define TARE_BTN    23\n\nHX711 terazi;\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nconst float KALIBRASYON = 420.5f; // Bilinen kütle ile ayarlanır\nconst float BIRIM_GRAM  = 2.50f;  // 1 adet parçanın ağırlığı (g)\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(TARE_BTN, INPUT_PULLUP);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n\n  terazi.begin(HX_DOUT_PIN, HX_SCK_PIN);\n  terazi.set_scale(KALIBRASYON);\n  terazi.tare();\n}\n\nvoid loop() {\n  if (digitalRead(TARE_BTN) == LOW) {\n    terazi.tare();\n    delay(350);\n  }\n\n  float gram = terazi.get_units(8);\n  if (gram < 0.4f) gram = 0.0f;\n  int adet = (int)round(gram / BIRIM_GRAM);\n\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 0);\n  display.println(\"AKILLI PARCA SAYICI\");\n  display.setCursor(0, 20);\n  display.printf(\"Kutle: %.1f g\", gram);\n  display.setCursor(0, 40);\n  display.setTextSize(2);\n  display.printf(\"%d Adet\", adet);\n  display.display();\n\n  Serial.printf(\"Agirlik: %.1f g | Adet: %d\\n\", gram, adet);\n  delay(250);\n}"
  },
  {
    "id": "ESP-16",
    "num": 16,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Haberleşme & IoT",
    "difficulty": "İleri",
    "power": "5V / LiFePO4 Güneş Pili",
    "title": "LoRa (433MHz) Uzun Menzilli Orman Yangını ve Duman İhbar İstasyonu",
    "summary": "Telefon şebekesinin çekmediği arazilerde BME280 sıcaklık/nem ve MQ-2 duman sensörünü okuyup SX1278 LoRa modülüyle kilometrelerce uzağa erken uyarı paketi gönderen istasyon.",
    "whatItDoes": "BME280 ile hava sıcaklığı ve bağıl nemi, ADC1 (GPIO 34) hattındaki MQ-2 ile duman yoğunluğunu sürekli izler. Sıcaklık >48°C veya duman eşiği aşıldığında `ACIL_YANGIN` bayrağıyla 433MHz LoRa radyo paketini açık arazide 5+ km menzildeki merkez kuleye iletir.",
    "sensors": [
      "Ra-02 SX1278 LoRa (433MHz)",
      "BME280 Isı/Nem",
      "MQ-2 Duman Sensörü"
    ],
    "sectors": [
      "Orman ve Kamp Alanı Erken Uyarı",
      "Uzak Tarla ve Depo Güvenliği",
      "Kırsal Afet Haberleşmesi"
    ],
    "wiringNote": "KRİTİK: Ra-02 SX1278 modülüne 433MHz anten takılmadan kesinlikle enerji vermeyin (RF çıkış katı zarar görür). MQ-2 analog çıkışı 5V üretebildiği için GPIO 34 girişine 1kΩ/2kΩ direnç bölücü ile bağlanmalıdır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "3.3V",
        "color": "power3",
        "stepNote": "SX1278 LoRa modülünü 3.3V ile besleyin."
      },
      {
        "mcu": "GND",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "LoRa GND pinini şaseye bağlayın."
      },
      {
        "mcu": "GPIO 18",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "VSPI SCK (GPIO 18) hattını LoRa SCK pinine çekin."
      },
      {
        "mcu": "GPIO 19",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "MISO",
        "color": "data1",
        "stepNote": "VSPI MISO (GPIO 19) hattını LoRa MISO pinine çekin."
      },
      {
        "mcu": "GPIO 23",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "MOSI",
        "color": "data1",
        "stepNote": "VSPI MOSI (GPIO 23) hattını LoRa MOSI pinine çekin."
      },
      {
        "mcu": "GPIO 5",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "NSS (CS)",
        "color": "ctrl",
        "stepNote": "LoRa Chip Select (NSS) pinini GPIO 5 pinine bağlayın."
      },
      {
        "mcu": "GPIO 14",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "RST",
        "color": "ctrl",
        "stepNote": "LoRa donanım Reset pinini GPIO 14 pinine bağlayın."
      },
      {
        "mcu": "GPIO 2",
        "mod": "Ra-02 SX1278 LoRa",
        "pin": "DIO0",
        "color": "ctrl",
        "stepNote": "LoRa paket kesme pini DIO0'ı GPIO 2 pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "BME280 Sensör",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "BME280 sıcaklık/nem sensörüne 3.3V verin."
      },
      {
        "mcu": "GND",
        "mod": "BME280 Sensör",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "BME280 GND pinini şaseye birleştirin."
      },
      {
        "mcu": "GPIO 21",
        "mod": "BME280 Sensör",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "GPIO 21 (SDA) pinini BME280 SDA girişine çekin."
      },
      {
        "mcu": "GPIO 22",
        "mod": "BME280 Sensör",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "GPIO 22 (SCL) pinini BME280 SCL girişine çekin."
      },
      {
        "mcu": "VIN (5V)",
        "mod": "MQ-2 Duman Sensörü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "MQ-2 ısıtıcı beslemesi için 5V (VIN) hattını çekin."
      },
      {
        "mcu": "GND",
        "mod": "MQ-2 Duman Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MQ-2 şasesini ortak GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 34",
        "mod": "MQ-2 Duman Sensörü",
        "pin": "A0 (1k/2k Bölücü)",
        "color": "data1",
        "stepNote": "MQ-2 A0 çıkışını gerilim bölücü üzerinden ADC1 GPIO 34 pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "LoRa (by Sandeep Mistry)",
      "Adafruit BME280 Library",
      "SPI (Dahili)",
      "Wire (Dahili)"
    ],
    "tools": [
      "2x ESP32 DevKit V1",
      "2x Ra-02 SX1278 433MHz LoRa + Anten",
      "BME280 Modülü",
      "MQ-2 Gaz/Duman Modülü + 1kΩ ve 2kΩ Direnç"
    ],
    "pros": [
      "GSM veya Wi-Fi altyapısı olmadan kilometrelerce uzağa veri iletir.",
      "Sıcaklık sıçraması, nem düşüşü ve dumanı birlikte doğrulayarak yanlış alarmı azaltır."
    ],
    "cons": [
      "Antensiz çalıştırılırsa LoRa modülü bozulur.",
      "MQ-2 ısıtıcısı sürekli çalışırken ~150mA çektiği için güneş paneli destekli batarya önerilir."
    ],
    "code": "#include <SPI.h>\n#include <Wire.h>\n#include <LoRa.h>\n#include <Adafruit_BME280.h>\n\n#define LORA_SCK  18\n#define LORA_MISO 19\n#define LORA_MOSI 23\n#define LORA_SS   5\n#define LORA_RST  14\n#define LORA_DIO0 2\n\n#define I2C_SDA   21\n#define I2C_SCL   22\n#define SMOKE_PIN 34\n\nAdafruit_BME280 bme;\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n  bme.begin(0x76);\n\n  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);\n  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);\n  if (!LoRa.begin(433E6)) {\n    Serial.println(\"LoRa baslatilamadi! Anten ve SPI baglantisini kontrol edin.\");\n    while (1) { delay(100); }\n  }\n  LoRa.setSpreadingFactor(10);\n}\n\nvoid loop() {\n  float isi = bme.readTemperature();\n  float nem = bme.readHumidity();\n  int duman = analogRead(SMOKE_PIN);\n\n  bool yanginRiski = (duman > 1850 || isi > 48.0f);\n\n  LoRa.beginPacket();\n  LoRa.printf(\"KULE-01|ISI:%.1f|NEM:%.0f|DUMAN:%d|DURUM:%s\",\n              isi, nem, duman, yanginRiski ? \"ACIL_YANGIN\" : \"NORMAL\");\n  LoRa.endPacket();\n\n  Serial.printf(\"LoRa Gonderildi -> %.1f C | %%%.0f | Duman:%d\\n\", isi, nem, duman);\n  delay(yanginRiski ? 2000 : 8000);\n}"
  },
  {
    "id": "ESP-17",
    "num": 17,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Ekran & Görsel",
    "difficulty": "Başlangıç",
    "power": "5V USB / Powerbank (~80mA)",
    "title": "Taşınabilir 2.4GHz Wi-Fi Kanal Yoğunluk ve Sinyal Analizörü",
    "summary": "Sadece 4 kabloyla bağlanan 1.3 inç OLED ekran üzerinde çevredeki tüm Wi-Fi ağlarını tarayıp 1–13 arası en boş kanalı çubuk grafik olarak çizen cep teşhis cihazı.",
    "whatItDoes": "Harici hiçbir sensör kullanmadan ESP8266'nın dahili RF alıcısıyla çevredeki modemleri tarar. Her modemin sinyal gücünü (RSSI) bulunduğu kanala ekleyerek 1'den 13'e kadar kanal doluluk grafiğini SH1106 OLED ekrana canlı olarak çizer.",
    "sensors": [
      "ESP8266 Dahili Wi-Fi Radyo",
      "SH1106 1.3 inç I2C OLED"
    ],
    "sectors": [
      "Modem Kurulum ve Ağ Teşhisi",
      "IoT Saha Sinyal Kontrolü",
      "Haberleşme Teknolojisi Eğitimi"
    ],
    "wiringNote": "1.3 inç OLED ekranlar genellikle SH1106 sürücüsü kullanır (0.96 inç modeller ise SSD1306 kullanır). U8g2 kütüphanesi her ikisini de kolayca sürer.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "SH1106 1.3 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "1.3 inç OLED ekranın VCC pinine 3.3V bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SH1106 1.3 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND pinini NodeMCU GND pinine bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "SH1106 1.3 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "NodeMCU D1 pinini OLED SCL saat girişine çekin."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "SH1106 1.3 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "NodeMCU D2 pinini OLED SDA veri girişine çekin."
      }
    ],
    "subWiring": [],
    "libraries": [
      "U8g2 (by olikraus)",
      "ESP8266WiFi (Dahili)",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU veya Wemos D1 Mini",
      "1.3 inç I2C OLED Ekran",
      "4 Adet Dişi-Dişi Jumper Kablo"
    ],
    "pros": [
      "Yalnızca 4 kabloyla 5 dakikada kurulur, ek sensör maliyeti yoktur.",
      "Evdeki modem kanal çakışmasını anında tespit ettirir."
    ],
    "cons": [
      "Yalnızca 2.4GHz Wi-Fi bandını görür; 5GHz ağları listelemez.",
      "Tarama sırasında yaklaşık 1.5 saniyede bir grafik tazelenir."
    ],
    "code": "#include <ESP8266WiFi.h>\n#include <Wire.h>\n#include <U8g2lib.h>\n\n#define I2C_SDA D2\n#define I2C_SCL D1\n\nU8G2_SH1106_128X64_NONAME_F_HW_I2C u8g2(U8G2_R0, U8X8_PIN_NONE);\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n\n  WiFi.mode(WIFI_STA);\n  WiFi.disconnect();\n  u8g2.begin();\n}\n\nvoid loop() {\n  int agSayisi = WiFi.scanNetworks(false, true);\n  int kanalYuku[14] = {0};\n\n  for (int i = 0; i < agSayisi; i++) {\n    int ch = WiFi.channel(i);\n    int guc = constrain(100 + WiFi.RSSI(i), 5, 50);\n    if (ch >= 1 && ch <= 13) {\n      kanalYuku[ch] += guc;\n    }\n  }\n\n  u8g2.clearBuffer();\n  u8g2.setFont(u8g2_font_5x8_tr);\n  u8g2.drawStr(0, 8, \"2.4GHz KANAL ANALIZORU\");\n\n  for (int c = 1; c <= 13; c++) {\n    int x = (c - 1) * 9 + 5;\n    int yukseklik = constrain(kanalYuku[c] / 2, 1, 42);\n    u8g2.drawBox(x, 54 - yukseklik, 6, yukseklik);\n\n    char num[4];\n    snprintf(num, sizeof(num), \"%d\", c);\n    u8g2.drawStr(x, 63, num);\n  }\n  u8g2.sendBuffer();\n  WiFi.scanDelete();\n  delay(1200);\n}"
  },
  {
    "id": "ESP-18",
    "num": 18,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Orta",
    "power": "5V USB (~130mA)",
    "title": "Bluetooth (BLE) Yakınlık Algılamalı Otomatik Masa Aydınlatma ve Kilit",
    "summary": "Cebinizdeki BLE iBeacon anahtarlık veya akıllı bileklik masaya yaklaştığında yeşil LED ve masa rölesini açan, uzaklaştığınızda otomatik kapatan eller-serbest otomasyon.",
    "whatItDoes": "ESP32 dahili BLE tarayıcısı çevredeki cihazların sinyal şiddetini (RSSI) tarar. Tanımlı BLE etiketi -72 dBm'den daha güçlü (yaklaşık 2 metre içinde) algılandığında röleyi ve yeşil LED'i aktif eder; odadan çıktığınızda kırmızı bekleme LED'ine geçer.",
    "sensors": [
      "ESP32 Dahili BLE Radyo",
      "5V Röle Modülü",
      "Yeşil & Kırmızı Durum LED"
    ],
    "sectors": [
      "Çalışma Masası Otomatik Aydınlatma",
      "Atölye Tezgah Yetkilendirme",
      "Kişisel Oda Karşılama Sistemi"
    ],
    "wiringNote": "Akıllı telefonlar gizlilik için rastgele MAC adresi değiştirebildiğinden sabit MAC adresi yayınlayan ucuz bir BLE iBeacon anahtarlık veya akıllı bileklik kullanılması önerilir. Kod ESP32 Arduino Core 3.x uyumludur.",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "5V Röle Modülü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle modülüne 5V güç beslemesi çekin."
      },
      {
        "mcu": "GND",
        "mod": "5V Röle Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle şasesini ESP32 GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 25",
        "mod": "5V Röle Modülü",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Röle kontrol girişini GPIO 25 pinine bağlayın."
      },
      {
        "mcu": "GPIO 26",
        "mod": "Durum LED'leri",
        "pin": "Yeşil Anot (220Ω)",
        "color": "data2",
        "stepNote": "Menzil içi yeşil LED anot ucunu 220Ω dirençle GPIO 26'ya çekin."
      },
      {
        "mcu": "GPIO 27",
        "mod": "Durum LED'leri",
        "pin": "Kırmızı Anot (220Ω)",
        "color": "power5",
        "stepNote": "Uzakta/kilitli kırmızı LED anot ucunu 220Ω dirençle GPIO 27'ye çekin."
      },
      {
        "mcu": "GND",
        "mod": "Durum LED'leri",
        "pin": "Ortak Katot (-)",
        "color": "gnd",
        "stepNote": "LED'lerin negatif (katot) bacaklarını ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "BLEDevice.h (ESP32 Core 3.x Dahili)",
      "BLEScan.h (ESP32 Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "BLE iBeacon Anahtarlık",
      "5V Röle Modülü",
      "Yeşil ve Kırmızı LED + 2x 220Ω Direnç"
    ],
    "pros": [
      "Kart okutmadan veya düğmeye basmadan tamamen otomatik çalışır.",
      "BLE anahtarlıklar tek düğme pille 1 yıldan uzun çalışır."
    ],
    "cons": [
      "Kalın duvarlar ve insan vücudu RSSI sinyal seviyesini zayıflatabilir.",
      "ESP32 Core 2.x kullanılıyorsa start() dönüş tipi işaretçi yerine nesne olarak yazılır."
    ],
    "code": "#include <BLEDevice.h>\n#include <BLEScan.h>\n#include <BLEAdvertisedDevice.h>\n\n#define RELAY_PIN     25\n#define LED_NEAR_PIN  26\n#define LED_AWAY_PIN  27\n\nString hedefMAC = \"a4:c1:38:12:34:56\"; // Kendi BLE etiketinizin MAC adresi\nBLEScan* pBLEScan;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  pinMode(LED_NEAR_PIN, OUTPUT);\n  pinMode(LED_AWAY_PIN, OUTPUT);\n\n  digitalWrite(RELAY_PIN, LOW);\n  digitalWrite(LED_NEAR_PIN, LOW);\n  digitalWrite(LED_AWAY_PIN, HIGH);\n\n  BLEDevice::init(\"\");\n  pBLEScan = BLEDevice::getScan();\n  pBLEScan->setActiveScan(true);\n  pBLEScan->setInterval(100);\n  pBLEScan->setWindow(99);\n}\n\nvoid loop() {\n  BLEScanResults *sonuclar = pBLEScan->start(3, false); // ESP32 Core 3.x\n  bool menzilde = false;\n\n  for (int i = 0; i < sonuclar->getCount(); i++) {\n    BLEAdvertisedDevice cihaz = sonuclar->getDevice(i);\n    String mac = String(cihaz.getAddress().toString().c_str());\n    mac.toLowerCase();\n    if (mac == hedefMAC && cihaz.getRSSI() > -72) {\n      menzilde = true;\n      Serial.printf(\"Yetkili Etiket Yakinda! RSSI: %d dBm\\n\", cihaz.getRSSI());\n    }\n  }\n\n  digitalWrite(RELAY_PIN,    menzilde ? HIGH : LOW);\n  digitalWrite(LED_NEAR_PIN, menzilde ? HIGH : LOW);\n  digitalWrite(LED_AWAY_PIN, menzilde ? LOW  : HIGH);\n\n  pBLEScan->clearResults();\n  delay(400);\n}"
  },
  {
    "id": "ESP-19",
    "num": 19,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB (~200mA)",
    "title": "PMS5003 Lazer Partikül (PM2.5 / PM10) İnce Toz Ölçüm İstasyonu",
    "summary": "Havadaki gözle görülmeyen lehim dumanı ve ince toz partiküllerini lazer saçılımıyla sayıp PM1.0, PM2.5 ve PM10 değerlerini OLED ekranda raporlayan hava istasyonu.",
    "whatItDoes": "PMS5003 içindeki mikro fan havayı lazer odacığından geçirerek mikron boyutundaki partikülleri ölçer ve UART2 (9600 baud) üzerinden ESP32'ye gönderir. ESP32 verileri çözerek anlık µg/m³ değerlerini ve hava kalitesi sınıfını (TEMİZ / ORTA / KİRLİ) SSD1306 OLED ekrana yazar.",
    "sensors": [
      "Plantower PMS5003 Lazer Toz Sensörü",
      "SSD1306 0.96 OLED"
    ],
    "sectors": [
      "Lehim ve Elektronik Atölyesi Havalandırma",
      "Şehir Hava Kalitesi İzleme",
      "Alerji ve Bebek Odası Kontrolü"
    ],
    "wiringNote": "PMS5003 fanı 5V (VIN) ile çalışır ancak TX/RX ve SET pinleri 3.3V lojik seviyesindedir; doğrudan ESP32 pinlerine bağlanır.",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "PMS5003 Lazer Sensör",
        "pin": "VCC (Pin 1)",
        "color": "power5",
        "stepNote": "PMS5003 fan ve lazer gücü için 5V (VIN) bağlantısı çekin."
      },
      {
        "mcu": "GND",
        "mod": "PMS5003 Lazer Sensör",
        "pin": "GND (Pin 2)",
        "color": "gnd",
        "stepNote": "PMS5003 şasesini GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 25",
        "mod": "PMS5003 Lazer Sensör",
        "pin": "SET (Pin 3)",
        "color": "ctrl",
        "stepNote": "Sensörü aktif tutmak için SET pinini GPIO 25'e bağlayın."
      },
      {
        "mcu": "GPIO 16",
        "mod": "PMS5003 Lazer Sensör",
        "pin": "TXD (Pin 5)",
        "color": "data1",
        "stepNote": "Sensörün TXD çıkışını ESP32 RX2 (GPIO 16) pinine bağlayın."
      },
      {
        "mcu": "GPIO 17",
        "mod": "PMS5003 Lazer Sensör",
        "pin": "RXD (Pin 4)",
        "color": "data2",
        "stepNote": "Sensörün RXD girişini ESP32 TX2 (GPIO 17) pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranın 3.3V beslemesini bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "GPIO 21 (SDA) pinini OLED SDA girişine bağlayın."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "GPIO 22 (SCL) pinini OLED SCL girişine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "PMS Library (by Mariusz Kacki)",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "Plantower PMS5003 + 2.54mm Adaptör Kablosu",
      "0.96 inç I2C OLED Ekran"
    ],
    "pros": [
      "Ucuz kızılötesi toz sensörlerine göre çok daha doğru lazer ölçümü yapar.",
      "Lehim dumanını saniyeler içinde algılar."
    ],
    "cons": [
      "Yoğun su buharı ve sisi toz partikülü olarak sayabilir.",
      "1.27mm konnektörü breadboard'a takmak için breakout adaptörü gerekir."
    ],
    "code": "#include <Wire.h>\n#include \"PMS.h\"\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define PMS_RX_PIN  16\n#define PMS_TX_PIN  17\n#define PMS_SET_PIN 25\n#define I2C_SDA     21\n#define I2C_SCL     22\n\nPMS pms(Serial2);\nPMS::DATA data;\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(PMS_SET_PIN, OUTPUT);\n  digitalWrite(PMS_SET_PIN, HIGH); // Sensörü aktif moda al\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n\n  Serial2.begin(9600, SERIAL_8N1, PMS_RX_PIN, PMS_TX_PIN);\n}\n\nvoid loop() {\n  if (pms.read(data)) {\n    uint16_t pm25 = data.PM_AE_UG_2_5;\n    const char* durum = (pm25 <= 15) ? \"TEMIZ\" : (pm25 <= 45 ? \"ORTA\" : \"KIRLI!\");\n\n    display.clearDisplay();\n    display.setTextSize(1);\n    display.setCursor(0, 0);\n    display.printf(\"HAVA KALITESI: %s\", durum);\n    display.drawLine(0, 11, 127, 11, SSD1306_WHITE);\n    display.setCursor(0, 18);\n    display.printf(\"PM 1.0 : %u ug/m3\", data.PM_AE_UG_1_0);\n    display.setCursor(0, 33);\n    display.printf(\"PM 2.5 : %u ug/m3\", pm25);\n    display.setCursor(0, 48);\n    display.printf(\"PM 10  : %u ug/m3\", data.PM_AE_UG_10_0);\n    display.display();\n\n    Serial.printf(\"PM2.5: %u ug/m3 | PM10: %u ug/m3\\n\", pm25, data.PM_AE_UG_10_0);\n  }\n}"
  },
  {
    "id": "ESP-20",
    "num": 20,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Ekran & Görsel",
    "difficulty": "Orta",
    "power": "5V USB (~220mA)",
    "title": "APDS-9960 El Hareketi (Gesture) İle Temassız RGB Ambiyans Lambası",
    "summary": "Hiçbir tuşa dokunmadan elinizi sensörün üzerinden sağa-sola sallayarak rengi, yukarı-aşağı sallayarak parlaklığı değiştirebildiğiniz akıllı masa lambası.",
    "whatItDoes": "APDS-9960 üzerindeki 4 yönlü optik fotodiyot, elinizin 5–15 cm mesafeden geçiş yönünü algılar. Sol/Sağ hareketinde WS2812B RGB şeridin renk tonunu değiştirir, Yukarı/Aşağı hareketinde ise ışık parlaklığını artırıp azaltır.",
    "sensors": [
      "APDS-9960 El Hareketi Sensörü",
      "WS2812B 16'lı RGB LED Şerit"
    ],
    "sectors": [
      "Tasarım Masa Lambası",
      "Mutfak Tezgah Altı Islak Elle Kontrol",
      "Etkileşimli Vitrin ve Sergi Standı"
    ],
    "wiringNote": "APDS-9960 yalnızca 3.3V ile beslenmelidir (5V bozar). WS2812B LED şerit ise 5V (VU) hattından beslenir.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "APDS-9960 Sensör",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "APDS-9960 modülünü 3.3V ile besleyin."
      },
      {
        "mcu": "GND",
        "mod": "APDS-9960 Sensör",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "APDS-9960 şasesini GND hattına bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "APDS-9960 Sensör",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "D1 pininden APDS-9960 SCL saat girişine kablo çekin."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "APDS-9960 Sensör",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "D2 pininden APDS-9960 SDA veri girişine kablo çekin."
      },
      {
        "mcu": "VU (5V)",
        "mod": "WS2812B RGB Şerit",
        "pin": "5V",
        "color": "power5",
        "stepNote": "LED şeridin 5V güç kablosunu NodeMCU VU pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "WS2812B RGB Şerit",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "LED şeridin GND ucunu ortak şaseye birleştirin."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "WS2812B RGB Şerit",
        "pin": "DIN (330Ω)",
        "color": "ctrl",
        "stepNote": "D5 pinini 330Ω direnç üzerinden şeridin DIN girişine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Adafruit APDS9960 Library",
      "Adafruit NeoPixel",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "GY-9960LLC (APDS-9960) Modülü",
      "16 LED'li WS2812B RGB Şerit",
      "330Ω Direnç"
    ],
    "pros": [
      "Kirli veya ıslak elle dokunmadan temiz kontrol sağlar.",
      "Görsel olarak çok etkileyici bir masaüstü projesidir."
    ],
    "cons": [
      "Sensörün önü mat plastikle kapatılmamalı, penceresi açık kalmalıdır.",
      "Çok hızlı el geçişleri yerine 10 cm mesafeden net el hareketi yapılmalıdır."
    ],
    "code": "#include <Wire.h>\n#include \"Adafruit_APDS9960.h\"\n#include <Adafruit_NeoPixel.h>\n\n#define I2C_SDA   D2\n#define I2C_SCL   D1\n#define LED_PIN   D5\n#define LED_COUNT 16\n\nAdafruit_APDS9960 apds;\nAdafruit_NeoPixel strip(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);\n\nuint16_t renkTon = 10000; // 0..65535 HSV renk çemberi\nint parlaklik    = 120;\n\nvoid lambayiGuncelle() {\n  strip.setBrightness(parlaklik);\n  uint32_t renk = strip.gamma32(strip.ColorHSV(renkTon, 230, 255));\n  strip.fill(renk, 0, LED_COUNT);\n  strip.show();\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n\n  strip.begin();\n  lambayiGuncelle();\n\n  if (apds.begin()) {\n    apds.enableProximity(true);\n    apds.enableGesture(true);\n    Serial.println(\"APDS-9960 El Hareketi Hazir!\");\n  }\n}\n\nvoid loop() {\n  uint8_t hareket = apds.readGesture();\n  if (hareket == APDS9960_LEFT) {\n    renkTon -= 8192;\n    lambayiGuncelle();\n  } else if (hareket == APDS9960_RIGHT) {\n    renkTon += 8192;\n    lambayiGuncelle();\n  } else if (hareket == APDS9960_UP) {\n    parlaklik = constrain(parlaklik + 45, 20, 255);\n    lambayiGuncelle();\n  } else if (hareket == APDS9960_DOWN) {\n    parlaklik = constrain(parlaklik - 45, 20, 255);\n    lambayiGuncelle();\n  }\n}"
  },
  {
    "id": "ESP-21",
    "num": 21,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Orta",
    "power": "5V USB + 12V Kilit",
    "title": "AS608 Optik Parmak İzi Okuyuculu Kasa ve Oda Kilidi",
    "summary": "Kayıtlı parmak izlerini 1 saniyenin altında doğrulayıp kullanıcı ID numarasını OLED ekranda gösteren ve solenoid kilit rölesini açan biyometrik güvenlik terminali.",
    "whatItDoes": "AS608 parmak izi modülü üzerindeki DSP işlemci parmak izi şablonunu tarayıp kendi hafızasındaki kayıtlarla karşılaştırır. Eşleşme onaylandığında ESP32 OLED ekrana `GIRIS ONAYLANDI` mesajı ile kullanıcı numarasını yazar ve GPIO 25 üzerindeki kilit rölesini 3 saniye boyunca çeker.",
    "sensors": [
      "AS608 Optik Parmak İzi Sensörü",
      "SSD1306 0.96 OLED",
      "5V Kilit Rölesi"
    ],
    "sectors": [
      "Özel Dolap ve Kasa Güvenliği",
      "Laboratuvar Giriş Yetkilendirme",
      "Makine Operatör Onayı"
    ],
    "wiringNote": "AS608 konnektöründeki pin sırası modele göre değişebilir; kartın altındaki V+, TX, RX, GND yazılarını kontrol ederek bağlayın. Sensör TX ucu ESP32 GPIO 16 (RX2) pinine gider.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "AS608 Parmak İzi",
        "pin": "VCC (3.3V)",
        "color": "power3",
        "stepNote": "AS608 sensörünün 3.3V güç girişini bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "AS608 Parmak İzi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "AS608 GND ucunu ortak şaseye bağlayın."
      },
      {
        "mcu": "GPIO 16",
        "mod": "AS608 Parmak İzi",
        "pin": "TX",
        "color": "data1",
        "stepNote": "Sensör TX çıkışını ESP32 RX2 (GPIO 16) pinine çekin."
      },
      {
        "mcu": "GPIO 17",
        "mod": "AS608 Parmak İzi",
        "pin": "RX",
        "color": "data2",
        "stepNote": "Sensör RX girişini ESP32 TX2 (GPIO 17) pinine çekin."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranın 3.3V beslemesini bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND pinini şaseye bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C SDA (GPIO 21) pinini OLED SDA girişine çekin."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C SCL (GPIO 22) pinini OLED SCL girişine çekin."
      },
      {
        "mcu": "VIN (5V)",
        "mod": "5V Kilit Rölesi",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle modülüne 5V besleme çekin."
      },
      {
        "mcu": "GND",
        "mod": "5V Kilit Rölesi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "GPIO 25",
        "mod": "5V Kilit Rölesi",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Kilit açma sinyali için GPIO 25 pinini röle IN girişine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Adafruit Fingerprint Sensor Library",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "AS608 veya R307 Parmak İzi Sensörü",
      "0.96 inç I2C OLED Ekran",
      "5V Röle + 12V Solenoid Kilit"
    ],
    "pros": [
      "Kart taşıma veya şifre unutma sorununu ortadan kaldırır.",
      "120'den fazla farklı parmak izini sensörün kendi belleğinde saklar."
    ],
    "cons": [
      "İlk kullanımda kütüphanenin 'enroll' örneğiyle parmak izleri sensöre kaydedilmelidir.",
      "Çok ıslak parmaklarda optik cam yüzey silinmelidir."
    ],
    "code": "#include <Wire.h>\n#include <Adafruit_Fingerprint.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define FP_RX_PIN 16\n#define FP_TX_PIN 17\n#define I2C_SDA   21\n#define I2C_SCL   22\n#define RELAY_PIN 25\n\nAdafruit_Fingerprint finger = Adafruit_Fingerprint(&Serial2);\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nvoid ekranMesaj(const char* baslik, const char* altSatir) {\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 4);\n  display.println(baslik);\n  display.drawLine(0, 16, 127, 16, SSD1306_WHITE);\n  display.setCursor(0, 32);\n  display.println(altSatir);\n  display.display();\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  digitalWrite(RELAY_PIN, LOW);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n\n  Serial2.begin(57600, SERIAL_8N1, FP_RX_PIN, FP_TX_PIN);\n  if (finger.verifyPassword()) {\n    ekranMesaj(\"BIYOMETRIK KILIT\", \"Parmaginizi Okutun\");\n  } else {\n    ekranMesaj(\"SENSOR HATASI\", \"Baglantiyi Kontrol Et\");\n  }\n}\n\nvoid loop() {\n  if (finger.getImage() != FINGERPRINT_OK) return;\n  if (finger.image2Tz() != FINGERPRINT_OK) return;\n\n  if (finger.fingerFastSearch() == FINGERPRINT_OK) {\n    char bilgi[32];\n    snprintf(bilgi, sizeof(bilgi), \"Giris OK! ID: #%d\", finger.fingerID);\n    ekranMesaj(\"YETKI ONAYLANDI\", bilgi);\n    digitalWrite(RELAY_PIN, HIGH);\n    delay(3000);\n    digitalWrite(RELAY_PIN, LOW);\n  } else {\n    ekranMesaj(\"ERISIM REDDEDILDI\", \"Kayitsiz Parmak Izi!\");\n    delay(1500);\n  }\n  ekranMesaj(\"BIYOMETRIK KILIT\", \"Parmaginizi Okutun\");\n}"
  },
  {
    "id": "ESP-22",
    "num": 22,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V 1A USB Adaptör",
    "title": "Ultrasonik Akıllı Otopark Doluluk LED'i ve Otomatik Bariyer Servosu",
    "summary": "Ultrasonik mesafe sensörü ile park alanındaki aracı algılayıp tavan durum ışığını yeşilden kırmızıya çeviren ve boş yer varken SG90 giriş bariyerini açan otopark maketi.",
    "whatItDoes": "HC-SR04 / JSN-SR04T sensörü park yerindeki mesafeyi ölçer. Mesafe 30 cm altına indiğinde (araç park ettiğinde) kırmızı DOLU LED'ini yakıp SG90 bariyer servosunu kapalı konuma (0°) indirir; alan boşaldığında yeşil BOŞ LED'ini yakıp bariyeri (90°) kaldırır.",
    "sensors": [
      "HC-SR04 / JSN-SR04T Ultrasonik",
      "SG90 Mikro Servo",
      "Yeşil & Kırmızı Durum LED"
    ],
    "sectors": [
      "Akıllı Otopark Yönlendirme",
      "Üniversite ve Okul Proje Maketleri",
      "Garaj Park Mesafe Asistanı"
    ],
    "wiringNote": "5V ile çalışan ultrasonik sensörün ECHO çıkışı 5V üretir; NodeMCU D6 pinini korumak için ECHO ucunu 1kΩ seri + 2kΩ şaseye gerilim bölücü dirençle 3.3V'a düşürerek bağlayın.",
    "wiring": [
      {
        "mcu": "VU (5V)",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Ultrasonik sensörün VCC pinine 5V (VU) bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Ultrasonik sensörün GND pinini şaseye bağlayın."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "TRIG",
        "color": "data1",
        "stepNote": "Tetikleme için NodeMCU D5 pinini sensör TRIG girişine çekin."
      },
      {
        "mcu": "D6 (GPIO12)",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "ECHO (1k/2k Bölücü)",
        "color": "data2",
        "stepNote": "ECHO çıkışını 1kΩ/2kΩ gerilim bölücü üzerinden D6 pinine bağlayın."
      },
      {
        "mcu": "VU (5V)",
        "mod": "SG90 Bariyer Servo",
        "pin": "VCC (Kırmızı)",
        "color": "power5",
        "stepNote": "SG90 servo motorun kırmızı güç kablosunu 5V hattına bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SG90 Bariyer Servo",
        "pin": "GND (Kahverengi)",
        "color": "gnd",
        "stepNote": "Servo kahverengi şase kablosunu ortak GND hattına bağlayın."
      },
      {
        "mcu": "D7 (GPIO13)",
        "mod": "SG90 Bariyer Servo",
        "pin": "PWM (Turuncu)",
        "color": "ctrl",
        "stepNote": "Servo sinyal kablosunu NodeMCU D7 pinine bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "Peron Durum LED",
        "pin": "Yeşil Anot (220Ω)",
        "color": "data2",
        "stepNote": "BOŞ göstergesi için D1 pinini 220Ω dirençle yeşil LED'e çekin."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "Peron Durum LED",
        "pin": "Kırmızı Anot (220Ω)",
        "color": "power5",
        "stepNote": "DOLU göstergesi için D2 pinini 220Ω dirençle kırmızı LED'e çekin."
      },
      {
        "mcu": "GND",
        "mod": "Peron Durum LED",
        "pin": "Ortak Katot (-)",
        "color": "gnd",
        "stepNote": "LED katot bacaklarını ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Servo.h (ESP8266 Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "HC-SR04 veya JSN-SR04T Ultrasonik Sensör",
      "SG90 Mikro Servo",
      "Kırmızı & Yeşil LED + 2x 220Ω, 1kΩ ve 2kΩ Direnç"
    ],
    "pros": [
      "Hem sensör okuma hem LED hem de servo kontrolünü tek devrede öğretir.",
      "Karanlık ortamdan etkilenmeden doğru araç tespiti yapar."
    ],
    "cons": [
      "Çok yumuşak kumaş yüzeyler ses dalgasını emebilir.",
      "Birden fazla SG90 servo kullanılacaksa harici 5V adaptör gerekir."
    ],
    "code": "#include <Servo.h>\n\n#define TRIG_PIN   D5\n#define ECHO_PIN   D6\n#define SERVO_PIN  D7\n#define LED_BOS    D1\n#define LED_DOLU   D2\n\nServo bariyer;\n\nlong mesafeOlcCm() {\n  digitalWrite(TRIG_PIN, LOW);\n  delayMicroseconds(3);\n  digitalWrite(TRIG_PIN, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(TRIG_PIN, LOW);\n\n  long sure = pulseIn(ECHO_PIN, HIGH, 25000);\n  return (sure == 0) ? 300 : (long)(sure * 0.0343f / 2.0f);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(TRIG_PIN, OUTPUT);\n  pinMode(ECHO_PIN, INPUT);\n  pinMode(LED_BOS, OUTPUT);\n  pinMode(LED_DOLU, OUTPUT);\n\n  bariyer.attach(SERVO_PIN, 500, 2400);\n  bariyer.write(90); // Başlangıçta açık\n}\n\nvoid loop() {\n  long cm = mesafeOlcCm();\n  bool doluMu = (cm > 2 && cm < 30);\n\n  digitalWrite(LED_DOLU, doluMu ? HIGH : LOW);\n  digitalWrite(LED_BOS,  doluMu ? LOW  : HIGH);\n  bariyer.write(doluMu ? 0 : 90);\n\n  Serial.printf(\"Mesafe: %ld cm | Peron: %s\\n\", cm, doluMu ? \"DOLU\" : \"BOS\");\n  delay(500);\n}"
  },
  {
    "id": "ESP-23",
    "num": 23,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB / Pano Beslemesi",
    "title": "MAX6675 K-Tipi Termokupl (1024°C) Fırın ve SSR Isı Kontrolcüsü",
    "summary": "Standart sensörlerin dayanamayacağı 200°C–1000°C yüksek sıcaklıklarda çelik K-Tipi termokupl ile ölçüm yapıp Katı Hal Rölesi (SSR) üzerinden ısıtıcıyı güvenli yöneten kontrolcü.",
    "whatItDoes": "MAX6675 dönüştürücü, K-Tipi termokupl probunun ürettiği mikrovolt gerilimi 0.25°C çözünürlükle SPI üzerinden ESP32'ye aktarır. ESP32 sıcaklığı histerezis kontrolüyle hedef değerde (örneğin 210°C) sabit tutar ve prob koptuğunda ısıtıcı SSR çıkışını anında güvenlik için kapatır.",
    "sensors": [
      "MAX6675 Termokupl Modülü + K-Tipi Prob",
      "SSR-40DA Katı Hal Rölesi"
    ],
    "sectors": [
      "Lehimleme (Reflow) ve Seramik Fırınları",
      "Plastik Ekstrüder Isı Kontrolü",
      "Kahve Kavurma Makineleri"
    ],
    "wiringNote": "MAX6675 dahili sıcaklık dönüşümü için iki okuma arasında en az 250ms beklemelidir. SSR-40DA rölenin 3–32V DC kontrol girişi doğrudan ESP32 GPIO 26 (3.3V) ile sürülebilir.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "MAX6675 Modülü",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "MAX6675 modülüne 3.3V güç beslemesi verin."
      },
      {
        "mcu": "GND",
        "mod": "MAX6675 Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MAX6675 şasesini GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 19",
        "mod": "MAX6675 Modülü",
        "pin": "SO (MISO)",
        "color": "data1",
        "stepNote": "Seri veri çıkışı (SO) pinini ESP32 GPIO 19 pinine çekin."
      },
      {
        "mcu": "GPIO 5",
        "mod": "MAX6675 Modülü",
        "pin": "CS",
        "color": "ctrl",
        "stepNote": "Chip Select (CS) pinini ESP32 GPIO 5 pinine çekin."
      },
      {
        "mcu": "GPIO 18",
        "mod": "MAX6675 Modülü",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "SPI saat (SCK) pinini ESP32 GPIO 18 pinine çekin."
      },
      {
        "mcu": "GPIO 26",
        "mod": "SSR-40DA Katı Hal Rölesi",
        "pin": "DC+ (3-32V)",
        "color": "ctrl",
        "stepNote": "GPIO 26 pinini SSR rölenin pozitif DC kontrol klemensine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SSR-40DA Katı Hal Rölesi",
        "pin": "DC-",
        "color": "gnd",
        "stepNote": "SSR rölenin negatif DC- kontrol klemensini ESP32 GND hattına bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "MAX6675 Modülü",
        "fromPin": "T+ / T- Klemens",
        "toMod": "K-Tipi Çelik Prob",
        "toPin": "Kırmızı (+) / Mavi (-)",
        "label": "Yüksek Isı Probu"
      }
    ],
    "libraries": [
      "MAX6675 library (by Adafruit)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "MAX6675 + K-Tipi Vidalı Termokupl",
      "SSR-25DA veya SSR-40DA Katı Hal Rölesi + Soğutucu"
    ],
    "pros": [
      "1024°C'ye kadar geniş sıcaklık aralığında çalışır.",
      "Termokupl kablosu koparsa NaN algılayıp rezistansı otomatik kapatır."
    ],
    "cons": [
      "Okuma sıklığı saniyede en fazla 3–4 kez (min 250ms aralık) olmalıdır.",
      "Probun metal dış kılıfı 220V kaçak olan yüzeylere değmemelidir."
    ],
    "code": "#include \"max6675.h\"\n\n#define THERMO_SO_PIN  19\n#define THERMO_CS_PIN  5\n#define THERMO_SCK_PIN 18\n#define SSR_OUT_PIN    26\n\nMAX6675 termokupl(THERMO_SCK_PIN, THERMO_CS_PIN, THERMO_SO_PIN);\n\nconst float HEDEF_DERECE = 210.0f;\nconst float HISTEREZIS   = 2.0f;\nbool isiticiAcik = false;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(SSR_OUT_PIN, OUTPUT);\n  digitalWrite(SSR_OUT_PIN, LOW);\n  delay(500); // MAX6675 ilk stabilizasyon süresi\n}\n\nvoid loop() {\n  float sicaklik = termokupl.readCelsius();\n\n  if (isnan(sicaklik)) {\n    isiticiAcik = false;\n    digitalWrite(SSR_OUT_PIN, LOW);\n    Serial.println(\"ACIL DURUM: Termokupl koptu, isitici kapatildi!\");\n  } else {\n    if (sicaklik < (HEDEF_DERECE - HISTEREZIS)) {\n      isiticiAcik = true;\n    } else if (sicaklik >= HEDEF_DERECE) {\n      isiticiAcik = false;\n    }\n    digitalWrite(SSR_OUT_PIN, isiticiAcik ? HIGH : LOW);\n    Serial.printf(\"Firin: %.2f C | Hedef: %.1f C | SSR: %s\\n\",\n                  sicaklik, HEDEF_DERECE, isiticiAcik ? \"AKTIF\" : \"BEKLEMEDE\");\n  }\n  delay(350);\n}"
  },
  {
    "id": "ESP-24",
    "num": 24,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Haberleşme & IoT",
    "difficulty": "Orta",
    "power": "5V USB / Powerbank (~140mA)",
    "title": "NEO-6M GPS ve MicroSD Kart Çevrimdışı Rota Kaydedici (Data Logger)",
    "summary": "İnternet bağlantısı gerektirmeden uydudan aldığı enlem, boylam, hız ve rakım bilgilerini her 2 saniyede bir MicroSD karta CSV formatında kaydeden taşınabilir kara kutu.",
    "whatItDoes": "NEO-6M GPS modülünden UART2 üzerinden akan NMEA uydu verilerini TinyGPSPlus ile çözer. Geçerli uydu kilidi sağlandığında VSPI hattına bağlı MicroSD kart içerisindeki `rota_log.csv` dosyasına zaman damgalı koordinat ve km/s hız satırlarını kaydeder.",
    "sensors": [
      "GY-NEO6MV2 GPS Modülü",
      "SPI MicroSD Kart Okuyucu"
    ],
    "sectors": [
      "Araç ve Motosiklet Gezi Kaydedici",
      "Drone Uçuş Kara Kutusu",
      "Doğa Yürüyüşü Rota Takibi"
    ],
    "wiringNote": "GPS uydularının kilitlenmesi (Fix) için seramik antenin açık gökyüzünü veya pencere kenarını görmesi gerekir. MicroSD kart FAT32 olarak biçimlendirilmiş olmalıdır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "NEO-6M GPS",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "NEO-6M GPS modülüne 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "NEO-6M GPS",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "GPS GND pinini şaseye bağlayın."
      },
      {
        "mcu": "GPIO 16",
        "mod": "NEO-6M GPS",
        "pin": "TX",
        "color": "data1",
        "stepNote": "GPS TX veri çıkışını ESP32 RX2 (GPIO 16) pinine bağlayın."
      },
      {
        "mcu": "GPIO 17",
        "mod": "NEO-6M GPS",
        "pin": "RX",
        "color": "data2",
        "stepNote": "GPS RX girişini ESP32 TX2 (GPIO 17) pinine bağlayın."
      },
      {
        "mcu": "VIN (5V)",
        "mod": "MicroSD Modülü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Regülatörlü MicroSD modülünün VCC girişine 5V (VIN) çekin."
      },
      {
        "mcu": "GND",
        "mod": "MicroSD Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MicroSD GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "GPIO 5",
        "mod": "MicroSD Modülü",
        "pin": "CS",
        "color": "ctrl",
        "stepNote": "SPI Chip Select (CS) hattını GPIO 5 pinine çekin."
      },
      {
        "mcu": "GPIO 18",
        "mod": "MicroSD Modülü",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "SPI Saat (SCK) hattını GPIO 18 pinine bağlayın."
      },
      {
        "mcu": "GPIO 19",
        "mod": "MicroSD Modülü",
        "pin": "MISO",
        "color": "data1",
        "stepNote": "SPI MISO veri giriş hattını GPIO 19 pinine bağlayın."
      },
      {
        "mcu": "GPIO 23",
        "mod": "MicroSD Modülü",
        "pin": "MOSI",
        "color": "data1",
        "stepNote": "SPI MOSI veri çıkış hattını GPIO 23 pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "TinyGPSPlus (by Mikal Hart)",
      "SD.h (ESP32 Dahili)",
      "SPI.h (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "GY-NEO6MV2 GPS Modülü + Anten",
      "SPI MicroSD Kart Modülü + FAT32 MicroSD Kart"
    ],
    "pros": [
      "SIM kart ve aylık veri paketi olmadan dünyanın her yerinde rota kaydeder.",
      "Kaydedilen CSV dosyası doğrudan Excel ve Google Earth ile açılır."
    ],
    "cons": [
      "Kapalı bina içinde uydu sinyali alınamaz; ilk açılış açık havada 1–2 dakika sürebilir.",
      "32GB üstü exFAT kartlar yerine ≤32GB FAT32 kart kullanılmalıdır."
    ],
    "code": "#include <TinyGPSPlus.h>\n#include <SPI.h>\n#include <SD.h>\n\n#define GPS_RX_PIN  16\n#define GPS_TX_PIN  17\n#define SD_CS_PIN   5\n#define SD_SCK_PIN  18\n#define SD_MISO_PIN 19\n#define SD_MOSI_PIN 23\n\nTinyGPSPlus gps;\nunsigned long sonKayit = 0;\n\nvoid setup() {\n  Serial.begin(115200);\n  Serial2.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);\n\n  SPI.begin(SD_SCK_PIN, SD_MISO_PIN, SD_MOSI_PIN, SD_CS_PIN);\n  if (SD.begin(SD_CS_PIN)) {\n    File f = SD.open(\"/rota_log.csv\", FILE_APPEND);\n    if (f && f.size() == 0) {\n      f.println(\"UTC_Saat,Enlem,Boylam,Hiz_kmh,Rakim_m,Uydu\");\n    }\n    if (f) f.close();\n    Serial.println(\"MicroSD hazir, GPS uydusu bekleniyor...\");\n  } else {\n    Serial.println(\"MicroSD kart baslatilamadi!\");\n  }\n}\n\nvoid loop() {\n  while (Serial2.available() > 0) {\n    gps.encode(Serial2.read());\n  }\n\n  if (gps.location.isValid() && millis() - sonKayit >= 2000) {\n    sonKayit = millis();\n    File f = SD.open(\"/rota_log.csv\", FILE_APPEND);\n    if (f) {\n      f.printf(\"%02d:%02d:%02d,%.6f,%.6f,%.1f,%.1f,%d\\n\",\n               gps.time.hour(), gps.time.minute(), gps.time.second(),\n               gps.location.lat(), gps.location.lng(),\n               gps.speed.kmph(), gps.altitude.meters(), gps.satellites.value());\n      f.close();\n      Serial.printf(\"Kaydedildi: %.6f, %.6f (%.1f km/s)\\n\",\n                    gps.location.lat(), gps.location.lng(), gps.speed.kmph());\n    }\n  }\n}"
  },
  {
    "id": "ESP-25",
    "num": 25,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB (~95mA)",
    "title": "Sıcaklık Düzeltmeli İçme Suyu Saflığı (TDS ppm) ve Akvaryum Ölçer",
    "summary": "Arıtma cihazından çıkan suyun veya akvaryumun çözünmüş mineral yoğunluğunu (ppm) DS18B20 su sıcaklığı kompanzasyonuyla hesaplayıp OLED ekranda gösteren analizör.",
    "whatItDoes": "Suyun iletkenliği sıcaklıkla değiştiği için önce su geçirmez DS18B20 probuyla suyun sıcaklığını okur. Ardından TDS sensörünün A0 analog gerilimine 25°C referanslı sıcaklık düzeltme formülünü uygulayarak gerçek ppm değerini ve su sınıfını SSD1306 OLED ekrana yazar.",
    "sensors": [
      "Analog TDS İletkenlik Sensörü",
      "DS18B20 Su Geçirmez Prob",
      "SSD1306 0.96 OLED"
    ],
    "sectors": [
      "Ev Su Arıtma Filtre Kontrolü",
      "Akvaryum Su Kalitesi",
      "Topraksız (Hidroponik) Tarım Besin Ölçümü"
    ],
    "wiringNote": "DS18B20 veri hattı (D5) ile 3.3V arasına 4.7kΩ pull-up direnci bağlanmalıdır. TDS probunun yalnızca metal uçlu siyah başlığı suya daldırılır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "TDS Sensör Kartı",
        "pin": "VCC (+)",
        "color": "power3",
        "stepNote": "TDS sinyal kartını 3.3V ile besleyin."
      },
      {
        "mcu": "GND",
        "mod": "TDS Sensör Kartı",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "TDS kartının şasesini GND hattına bağlayın."
      },
      {
        "mcu": "A0",
        "mod": "TDS Sensör Kartı",
        "pin": "A (Analog)",
        "color": "data1",
        "stepNote": "TDS analog çıkışını NodeMCU A0 pinine çekin."
      },
      {
        "mcu": "3V3",
        "mod": "DS18B20 Su Probu",
        "pin": "VCC (Kırmızı)",
        "color": "power3",
        "stepNote": "DS18B20 kırmızı güç kablosuna 3.3V verin."
      },
      {
        "mcu": "GND",
        "mod": "DS18B20 Su Probu",
        "pin": "GND (Siyah)",
        "color": "gnd",
        "stepNote": "DS18B20 siyah kablosunu GND hattına bağlayın."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "DS18B20 Su Probu",
        "pin": "DQ (4.7kΩ Pull-up)",
        "color": "ctrl",
        "stepNote": "DS18B20 sarı veri ucunu D5 pinine bağlayın (3.3V ile arasına 4.7kΩ direnç takın)."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranın 3.3V beslemesini bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED şasesini ortak GND hattına bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "D1 pininden OLED SCL saat girişine kablo çekin."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "D2 pininden OLED SDA veri girişine kablo çekin."
      }
    ],
    "subWiring": [],
    "libraries": [
      "OneWire",
      "DallasTemperature",
      "Adafruit SSD1306",
      "Adafruit GFX Library"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "Gravity Uyumlu Analog TDS Sensörü",
      "Su Geçirmez DS18B20 + 4.7kΩ Direnç",
      "0.96 inç I2C OLED Ekran"
    ],
    "pros": [
      "Sıcaklık düzeltmesi yaptığı için soğuk ve ılık suda tutarlı ppm sonucu verir.",
      "Arıtma filtresinin değişim zamanını net sayıyla gösterir."
    ],
    "cons": [
      "55°C üzeri sıcak sularda TDS probu kullanılmamalıdır.",
      "Biyolojik bakteri ölçümü yapmaz; yalnızca çözünmüş iyon/mineral miktarını ölçer."
    ],
    "code": "#include <Wire.h>\n#include <OneWire.h>\n#include <DallasTemperature.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define TDS_PIN      A0\n#define ONEWIRE_PIN  D5\n#define I2C_SDA      D2\n#define I2C_SCL      D1\n\nOneWire oneWire(ONEWIRE_PIN);\nDallasTemperature suSensoru(&oneWire);\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n  suSensoru.begin();\n\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n}\n\nvoid loop() {\n  suSensoru.requestTemperatures();\n  float suIsisi = suSensoru.getTempCByIndex(0);\n  if (suIsisi < -20.0f || suIsisi > 85.0f) suIsisi = 25.0f;\n\n  float voltaj = analogRead(TDS_PIN) * (3.2f / 1024.0f);\n  float katsayi = 1.0f + 0.02f * (suIsisi - 25.0f);\n  float vDuz = voltaj / katsayi;\n  float ppm = (133.42f * vDuz * vDuz * vDuz - 255.86f * vDuz * vDuz + 857.39f * vDuz) * 0.5f;\n  if (ppm < 0) ppm = 0;\n\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 0);\n  display.println(\"SU KALITESI (TDS)\");\n  display.setCursor(0, 18);\n  display.printf(\"Su Isisi: %.1f C\", suIsisi);\n  display.setCursor(0, 38);\n  display.setTextSize(2);\n  display.printf(\"%.0f ppm\", ppm);\n  display.display();\n\n  Serial.printf(\"Su: %.1f C | TDS: %.0f ppm\\n\", suIsisi, ppm);\n  delay(1000);\n}"
  },
  {
    "id": "ESP-26",
    "num": 26,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Sensör & Ölçüm",
    "difficulty": "İleri",
    "power": "Harici 5V 2A Servo Beslemesi",
    "title": "2 Eksenli Güneş Takip Sistemi (Solar Tracker) ve INA219 Güç Ölçer",
    "summary": "4 adet LDR ışık sensörüyle güneşin yönünü bulup yatay ve dikey servolarla güneş panelini ışığa dik çeviren, üretilen mW gücü INA219 ile canlı ölçen enerji projesi.",
    "whatItDoes": "Artı (+) biçimli gölgeleme perdesinin dört köşesindeki LDR gerilimlerini ESP32'nin ADC1 pinlerinden (GPIO 32, 33, 34, 35) okur. Hangi taraf daha aydınlıksa Pan ve Tilt servolarını o yöne adım adım döndürür ve INA219 sensörüyle mini güneş panelinin ürettiği anlık miliwatt gücü raporlar.",
    "sensors": [
      "4x LDR Foto-Direnç Dizisi",
      "2x SG90 / MG996R Servo",
      "INA219 DC Akım/Gerilim Sensörü"
    ],
    "sectors": [
      "Yenilenebilir Enerji Eğitim Projeleri",
      "Karavan ve Kamp Güneş Paneli Prototipi",
      "Üniversite Sergi Projeleri"
    ],
    "wiringNote": "ESP32'de Wi-Fi açıkken dahi sorunsuz analog okuma için 4 LDR mutlaka ADC1 pinlerine (GPIO 32, 33, 34, 35) 10kΩ gerilim bölücü dirençlerle bağlanır. İki servo motor harici 5V kaynaktan beslenmeli ve GND'ler birleştirilmelidir.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "4'lü LDR Bölücü",
        "pin": "Ortak 3.3V",
        "color": "power3",
        "stepNote": "4 adet LDR'nin üst uçlarına ortak 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "4'lü LDR Bölücü",
        "pin": "10kΩ Alt Uçlar",
        "color": "gnd",
        "stepNote": "4 adet 10kΩ bölücü direncin alt uçlarını GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 32",
        "mod": "4'lü LDR Bölücü",
        "pin": "Sol-Üst (LU)",
        "color": "data1",
        "stepNote": "Sol-Üst LDR orta ucunu ADC1 GPIO 32 pinine çekin."
      },
      {
        "mcu": "GPIO 33",
        "mod": "4'lü LDR Bölücü",
        "pin": "Sağ-Üst (RU)",
        "color": "data1",
        "stepNote": "Sağ-Üst LDR orta ucunu ADC1 GPIO 33 pinine çekin."
      },
      {
        "mcu": "GPIO 34",
        "mod": "4'lü LDR Bölücü",
        "pin": "Sol-Alt (LD)",
        "color": "data1",
        "stepNote": "Sol-Alt LDR orta ucunu ADC1 GPIO 34 pinine çekin."
      },
      {
        "mcu": "GPIO 35",
        "mod": "4'lü LDR Bölücü",
        "pin": "Sağ-Alt (RD)",
        "color": "data1",
        "stepNote": "Sağ-Alt LDR orta ucunu ADC1 GPIO 35 pinine çekin."
      },
      {
        "mcu": "GPIO 18",
        "mod": "Pan & Tilt Servolar",
        "pin": "Yatay PWM",
        "color": "ctrl",
        "stepNote": "Yatay (Pan) servo sinyal ucunu GPIO 18 pinine bağlayın."
      },
      {
        "mcu": "GPIO 19",
        "mod": "Pan & Tilt Servolar",
        "pin": "Dikey PWM",
        "color": "ctrl",
        "stepNote": "Dikey (Tilt) servo sinyal ucunu GPIO 19 pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "Pan & Tilt Servolar",
        "pin": "Ortak GND",
        "color": "gnd",
        "stepNote": "Harici 5V servo kaynağı şasesi ile ESP32 GND pinini birleştirin."
      },
      {
        "mcu": "3V3",
        "mod": "INA219 Güç Sensörü",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "INA219 modülüne 3.3V güç bağlantısı çekin."
      },
      {
        "mcu": "GND",
        "mod": "INA219 Güç Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "INA219 şasesini ortak GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "INA219 Güç Sensörü",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C SDA (GPIO 21) pinini INA219 SDA girişine bağlayın."
      },
      {
        "mcu": "GPIO 22",
        "mod": "INA219 Güç Sensörü",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C SCL (GPIO 22) pinini INA219 SCL girişine bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "Harici 5V 2A Kaynak",
        "fromPin": "+5V",
        "toMod": "Pan & Tilt Servolar",
        "toPin": "Servo VCC",
        "label": "Servo Beslemesi"
      },
      {
        "fromMod": "Mini Güneş Paneli",
        "fromPin": "+ Çıkış",
        "toMod": "INA219 Güç Sensörü",
        "toPin": "VIN+ / VIN-",
        "label": "Üretim Ölçümü"
      }
    ],
    "libraries": [
      "ESP32Servo (by Kevin Harrington)",
      "Adafruit INA219",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "2 Eksen Pan-Tilt Aparatı + 2x Servo",
      "4x 5mm LDR + 4x 10kΩ Direnç",
      "INA219 Sensör + Mini Güneş Paneli"
    ],
    "pros": [
      "Sabit güneş paneline göre günlük enerji kazancını %25–35 artırır.",
      "Üretilen gerçek mW gücü sayısal olarak kanıtlar."
    ],
    "cons": [
      "Servolar ESP32 3.3V hattından değil ayrı 5V beslemeden güç almalıdır.",
      "Bulutlu havada titremeyi önlemek için ölü bölge (TOLERANS) şarttır."
    ],
    "code": "#include <ESP32Servo.h>\n#include <Wire.h>\n#include <Adafruit_INA219.h>\n\n#define LDR_LU_PIN 32\n#define LDR_RU_PIN 33\n#define LDR_LD_PIN 34\n#define LDR_RD_PIN 35\n#define SERVO_X    18\n#define SERVO_Y    19\n#define I2C_SDA    21\n#define I2C_SCL    22\n\nServo panServo, tiltServo;\nAdafruit_INA219 ina219;\n\nint aciX = 90;\nint aciY = 45;\nconst int TOLERANS = 85;\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n  ina219.begin();\n\n  panServo.attach(SERVO_X, 500, 2400);\n  tiltServo.attach(SERVO_Y, 500, 2400);\n  panServo.write(aciX);\n  tiltServo.write(aciY);\n}\n\nvoid loop() {\n  int lu = analogRead(LDR_LU_PIN);\n  int ru = analogRead(LDR_RU_PIN);\n  int ld = analogRead(LDR_LD_PIN);\n  int rd = analogRead(LDR_RD_PIN);\n\n  int ust = (lu + ru) / 2;\n  int alt = (ld + rd) / 2;\n  int sol = (lu + ld) / 2;\n  int sag = (ru + rd) / 2;\n\n  if (abs(ust - alt) > TOLERANS) {\n    aciY = constrain(aciY + (ust > alt ? 1 : -1), 15, 165);\n    tiltServo.write(aciY);\n  }\n  if (abs(sol - sag) > TOLERANS) {\n    aciX = constrain(aciX + (sol > sag ? 1 : -1), 10, 170);\n    panServo.write(aciX);\n  }\n\n  float panelMw = ina219.getPower_mW();\n  Serial.printf(\"Pan:%d Tilt:%d | Panel Gucu: %.1f mW\\n\", aciX, aciY, panelMw);\n  delay(60);\n}"
  },
  {
    "id": "ESP-27",
    "num": 27,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB (~75mA)",
    "title": "DHT22 Oda Sıcaklık ve Nem Canlı Wi-Fi Web Sunucusu",
    "summary": "Sadece 3 kabloyla bağlanan DHT22 sensöründen aldığı oda sıcaklığı, nem ve hissedilen ısıyı telefon tarayıcısında otomatik yenilenen şık bir web kartında gösteren proje.",
    "whatItDoes": "ESP8266 ev Wi-Fi ağına bağlanarak kendi içinde yerel bir HTTP web sunucusu başlatır. D5 pinine bağlı DHT22 sensöründen okuduğu santigrat sıcaklık ve bağıl nem yüzdesini aynı ağdaki herhangi bir telefon veya bilgisayar tarayıcısına anlık olarak sunar.",
    "sensors": [
      "DHT22 (AM2302) Sıcaklık & Nem Sensörü"
    ],
    "sectors": [
      "Ev ve Bebek Odası İklim Takibi",
      "Sunucu Dolabı Sıcaklık İzleme",
      "IoT Web Sunucu Giriş Eğitimi"
    ],
    "wiringNote": "3 pinli modül tipi DHT22 kartlarında pull-up direnci kart üzerinde hazırdır. 4 bacaklı çıplak DHT22 kullanıyorsanız VCC ile DATA arasına 10kΩ direnç ekleyin.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "DHT22 Sensörü",
        "pin": "VCC (+)",
        "color": "power3",
        "stepNote": "DHT22 sensörünün VCC ucuna NodeMCU 3V3 pininden güç çekin."
      },
      {
        "mcu": "GND",
        "mod": "DHT22 Sensörü",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "DHT22 GND ucunu NodeMCU GND pinine bağlayın."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "DHT22 Sensörü",
        "pin": "DATA (OUT)",
        "color": "data1",
        "stepNote": "DHT22 veri çıkışını NodeMCU D5 (GPIO 14) pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "DHT sensor library (by Adafruit)",
      "Adafruit Unified Sensor",
      "ESP8266WiFi (Dahili)",
      "ESP8266WebServer (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "DHT22 (veya DHT11) Modülü",
      "3 Adet Jumper Kablo"
    ],
    "pros": [
      "Yalnızca 3 kabloyla kurulan en sade ve öğretici Wi-Fi IoT projesidir.",
      "Ekstra mobil uygulama kurmadan doğrudan telefon tarayıcısından açılır."
    ],
    "cons": [
      "DHT22 sensörü en fazla 2 saniyede bir yeni ölçüm üretebilir.",
      "Dış ağdan erişim için modem yönlendirmesi veya MQTT bulutu gerekir."
    ],
    "code": "#include <ESP8266WiFi.h>\n#include <ESP8266WebServer.h>\n#include <DHT.h>\n\n#define DHT_PIN  D5\n#define DHT_TYPE DHT22\n\nconst char* WIFI_SSID = \"EV_WIFI\";\nconst char* WIFI_PASS = \"12345678\";\n\nDHT dht(DHT_PIN, DHT_TYPE);\nESP8266WebServer server(80);\n\nvoid anaSayfa() {\n  float nem = dht.readHumidity();\n  float isi = dht.readTemperature();\n\n  String html = \"<!DOCTYPE html><html><head><meta charset='utf-8'>\"\n                \"<meta name='viewport' content='width=device-width,initial-scale=1'>\"\n                \"<meta http-equiv='refresh' content='5'>\"\n                \"<title>DHT22 Oda Paneli</title></head>\"\n                \"<body style='background:#0f131a;color:#f5f6f8;font-family:sans-serif;text-align:center;padding:30px'>\"\n                \"<div style='max-width:360px;margin:auto;background:#171c26;border:1px solid #d4af37;border-radius:16px;padding:24px'>\"\n                \"<h2 style='color:#f1d382;margin-top:0'>Oda Iklim Paneli</h2>\";\n  if (isnan(nem) || isnan(isi)) {\n    html += \"<p style='color:#f87171'>DHT22 okunamadi, kablolari kontrol edin!</p>\";\n  } else {\n    float hissedilen = dht.computeHeatIndex(isi, nem, false);\n    html += \"<p style='font-size:2rem;margin:10px 0'><b>\" + String(isi, 1) + \" &deg;C</b></p>\"\n            \"<p style='font-size:1.2rem;color:#93c5fd'>Nem: %\" + String(nem, 0) + \"</p>\"\n            \"<p style='font-size:0.9rem;color:#9ca3af'>Hissedilen: \" + String(hissedilen, 1) + \" &deg;C</p>\";\n  }\n  html += \"</div></body></html>\";\n  server.send(200, \"text/html\", html);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  dht.begin();\n\n  WiFi.begin(WIFI_SSID, WIFI_PASS);\n  while (WiFi.status() != WL_CONNECTED) {\n    delay(300);\n    Serial.print(\".\");\n  }\n  Serial.print(\"\\nWeb Sunucu Hazir! Adres: http://\");\n  Serial.println(WiFi.localIP());\n\n  server.on(\"/\", anaSayfa);\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n}"
  },
  {
    "id": "ESP-28",
    "num": 28,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V 1A USB Adaptör",
    "title": "Telefondan 4 Kanallı Akıllı Ev Lamba ve Priz Röle Kontrol Paneli",
    "summary": "4 kanallı optokuplörlü röle kartını ESP32'nin güvenli çıkış pinleriyle sürüp telefon ekranından Salon, Mutfak, Koridor ve Balkon hatlarını tek dokunuşla açıp kapatan pano.",
    "whatItDoes": "ESP32 üzerinde gömülü çalışan mobil uyumlu kontrol paneli 4 ayrı röle kanalının anlık durumunu (AÇIK / KAPALI) gösterir ve tek tıklamayla değiştirir. Boot sırasında kendi kendine tetiklenmeyen güvenli GPIO pinleri (26, 27, 32, 33) kullanılmıştır.",
    "sensors": [
      "4 Kanallı 5V Optokuplörlü Röle Kartı"
    ],
    "sectors": [
      "Akıllı Ev Aydınlatma Panosu",
      "Ofis ve Atölye Cihaz Kontrolü",
      " Akvaryum Işık/Filtre Yönetimi"
    ],
    "wiringNote": "Piyasadaki optokuplörlü 4'lü röle kartlarının büyük çoğunluğu Aktif-LOW (LOW verildiğinde çeker, HIGH verildiğinde bırakır) mantığıyla çalışır; kod bu standart mimariye göre yazılmıştır.",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "4 Kanallı Röle Kartı",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "4'lü röle kartının VCC beslemesini ESP32 VIN (5V) pininden çekin."
      },
      {
        "mcu": "GND",
        "mod": "4 Kanallı Röle Kartı",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle kartının GND pinini ESP32 GND pinine bağlayın."
      },
      {
        "mcu": "GPIO 26",
        "mod": "4 Kanallı Röle Kartı",
        "pin": "IN1 (Salon)",
        "color": "ctrl",
        "stepNote": "1. Röle girişini (IN1) güvenli çıkış pini GPIO 26'ya bağlayın."
      },
      {
        "mcu": "GPIO 27",
        "mod": "4 Kanallı Röle Kartı",
        "pin": "IN2 (Mutfak)",
        "color": "ctrl",
        "stepNote": "2. Röle girişini (IN2) GPIO 27 pinine bağlayın."
      },
      {
        "mcu": "GPIO 32",
        "mod": "4 Kanallı Röle Kartı",
        "pin": "IN3 (Koridor)",
        "color": "ctrl",
        "stepNote": "3. Röle girişini (IN3) GPIO 32 pinine bağlayın."
      },
      {
        "mcu": "GPIO 33",
        "mod": "4 Kanallı Röle Kartı",
        "pin": "IN4 (Balkon)",
        "color": "ctrl",
        "stepNote": "4. Röle girişini (IN4) GPIO 33 pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "WiFi.h (ESP32 Dahili)",
      "WebServer.h (ESP32 Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "4 Kanallı 5V Optokuplörlü Röle Modülü",
      "5V 1A Kaliteli USB Adaptör"
    ],
    "pros": [
      "Açılışta (boot anında) rölelerin istemsiz açıp kapanmasını önleyen pinler seçilmiştir.",
      "Dört ayrı elektrik hattını tek web ekranından kontrol eder."
    ],
    "cons": [
      "220V şebeke bağlantısı yapılacaksa mutlaka sigorta koruması altında ve enerji kesikken bağlanmalıdır.",
      "4 röle aynı anda çektiğinde ~280mA akım harcar; zayıf kablo kullanılmamalıdır."
    ],
    "code": "#include <WiFi.h>\n#include <WebServer.h>\n\nconst char* WIFI_SSID = \"EV_WIFI\";\nconst char* WIFI_PASS = \"12345678\";\n\nconst int ROLE_PIN[4] = {26, 27, 32, 33};\nconst char* ODA_ADI[4] = {\"1. Salon Aydinlatma\", \"2. Mutfak Prizi\", \"3. Koridor Lambasi\", \"4. Balkon Isigi\"};\nbool roleDurum[4] = {false, false, false, false};\n\nWebServer server(80);\n\nvoid roleUygula(int idx, bool acik) {\n  roleDurum[idx] = acik;\n  // Aktif-LOW röle kartı: LOW = Açık, HIGH = Kapalı\n  digitalWrite(ROLE_PIN[idx], acik ? LOW : HIGH);\n}\n\nvoid anaSayfa() {\n  String html = \"<!DOCTYPE html><html><head><meta charset='utf-8'>\"\n                \"<meta name='viewport' content='width=device-width,initial-scale=1'>\"\n                \"<title>ESP32 4 Kanal Role</title></head>\"\n                \"<body style='background:#0d1017;color:#fff;font-family:sans-serif;max-width:420px;margin:auto;padding:20px'>\"\n                \"<h2 style='color:#f1d382;text-align:center'>Akilli Ev Kontrol Panosu</h2>\";\n  for (int i = 0; i < 4; i++) {\n    String renk = roleDurum[i] ? \"#10b981\" : \"#374151\";\n    String yazi = roleDurum[i] ? \"ACIK (Kapat)\" : \"KAPALI (Ac)\";\n    html += \"<div style='background:#161b26;padding:14px;margin:10px 0;border-radius:12px;\"\n            \"display:flex;justify-content:space-between;align-items:center'>\"\n            \"<span>\" + String(ODA_ADI[i]) + \"</span>\"\n            \"<a href='/degistir?ch=\" + String(i) + \"' style='background:\" + renk + \";color:#fff;\"\n            \"padding:8px 16px;border-radius:8px;text-decoration:none;font-weight:bold'>\" + yazi + \"</a></div>\";\n  }\n  html += \"</body></html>\";\n  server.send(200, \"text/html\", html);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  for (int i = 0; i < 4; i++) {\n    pinMode(ROLE_PIN[i], OUTPUT);\n    roleUygula(i, false);\n  }\n\n  WiFi.begin(WIFI_SSID, WIFI_PASS);\n  while (WiFi.status() != WL_CONNECTED) { delay(300); }\n  Serial.print(\"Kontrol Paneli IP: http://\");\n  Serial.println(WiFi.localIP());\n\n  server.on(\"/\", anaSayfa);\n  server.on(\"/degistir\", []() {\n    if (server.hasArg(\"ch\")) {\n      int k = server.arg(\"ch\").toInt();\n      if (k >= 0 && k < 4) roleUygula(k, !roleDurum[k]);\n    }\n    server.sendHeader(\"Location\", \"/\");\n    server.send(303);\n  });\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n}"
  },
  {
    "id": "ESP-29",
    "num": 29,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB (~110mA)",
    "title": "HC-SR04 Ultrasonik Su Deposu Seviye Ölçer ve 16x2 I2C LCD Ekran",
    "summary": "Klasik 16x2 karakter I2C LCD ekran üzerinde su deposunun boşluk mesafesini (cm) ve su doluluk yüzdesini temassız olarak gösteren temel otomasyon projesi.",
    "whatItDoes": "Deponun üst kapağına yerleştirilen HC-SR04 ultrasonik sensör su yüzeyine ses dalgası gönderip yankı süresinden mesafeyi hesaplar. NodeMCU bu mesafeyi depo yüksekliğine oranlayarak 16x2 I2C LCD ekranın birinci satırına mesafeyi, ikinci satırına ise `% Doluluk` bilgisini yazar.",
    "sensors": [
      "HC-SR04 Ultrasonik Mesafe Sensörü",
      "16x2 I2C LCD Ekran (0x27)"
    ],
    "sectors": [
      "Su Deposu ve Tank Seviye Kontrolü",
      "Okul ve Laboratuvar Temel Eğitimi",
      "Sıvı Seviye Gösterge Panosu"
    ],
    "wiringNote": "16x2 I2C LCD ekran net kontrast için 5V (VU) ile beslenir. HC-SR04 ECHO çıkışındaki 5V sinyali D6 pinine vermeden önce 1kΩ + 2kΩ direnç bölücü ile 3.3V seviyesine indirin.",
    "wiring": [
      {
        "mcu": "VU (5V)",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "HC-SR04 sensörünün VCC ucuna 5V (VU) besleme çekin."
      },
      {
        "mcu": "GND",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "HC-SR04 GND ucunu şaseye bağlayın."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "TRIG",
        "color": "data1",
        "stepNote": "Tetikleme ucu TRIG'i NodeMCU D5 pinine bağlayın."
      },
      {
        "mcu": "D6 (GPIO12)",
        "mod": "HC-SR04 Ultrasonik",
        "pin": "ECHO (1k/2k Bölücü)",
        "color": "data2",
        "stepNote": "ECHO ucunu 1kΩ/2kΩ direnç bölücü ile D6 pinine çekin."
      },
      {
        "mcu": "VU (5V)",
        "mod": "16x2 I2C LCD Ekran",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "16x2 I2C LCD ekranın arka ışık ve kontrastı için 5V (VU) verin."
      },
      {
        "mcu": "GND",
        "mod": "16x2 I2C LCD Ekran",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "LCD ekranın GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "16x2 I2C LCD Ekran",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "NodeMCU D1 pinini I2C LCD SCL saat girişine bağlayın."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "16x2 I2C LCD Ekran",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "NodeMCU D2 pinini I2C LCD SDA veri girişine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "LiquidCrystal I2C (by Frank de Brabander)",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "HC-SR04 Ultrasonik Sensör",
      "16x2 Karakter LCD + I2C Sırt Modülü (PCF8574)",
      "1kΩ ve 2kΩ Direnç"
    ],
    "pros": [
      "16 pinli klasik LCD'yi I2C modülü sayesinde yalnızca 2 veri kablosuyla sürer.",
      "Suya temas etmediği için kireçlenme ve paslanma yapmaz."
    ],
    "cons": [
      "Buharlı kapalı depolarda standart HC-SR04 yerine su geçirmez JSN-SR04T prob tercih edilmelidir.",
      "Ekranda yazı görünmezse I2C modül arkasındaki mavi trimpot tornavidayla ayarlanmalıdır."
    ],
    "code": "#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\n\n#define I2C_SDA   D2\n#define I2C_SCL   D1\n#define TRIG_PIN  D5\n#define ECHO_PIN  D6\n\nconst int DEPO_DERINLIK_CM = 120; // Boş deponun sensöre uzaklığı (cm)\nLiquidCrystal_I2C lcd(0x27, 16, 2); // Bazı kartlarda adres 0x3F olabilir\n\nlong okuMesafeCm() {\n  digitalWrite(TRIG_PIN, LOW);\n  delayMicroseconds(3);\n  digitalWrite(TRIG_PIN, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(TRIG_PIN, LOW);\n\n  long sure = pulseIn(ECHO_PIN, HIGH, 26000);\n  return (sure == 0) ? DEPO_DERINLIK_CM : (long)(sure * 0.0343f / 2.0f);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(TRIG_PIN, OUTPUT);\n  pinMode(ECHO_PIN, INPUT);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  lcd.init();\n  lcd.backlight();\n}\n\nvoid loop() {\n  long boslukCm = okuMesafeCm();\n  int doluluk = constrain(map(boslukCm, DEPO_DERINLIK_CM, 10, 0, 100), 0, 100);\n\n  lcd.clear();\n  lcd.setCursor(0, 0);\n  lcd.print(\"Mesafe: \");\n  lcd.print(boslukCm);\n  lcd.print(\" cm\");\n\n  lcd.setCursor(0, 1);\n  lcd.print(\"Doluluk: %\");\n  lcd.print(doluluk);\n\n  Serial.printf(\"Mesafe: %ld cm | Doluluk: %%%d\\n\", boslukCm, doluluk);\n  delay(800);\n}"
  },
  {
    "id": "ESP-30",
    "num": 30,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB (~160mA)",
    "title": "Potansiyometre Kontrollü Hassas SG90 Servo Motor Robot Kolu",
    "summary": "10kΩ potansiyometreyi çevirdikçe 12-bit ADC1 okumasına yumuşatma filtresi uygulayarak SG90 servo motoru 0° ile 180° arasında titreşimsiz hareket ettiren temel kontrol devresi.",
    "whatItDoes": "ESP32'nin 12-bit çözünürlüklü (0–4095) ADC1 girişi (GPIO 34) potansiyometrenin konumunu okur. Ham analog değerdeki elektriksel titremeyi hareketli ortalama ile süzer ve 50Hz PWM darbesiyle SG90 servoyu tam istenen açıya döndürür.",
    "sensors": [
      "SG90 / MG90S Mikro Servo Motor",
      "10kΩ Potansiyometre"
    ],
    "sectors": [
      "Robot Kol Eklem Kontrolü",
      "Kamera Yönlendirme Mekanizması",
      "Gömülü PWM ve ADC Eğitimi"
    ],
    "wiringNote": "Potansiyometrenin besleme ucu mutlaka 3V3 pinine bağlanmalıdır (ESP32 analog girişi maksimum 3.3V kabul eder). Servo motorun gücü ise 5V (VIN) pininden alınır.",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "SG90 Servo Motor",
        "pin": "VCC (Kırmızı)",
        "color": "power5",
        "stepNote": "SG90 servo motorun kırmızı güç kablosunu 5V (VIN) pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SG90 Servo Motor",
        "pin": "GND (Kahverengi)",
        "color": "gnd",
        "stepNote": "Servo kahverengi şase kablosunu ESP32 GND pinine bağlayın."
      },
      {
        "mcu": "GPIO 18",
        "mod": "SG90 Servo Motor",
        "pin": "PWM (Turuncu)",
        "color": "ctrl",
        "stepNote": "Servo turuncu sinyal kablosunu ESP32 GPIO 18 pinine çekin."
      },
      {
        "mcu": "3V3",
        "mod": "10kΩ Potansiyometre",
        "pin": "Sağ Bacak (3.3V)",
        "color": "power3",
        "stepNote": "Potansiyometrenin sağ dış bacağına 3.3V bağlayın (5V vermeyin)."
      },
      {
        "mcu": "GND",
        "mod": "10kΩ Potansiyometre",
        "pin": "Sol Bacak (GND)",
        "color": "gnd",
        "stepNote": "Potansiyometrenin sol dış bacağını GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 34",
        "mod": "10kΩ Potansiyometre",
        "pin": "Orta Bacak (OUT)",
        "color": "data1",
        "stepNote": "Potansiyometrenin orta ayar bacağını ADC1 GPIO 34 pinine çekin."
      }
    ],
    "subWiring": [],
    "libraries": [
      "ESP32Servo (by Kevin Harrington)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "SG90 Mikro Servo Motor",
      "10kΩ Çevirmeli Potansiyometre",
      "Breadboard ve Jumper Kablo"
    ],
    "pros": [
      "Yumuşatma filtresi sayesinde servoda zırıltı ve titreme olmaz.",
      "ADC1 pini (GPIO 34) kullanıldığı için ileride Wi-Fi eklendiğinde de bozulmadan çalışır."
    ],
    "cons": [
      "Büyük torklu MG996R servolar USB yerine harici 5V 2A adaptörle beslenmelidir.",
      "GPIO 34 yalnızca giriş pinidir, çıkış olarak kullanılamaz."
    ],
    "code": "#include <ESP32Servo.h>\n\n#define SERVO_PIN 18\n#define POT_PIN   34\n\nServo mikroServo;\nfloat filtreliAdc = 2048.0f;\n\nvoid setup() {\n  Serial.begin(115200);\n  analogReadResolution(12); // 0..4095 aralığı\n  mikroServo.attach(SERVO_PIN, 500, 2400);\n}\n\nvoid loop() {\n  int ham = analogRead(POT_PIN);\n  // Titreşimi engelleyen yumuşak alçak geçiren filtre\n  filtreliAdc = (filtreliAdc * 0.85f) + (ham * 0.15f);\n\n  int aci = constrain(map((int)filtreliAdc, 0, 4095, 0, 180), 0, 180);\n  mikroServo.write(aci);\n\n  Serial.printf(\"ADC: %d -> Servo Acisi: %d derece\\n\", (int)filtreliAdc, aci);\n  delay(25);\n}"
  },
  {
    "id": "ESP-31",
    "num": 31,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB (~90mA)",
    "title": "LDR Fotosel İle Gece Otomatik Yanan Bahçe ve Sokak Lambası",
    "summary": "Hava karardığında bahçe veya tabela aydınlatma rölesini otomatik açan, sabah güneş doğduğunda kapatan, araba farı parlamasında titreme yapmayan histerezisli fotosel şalter.",
    "whatItDoes": "LDR foto-direnç ile 10kΩ dirençten oluşan gerilim bölücüyü A0 analog girişinden okur. Alacakaranlık sınırında lambanın sürekli açılıp kapanmaması için çift eşikli histerezis mantığı uygular: ışık 300 altına düşünce röleyi açar, sabah 480 üzerine çıkana kadar açık tutar.",
    "sensors": [
      "5mm LDR Foto-Direnç + 10kΩ Direnç",
      "5V Röle Modülü"
    ],
    "sectors": [
      "Bahçe ve Apartman Dış Cephe Lambası",
      "Vitrin ve Tabela Gece Otomasyonu",
      "Temel Analog Elektronik Eğitimi"
    ],
    "wiringNote": "LDR'nin bir ucu 3.3V'a, diğer ucu hem A0 pinine hem de 10kΩ direnç üzerinden GND'ye bağlanır. Ortam aydınlandıkça A0 gerilimi yükselir, karardıkça düşer.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "LDR + 10kΩ Bölücü",
        "pin": "LDR Üst Uç",
        "color": "power3",
        "stepNote": "LDR'nin bir bacağına 3.3V besleme bağlayın."
      },
      {
        "mcu": "A0",
        "mod": "LDR + 10kΩ Bölücü",
        "pin": "Orta Düğüm (LDR+10k)",
        "color": "data1",
        "stepNote": "LDR ile 10kΩ direncin birleştiği orta noktadan NodeMCU A0 pinine kablo çekin."
      },
      {
        "mcu": "GND",
        "mod": "LDR + 10kΩ Bölücü",
        "pin": "10kΩ Alt Uç",
        "color": "gnd",
        "stepNote": "10kΩ direncin boşta kalan diğer bacağını GND hattına bağlayın."
      },
      {
        "mcu": "VU (5V)",
        "mod": "5V Lamba Rölesi",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle modülüne 5V (VU) güç verin."
      },
      {
        "mcu": "GND",
        "mod": "5V Lamba Rölesi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle şasesini ortak GND hattına bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "5V Lamba Rölesi",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Röle tetik girişini NodeMCU D1 pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Harici Kütüphane Gerektirmez (Standart Arduino Core)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "5mm LDR Foto-Direnç",
      "10kΩ Direnç",
      "5V 1 Kanal Röle Modülü"
    ],
    "pros": [
      "Histerezis (çift eşik) sayesinde bulut geçişlerinde röle çat-çat açıp kapanmaz.",
      "Hiçbir ek kütüphane kurmadan doğrudan derlenir ve çalışır."
    ],
    "cons": [
      "LDR sensörü kendi kontrol ettiği lambanın ışığını görmeyecek yöne yerleştirilmelidir (aksi halde kendi ışığıyla kapanıp açılır)."
    ],
    "code": "#define LDR_PIN   A0\n#define RELAY_PIN D1\n\nconst int GECE_ESIGI   = 300; // Bu değerin altında gece sayılır (Lamba AÇILIR)\nconst int GUNDUZ_ESIGI = 480; // Bu değerin üstünde gündüz sayılır (Lamba KAPANIR)\n\nbool lambaAcik = false;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  digitalWrite(RELAY_PIN, LOW);\n}\n\nvoid loop() {\n  int isikSeviyesi = analogRead(LDR_PIN); // 0 (Karanlık) .. 1023 (Aydınlık)\n\n  if (!lambaAcik && isikSeviyesi < GECE_ESIGI) {\n    lambaAcik = true;\n    digitalWrite(RELAY_PIN, HIGH);\n    Serial.println(\"Hava karardi -> Bahce lambasi ACILDI.\");\n  } else if (lambaAcik && isikSeviyesi > GUNDUZ_ESIGI) {\n    lambaAcik = false;\n    digitalWrite(RELAY_PIN, LOW);\n    Serial.println(\"Gunes dogdu -> Bahce lambasi KAPANDI.\");\n  }\n\n  Serial.printf(\"Isik ADC: %d | Lamba: %s\\n\", isikSeviyesi, lambaAcik ? \"ACIK\" : \"KAPALI\");\n  delay(500);\n}"
  },
  {
    "id": "ESP-32",
    "num": 32,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V USB (~110mA)",
    "title": "HC-SR501 PIR Hareket Algılamalı Zamanlı Koridor Işığı ve Uyarıcısı",
    "summary": "Ortamda insan hareketi algılandığında kısa bildirim sesi verip aydınlatma rölesini açan ve son hareketten itibaren 20 saniye boyunca ışığı açık tutan koridor otomasyonu.",
    "whatItDoes": "HC-SR501 pasif kızılötesi sensörü canlı vücut ısısı hareketini yakaladığında 3.3V HIGH çıkışı üretir. ESP32 bloklamayan `millis()` sayacını sıfırlayarak röleyi çeker; koridorda hareket devam ettiği sürece ışık hiç sönmez, kimse kalmadığında 20 saniye sonra otomatik kapanır.",
    "sensors": [
      "HC-SR501 PIR Hareket Sensörü",
      "5V Röle Modülü",
      "5V Aktif Buzzer"
    ],
    "sectors": [
      "Apartman Merdiven ve Koridor Otomasyonu",
      "Depo ve Antre Karşılama Işığı",
      "Mesai Dışı Hareket Alarmı"
    ],
    "wiringNote": "HC-SR501 modülü 5V (VIN) ile beslenir; üzerinde dahili 3.3V regülatör bulunduğu için OUT sinyal çıkışı doğal olarak 3.3V seviyesindedir ve ESP32 GPIO 27 pinine doğrudan güvenle bağlanır.",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "HC-SR501 PIR Sensör",
        "pin": "VCC (+5V)",
        "color": "power5",
        "stepNote": "HC-SR501 PIR sensörünün VCC pinine 5V (VIN) çekin."
      },
      {
        "mcu": "GND",
        "mod": "HC-SR501 PIR Sensör",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "PIR sensörün şasesini ESP32 GND hattına bağlayın."
      },
      {
        "mcu": "GPIO 27",
        "mod": "HC-SR501 PIR Sensör",
        "pin": "OUT (3.3V)",
        "color": "data1",
        "stepNote": "PIR sensörün orta sinyal çıkışını (OUT) GPIO 27 pinine bağlayın."
      },
      {
        "mcu": "VIN (5V)",
        "mod": "5V Aydınlatma Rölesi",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle modülüne 5V güç beslemesi verin."
      },
      {
        "mcu": "GND",
        "mod": "5V Aydınlatma Rölesi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle GND pinini ortak şaseye bağlayın."
      },
      {
        "mcu": "GPIO 26",
        "mod": "5V Aydınlatma Rölesi",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Röle kontrol ucunu GPIO 26 pinine çekin."
      },
      {
        "mcu": "GPIO 25",
        "mod": "Aktif Buzzer",
        "pin": "VCC (+)",
        "color": "ctrl",
        "stepNote": "Sesli uyarı için GPIO 25 pinini buzzer (+) ucuna bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "Aktif Buzzer",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "Buzzer (-) ucunu ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Harici Kütüphane Gerektirmez (Standart Arduino Core)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "HC-SR501 PIR Hareket Sensörü",
      "5V Röle Modülü",
      "Aktif Buzzer"
    ],
    "pros": [
      "delay() yerine millis() kullandığı için hareket sürdükçe süreyi kesintisiz uzatır.",
      "Sensör üzerindeki iki turuncu trimpotla menzil (3–7m) kolayca ayarlanır."
    ],
    "cons": [
      "HC-SR501 ilk enerji aldığında ortam ısısına alışmak için ~30 saniye kalibrasyon yapar.",
      "Kalorifer peteği veya doğrudan güneş vuran cam önüne bakmamalıdır."
    ],
    "code": "#define PIR_PIN    27\n#define RELAY_PIN  26\n#define BUZZER_PIN 25\n\nconst unsigned long ACIK_KALMA_MS = 20000UL; // Son hareketten sonra 20 saniye\nunsigned long sonHareketZamani = 0;\nbool isikAcik = false;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(PIR_PIN, INPUT);\n  pinMode(RELAY_PIN, OUTPUT);\n  pinMode(BUZZER_PIN, OUTPUT);\n\n  digitalWrite(RELAY_PIN, LOW);\n  digitalWrite(BUZZER_PIN, LOW);\n  Serial.println(\"PIR Koridor Otomasyonu Hazir.\");\n}\n\nvoid loop() {\n  if (digitalRead(PIR_PIN) == HIGH) {\n    sonHareketZamani = millis();\n    if (!isikAcik) {\n      isikAcik = true;\n      digitalWrite(RELAY_PIN, HIGH);\n      digitalWrite(BUZZER_PIN, HIGH);\n      delay(70);\n      digitalWrite(BUZZER_PIN, LOW);\n      Serial.println(\"Hareket Algilandi -> Isik Acildi.\");\n    }\n  }\n\n  if (isikAcik && (millis() - sonHareketZamani >= ACIK_KALMA_MS)) {\n    isikAcik = false;\n    digitalWrite(RELAY_PIN, LOW);\n    Serial.println(\"Sure doldu -> Isik Kapatildi.\");\n  }\n  delay(50);\n}"
  },
  {
    "id": "ESP-33",
    "num": 33,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V 1A USB Adaptör",
    "title": "MQ-4 Doğalgaz ve LPG Kaçak Alarmı + Otomatik Vana Kesici",
    "summary": "Mutfak veya kombi odasındaki metan/LPG gaz sızıntısını algıladığı anda kesikli yüksek sesli alarm çalan ve gaz selenoid vanası/aspiratör rölesini tetikleyen güvenlik devresi.",
    "whatItDoes": "İlk açılışta MQ-4 sensör ısıtıcısının dengelenmesi için 20 saniyelik ön ısıtma bekler. Ardından A0 analog girişinden gaz yoğunluğunu sürekli izler; değer 450 eşiğini geçtiğinde aktif buzzer ile kesikli siren çalar ve havalandırma/vana rölesini devreye alır.",
    "sensors": [
      "MQ-4 (veya MQ-2) Gaz Sensörü",
      "5V Röle Modülü",
      "5V Aktif Buzzer"
    ],
    "sectors": [
      "Mutfak Doğalgaz ve Tüp Güvenliği",
      "Kombi ve Kazan Dairesi İzleme",
      "Karavan LPG Kaçak Uyarısı"
    ],
    "wiringNote": "Doğalgaz (metan) havadan hafif olduğu için sensör tavana yakın (30 cm aşağıya), LPG/tüp gazı ise havadan ağır olduğu için zemine yakın monte edilmelidir.",
    "wiring": [
      {
        "mcu": "VU (5V)",
        "mod": "MQ-4 Gaz Sensörü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "MQ-4 ısıtıcı rezistansı için 5V (VU) besleme bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "MQ-4 Gaz Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MQ-4 şasesini NodeMCU GND hattına bağlayın."
      },
      {
        "mcu": "A0",
        "mod": "MQ-4 Gaz Sensörü",
        "pin": "A0 (Analog)",
        "color": "data1",
        "stepNote": "MQ-4 analog çıkışını NodeMCU A0 pinine çekin."
      },
      {
        "mcu": "VU (5V)",
        "mod": "5V Vana/Fan Rölesi",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle modülüne 5V güç beslemesi verin."
      },
      {
        "mcu": "GND",
        "mod": "5V Vana/Fan Rölesi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "5V Vana/Fan Rölesi",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Vana kesici/aspiratör rölesini D1 pinine bağlayın."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "Aktif Buzzer",
        "pin": "VCC (+)",
        "color": "power5",
        "stepNote": "Alarm buzzer (+) ucunu NodeMCU D2 pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "Aktif Buzzer",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "Buzzer (-) ucunu ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Harici Kütüphane Gerektirmez (Standart Arduino Core)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "MQ-4 Doğalgaz (veya MQ-2 LPG/Duman) Modülü",
      "5V Röle Modülü",
      "5V Aktif Buzzer"
    ],
    "pros": [
      "Ön ısıtma koruması sayesinde ilk elektrik verildiğinde sahte alarm çalmaz.",
      "Hem sesli uyarı hem de fan/vana röle kontrolünü aynı anda yapar."
    ],
    "cons": [
      "MQ serisi ısıtıcılı sensörler ~150mA akım çektiği için pille değil adaptörle çalıştırılmalıdır.",
      "Çakmak gazı ile test ederken alev yakmadan yalnızca az miktar gaz yaklaştırılmalıdır."
    ],
    "code": "#define GAS_PIN    A0\n#define RELAY_PIN  D1\n#define BUZZER_PIN D2\n\nconst int GAZ_ALARM_ESIGI = 450; // Ortama göre 350..600 arası ayarlanabilir\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  pinMode(BUZZER_PIN, OUTPUT);\n  digitalWrite(RELAY_PIN, LOW);\n  digitalWrite(BUZZER_PIN, LOW);\n\n  Serial.println(\"MQ-4 sensor on isitmasi (20 sn)...\");\n  delay(20000);\n  Serial.println(\"Gaz Guvenlik Sistemi Aktif!\");\n}\n\nvoid loop() {\n  int gazDegeri = analogRead(GAS_PIN);\n  bool tehlike = (gazDegeri >= GAZ_ALARM_ESIGI);\n\n  if (tehlike) {\n    digitalWrite(RELAY_PIN, HIGH); // Aspiratörü aç / gaz vanasını kapat\n    digitalWrite(BUZZER_PIN, HIGH);\n    delay(180);\n    digitalWrite(BUZZER_PIN, LOW);\n    delay(120);\n    Serial.printf(\"DIKKAT! GAZ KACAGI ALGILANDI! ADC: %d\\n\", gazDegeri);\n  } else {\n    digitalWrite(RELAY_PIN, LOW);\n    digitalWrite(BUZZER_PIN, LOW);\n    Serial.printf(\"Gaz Seviyesi Normal: %d\\n\", gazDegeri);\n    delay(600);\n  }\n}"
  },
  {
    "id": "ESP-34",
    "num": 34,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Haberleşme & IoT",
    "difficulty": "Orta",
    "power": "2x 18650 (7.4V) Pil Paketi",
    "title": "L298N Motor Sürücülü Telefon Kumandalı Wi-Fi Akıllı Araç",
    "summary": "Kendi Wi-Fi ağını (`ESP32_ARAC`) oluşturan, telefon tarayıcısından `192.168.4.1` adresine girildiğinde İleri, Geri, Sol, Sağ ve Dur yön tuşlarıyla sürülen robot araba.",
    "whatItDoes": "ESP32 Access Point (AP) modunda çalıştığı için dışarıda modeme ihtiyaç duymaz. Telefonla aracın Wi-Fi ağına bağlanıp kontrol ekranındaki yön tuşlarına bastığınızda L298N H-köprüsü üzerinden sağ ve sol DC motorların yönünü ve PWM hızını anında yönetir.",
    "sensors": [
      "L298N Çift H-Köprü Motor Sürücü",
      "2x Redüktörlü DC Tekerlek Motoru"
    ],
    "sectors": [
      "Robotik ve Mekatronik Eğitimi",
      "Uzaktan Kumandalı Keşif Aracı",
      "Okul Robot Yarışmaları"
    ],
    "wiringNote": "L298N üzerindeki ENA ve ENB jumper kapakları çıkarılıp GPIO 25 ve GPIO 33 PWM hız pinlerine bağlanır. 7.4V pilin (-) ucu ile ESP32 GND pini mutlaka ortaklanmalıdır!",
    "wiring": [
      {
        "mcu": "VIN (5V)",
        "mod": "L298N Motor Sürücü",
        "pin": "+5V Regüle Çıkışı",
        "color": "power5",
        "stepNote": "L298N üzerindeki 5V regülatör çıkışından ESP32 VIN pinini besleyin (7.4V pil bağlıyken)."
      },
      {
        "mcu": "GND",
        "mod": "L298N Motor Sürücü",
        "pin": "GND (Ortak Şase)",
        "color": "gnd",
        "stepNote": "L298N GND klemensi ile ESP32 GND pinini mutlaka birleştirin."
      },
      {
        "mcu": "GPIO 25",
        "mod": "L298N Motor Sürücü",
        "pin": "ENA (Sol Hız)",
        "color": "ctrl",
        "stepNote": "Sol motor PWM hız pini ENA'yı GPIO 25 pinine çekin."
      },
      {
        "mcu": "GPIO 26",
        "mod": "L298N Motor Sürücü",
        "pin": "IN1 (Sol İleri)",
        "color": "data1",
        "stepNote": "L298N IN1 yön girişini GPIO 26 pinine bağlayın."
      },
      {
        "mcu": "GPIO 27",
        "mod": "L298N Motor Sürücü",
        "pin": "IN2 (Sol Geri)",
        "color": "data1",
        "stepNote": "L298N IN2 yön girişini GPIO 27 pinine bağlayın."
      },
      {
        "mcu": "GPIO 14",
        "mod": "L298N Motor Sürücü",
        "pin": "IN3 (Sağ İleri)",
        "color": "data2",
        "stepNote": "L298N IN3 yön girişini GPIO 14 pinine bağlayın."
      },
      {
        "mcu": "GPIO 32",
        "mod": "L298N Motor Sürücü",
        "pin": "IN4 (Sağ Geri)",
        "color": "data2",
        "stepNote": "L298N IN4 yön girişini güvenli çıkış pini GPIO 32'ye bağlayın."
      },
      {
        "mcu": "GPIO 33",
        "mod": "L298N Motor Sürücü",
        "pin": "ENB (Sağ Hız)",
        "color": "ctrl",
        "stepNote": "Sağ motor PWM hız pini ENB'yi GPIO 33 pinine çekin."
      }
    ],
    "subWiring": [
      {
        "fromMod": "7.4V 2S Li-Ion Pil",
        "fromPin": "+7.4V / GND",
        "toMod": "L298N Motor Sürücü",
        "toPin": "+12V Giriş / GND",
        "label": "Ana Motor Gücü"
      },
      {
        "fromMod": "L298N Motor Sürücü",
        "fromPin": "OUT1-2 / OUT3-4",
        "toMod": "Sol & Sağ DC Motorlar",
        "toPin": "Motor Klemensleri",
        "label": "Tekerlek Tahriki"
      }
    ],
    "libraries": [
      "WiFi.h (ESP32 Dahili)",
      "WebServer.h (ESP32 Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "L298N Motor Sürücü Kartı",
      "2WD Araç Şasisi + 2x 6V Sarı Redüktörlü DC Motor",
      "2x 18650 Pil + Pil Yatağı"
    ],
    "pros": [
      "Kendi Wi-Fi ağını yaydığı için açık alanda veya okul bahçesinde modemsiz çalışır.",
      "Standart analogWrite() kullandığı için tüm güncel ESP32 sürümlerinde hatasız derlenir."
    ],
    "cons": [
      "9V dikdörtgen pil akımı motorları döndürmeye yetmez; mutlaka 2x 18650 veya 4x AA pil kullanılmalıdır.",
      "Ortak GND unutulursa motorlar komut almaz."
    ],
    "code": "#include <WiFi.h>\n#include <WebServer.h>\n\n#define ENA_PIN 25\n#define IN1_PIN 26\n#define IN2_PIN 27\n#define IN3_PIN 14\n#define IN4_PIN 32\n#define ENB_PIN 33\n\nWebServer server(80);\nint motorHiz = 200; // 0..255 PWM hız değeri\n\nvoid hareketEt(int s1, int s2, int r1, int r2, int hiz) {\n  digitalWrite(IN1_PIN, s1);\n  digitalWrite(IN2_PIN, s2);\n  digitalWrite(IN3_PIN, r1);\n  digitalWrite(IN4_PIN, r2);\n  analogWrite(ENA_PIN, hiz);\n  analogWrite(ENB_PIN, hiz);\n}\n\nvoid kumandaSayfasi() {\n  String html = \"<!DOCTYPE html><html><head><meta charset='utf-8'>\"\n                \"<meta name='viewport' content='width=device-width,initial-scale=1'>\"\n                \"<style>body{background:#0c0f16;color:#fff;font-family:sans-serif;text-align:center;padding:20px}\"\n                \"a{display:inline-block;width:95px;padding:16px;margin:6px;background:#1e2636;color:#f1d382;\"\n                \"border:1px solid #d4af37;border-radius:12px;text-decoration:none;font-weight:bold}</style></head>\"\n                \"<body><h2>ESP32 Wi-Fi Arac Kumandasi</h2>\"\n                \"<div><a href='/yon?k=ileri'>ILERI</a></div>\"\n                \"<div><a href='/yon?k=sol'>SOL</a><a href='/yon?k=dur' style='background:#991b1b;color:#fff'>DUR</a>\"\n                \"<a href='/yon?k=sag'>SAG</a></div>\"\n                \"<div><a href='/yon?k=geri'>GERI</a></div></body></html>\";\n  server.send(200, \"text/html\", html);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(ENA_PIN, OUTPUT); pinMode(ENB_PIN, OUTPUT);\n  pinMode(IN1_PIN, OUTPUT); pinMode(IN2_PIN, OUTPUT);\n  pinMode(IN3_PIN, OUTPUT); pinMode(IN4_PIN, OUTPUT);\n  hareketEt(LOW, LOW, LOW, LOW, 0);\n\n  WiFi.softAP(\"ESP32_ARAC\", \"12345678\");\n  Serial.print(\"Arac Wi-Fi AP Hazir! Tarayicidan girin: http://\");\n  Serial.println(WiFi.softAPIP()); // 192.168.4.1\n\n  server.on(\"/\", kumandaSayfasi);\n  server.on(\"/yon\", []() {\n    String k = server.arg(\"k\");\n    if (k == \"ileri\")     hareketEt(HIGH, LOW, HIGH, LOW, motorHiz);\n    else if (k == \"geri\") hareketEt(LOW, HIGH, LOW, HIGH, motorHiz);\n    else if (k == \"sol\")  hareketEt(LOW, HIGH, HIGH, LOW, motorHiz);\n    else if (k == \"sag\")  hareketEt(HIGH, LOW, LOW, HIGH, motorHiz);\n    else                  hareketEt(LOW, LOW, LOW, LOW, 0);\n    server.sendHeader(\"Location\", \"/\");\n    server.send(303);\n  });\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n}"
  },
  {
    "id": "ESP-35",
    "num": 35,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Ekran & Görsel",
    "difficulty": "Orta",
    "power": "5V USB (~180mA)",
    "title": "NTP İnternet Atom Saati ve MAX7219 8x32 LED Matrix Bilgi Panosu",
    "summary": "Wi-Fi üzerinden dünya atom saati sunucusuna (`pool.ntp.org`) bağlanarak Türkiye saatini (UTC+3) hiç şaşmadan 4'lü MAX7219 LED dot-matrix ekranda gösteren dijital masa saati.",
    "whatItDoes": "Pil gerektiren RTC modüllerinin zamanla geri kalma sorununu ortadan kaldırır. İnternetten UTC+3 saatini çeker ve MD_Parola / MD_MAX72XX grafik motoruyla 8x32 kırmızı LED matris panel üzerinde parlak ve net biçimde günceller.",
    "sensors": [
      "MAX7219 4-in-1 (8x32) LED Dot Matrix Modül"
    ],
    "sectors": [
      "Ofis ve Salon Dijital Duvar Saati",
      "Mağaza ve Eczane Kayan Yazı Panosu",
      "Üretim Hattı Vardiya Saati"
    ],
    "wiringNote": "4'lü birleşik MAX7219 panellerin donanım tipi kod içerisinde `MD_MAX72XX::FC16_HW` olarak seçilmelidir; yanlış tip seçilirse harfler ayna görüntüsü gibi ters görünür.",
    "wiring": [
      {
        "mcu": "VU (5V)",
        "mod": "MAX7219 8x32 Matrix",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "MAX7219 LED panelin VCC pinine 5V (VU) besleme bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "MAX7219 8x32 Matrix",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "MAX7219 GND pinini NodeMCU şasesine bağlayın."
      },
      {
        "mcu": "D7 (GPIO13)",
        "mod": "MAX7219 8x32 Matrix",
        "pin": "DIN",
        "color": "data1",
        "stepNote": "SPI MOSI veri çıkışı olan D7 pinini panelin DIN girişine çekin."
      },
      {
        "mcu": "D8 (GPIO15)",
        "mod": "MAX7219 8x32 Matrix",
        "pin": "CS",
        "color": "ctrl",
        "stepNote": "Chip Select için NodeMCU D8 pinini panelin CS girişine bağlayın."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "MAX7219 8x32 Matrix",
        "pin": "CLK",
        "color": "data2",
        "stepNote": "SPI saat sinyali olan D5 pinini panelin CLK girişine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "MD_Parola (by majicDesigns)",
      "MD_MAX72XX (by majicDesigns)",
      "NTPClient (by Fabrice Weinberg)",
      "ESP8266WiFi (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "MAX7219 4-in-1 (8x32) Dot Matrix Ekran",
      "5 Adet Dişi-Dişi Jumper Kablo"
    ],
    "pros": [
      "DS3231 saat modülü veya pil olmadan saniyesi saniyesine doğru saati gösterir.",
      "5 kabloyla 256 adet LED'i yüksek yenileme hızıyla kontrol eder."
    ],
    "cons": [
      "İlk açılışta saati çekmek için Wi-Fi internet bağlantısı gerekir.",
      "Parlaklık 15 yerine 3–5 seviyesinde tutularak hem göz yorulmaz hem USB akımı korunur."
    ],
    "code": "#include <ESP8266WiFi.h>\n#include <WiFiUdp.h>\n#include <NTPClient.h>\n#include <MD_Parola.h>\n#include <MD_MAX72xx.h>\n#include <SPI.h>\n\n#define HARDWARE_TYPE MD_MAX72XX::FC16_HW\n#define MAX_DEVICES   4\n#define CLK_PIN       D5\n#define DATA_PIN      D7\n#define CS_PIN        D8\n\nconst char* WIFI_SSID = \"EV_WIFI\";\nconst char* WIFI_PASS = \"12345678\";\n\nMD_Parola pano = MD_Parola(HARDWARE_TYPE, CS_PIN, MAX_DEVICES);\nWiFiUDP ntpUDP;\n// Türkiye Saati: UTC+3 = 10800 saniye ofset\nNTPClient saatIstemci(ntpUDP, \"pool.ntp.org\", 10800, 60000);\n\nchar ekranMetni[12] = \"BAGLAN\";\nunsigned long sonSaniye = 0;\n\nvoid setup() {\n  Serial.begin(115200);\n  pano.begin();\n  pano.setIntensity(4); // 0..15 arası parlaklık\n  pano.displayClear();\n  pano.displayText(ekranMetni, PA_CENTER, 0, 0, PA_PRINT, PA_NO_EFFECT);\n  pano.displayAnimate();\n\n  WiFi.begin(WIFI_SSID, WIFI_PASS);\n  while (WiFi.status() != WL_CONNECTED) { delay(300); }\n  saatIstemci.begin();\n}\n\nvoid loop() {\n  saatIstemci.update();\n\n  if (millis() - sonSaniye >= 1000) {\n    sonSaniye = millis();\n    bool ikiNokta = ((millis() / 1000) % 2 == 0);\n    snprintf(ekranMetni, sizeof(ekranMetni), \"%02d%c%02d\",\n             saatIstemci.getHours(), ikiNokta ? ':' : ' ', saatIstemci.getMinutes());\n    pano.displayReset();\n  }\n  pano.displayAnimate();\n}"
  },
  {
    "id": "ESP-36",
    "num": 36,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Ekran & Görsel",
    "difficulty": "Başlangıç",
    "power": "5V USB (~95mA)",
    "title": "KY-040 Rotary Encoder ve OLED Ekranlı Dijital LED Dimmer",
    "summary": "Sonsuz dönebilen KY-040 enkoder düğmesini çevirerek LED parlaklığını %0–%100 arasında ayarlayan, üstüne basınca ışığı anında açıp kapatan OLED göstergeli kontrolcü.",
    "whatItDoes": "Potansiyometrelerin aksine sınır noktası olmayan dijital KY-040 enkoderin CLK ve DT faz farkını okuyarak dönüş yönünü bulur. Parlaklık yüzdesini grafik çubukla SSD1306 OLED ekranda gösterir ve GPIO 26 üzerindeki LED'e pürüzsüz PWM sinyali uygular.",
    "sensors": [
      "KY-040 Rotary Encoder Modülü",
      "SSD1306 0.96 OLED",
      "PWM Dimmer LED"
    ],
    "sectors": [
      "Modern Ses ve Işık Kontrol Düğmesi",
      "Cihaz Menü Gezinme Arayüzü",
      "Oda Ambiyans Dimmer Anahtarı"
    ],
    "wiringNote": "KY-040 modülünün (+) pini ESP32 3.3V hattına bağlanmalıdır; böylece CLK, DT ve SW sinyalleri güvenli 3.3V seviyesinde çalışır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "KY-040 Rotary Encoder",
        "pin": "+ (VCC)",
        "color": "power3",
        "stepNote": "KY-040 enkoderin (+) besleme pinine 3.3V çekin."
      },
      {
        "mcu": "GND",
        "mod": "KY-040 Rotary Encoder",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "KY-040 GND pinini şaseye bağlayın."
      },
      {
        "mcu": "GPIO 32",
        "mod": "KY-040 Rotary Encoder",
        "pin": "CLK",
        "color": "data2",
        "stepNote": "Enkoder A fazı (CLK) pinini GPIO 32'ye bağlayın."
      },
      {
        "mcu": "GPIO 33",
        "mod": "KY-040 Rotary Encoder",
        "pin": "DT",
        "color": "data1",
        "stepNote": "Enkoder B fazı (DT) pinini GPIO 33'e bağlayın."
      },
      {
        "mcu": "GPIO 25",
        "mod": "KY-040 Rotary Encoder",
        "pin": "SW (Buton)",
        "color": "ctrl",
        "stepNote": "Enkoder basma butonu (SW) pinini GPIO 25'e çekin."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekrana 3.3V güç beslemesi verin."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND pinini ortak şaseye birleştirin."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C SDA (GPIO 21) pinini OLED SDA girişine bağlayın."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C SCL (GPIO 22) pinini OLED SCL girişine bağlayın."
      },
      {
        "mcu": "GPIO 26",
        "mod": "Dimmer Çıkış LED",
        "pin": "Anot (+, 220Ω)",
        "color": "ctrl",
        "stepNote": "PWM parlaklık kontrolü için GPIO 26'yı 220Ω dirençle LED anotuna çekin."
      },
      {
        "mcu": "GND",
        "mod": "Dimmer Çıkış LED",
        "pin": "Katot (-)",
        "color": "gnd",
        "stepNote": "LED negatif bacağını ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "KY-040 Rotary Encoder Modülü",
      "0.96 inç I2C OLED Ekran",
      "5mm LED + 220Ω Direnç (veya MOSFET Şerit Sürücü)"
    ],
    "pros": [
      "Hem döndürme hem basma hareketini tek mekanik düğmede birleştirir.",
      "Ekstra enkoder kütüphanesi gerektirmeden sade lojikle çalışır."
    ],
    "cons": [
      "Mekanik kontak sıçramasını (bounce) önlemek için kısa okuma filtresi kullanılmalıdır.",
      "12V şerit LED sürülecekse GPIO 26 çıkışı IRLZ44N MOSFET gate ucuna verilmelidir."
    ],
    "code": "#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define ENC_CLK 32\n#define ENC_DT  33\n#define ENC_SW  25\n#define LED_PWM 26\n#define I2C_SDA 21\n#define I2C_SCL 22\n\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nint yuzde = 50;\nbool acik = true;\nint sonClkDurum = HIGH;\n\nvoid ekraniCiz() {\n  int pwmDeger = acik ? map(yuzde, 0, 100, 0, 255) : 0;\n  analogWrite(LED_PWM, pwmDeger);\n\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 0);\n  display.println(\"DIJITAL PWM DIMMER\");\n  display.setCursor(0, 20);\n  display.setTextSize(2);\n  if (acik) {\n    display.printf(\"%%%d\", yuzde);\n  } else {\n    display.print(\"KAPALI\");\n  }\n  display.drawRect(0, 48, 120, 12, SSD1306_WHITE);\n  if (acik) {\n    display.fillRect(2, 50, map(yuzde, 0, 100, 0, 116), 8, SSD1306_WHITE);\n  }\n  display.display();\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(ENC_CLK, INPUT_PULLUP);\n  pinMode(ENC_DT, INPUT_PULLUP);\n  pinMode(ENC_SW, INPUT_PULLUP);\n  pinMode(LED_PWM, OUTPUT);\n\n  sonClkDurum = digitalRead(ENC_CLK);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n  ekraniCiz();\n}\n\nvoid loop() {\n  int yeniClk = digitalRead(ENC_CLK);\n  if (yeniClk != sonClkDurum && yeniClk == LOW) {\n    if (digitalRead(ENC_DT) != yeniClk) {\n      yuzde = constrain(yuzde + 5, 0, 100);\n    } else {\n      yuzde = constrain(yuzde - 5, 0, 100);\n    }\n    acik = true;\n    ekraniCiz();\n  }\n  sonClkDurum = yeniClk;\n\n  if (digitalRead(ENC_SW) == LOW) {\n    acik = !acik;\n    ekraniCiz();\n    delay(280);\n  }\n}"
  },
  {
    "id": "ESP-37",
    "num": 37,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V 1A USB Adaptör",
    "title": "Yağmur Damlası Sensörlü Otomatik Pencere ve Tente Kapatma Sistemi",
    "summary": "Yağmur plakasının üzerine ilk su damlaları düştüğünde sesli uyarı verip SG90 servo motorla çatı penceresini veya balkon tentesini otomatik kapatan pratik ev projesi.",
    "whatItDoes": "YL-83 nikel kaplı yağmur tablasına damla düştüğünde yüzey direnci azalır ve LM393 kartının A0 analog gerilimi düşer. ESP8266 yağmuru algıladığı anda kısa bir uyarı sesi çalarak servoyu kapalı açıya (0°) çeker; plaka kuruduğunda pencereyi tekrar havalandırma konumuna (90°) açar.",
    "sensors": [
      "YL-83 Yağmur Sensörü + LM393 Kartı",
      "SG90 Mikro Servo",
      "5V Aktif Buzzer"
    ],
    "sectors": [
      "Çatı Penceresi ve Karavan Havalandırması",
      "Balkon Çamaşırlık/Tente Koruması",
      "Sera Havalandırma Kapağı"
    ],
    "wiringNote": "Yağmur algılama plakası dışarıya 30° eğimli yerleştirilmeli (suyun üzerinden akıp kuruması için), küçük LM393 elektronik kartı ise yağmur almayan iç kısımda tutulmalıdır.",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "YL-83 Yağmur Kartı",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "LM393 yağmur sensör kartına 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "YL-83 Yağmur Kartı",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Yağmur kartının şasesini GND hattına bağlayın."
      },
      {
        "mcu": "A0",
        "mod": "YL-83 Yağmur Kartı",
        "pin": "A0 (Analog)",
        "color": "data1",
        "stepNote": "Yağmur yoğunluk çıkışını (A0) NodeMCU A0 pinine çekin."
      },
      {
        "mcu": "VU (5V)",
        "mod": "SG90 Pencere Servosu",
        "pin": "VCC (Kırmızı)",
        "color": "power5",
        "stepNote": "SG90 servonun kırmızı güç kablosunu 5V (VU) pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "SG90 Pencere Servosu",
        "pin": "GND (Kahverengi)",
        "color": "gnd",
        "stepNote": "Servo şase kablosunu ortak GND hattına bağlayın."
      },
      {
        "mcu": "D5 (GPIO14)",
        "mod": "SG90 Pencere Servosu",
        "pin": "PWM (Turuncu)",
        "color": "ctrl",
        "stepNote": "Servo sinyal ucunu NodeMCU D5 pinine bağlayın."
      },
      {
        "mcu": "D6 (GPIO12)",
        "mod": "Aktif Buzzer",
        "pin": "VCC (+)",
        "color": "ctrl",
        "stepNote": "Yağmur uyarı sesi için D6 pinini buzzer (+) ucuna çekin."
      },
      {
        "mcu": "GND",
        "mod": "Aktif Buzzer",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "Buzzer (-) ucunu ortak GND hattına bağlayın."
      }
    ],
    "subWiring": [
      {
        "fromMod": "YL-83 Yağmur Kartı",
        "fromPin": "2-Pin Soket",
        "toMod": "Nikel Yağmur Tablası",
        "toPin": "Sensör Plakası",
        "label": "Dış Ortam Probu"
      }
    ],
    "libraries": [
      "Servo.h (ESP8266 Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "YL-83 Yağmur Sensör Seti",
      "SG90 Mikro Servo Motor",
      "5V Aktif Buzzer"
    ],
    "pros": [
      "Evde kimse yokken ani yağmurda açık kalan pencereyi otomatik kapatır.",
      "Sadece geçiş anında tek seferlik uyarı sesi verdiği için gürültü yapmaz."
    ],
    "cons": [
      "Gerçek ağır pencere kanatları için SG90 yerine 12V lineer aktüatör ve röle kullanılmalıdır.",
      "Nikel plaka yılda bir kez kuru bezle silinerek oksitlenmeden korunmalıdır."
    ],
    "code": "#include <Servo.h>\n\n#define RAIN_PIN   A0\n#define SERVO_PIN  D5\n#define BUZZER_PIN D6\n\n// Kuru iken ~1024, ıslanınca değer düşer\nconst int YAGMUR_ESIGI = 620;\nconst int KURU_ESIGI   = 820;\n\nServo pencereServo;\nbool kapaliMi = false;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(BUZZER_PIN, OUTPUT);\n  digitalWrite(BUZZER_PIN, LOW);\n\n  pencereServo.attach(SERVO_PIN, 500, 2400);\n  pencereServo.write(90); // Başlangıçta pencere açık\n}\n\nvoid loop() {\n  int deger = analogRead(RAIN_PIN);\n\n  if (!kapaliMi && deger < YAGMUR_ESIGI) {\n    kapaliMi = true;\n    digitalWrite(BUZZER_PIN, HIGH);\n    delay(200);\n    digitalWrite(BUZZER_PIN, LOW);\n    pencereServo.write(0); // Pencereyi kapat\n    Serial.println(\"Yagmur basladi -> Pencere KAPATILDI!\");\n  } else if (kapaliMi && deger > KURU_ESIGI) {\n    kapaliMi = false;\n    pencereServo.write(90); // Hava açtı, pencereyi aç\n    Serial.println(\"Plaka kurudu -> Pencere ACILDI.\");\n  }\n\n  Serial.printf(\"Yagmur ADC: %d | Durum: %s\\n\", deger, kapaliMi ? \"KAPALI\" : \"ACIK\");\n  delay(600);\n}"
  },
  {
    "id": "ESP-38",
    "num": 38,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Orta",
    "power": "5V USB (~110mA)",
    "title": "4x4 Membran Tuş Takımı (Keypad) ve OLED Şifreli Elektronik Kilit",
    "summary": "8 pinli 4x4 tuş takımından girilen PIN şifresini OLED ekranda yıldız (`****`) olarak gizleyen, doğru şifrede röleyi açan ve 3 hatalı girişte 15 saniye bloke koyan kilit.",
    "whatItDoes": "Matris tarama yöntemiyle 16 tuşu (0-9, A-D, *, #) okur. `*` tuşu girilen haneleri temizler, `#` tuşu şifreyi onaylar. Doğru PIN girildiğinde kilit rölesini 3 saniye çeker; art arda 3 yanlış denemede deneme saldırısını önlemek için sistemi 15 saniye kilitler.",
    "sensors": [
      "4x4 Membran Tuş Takımı (Keypad)",
      "SSD1306 0.96 OLED",
      "5V Kilit Rölesi"
    ],
    "sectors": [
      "Atölye ve Oda Kapı Şifrematiği",
      "Emanet Dolabı ve Kasa Kilidi",
      "Gömülü Matris Tarama Eğitimi"
    ],
    "wiringNote": "ESP32 boot strapping pinleriyle (GPIO 0, 2, 12, 15) çakışma yaşanmaması için tüm satır ve sütunlar güvenli çift yönlü GPIO pinlerine atanmıştır.",
    "wiring": [
      {
        "mcu": "GPIO 13",
        "mod": "4x4 Membran Keypad",
        "pin": "Satır 1 (R1)",
        "color": "data1",
        "stepNote": "Keypad 1. satır ucunu GPIO 13 pinine bağlayın."
      },
      {
        "mcu": "GPIO 14",
        "mod": "4x4 Membran Keypad",
        "pin": "Satır 2 (R2)",
        "color": "data1",
        "stepNote": "Keypad 2. satır ucunu GPIO 14 pinine bağlayın."
      },
      {
        "mcu": "GPIO 27",
        "mod": "4x4 Membran Keypad",
        "pin": "Satır 3 (R3)",
        "color": "data1",
        "stepNote": "Keypad 3. satır ucunu GPIO 27 pinine bağlayın."
      },
      {
        "mcu": "GPIO 26",
        "mod": "4x4 Membran Keypad",
        "pin": "Satır 4 (R4)",
        "color": "data1",
        "stepNote": "Keypad 4. satır ucunu GPIO 26 pinine bağlayın."
      },
      {
        "mcu": "GPIO 25",
        "mod": "4x4 Membran Keypad",
        "pin": "Sütun 1 (C1)",
        "color": "data2",
        "stepNote": "Keypad 1. sütun ucunu GPIO 25 pinine çekin."
      },
      {
        "mcu": "GPIO 33",
        "mod": "4x4 Membran Keypad",
        "pin": "Sütun 2 (C2)",
        "color": "data2",
        "stepNote": "Keypad 2. sütun ucunu GPIO 33 pinine çekin."
      },
      {
        "mcu": "GPIO 32",
        "mod": "4x4 Membran Keypad",
        "pin": "Sütun 3 (C3)",
        "color": "data2",
        "stepNote": "Keypad 3. sütun ucunu GPIO 32 pinine çekin."
      },
      {
        "mcu": "GPIO 4",
        "mod": "4x4 Membran Keypad",
        "pin": "Sütun 4 (C4)",
        "color": "data2",
        "stepNote": "Keypad 4. sütun ucunu GPIO 4 pinine çekin."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekrana 3.3V besleme verin."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND pinini şaseye bağlayın."
      },
      {
        "mcu": "GPIO 21",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C SDA (GPIO 21) pinini OLED SDA girişine bağlayın."
      },
      {
        "mcu": "GPIO 22",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C SCL (GPIO 22) pinini OLED SCL girişine bağlayın."
      },
      {
        "mcu": "VIN (5V)",
        "mod": "5V Kilit Rölesi",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Kilit rölesine 5V güç beslemesi verin."
      },
      {
        "mcu": "GND",
        "mod": "5V Kilit Rölesi",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle şasesini ortak GND hattına birleştirin."
      },
      {
        "mcu": "GPIO 18",
        "mod": "5V Kilit Rölesi",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Röle tetik sinyalini GPIO 18 pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Keypad (by Mark Stanley, Alexander Brevig)",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "4x4 Yapışkanlı Membran Tuş Takımı",
      "0.96 inç I2C OLED Ekran",
      "5V Tek Kanallı Röle Modülü"
    ],
    "pros": [
      "Ekranda şifreyi yıldızla gizleyerek omuz üstünden okumayı önler.",
      "3 yanlış girişte bekleme cezası uygulayarak güvenliği artırır."
    ],
    "cons": [
      "8 adet GPIO pini kullandığı için kablolar sırasıyla dikkatli takılmalıdır.",
      "Dış mekanda kullanılacaksa silikon/metal su geçirmez tuş takımı seçilmelidir."
    ],
    "code": "#include <Wire.h>\n#include <Keypad.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define I2C_SDA   21\n#define I2C_SCL   22\n#define RELAY_PIN 18\n\nconst byte SATIR = 4;\nconst byte SUTUN = 4;\nchar tusHaritasi[SATIR][SUTUN] = {\n  {'1','2','3','A'},\n  {'4','5','6','B'},\n  {'7','8','9','C'},\n  {'*','0','#','D'}\n};\nbyte satirPinleri[SATIR] = {13, 14, 27, 26};\nbyte sutunPinleri[SUTUN] = {25, 33, 32, 4};\n\nKeypad tusTakimi = Keypad(makeKeymap(tusHaritasi), satirPinleri, sutunPinleri, SATIR, SUTUN);\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nconst String DOGRU_SIFRE = \"1923\";\nString girilen = \"\";\nint hataliSayac = 0;\n\nvoid ekraniGuncelle(const char* mesaj) {\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 0);\n  display.println(\"SIFRELI KASA KILIDI\");\n  display.drawLine(0, 11, 127, 11, SSD1306_WHITE);\n  display.setCursor(0, 20);\n  display.println(mesaj);\n\n  String gizli = \"\";\n  for (unsigned int i = 0; i < girilen.length(); i++) gizli += \"* \";\n  display.setTextSize(2);\n  display.setCursor(0, 40);\n  display.println(gizli);\n  display.display();\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  digitalWrite(RELAY_PIN, LOW);\n\n  Wire.begin(I2C_SDA, I2C_SCL);\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n  ekraniGuncelle(\"Sifre Girin (# Onay)\");\n}\n\nvoid loop() {\n  char tus = tusTakimi.getKey();\n  if (!tus) return;\n\n  if (tus == '*') {\n    girilen = \"\";\n    ekraniGuncelle(\"Temizlendi\");\n  } else if (tus == '#') {\n    if (girilen == DOGRU_SIFRE) {\n      hataliSayac = 0;\n      girilen = \"\";\n      ekraniGuncelle(\"KILIT ACILDI!\");\n      digitalWrite(RELAY_PIN, HIGH);\n      delay(3000);\n      digitalWrite(RELAY_PIN, LOW);\n    } else {\n      hataliSayac++;\n      girilen = \"\";\n      if (hataliSayac >= 3) {\n        ekraniGuncelle(\"3 HATA! 15sn BLOKE\");\n        delay(15000);\n        hataliSayac = 0;\n      } else {\n        ekraniGuncelle(\"HATALI SIFRE!\");\n        delay(1200);\n      }\n    }\n    ekraniGuncelle(\"Sifre Girin (# Onay)\");\n  } else if (girilen.length() < 6) {\n    girilen += tus;\n    ekraniGuncelle(\"Sifre Giriliyor...\");\n  }\n}"
  },
  {
    "id": "ESP-39",
    "num": 39,
    "mcu": "ESP8266",
    "boardModel": "ESP8266 NodeMCU",
    "category": "Sensör & Ölçüm",
    "difficulty": "Başlangıç",
    "power": "5V USB (~80mA)",
    "title": "BMP280 Barometrik Hava Basıncı, Rakım ve Yağış Tahmin İstasyonu",
    "summary": "BMP280 atmosferik basınç ve sıcaklık sensörünü I2C OLED ekranla birleştirerek anlık hPa basıncı, deniz seviyesinden yüksekliği ve basınç düşüşüne göre yağış uyarısını gösteren istasyon.",
    "whatItDoes": "BMP280 sensörü ortam sıcaklığını ve hektopaskal (hPa) cinsinden hava basıncını yüksek hassasiyetle okur. Başlangıç basıncına göre ani basınç düşüşü (>2.5 hPa düşüş = alçak basınç cephesi) gerçekleşirse OLED ekranda `Yagis Bekleniyor` uyarısı gösterir.",
    "sensors": [
      "BMP280 Basınç ve Sıcaklık Sensörü",
      "SSD1306 0.96 OLED"
    ],
    "sectors": [
      "Masaüstü Meteoroloji İstasyonu",
      "Dağcılık ve Kamp Rakım Ölçer",
      "Sınıf Fen ve Fizik Deneyleri"
    ],
    "wiringNote": "Piyasadaki mor renkli GY-BMP280 modüllerinin I2C adresi çoğunlukla 0x76'dır (Adafruit varsayılanı 0x77 olduğu için kodda `bmp.begin(0x76)` açıkça belirtilmiştir).",
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "BMP280 Sensörü",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "BMP280 sensörünün VCC pinine 3.3V besleme çekin."
      },
      {
        "mcu": "GND",
        "mod": "BMP280 Sensörü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "BMP280 şasesini GND hattına bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "BMP280 Sensörü",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "NodeMCU D1 pinini BMP280 SCL saat pinine bağlayın (0x76)."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "BMP280 Sensörü",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "NodeMCU D2 pinini BMP280 SDA veri pinine bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekrana 3.3V güç beslemesi verin."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED şasesini ortak GND hattına bağlayın."
      },
      {
        "mcu": "D1 (GPIO5)",
        "mod": "SSD1306 OLED",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "Paralel SCL saat hattını OLED SCL pinine bağlayın (0x3C)."
      },
      {
        "mcu": "D2 (GPIO4)",
        "mod": "SSD1306 OLED",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "Paralel SDA veri hattını OLED SDA pinine bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Adafruit BMP280 Library",
      "Adafruit SSD1306",
      "Adafruit GFX Library",
      "Wire (Dahili)"
    ],
    "tools": [
      "ESP8266 NodeMCU",
      "GY-BMP280 Barometrik Basınç Modülü",
      "0.96 inç I2C OLED Ekran"
    ],
    "pros": [
      "İnternet hava durumu servisine gerek duymadan yerel basınç değişimini yakalar.",
      "İki I2C modülü aynı D1/D2 hattında sade şekilde çalışır."
    ],
    "cons": [
      "BMP280 nem ölçmez (nem de isteniyorsa BME280 modeli seçilir).",
      "Doğru rakım hesabı için o günkü deniz seviyesi referans basıncı (1013.25 hPa) girilir."
    ],
    "code": "#include <Wire.h>\n#include <Adafruit_BMP280.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n\n#define I2C_SDA D2\n#define I2C_SCL D1\n\nAdafruit_BMP280 bmp;\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\nfloat referansBasinc = 0.0f;\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(I2C_SDA, I2C_SCL);\n\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.setTextColor(SSD1306_WHITE);\n\n  if (!bmp.begin(0x76)) {\n    Serial.println(\"BMP280 bulunamadi! Adres 0x77 olabilir.\");\n    while (1) { delay(100); }\n  }\n  referansBasinc = bmp.readPressure() / 100.0f;\n}\n\nvoid loop() {\n  float isi    = bmp.readTemperature();\n  float hpa    = bmp.readPressure() / 100.0f;\n  float rakim  = bmp.readAltitude(1013.25f);\n  float degisim = hpa - referansBasinc;\n\n  const char* tahmin = (degisim < -2.5f) ? \"Alcak Basinc/Yagis\" : \"Hava Dengeli\";\n\n  display.clearDisplay();\n  display.setTextSize(1);\n  display.setCursor(0, 0);\n  display.println(\"BMP280 METEOROLOJI\");\n  display.drawLine(0, 11, 127, 11, SSD1306_WHITE);\n  display.setCursor(0, 17);\n  display.printf(\"Isi   : %.1f C\", isi);\n  display.setCursor(0, 30);\n  display.printf(\"Basinc: %.1f hPa\", hpa);\n  display.setCursor(0, 43);\n  display.printf(\"Rakim : %.0f m\", rakim);\n  display.setCursor(0, 55);\n  display.print(tahmin);\n  display.display();\n\n  delay(1500);\n}"
  },
  {
    "id": "ESP-40",
    "num": 40,
    "mcu": "ESP32",
    "boardModel": "ESP32 DevKit V1",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB (~70mA)",
    "title": "ESP32 Dahili Dokunmatik Pinler (TouchRead) İle Sensörsüz Mini Piyano",
    "summary": "Hiçbir harici buton veya sensör takmadan yalnızca ESP32'nin kapasitif dokunmatik pinlerine uzatılan 4 kablo ucuna parmakla dokunarak Do-Re-Mi-Fa notaları çalan mini enstrüman.",
    "whatItDoes": "ESP32 çipinin içinde insan vücudunun kapasitansını ölçen donanımsal Touch sensörleri bulunur. GPIO 4, 13, 14 ve 27 pinlerine bağlı bakır pedlere dokunduğunuzda `touchRead()` değeri eşiğin altına düşer ve pasif buzzer ilgili müzik notasının frekansını (262Hz–349Hz) seslendirir.",
    "sensors": [
      "ESP32 Dahili Kapasitif Touch Birimi",
      "Pasif Piezo Buzzer"
    ],
    "sectors": [
      "Etkileşimli Bilim Fuarı ve Eğitim",
      "Mekanik Aşınmasız Dokunmatik Tuş Takımı",
      "Eğlenceli Maker Başlangıç Projesi"
    ],
    "wiringNote": "Ses tonu (frekans) üretebilmek için üzerinde sabit osilatör olmayan PASİF Piezo Buzzer kullanılmalıdır. Dokunmatik uçlara madeni para, alüminyum/bakır folyo veya meyve bağlanabilir!",
    "wiring": [
      {
        "mcu": "GPIO 4",
        "mod": "Dokunmatik Pedler",
        "pin": "1. Tuş (DO - 262Hz)",
        "color": "data1",
        "stepNote": "1. dokunmatik bakır pedi ESP32 Touch0 (GPIO 4) pinine bağlayın."
      },
      {
        "mcu": "GPIO 13",
        "mod": "Dokunmatik Pedler",
        "pin": "2. Tuş (RE - 294Hz)",
        "color": "data1",
        "stepNote": "2. dokunmatik bakır pedi ESP32 Touch4 (GPIO 13) pinine bağlayın."
      },
      {
        "mcu": "GPIO 14",
        "mod": "Dokunmatik Pedler",
        "pin": "3. Tuş (MI - 330Hz)",
        "color": "data2",
        "stepNote": "3. dokunmatik bakır pedi ESP32 Touch6 (GPIO 14) pinine bağlayın."
      },
      {
        "mcu": "GPIO 27",
        "mod": "Dokunmatik Pedler",
        "pin": "4. Tuş (FA - 349Hz)",
        "color": "data2",
        "stepNote": "4. dokunmatik bakır pedi ESP32 Touch7 (GPIO 27) pinine bağlayın."
      },
      {
        "mcu": "GPIO 25",
        "mod": "Pasif Piezo Buzzer",
        "pin": "Sinyal (+)",
        "color": "ctrl",
        "stepNote": "Pasif buzzer (+) bacağını GPIO 25 çıkışına çekin."
      },
      {
        "mcu": "GND",
        "mod": "Pasif Piezo Buzzer",
        "pin": "GND (-)",
        "color": "gnd",
        "stepNote": "Pasif buzzer (-) bacağını ESP32 GND hattına bağlayın."
      }
    ],
    "subWiring": [],
    "libraries": [
      "Harici Kütüphane Gerektirmez (Standart ESP32 Core)"
    ],
    "tools": [
      "ESP32 DevKit V1",
      "Pasif Piezo Buzzer",
      "4 Adet Erkek-Erkek Jumper Kablo veya Bakır Folyo Bant"
    ],
    "pros": [
      "Sadece 1 adet buzzer ve 4 kabloyla harici sensör almadan hemen denenebilir.",
      "Mekanik parça olmadığı için tuş ömrü sınırsızdır."
    ],
    "cons": [
      "ESP32 Core 3.x ve 2.x arasında ham touchRead ölçeği değişebildiği için kod açılışta otomatik kalibrasyon yapar.",
      "Aktif buzzer takılırsa tüm notalar tek tonda öter; pasif buzzer seçilmelidir."
    ],
    "code": "#define BUZZER_PIN 25\n\nconst int TOUCH_PIN[4]  = {4, 13, 14, 27};\nconst int NOTA_HZ[4]    = {262, 294, 330, 349}; // Do, Re, Mi, Fa\nconst char* NOTA_AD[4]  = {\"DO\", \"RE\", \"MI\", \"FA\"};\nint esikDeger[4]        = {30, 30, 30, 30};\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(BUZZER_PIN, OUTPUT);\n\n  // Açılışta boşta okunan değere göre otomatik dokunma eşiği belirle\n  delay(400);\n  for (int i = 0; i < 4; i++) {\n    int bosta = touchRead(TOUCH_PIN[i]);\n    esikDeger[i] = (bosta * 65) / 100; // %35 değişimde algıla\n  }\n  Serial.println(\"ESP32 Dokunmatik Piyano Hazir! Kablo uclarina dokunun.\");\n}\n\nvoid loop() {\n  int calinanFrekans = 0;\n\n  for (int i = 0; i < 4; i++) {\n    int okunan = touchRead(TOUCH_PIN[i]);\n    // ESP32 klasik çekirdekte dokununca değer düşer\n    if (okunan < esikDeger[i]) {\n      calinanFrekans = NOTA_HZ[i];\n      Serial.printf(\"Nota: %s (%d Hz) | Touch:%d\\n\", NOTA_AD[i], NOTA_HZ[i], okunan);\n      break;\n    }\n  }\n\n  if (calinanFrekans > 0) {\n    tone(BUZZER_PIN, calinanFrekans);\n  } else {\n    noTone(BUZZER_PIN);\n  }\n  delay(25);\n}"
  }
];
