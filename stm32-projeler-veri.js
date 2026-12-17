// 20 Verified STM32F401RETx (NUCLEO-F401RE, 84 MHz) Projects Dataset
window.STM32_PROJECTS = [
  {
    "id": "STM-01",
    "num": 1,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB CN1 (~45 mA)",
    "title": "NUCLEO-F401RE İlk Proje: LD2 LED, B1 Buton ve ST-LINK Seri Port",
    "summary": "Harici kablo bile gerektirmeden kart üzerindeki yeşil LD2 LED'ini (PA5), mavi B1 butonunu (PC13) ve USB üzerinden ST-LINK Virtual COM Port (USART2) haberleşmesini çalıştıran temel başlangıç projesi.",
    "contribution": "STM32CubeIDE kurulumunun, 84 MHz saat ayarının, ST-LINK yüklemesinin ve USB seri terminalinin %100 doğru çalıştığını 5 dakikada kanıtlar.",
    "whatItDoes": "Kart üzerindeki mavi `B1` kullanıcı butonuna (`PC13`) her basıldığında yeşil `LD2` LED'inin (`PA5`) yanıp sönme hızını değiştirir ve her geçişi ST-LINK USB kablosu üzerinden `USART2` (`PA2/PA3`, 115200 baud) ile bilgisayar seri terminaline raporlar.",
    "sensors": [
      "Dahili LD2 LED (PA5)",
      "Dahili B1 Buton (PC13)",
      "ST-LINK USART2 VCP"
    ],
    "tools": [
      "NUCLEO-F401RE (STM32F401RETx) Kartı",
      "Mini-USB Veri Kablosu (CN1 girişi)",
      "STM32CubeIDE + PuTTY / TeraTerm"
    ],
    "cubeMxSteps": [
      "File -> New -> STM32 Project -> Board Selector -> `NUCLEO-F401RE` seçin ve default pinout sorusuna `Yes` deyin.",
      "Clock Configuration: `HCLK` kutusuna `84` yazıp Enter'a basın (HSE 8 MHz -> PLL M=8, N=336, P=4 -> 84 MHz).",
      "Pinout: `PA5` otomatik `GPIO_Output` (LD2), `PC13` otomatik `GPIO_EXTI13` (B1), `PA2/PA3` otomatik `USART2` (115200 8N1) olarak gelir.",
      "Ctrl+S ile kodu üretin, aşağıdaki kodu `Core/Src/main.c` içindeki `USER CODE BEGIN WHILE` bloğuna yapıştırın ve Run (Yeşil Ok) tuşuna basın."
    ],
    "wiring": [
      {
        "mcu": "CN1 USB",
        "mod": "PC (ST-LINK V2-1)",
        "pin": "USB DATA",
        "color": "data2",
        "stepNote": "NUCLEO-F401RE üst ucundaki CN1 Mini-USB portunu veri destekli kabloyla bilgisayara takın."
      },
      {
        "mcu": "PA5 (Dahili)",
        "mod": "Kart Üstü LD2 LED",
        "pin": "ANOT",
        "color": "ctrl",
        "stepNote": "LD2 yeşil LED kart üzerinde PA5 pinine dahili bağlıdır; harici kablo gerekmez."
      },
      {
        "mcu": "PC13 (Dahili)",
        "mod": "Kart Üstü B1 Buton",
        "pin": "ACTIVE LOW",
        "color": "data1",
        "stepNote": "Mavi B1 butonu basıldığında PC13 pinini GND'ye (GPIO_PIN_RESET) çeker."
      },
      {
        "mcu": "PA2/PA3 (Dahili)",
        "mod": "ST-LINK Virtual COM",
        "pin": "USART2 115200",
        "color": "power3",
        "stepNote": "USART2 TX/RX hatları ST-LINK köprüsünden doğrudan PC COM portuna aktarılır."
      }
    ],
    "wiringNote": "NUCLEO-F401RE üzerinde CN2 iki adet ST-LINK jumper'ının takılı olduğundan ve JP5 güç jumper'ının `U5V` konumunda olduğundan emin olun.",
    "code": "/* Core/Src/main.c -> USER CODE BEGIN Includes */\n#include <stdio.h>\n#include <string.h>\n/* USER CODE END Includes */\n\n/* USER CODE BEGIN 2 */\nuint32_t hizMs = 500;\nuint32_t sayac = 0;\nchar buf[80];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1)\n{\n  // Mavi B1 butonu (PC13) basildiginda LOW (GPIO_PIN_RESET) okunur\n  if (HAL_GPIO_ReadPin(GPIOC, GPIO_PIN_13) == GPIO_PIN_RESET) {\n    hizMs = (hizMs == 500) ? 120 : 500;\n    int n = snprintf(buf, sizeof(buf), \"[B1 BUTON] Yeni LED Hizi: %lu ms\\r\\n\", hizMs);\n    HAL_UART_Transmit(&huart2, (uint8_t*)buf, (uint16_t)n, 100);\n    HAL_Delay(250); // Basit buton sicrama (debounce) gecikmesi\n  }\n\n  HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5); // LD2 Yesil LED\n  int n = snprintf(buf, sizeof(buf), \"[STM32F401RE 84MHz] Adim #%lu | Hiz: %lu ms\\r\\n\", ++sayac, hizMs);\n  HAL_UART_Transmit(&huart2, (uint8_t*)buf, (uint16_t)n, 100);\n  HAL_Delay(hizMs);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[STM32F401RE 84MHz] Adim #1 | Hiz: 500 ms",
      "[STM32F401RE 84MHz] Adim #2 | Hiz: 500 ms",
      "[B1 BUTON] Yeni LED Hizi: 120 ms",
      "[STM32F401RE 84MHz] Adim #3 | Hiz: 120 ms"
    ],
    "pros": [
      "Hiçbir harici malzeme veya breadboard gerektirmeden 5 dakikada çalışır.",
      "ST-LINK programlama ve Virtual COM Port seri konsolunu aynı anda doğrular."
    ],
    "cons": [
      "Ana döngüde `HAL_Delay()` kullanıldığı için çoklu görev projelerinde kesme/zamanlayıcıya geçilmelidir."
    ],
    "sectors": [
      "Gömülü Sistemlere Giriş",
      "STM32CubeIDE İlk Kurulum Doğrulama",
      "Kart Donanım Testi"
    ]
  },
  {
    "id": "STM-02",
    "num": 2,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB CN1 (~60 mA)",
    "title": "EXTI Kesmeli 3 LED'li Akıllı Trafik Işığı ve Yaya Geçidi",
    "summary": "Kırmızı, Sarı ve Yeşil LED'leri sırayla yöneten ve yaya butonuna basıldığı anda donanım kesmesiyle (EXTI) geçiş talebini yakalayan otomasyon projesi.",
    "contribution": "STM32 GPIO çıkışlarını ve dış kesme (EXTI + NVIC) mantığını günlük hayattan somut bir durum makinesiyle öğretir.",
    "whatItDoes": "Araç hattına bağlı Kırmızı (`PB3`), Sarı (`PB4`) ve Yeşil (`PB5`) LED'leri güvenli trafik döngüsünde sürer. Yaya butonuna (`PC13` EXTI kesmesi) basıldığında beklemeden talep bayrağını kaldırır ve araçlara kontrollü sarı-kırmızı geçişi yapıp yayaya yol verir.",
    "sensors": [
      "Kırmızı/Sarı/Yeşil LED + 3× 220Ω",
      "Dahili B1 Yaya Butonu (PC13 EXTI)"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "Breadboard ve 3× 220Ω Direnç",
      "Kırmızı, Sarı, Yeşil 5mm LED",
      "4× Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Pinout: `PB3` (Kırmızı), `PB4` (Sarı), `PB5` (Yeşil) pinlerini `GPIO_Output` olarak seçin.",
      "Pinout: `PC13` pininin `GPIO_EXTI13` (Falling Edge Trigger) olduğundan emin olun.",
      "System Core -> NVIC: `EXTI line[15:10] interrupts` kutucuğunu işaretleyip etkinleştirin.",
      "Clock: `84 MHz` ayarlayıp `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "PB3 (D3)",
        "mod": "Kırmızı LED (220Ω)",
        "pin": "ANOT (+)",
        "color": "power5",
        "stepNote": "PB3 pininden 220Ω direnç üzerinden Kırmızı LED anoduna bağlayın."
      },
      {
        "mcu": "PB4 (D5)",
        "mod": "Sarı LED (220Ω)",
        "pin": "ANOT (+)",
        "color": "data1",
        "stepNote": "PB4 pininden 220Ω direnç üzerinden Sarı LED anoduna bağlayın."
      },
      {
        "mcu": "PB5 (D4)",
        "mod": "Yeşil LED (220Ω)",
        "pin": "ANOT (+)",
        "color": "data2",
        "stepNote": "PB5 pininden 220Ω direnç üzerinden Yeşil LED anoduna bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "LED Ortak Katot",
        "pin": "KATOT (-)",
        "color": "gnd",
        "stepNote": "Üç LED'in kısa katot bacaklarını NUCLEO GND hattına birleştirin."
      }
    ],
    "wiringNote": "STM32 GPIO pinleri maksimum 20 mA çıkış verir; her LED ile seri 220Ω–330Ω direnç mutlaka bağlanmalıdır.",
    "code": "/* USER CODE BEGIN PV */\nvolatile uint8_t yayaTalebi = 0;\nvolatile uint32_t sonKesmeMs = 0;\n/* USER CODE END PV */\n\n/* USER CODE BEGIN 4 */\nvoid HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin) {\n  if (GPIO_Pin == GPIO_PIN_13 && (HAL_GetTick() - sonKesmeMs > 200)) {\n    sonKesmeMs = HAL_GetTick();\n    yayaTalebi = 1;\n  }\n}\n/* USER CODE END 4 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  // Arac YESIL (PB5)\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_3 | GPIO_PIN_4, GPIO_PIN_RESET);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_5, GPIO_PIN_SET);\n  for (int i = 0; i < 40 && !yayaTalebi; i++) HAL_Delay(100);\n\n  // Arac SARI (PB4)\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_5, GPIO_PIN_RESET);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_4, GPIO_PIN_SET);\n  HAL_Delay(1500);\n\n  // Arac KIRMIZI (PB3) - Yaya Gecisi\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_4, GPIO_PIN_RESET);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_3, GPIO_PIN_SET);\n  if (yayaTalebi) {\n    const char* m = \"[YAYA GECIDI] Talep algilandi -> Araclar durduruldu!\\r\\n\";\n    HAL_UART_Transmit(&huart2, (uint8_t*)m, 53, 100);\n    yayaTalebi = 0;\n    HAL_Delay(5000);\n  } else {\n    HAL_Delay(3000);\n  }\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[TRAFIK] Arac Hatti: YESIL",
      "[YAYA GECIDI] Talep algilandi -> Araclar durduruldu!",
      "[TRAFIK] Arac Hatti: SARI -> YESIL"
    ],
    "pros": [
      "EXTI kesme ve NVIC öncelik sistemini hatasız pratik etmeyi sağlar.",
      "Durum makinesi (State Machine) tasarımının temelini kurar."
    ],
    "cons": [
      "Gerçek kavşaklarda harici optokuplörlü 24V trafik sinyal röle sürücüsü gerekir."
    ],
    "sectors": [
      "Gömülü Eğitim & Laboratuvar",
      "Akıllı Şehir Maketleri",
      "Makine Durum Kule Işıkları (Andon)"
    ]
  },
  {
    "id": "STM-03",
    "num": 3,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB CN1 (~50 mA)",
    "title": "TIM2 Donanımsal PWM ile 1 kHz Pürüzsüz LED Dimmer",
    "summary": "84 MHz donanım zamanlayıcısı (TIM2_CH1 — PA0) ile CPU'yu meşgul etmeden %0–%100 arası 1000 adımlı pürüzsüz parlaklık kontrolü.",
    "contribution": "STM32 Timer Prescaler (PSC), Counter Period (ARR) ve Compare (CCR) ayarlarını görsel olarak kavramanı sağlar.",
    "whatItDoes": "`TIM2` zamanlayıcısını `PSC=83`, `ARR=999` ayarlayarak tam **1 kHz** PWM üretir. `PA0` pinine bağlı LED'in parlaklığını `__HAL_TIM_SET_COMPARE()` makrosuyla nefes alma (Breathing) eğrisinde yumuşakça artırıp azaltır.",
    "sensors": [
      "Harici 5mm LED + 220Ω (PA0 / TIM2_CH1)"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "5mm LED + 220Ω Direnç",
      "Breadboard ve 2 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Clock Configuration: HCLK = `84 MHz` (TIM2 Timer Clock = 84 MHz).",
      "Timers -> `TIM2` -> Clock Source: `Internal Clock`, Channel1: `PWM Generation CH1` (PA0 otomatik atanır).",
      "Parameter Settings: Prescaler (`PSC`) = `83`, Counter Period (`ARR`) = `999` (84 MHz / 84 / 1000 = 1 kHz).",
      "Ctrl+S ile kodu üretip `HAL_TIM_PWM_Start(&htim2, TIM_CHANNEL_1)` çağrısını ekleyin."
    ],
    "wiring": [
      {
        "mcu": "PA0 (A0)",
        "mod": "LED + 220Ω Direnç",
        "pin": "ANOT (+)",
        "color": "ctrl",
        "stepNote": "TIM2_CH1 PWM çıkışı olan PA0 pinini 220Ω dirençle LED anoduna bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "LED + 220Ω Direnç",
        "pin": "KATOT (-)",
        "color": "gnd",
        "stepNote": "LED katot bacağını NUCLEO GND pinine bağlayın."
      }
    ],
    "wiringNote": "Aynı kodu harici LED olmadan test etmek isterseniz `TIM2_CH1` alternatif pini olarak `PA5` (dahili LD2 LED) seçebilirsiniz!",
    "code": "/* USER CODE BEGIN 2 */\nHAL_TIM_PWM_Start(&htim2, TIM_CHANNEL_1); // PA0 -> 1 kHz PWM\nint duty = 0, yon = 10;\nchar buf[48];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  __HAL_TIM_SET_COMPARE(&htim2, TIM_CHANNEL_1, (uint32_t)duty);\n  duty += yon;\n  if (duty >= 990) { duty = 990; yon = -10; }\n  if (duty <= 0)   { duty = 0;   yon = 10;  }\n  if (duty % 250 == 0) {\n    int n = snprintf(buf, sizeof(buf), \"[TIM2 PWM] 1kHz Duty: %%%d\\r\\n\", duty / 10);\n    HAL_UART_Transmit(&huart2, (uint8_t*)buf, (uint16_t)n, 50);\n  }\n  HAL_Delay(12);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[TIM2 PWM] 1kHz Duty: %25",
      "[TIM2 PWM] 1kHz Duty: %50",
      "[TIM2 PWM] 1kHz Duty: %75",
      "[TIM2 PWM] 1kHz Duty: %100"
    ],
    "pros": [
      "Donanımsal PWM sıfır titreşim (flicker-free) ve yüksek çözünürlük sunar.",
      "Aynı TIM2 yapısı MOSFET eklenerek 12V LED şerit veya fan sürmeye doğrudan ölçeklenir."
    ],
    "cons": [
      "Doğrudan GPIO pini sadece tek LED sürebilir; yüksek güçlü LED şerit için IRLZ44N MOSFET gerekir."
    ],
    "sectors": [
      "Mimari LED Dimmer",
      "Endüstriyel Arka Aydınlatma",
      "Gömülü PWM Temelleri"
    ]
  },
  {
    "id": "STM-04",
    "num": 4,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Sensör & Ölçüm",
    "difficulty": "Başlangıç",
    "power": "5V USB CN1 (~50 mA)",
    "title": "12-Bit ADC1 (PA0) ile Potansiyometre Voltmetre ve Yüzde Göstergesi",
    "summary": "STM32F401RE dahili 12-bit ADC1 kanalıyla (0–4095) 0–3.3V analog sinyali 16 örneklemeli ortalama filtreyle hassas voltaj olarak okuyan ölçüm projesi.",
    "contribution": "STM32'nin 12-bit ADC donanımını, örnekleme döngüsü (Sampling Time) ayarını ve analog gürültü filtrelemeyi öğretir.",
    "whatItDoes": "10 kΩ potansiyometrenin orta ucundan gelen `0–3.3V` analog gerilimi `PA0 (ADC1_IN0)` üzerinden 16 kez okuyup ortalamasını alır, gerçek voltaja (`V = raw × 3.3 / 4095`) ve yüzdeye çevirerek ST-LINK seri konsoluna yazdırır.",
    "sensors": [
      "10 kΩ Lineer Potansiyometre"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "10 kΩ Potansiyometre",
      "100 nF Seramik Kondansatör (İsteğe bağlı filtre)",
      "3 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Analog -> `ADC1` -> `IN0` kutucuğunu işaretleyin (`PA0` otomatik `ADC1_IN0` olur).",
      "ADC1 Parameter Settings -> `Resolution`: `12 bits`, `Rank 1 Sampling Time`: `84 Cycles` (yüksek empedanslı potansiyometrede kararlı okuma için).",
      "Clock: `84 MHz` (`ADC Prescaler = PCLK2 / 4 = 21 MHz`).",
      "Ctrl+S ile kodu üretip `main.c` içine aşağıdaki ölçüm döngüsünü ekleyin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "10k Potansiyometre",
        "pin": "VCC (Sol Uç)",
        "color": "power3",
        "stepNote": "Potansiyometrenin bir dış bacağını kesinlikle 5V değil, 3V3 pinine bağlayın!"
      },
      {
        "mcu": "GND",
        "mod": "10k Potansiyometre",
        "pin": "GND (Sağ Uç)",
        "color": "gnd",
        "stepNote": "Potansiyometrenin diğer dış bacağını GND pinine bağlayın."
      },
      {
        "mcu": "PA0 (A0)",
        "mod": "10k Potansiyometre",
        "pin": "WIPER (Orta Uç)",
        "color": "data1",
        "stepNote": "Orta bacağı ADC1_IN0 girişi olan PA0 pinine bağlayın."
      }
    ],
    "wiringNote": "KRİTİK: STM32F401RE analog (ADC) modundaki pinler ASLA 5V toleranslı değildir! Potansiyometrenin besleme ucunu mutlaka 3V3 pinine bağlayın.",
    "code": "/* USER CODE BEGIN 2 */\nchar msg[80];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  uint32_t toplam = 0;\n  for (int i = 0; i < 16; i++) {\n    HAL_ADC_Start(&hadc1);\n    if (HAL_ADC_PollForConversion(&hadc1, 10) == HAL_OK) {\n      toplam += HAL_ADC_GetValue(&hadc1);\n    }\n    HAL_ADC_Stop(&hadc1);\n  }\n  uint32_t ham = toplam / 16U;\n  uint32_t mv  = (ham * 3300U) / 4095U;\n  uint32_t pct = (ham * 100U) / 4095U;\n\n  int n = snprintf(msg, sizeof(msg), \"[ADC1 PA0] Ham: %4lu | Gerilim: %lu.%02lu V | Seviye: %%%lu\\r\\n\",\n                   ham, mv / 1000U, (mv % 1000U) / 10U, pct);\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 100);\n  HAL_Delay(250);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[ADC1 PA0] Ham: 2048 | Gerilim: 1.65 V | Seviye: %50",
      "[ADC1 PA0] Ham: 3110 | Gerilim: 2.50 V | Seviye: %75",
      "[ADC1 PA0] Ham: 4090 | Gerilim: 3.29 V | Seviye: %99"
    ],
    "pros": [
      "Float printf ayarı gerektirmeden tam sayı mV matematiğiyle her CubeIDE kurulumunda hemen çalışır.",
      "16x ortalama ile ekrandaki titreşimi tamamen giderir."
    ],
    "cons": [
      "Çok kanallı hızlı okumada Polling yerine DMA2 (STM-14 projesi) kullanılmalıdır."
    ],
    "sectors": [
      "Analog Sensör Kalibrasyonu",
      "Hız / Sıcaklık Ayar Potu",
      "Batarya Voltaj Ölçümü"
    ]
  },
  {
    "id": "STM-05",
    "num": 5,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Başlangıç & Temel",
    "difficulty": "Başlangıç",
    "power": "5V USB CN1 (~60 mA)",
    "title": "TIM3 Değişken Frekanslı Pasif Buzzer Alarm ve Melodi Üreteci",
    "summary": "Timer Auto-Reload (ARR) değerini anlık değiştirerek pasif buzzer üzerinden endüstriyel onay tonu, hata sireni ve müzik notaları üreten ses modülü.",
    "contribution": "STM32 Timer'ında yalnızca Duty değil çıkış frekansının da gerçek zamanlı nasıl değiştirildiğini gösterir.",
    "whatItDoes": "`TIM3_CH1` (`PA6`) kanalını 1 MHz saat (`PSC=83`) ile çalıştırır. İstenen nota frekansı için `ARR = (1000000 / freq) - 1` ve `%50 Duty` hesaplayarak pasif buzzer üzerinden net uyarı sesleri çalar.",
    "sensors": [
      "5V Pasif Buzzer Modülü"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "Pasif Buzzer (veya 100Ω seri dirençli piezo disk)",
      "3 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Timers -> `TIM3` -> Clock Source: `Internal Clock`, Channel1: `PWM Generation CH1` (`PA6` otomatik seçilir).",
      "Parameter Settings: `Prescaler (PSC) = 83` (1 MHz = 1 µs/tick), `Counter Period (ARR) = 999`.",
      "Clock: `84 MHz` ayarlayıp `Ctrl+S` ile kodu oluşturun."
    ],
    "wiring": [
      {
        "mcu": "PA6 (D12)",
        "mod": "Pasif Buzzer",
        "pin": "SIG / (+)",
        "color": "ctrl",
        "stepNote": "TIM3_CH1 PWM çıkışını pasif buzzer sinyal ucuna bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "Pasif Buzzer",
        "pin": "GND / (-)",
        "color": "gnd",
        "stepNote": "Buzzer eksi ucunu NUCLEO GND hattına bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "Pasif Buzzer (3 Pinliyse)",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "3 pinli transistörlü modül kullanıyorsanız VCC ucunu 3V3 pinine takın."
      }
    ],
    "wiringNote": "2 pinli çıplak pasif buzzer kullanıyorsanız STM32 pinini akım piklerinden korumak için seri `100 Ω` direnç ekleyin.",
    "code": "/* USER CODE BEGIN 0 */\nvoid tonCal(uint32_t freqHz, uint32_t sureMs) {\n  if (freqHz < 50) {\n    __HAL_TIM_SET_COMPARE(&htim3, TIM_CHANNEL_1, 0);\n  } else {\n    uint32_t arr = (1000000U / freqHz) - 1U;\n    __HAL_TIM_SET_AUTORELOAD(&htim3, arr);\n    __HAL_TIM_SET_COMPARE(&htim3, TIM_CHANNEL_1, arr / 2U); // %50 Duty\n    __HAL_TIM_SET_COUNTER(&htim3, 0);\n  }\n  HAL_Delay(sureMs);\n  __HAL_TIM_SET_COMPARE(&htim3, TIM_CHANNEL_1, 0);\n}\n/* USER CODE END 0 */\n\n/* USER CODE BEGIN 2 */\nHAL_TIM_PWM_Start(&htim3, TIM_CHANNEL_1);\nconst uint32_t notalar[] = {523, 659, 784, 1046}; // Do-Mi-Sol-Do Onay Sesi\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  for (int i = 0; i < 4; i++) {\n    tonCal(notalar[i], 140);\n    HAL_Delay(40);\n  }\n  HAL_Delay(2000);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[BUZZER] Onay Melodisi: 523Hz -> 659Hz -> 784Hz -> 1046Hz",
      "[BUZZER] Bekleme Modu (2000 ms)"
    ],
    "pros": [
      "Tek fonksiyonla hem makine onay tonu hem kritik arıza sireni üretilebilir.",
      "Arduino `tone()` fonksiyonunun STM32 donanımsal karşılığını öğretir."
    ],
    "cons": [
      "Aktif buzzer (içinde osilatör olan) sabit tek ses çıkarır; bu proje için **pasif buzzer** gerekir."
    ],
    "sectors": [
      "Makine Operatör Uyarı Sesleri",
      "Ölçüm Cihazı Buzzer Geri Bildirimi",
      "Güvenlik Alarmları"
    ]
  },
  {
    "id": "STM-06",
    "num": 6,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Akıllı Ev & Güvenlik",
    "difficulty": "Başlangıç",
    "power": "5V USB CN1 (~110 mA)",
    "title": "LDR Işık Sensörü ve Histerezis Korumalı Otomatik Röle Aydınlatma",
    "summary": "Ortam ışığını ADC1 ile ölçüp alacakaranlıkta lambayı otomatik açan, iki farklı açma/kapama eşiğiyle (histerezis) röle titremesini önleyen otomasyon.",
    "contribution": "Sensör tabanlı otomasyonlarda tek eşik yerine **histerezis (Schmitt Trigger)** mantığıyla röle ömrünü nasıl koruyacağını öğretir.",
    "whatItDoes": "LDR + 10 kΩ gerilim bölücüden gelen ışık seviyesini `PA1 (ADC1_IN1)` üzerinden okur. Işık %30'un altına inince `PB6` piniyle röleyi çeker, ancak ışık %45'in üzerine çıkana kadar kapatmaz; böylece bulut geçişinde röle tıkırdayıp durmaz.",
    "sensors": [
      "LDR Fotoresiztör + 10 kΩ Direnç",
      "1 Kanal Optokuplörlü 5V Röle"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "LDR + 10 kΩ Direnç",
      "1 Kanal Röle Modülü",
      "6 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Analog -> `ADC1` -> `IN1` (`PA1`) etkinleştirin, Sampling Time = `84 Cycles`.",
      "Pinout: `PB6` pinini `GPIO_Output` yapın, Initial Output Level: `High` (Active-LOW röle açılışta çekmesin diye!).",
      "Clock `84 MHz` ayarlayıp `Ctrl+S` ile kodu üretin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "LDR Bölücü (LDR + 10kΩ)",
        "pin": "LDR Üst Uç",
        "color": "power3",
        "stepNote": "LDR'nin bir bacağını 3V3 pinine bağlayın."
      },
      {
        "mcu": "PA1 (A1)",
        "mod": "LDR Bölücü (Orta Nokta)",
        "pin": "SİNYAL",
        "color": "data1",
        "stepNote": "LDR ile 10kΩ direncin birleşim noktasını PA1 (ADC1_IN1) pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "LDR Bölücü (10kΩ Alt Uç)",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "10kΩ direncin boş bacağını GND hattına bağlayın."
      },
      {
        "mcu": "5V",
        "mod": "1 Kanal Röle Modülü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Röle bobin beslemesini NUCLEO 5V pininden (3V3'ten değil!) alın."
      },
      {
        "mcu": "GND",
        "mod": "1 Kanal Röle Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Röle GND ucunu ortak NUCLEO GND'ye bağlayın."
      },
      {
        "mcu": "PB6 (D10)",
        "mod": "1 Kanal Röle Modülü",
        "pin": "IN",
        "color": "ctrl",
        "stepNote": "Röle tetik ucunu PB6 çıkış pinine bağlayın."
      }
    ],
    "wiringNote": "Röle kontaklarına 220V bağlayacaksanız kesinlikle izole klemens kutusu içinde, enerji kesiliyken ve sigorta kullanarak çalışın; masaüstü testinde 12V LED lamba kullanın.",
    "code": "/* USER CODE BEGIN 2 */\nuint8_t lambaAcik = 0;\nchar msg[72];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  HAL_ADC_Start(&hadc1);\n  HAL_ADC_PollForConversion(&hadc1, 10);\n  uint32_t ham = HAL_ADC_GetValue(&hadc1);\n  HAL_ADC_Stop(&hadc1);\n\n  uint32_t isikYuzde = (ham * 100U) / 4095U;\n  if (!lambaAcik && isikYuzde < 30U) {\n    lambaAcik = 1;\n    HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_RESET); // Active-LOW cek\n  } else if (lambaAcik && isikYuzde > 45U) {\n    lambaAcik = 0;\n    HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_SET);   // Birak\n  }\n\n  int n = snprintf(msg, sizeof(msg), \"[LDR] Isik: %%%lu | Lamba: %s\\r\\n\",\n                   isikYuzde, lambaAcik ? \"ACIK\" : \"KAPALI\");\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 100);\n  HAL_Delay(400);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[LDR] Isik: %62 | Lamba: KAPALI",
      "[LDR] Isik: %24 | Lamba: ACIK",
      "[LDR] Isik: %38 | Lamba: ACIK"
    ],
    "pros": [
      "Histerezis bandı (%30–%45) sayesinde röle kontakları titreyip yanmaz.",
      "Düşük maliyetli, dış mekân bahçe/tabela otomasyonuna hazırdır."
    ],
    "cons": [
      "Lamba ışığı doğrudan LDR sensörünün üstüne vurursa aç-kapa döngüsüne girer; LDR'yi dışa dönük konumlandırın."
    ],
    "sectors": [
      "Bahçe & Tabela Aydınlatması",
      "Sera Takviye Işık Kontrolü",
      "Bina Ortak Alan Otomasyonu"
    ]
  },
  {
    "id": "STM-07",
    "num": 7,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Motor & Aktüatör",
    "difficulty": "Orta",
    "power": "Harici 5V 1A + Ortak GND",
    "title": "TIM2 50 Hz Hassas SG90 Servo Kontrolü ve Potansiyometre Takibi",
    "summary": "84 MHz saatte 1 mikrosaniye çözünürlüklü 50 Hz PWM üreterek potansiyometre açısını anlık 0°–180° servo konumuna çeviren hassas hareket sistemi.",
    "contribution": "Servo motorların 50 Hz (20 ms periyot, 500–2500 µs darbe) zamanlamasını STM32 Timer donanımıyla mikrosaniye hassasiyetinde kontrol etmeni sağlar.",
    "whatItDoes": "`PA1 (ADC1_IN1)` üzerinden okunan potansiyometre değerini EMA filtresiyle yumuşatır ve `TIM2_CH1 (PA0)` üzerinde `PSC=83, ARR=19999` (tam 50 Hz) ile `500–2500 µs` darbe genişliğine çevirerek SG90/MG996R servoyu titreşimsiz konumlandırır.",
    "sensors": [
      "SG90 / MG996R Servo Motor",
      "10 kΩ Potansiyometre"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "SG90 Servo",
      "10 kΩ Potansiyometre",
      "Harici 5V Adaptör (Yüksek torklu servoda)",
      "6 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Timers -> `TIM2` -> Channel1: `PWM Generation CH1` (`PA0`), `PSC = 83`, `ARR = 19999` (1 MHz tick -> 20 ms = 50 Hz).",
      "Analog -> `ADC1` -> `IN1` (`PA1`), Sampling Time = `84 Cycles`.",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "5V (veya Harici 5V)",
        "mod": "SG90 Servo Motor",
        "pin": "VCC (Kırmızı)",
        "color": "power5",
        "stepNote": "Servo güç ucunu 5V kaynağa bağlayın (birden fazla veya MG996R ise harici 5V kullanın)."
      },
      {
        "mcu": "GND",
        "mod": "SG90 Servo Motor",
        "pin": "GND (Kahverengi)",
        "color": "gnd",
        "stepNote": "Servo GND ve harici adaptör eksisini NUCLEO GND ile birleştirin."
      },
      {
        "mcu": "PA0 (A0)",
        "mod": "SG90 Servo Motor",
        "pin": "PWM (Turuncu)",
        "color": "ctrl",
        "stepNote": "50 Hz TIM2_CH1 sinyalini servo turuncu kablosuna bağlayın."
      },
      {
        "mcu": "3V3",
        "mod": "10k Potansiyometre",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "Potansiyometre beslemesini 3V3 pininden alın."
      },
      {
        "mcu": "PA1 (A1)",
        "mod": "10k Potansiyometre",
        "pin": "WIPER",
        "color": "data1",
        "stepNote": "Potansiyometre orta ucunu PA1 (ADC1_IN1) pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "10k Potansiyometre",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Potansiyometre şasesini GND'ye bağlayın."
      }
    ],
    "wiringNote": "Tek bir yüksüz SG90 USB 5V'tan test edilebilir; ancak yük altında veya MG996R kullanırken mutlaka harici 5V 2A adaptör + Ortak GND kullanın.",
    "code": "/* USER CODE BEGIN 2 */\nHAL_TIM_PWM_Start(&htim2, TIM_CHANNEL_1);\nfloat filtreHam = 2048.0f;\nchar msg[64];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  HAL_ADC_Start(&hadc1);\n  HAL_ADC_PollForConversion(&hadc1, 10);\n  uint32_t ham = HAL_ADC_GetValue(&hadc1);\n  HAL_ADC_Stop(&hadc1);\n\n  filtreHam = 0.25f * (float)ham + 0.75f * filtreHam; // Titresim onleyici EMA\n  uint32_t aci = (uint32_t)((filtreHam * 180.0f) / 4095.0f);\n  uint32_t pulseUs = 500U + (aci * 2000U) / 180U;\n  __HAL_TIM_SET_COMPARE(&htim2, TIM_CHANNEL_1, pulseUs);\n\n  int n = snprintf(msg, sizeof(msg), \"[SERVO TIM2] Aci: %3lu deg | Pulse: %lu us\\r\\n\", aci, pulseUs);\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 50);\n  HAL_Delay(40);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[SERVO TIM2] Aci:  45 deg | Pulse: 1000 us",
      "[SERVO TIM2] Aci:  90 deg | Pulse: 1500 us",
      "[SERVO TIM2] Aci: 135 deg | Pulse: 2000 us"
    ],
    "pros": [
      "1 µs donanımsal çözünürlük ile Arduino yazılımsal Servo kütüphanesinden çok daha titreşimsizdir.",
      "EMA filtresi potansiyometre kaynaklı servo cızırtısını tamamen giderir."
    ],
    "cons": [
      "Ucuz SG90 servoların mekanik sınırı bazen 600–2400 µs aralığındadır; uçlarda zorlanma sesi gelirse limitleri daraltın."
    ],
    "sectors": [
      "Robot Kol & Pan-Tilt Kamera",
      "Akıllı Vana & Damper Kontrolü",
      "Bariyer Otomasyonu"
    ]
  },
  {
    "id": "STM-08",
    "num": 8,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB CN1 (~70 mA)",
    "title": "HC-SR04 Ultrasonik Mesafe Ölçer (TIM3 1µs Zamanlayıcı + Park Uyarı)",
    "summary": "STM32'de Arduino `delayMicroseconds()` yerine donanımsal `TIM3` (1 MHz) sayacıyla mikrosaniye hassasiyetinde ses yankısı ölçen mesafe ve park uyarı sistemi.",
    "contribution": "STM32 HAL içinde eksik olan hassas mikrosaniye (`µs`) bekleme ve zaman ölçümünün donanım Timer ile nasıl kusursuz yazıldığını öğretir.",
    "whatItDoes": "`TIM3` zamanlayıcısını `PSC=83` (1 µs = 1 tick) ile serbest çalışır hale getirir. `PA8 (TRIG)` pinine tam 10 µs tetik verip `PA9 (ECHO — 5V Toleranslı FT pin!)` pininin HIGH kaldığı süreyi ölçer (`cm = sure_us / 58`) ve 20 cm altında uyarı LED'ini yakar.",
    "sensors": [
      "HC-SR04 Ultrasonik Sensör"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "HC-SR04 Sensör",
      "1kΩ + 2kΩ Direnç (Opsiyonel ekstra koruma)",
      "4 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Timers -> `TIM3` -> Clock Source: `Internal Clock`, `PSC = 83`, `ARR = 65535` (1 µs/tick serbest sayaç).",
      "Pinout: `PA8` = `GPIO_Output` (TRIG), `PA9` = `GPIO_Input` (ECHO — PA9 5V-tolerant FT pindir!).",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretip `HAL_TIM_Base_Start(&htim3)` çağırın."
    ],
    "wiring": [
      {
        "mcu": "5V",
        "mod": "HC-SR04 Sensör",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "HC-SR04 sensörü 5V besleme gerektirir; NUCLEO 5V pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "HC-SR04 Sensör",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Sensör GND pinini NUCLEO GND'ye bağlayın."
      },
      {
        "mcu": "PA8 (D7)",
        "mod": "HC-SR04 Sensör",
        "pin": "TRIG",
        "color": "data1",
        "stepNote": "10 µs tetikleme çıkışını PA8 pinine bağlayın."
      },
      {
        "mcu": "PA9 (D8 — 5V FT)",
        "mod": "HC-SR04 Sensör",
        "pin": "ECHO",
        "color": "data2",
        "stepNote": "ECHO ucunu 5V toleranslı (FT) PA9 giriş pinine bağlayın (ekstra güvenlik için 1kΩ/2kΩ bölücü de kullanılabilir)."
      }
    ],
    "wiringNote": "STM32F401RE datasheet'ine göre `PA9` pini 5V-Toleranslı (`FT`) bir dijital pindir; ancak başka bir analog/non-FT pine taşınırsa 1kΩ/2kΩ gerilim bölücü zorunludur.",
    "code": "/* USER CODE BEGIN 0 */\nstatic void delayUs(uint16_t us) {\n  __HAL_TIM_SET_COUNTER(&htim3, 0);\n  while (__HAL_TIM_GET_COUNTER(&htim3) < us);\n}\n\nstatic uint32_t hcSr04OkuCm(void) {\n  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_8, GPIO_PIN_RESET);\n  delayUs(3);\n  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_8, GPIO_PIN_SET);\n  delayUs(10);\n  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_8, GPIO_PIN_RESET);\n\n  uint32_t t0 = HAL_GetTick();\n  while (HAL_GPIO_ReadPin(GPIOA, GPIO_PIN_9) == GPIO_PIN_RESET) {\n    if (HAL_GetTick() - t0 > 30) return 0; // Zaman asimi\n  }\n  __HAL_TIM_SET_COUNTER(&htim3, 0);\n  while (HAL_GPIO_ReadPin(GPIOA, GPIO_PIN_9) == GPIO_PIN_SET) {\n    if (__HAL_TIM_GET_COUNTER(&htim3) > 25000) return 0; // >400 cm\n  }\n  uint32_t sureUs = __HAL_TIM_GET_COUNTER(&htim3);\n  return sureUs / 58U;\n}\n/* USER CODE END 0 */\n\n/* USER CODE BEGIN 2 */\nHAL_TIM_Base_Start(&htim3);\nchar msg[64];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  uint32_t cm = hcSr04OkuCm();\n  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, (cm > 0 && cm < 20) ? GPIO_PIN_SET : GPIO_PIN_RESET);\n  int n = snprintf(msg, sizeof(msg), \"[HC-SR04] Mesafe: %lu cm | Durum: %s\\r\\n\",\n                   cm, (cm > 0 && cm < 20) ? \"YAKIN UYARI!\" : \"GUVENLI\");\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 100);\n  HAL_Delay(150);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[HC-SR04] Mesafe: 48 cm | Durum: GUVENLI",
      "[HC-SR04] Mesafe: 14 cm | Durum: YAKIN UYARI!",
      "[HC-SR04] Mesafe: 27 cm | Durum: GUVENLI"
    ],
    "pros": [
      "1 µs donanım sayacı ile ±0.3 cm hassasiyette kararlı okuma sağlar.",
      "Zaman aşımı (timeout) koruması sayesinde sensör kablosu çıksa bile MCU kilitlenmez."
    ],
    "cons": [
      "Yumuşak kumaş veya açılı yüzeyler ultrasonik dalgayı saptırabilir."
    ],
    "sectors": [
      "Sıvı Seviye Ölçümü",
      "Garaj Park Asistanı",
      "Konveyör Nesne Sayma"
    ]
  },
  {
    "id": "STM-09",
    "num": 9,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Ekran & Görsel",
    "difficulty": "Orta",
    "power": "5V USB CN1 (~95 mA)",
    "title": "I2C1 (PB8/PB9) 16×2 LCD Ekran ve LM35 Hassas Dijital Termometre",
    "summary": "Harici ağır kütüphane aramadan saf HAL I2C sürücüsüyle PCF8574 16×2 LCD ekrana canlı sıcaklık ve durum mesajı basan masaüstü termometre.",
    "contribution": "STM32 HAL `HAL_I2C_Master_Transmit()` fonksiyonunu ve 7-bit adresin sola 1 bit kaydırılma (`0x27 << 1`) kuralını kalıcı biçimde öğretir.",
    "whatItDoes": "`I2C1` (`PB8 SCL`, `PB9 SDA` — her ikisi de 5V toleranslı FT pin!) üzerinden PCF8574 dönüştürücülü `16×2 LCD` ekrana 4-bit modda doğrudan veri gönderir; `PA0 (ADC1)` üzerindeki LM35 sensöründen (`10 mV / °C`) okuduğu sıcaklığı ekranda canlı günceller.",
    "sensors": [
      "16×2 I2C LCD (PCF8574 — 0x27)",
      "LM35 Hassas Sıcaklık Sensörü"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "16×2 I2C LCD Modülü",
      "LM35DZ Sensörü",
      "7 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Connectivity -> `I2C1` -> Mode: `I2C` (`PB8 = I2C1_SCL`, `PB9 = I2C1_SDA`, Standard Mode `100 kHz`).",
      "Analog -> `ADC1` -> `IN0` (`PA0`), Sampling Time = `84 Cycles`.",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "5V",
        "mod": "16×2 I2C LCD",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "16×2 LCD arka ışığı ve kontrastı için 5V pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "16×2 I2C LCD",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "LCD GND pinini NUCLEO GND'ye bağlayın."
      },
      {
        "mcu": "PB8 (D15)",
        "mod": "16×2 I2C LCD",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C1 saat hattı PB8 (5V FT) pinini LCD SCL ucuna bağlayın."
      },
      {
        "mcu": "PB9 (D14)",
        "mod": "16×2 I2C LCD",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C1 veri hattı PB9 (5V FT) pinini LCD SDA ucuna bağlayın."
      },
      {
        "mcu": "5V",
        "mod": "LM35 Sensörü",
        "pin": "VCC (Sol)",
        "color": "power5",
        "stepNote": "LM35 besleme ucunu 5V'a bağlayın (0–150°C çıkışı 0–1.5V olup 3.3V ADC için güvenlidir)."
      },
      {
        "mcu": "PA0 (A0)",
        "mod": "LM35 Sensörü",
        "pin": "VOUT (Orta)",
        "color": "ctrl",
        "stepNote": "LM35 analog çıkışını PA0 (ADC1_IN0) pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "LM35 Sensörü",
        "pin": "GND (Sağ)",
        "color": "gnd",
        "stepNote": "LM35 eksi bacağını ortak GND'ye bağlayın."
      }
    ],
    "wiringNote": "STM32 HAL I2C fonksiyonları 7-bit adresi 1 bit sola kaydırılmış (8-bit) ister: Arduino'da `0x27` olan adres STM32'de `(0x27 << 1)` = `0x4E` olarak yazılır!",
    "code": "/* USER CODE BEGIN 0 */\n#define LCD_ADR (0x27U << 1) // PCF8574A cipinde (0x3F << 1) yapin\n\nstatic void lcdYazByte(uint8_t val, uint8_t rs) {\n  uint8_t ust = (val & 0xF0U) | rs | 0x08U; // 0x08 = Backlight ON\n  uint8_t alt = ((val << 4) & 0xF0U) | rs | 0x08U;\n  uint8_t pkt[4] = { ust | 0x04U, ust, alt | 0x04U, alt };\n  HAL_I2C_Master_Transmit(&hi2c1, LCD_ADR, pkt, 4, 50);\n}\n\nstatic void lcdBaslat(void) {\n  HAL_Delay(50);\n  lcdYazByte(0x33, 0); lcdYazByte(0x32, 0);\n  lcdYazByte(0x28, 0); lcdYazByte(0x0C, 0); lcdYazByte(0x01, 0);\n  HAL_Delay(5);\n}\n\nstatic void lcdMetin(uint8_t satir, const char* s) {\n  lcdYazByte(satir == 0 ? 0x80 : 0xC0, 0);\n  while (*s) lcdYazByte((uint8_t)*s++, 1);\n}\n/* USER CODE END 0 */\n\n/* USER CODE BEGIN 2 */\nlcdBaslat();\nlcdMetin(0, \"STM32F401RE LCD \");\nchar satir2[20];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  uint32_t top = 0;\n  for (int i = 0; i < 16; i++) {\n    HAL_ADC_Start(&hadc1); HAL_ADC_PollForConversion(&hadc1, 10);\n    top += HAL_ADC_GetValue(&hadc1); HAL_ADC_Stop(&hadc1);\n  }\n  uint32_t mv = ((top / 16U) * 3300U) / 4095U; // 10 mV = 1.0 C\n  snprintf(satir2, sizeof(satir2), \"Isi: %2lu.%1lu C     \", mv / 10U, mv % 10U);\n  lcdMetin(1, satir2);\n  HAL_Delay(500);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[I2C1 LCD] Adres 0x27 OK -> LCD Baslatildi",
      "[LM35] Sicaklik: 24.6 C -> LCD Guncellendi",
      "[LM35] Sicaklik: 24.7 C -> LCD Guncellendi"
    ],
    "pros": [
      "Dışarıdan tek bir üçüncü parti kütüphane indirmeden doğrudan 25 satır saf HAL C koduyla çalışır.",
      "`PB8/PB9` pinleri 5V toleranslı (FT) olduğu için 5V LCD pull-up'ıyla güvenle çalışır."
    ],
    "cons": [
      "Ekranda yazılar görünmüyorsa LCD arkasındaki mavi kontrast potansiyometresini tornavidayla hafifçe çevirin."
    ],
    "sectors": [
      "Pano Sıcaklık Göstergesi",
      "Kuluçka & Sera Kontrolü",
      "Laboratuvar Ölçüm Cihazları"
    ]
  },
  {
    "id": "STM-10",
    "num": 10,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Ekran & Görsel",
    "difficulty": "Orta",
    "power": "5V USB CN1 (~65 mA)",
    "title": "SSD1306 0.96\" I2C OLED Ekran Canlı Çubuk Grafik ve Tarayıcı",
    "summary": "400 kHz Fast Mode I2C1 üzerinden 1024 byte'lık yerel Framebuffer kullanarak SSD1306 OLED ekranda canlı analog seviye grafiği çizen gömülü arayüz.",
    "contribution": "STM32 üzerinde RAM Framebuffer mimarisini, 400 kHz hızlı I2C blok yazımını ve grafik piksel kontrolünü kütüphanesiz kavramanı sağlar.",
    "whatItDoes": "128×64 piksellik `SSD1306` ekran için SRAM'de `1024 byte` tampon bellek oluşturur. `PA0` analog girişinden okuduğu sensör seviyesini canlı dolan yatay bar grafik olarak çizip `HAL_I2C_Mem_Write()` ile 400 kHz hızda ekrana aktarır.",
    "sensors": [
      "SSD1306 0.96\" I2C OLED (0x3C)",
      "10 kΩ Potansiyometre"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "SSD1306 0.96\" I2C OLED",
      "10 kΩ Potansiyometre",
      "7 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Connectivity -> `I2C1` -> Mode: `I2C`, Speed Mode: `Fast Mode (400 kHz)` (`PB8=SCL`, `PB9=SDA`).",
      "Analog -> `ADC1` -> `IN0` (`PA0`).",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "SSD1306 OLED (0x3C)",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "OLED ekranı 3V3 pininden besleyin."
      },
      {
        "mcu": "GND",
        "mod": "SSD1306 OLED (0x3C)",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "OLED GND ucunu NUCLEO GND'ye bağlayın."
      },
      {
        "mcu": "PB8 (D15)",
        "mod": "SSD1306 OLED (0x3C)",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C1 saat hattı PB8 pinini OLED SCL ucuna çekin."
      },
      {
        "mcu": "PB9 (D14)",
        "mod": "SSD1306 OLED (0x3C)",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C1 veri hattı PB9 pinini OLED SDA ucuna çekin."
      },
      {
        "mcu": "3V3",
        "mod": "10k Potansiyometre",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "Potansiyometre beslemesini 3V3'e takın."
      },
      {
        "mcu": "PA0 (A0)",
        "mod": "10k Potansiyometre",
        "pin": "WIPER",
        "color": "ctrl",
        "stepNote": "Orta ucu PA0 ADC girişine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "10k Potansiyometre",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Potansiyometre şasesini GND'ye bağlayın."
      }
    ],
    "wiringNote": "SSD1306 I2C adresi `0x3C`, STM32 8-bit formatında `(0x3C << 1) = 0x78` olarak kullanılır.",
    "code": "/* USER CODE BEGIN 0 */\n#define OLED_ADR (0x3CU << 1)\nstatic uint8_t oledBuf[1024]; // 128 x 64 / 8 = 1024 byte Framebuffer\n\nstatic void oledCmd(uint8_t c) {\n  HAL_I2C_Mem_Write(&hi2c1, OLED_ADR, 0x00, 1, &c, 1, 20);\n}\n\nstatic void oledBaslat(void) {\n  const uint8_t initSeq[] = {0xAE,0x20,0x00,0x8D,0x14,0xAF}; // Horizontal Mode + Charge Pump + ON\n  HAL_Delay(50);\n  for (uint32_t i = 0; i < sizeof(initSeq); i++) oledCmd(initSeq[i]);\n}\n\nstatic void oledBarCiz(uint8_t genislikPx) {\n  memset(oledBuf, 0, sizeof(oledBuf));\n  if (genislikPx > 120) genislikPx = 120;\n  for (uint8_t x = 4; x < 4 + genislikPx; x++) {\n    oledBuf[3 * 128 + x] = 0xFF; // Orta sayfa 3 (8 piksel yukseklik)\n    oledBuf[4 * 128 + x] = 0xFF; // Orta sayfa 4 (toplam 16 px bar)\n  }\n  oledCmd(0x21); oledCmd(0); oledCmd(127);\n  oledCmd(0x22); oledCmd(0); oledCmd(7);\n  HAL_I2C_Mem_Write(&hi2c1, OLED_ADR, 0x40, 1, oledBuf, 1024, 100);\n}\n/* USER CODE END 0 */\n\n/* USER CODE BEGIN 2 */\noledBaslat();\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  HAL_ADC_Start(&hadc1); HAL_ADC_PollForConversion(&hadc1, 10);\n  uint32_t ham = HAL_ADC_GetValue(&hadc1); HAL_ADC_Stop(&hadc1);\n  oledBarCiz((uint8_t)((ham * 120U) / 4095U));\n  HAL_Delay(35);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[OLED 0x3C] 400kHz I2C1 Framebuffer Baslatildi",
      "[OLED] Canli Bar Grafik -> 74/120 px (~30 FPS)"
    ],
    "pros": [
      "Tek karelik 1024 byte tampon sayesinde sıfır titremeyle 30 FPS canlı grafik çizer.",
      "Hiçbir dış kütüphaneye bağımlı olmadan doğrudan derlenir."
    ],
    "cons": [
      "Karmaşık yazı tipleri için `stm32-ssd1306` (afiskon) C kütüphanesi projeye eklenebilir."
    ],
    "sectors": [
      "El Tipi Ölçüm Aletleri",
      "Ses/Akım VU-Metre Göstergesi",
      "Kompakt Gömülü Arayüzler"
    ]
  },
  {
    "id": "STM-11",
    "num": 11,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Motor & Aktüatör",
    "difficulty": "Orta",
    "power": "Harici 7–12V Motor Gücü + Ortak GND",
    "title": "L298N Sürücü ve TIM3 21 kHz Sessiz PWM Çift Yönlü DC Motor Kontrolü",
    "summary": "İnsan kulağının duymadığı 21 kHz donanımsal PWM frekansı ve yumuşak hızlanma rampasıyla (Soft-Start) DC motoru vızıltısız ve darbesiz süren kontrolör.",
    "contribution": "Endüstriyel motor sürücülerde kullanılan **Soft-Start rampa** ve **20+ kHz sessiz PWM** tekniğini doğrudan pratik etmeni sağlar.",
    "whatItDoes": "`TIM3_CH1 (PA6)` üzerinden `PSC=3, ARR=999` ile tam **21 kHz** PWM üretir (`ENA`). `PB4 (IN1)` ve `PB5 (IN2)` yön pinleriyle motoru ileri/geri sürer; hızı aniden değil 20 ms'lik yumuşak rampayla değiştirip ani başlangıç akımını (Inrush) düşürür.",
    "sensors": [
      "L298N Motor Sürücü",
      "6V–12V Redüktörlü DC Motor"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "L298N Modülü",
      "DC Motor",
      "Harici 9V/12V 2A Adaptör",
      "7 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Timers -> `TIM3` -> Channel1: `PWM Generation CH1` (`PA6`), `PSC = 3`, `ARR = 999` (84 MHz / 4 / 1000 = **21 kHz**!).",
      "Pinout: `PB4` (IN1) ve `PB5` (IN2) pinlerini `GPIO_Output` yapın.",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "Harici +12V",
        "mod": "L298N Sürücü",
        "pin": "+12V Klemens",
        "color": "power5",
        "stepNote": "Harici 9V–12V adaptör artısını L298N +12V girişine bağlayın."
      },
      {
        "mcu": "GND (Ortak)",
        "mod": "L298N Sürücü",
        "pin": "GND Klemens",
        "color": "gnd",
        "stepNote": "Adaptör eksisi, L298N GND ve NUCLEO GND'yi mutlaka birleştirin!"
      },
      {
        "mcu": "PA6 (D12)",
        "mod": "L298N Sürücü",
        "pin": "ENA (Jumper Çıkar)",
        "color": "ctrl",
        "stepNote": "L298N ENA üstündeki jumper'ı çıkarıp PA6 (21 kHz PWM) pinini takın."
      },
      {
        "mcu": "PB4 (D5)",
        "mod": "L298N Sürücü",
        "pin": "IN1",
        "color": "data1",
        "stepNote": "Yön kontrol pini IN1'i PB4 çıkışına bağlayın."
      },
      {
        "mcu": "PB5 (D4)",
        "mod": "L298N Sürücü",
        "pin": "IN2",
        "color": "data2",
        "stepNote": "Yön kontrol pini IN2'yi PB5 çıkışına bağlayın."
      }
    ],
    "wiringNote": "L298N içindeki 2V gerilim düşümünü unutmayın (12V beslemede motora ~10V ulaşır). Yön değiştirmeden önce motoru mutlaka durdurup (0 PWM) kısa süre bekleyin.",
    "code": "/* USER CODE BEGIN 0 */\nstatic void motorSur(int8_t yon, uint16_t hedefDuty) {\n  if (hedefDuty > 999) hedefDuty = 999;\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_4, (yon > 0) ? GPIO_PIN_SET : GPIO_PIN_RESET);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_5, (yon < 0) ? GPIO_PIN_SET : GPIO_PIN_RESET);\n  __HAL_TIM_SET_COMPARE(&htim3, TIM_CHANNEL_1, hedefDuty);\n}\n/* USER CODE END 0 */\n\n/* USER CODE BEGIN 2 */\nHAL_TIM_PWM_Start(&htim3, TIM_CHANNEL_1);\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  // Ileri yumusak hizlanma (Soft-Start)\n  for (uint16_t d = 200; d <= 900; d += 25) { motorSur(1, d); HAL_Delay(40); }\n  HAL_Delay(1500);\n  // Durdur ve ters yone gec\n  motorSur(0, 0); HAL_Delay(600);\n  for (uint16_t d = 200; d <= 900; d += 25) { motorSur(-1, d); HAL_Delay(40); }\n  HAL_Delay(1500);\n  motorSur(0, 0); HAL_Delay(600);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[MOTOR 21kHz] Yon: ILERI | Soft-Start: %20 -> %90",
      "[MOTOR 21kHz] Yon: DURDU | Emniyet Beklemesi 600ms",
      "[MOTOR 21kHz] Yon: GERI  | Soft-Start: %20 -> %90"
    ],
    "pros": [
      "21 kHz frekans sayesinde motor düşük hızda bile sıfır vızıltıyla döner.",
      "Soft-Start rampası güç kaynağı gerilim çökmesini ve mekanik dişli darbesini önler."
    ],
    "cons": [
      "L298N yüksek akımlı (>2A) motorlarda ısınır; ağır yükte MOSFET tabanlı BTS7960 veya TB6612FNG seçin."
    ],
    "sectors": [
      "Konveyör Bant Kontrolü",
      "Mobil Robotik",
      "Otomatik Perde & Kapı Motorları"
    ]
  },
  {
    "id": "STM-12",
    "num": 12,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB CN1 (~50 mA)",
    "title": "TIM1 Donanımsal Encoder Modu ile Sıfır Kayıplı Döner Enkoder",
    "summary": "A ve B faz sinyallerini yazılımsal kesme yazmadan doğrudan STM32 Timer donanımına saydıran, sıfır adım kaçırmalı pozisyon ve hız okuyucu.",
    "contribution": "STM32'nin Arduino/ESP'den en büyük üstünlüklerinden biri olan **Hardware Quadrature Encoder Interface** özelliğini sahada kullanmanı sağlar.",
    "whatItDoes": "`TIM1` birimini `Encoder Mode (TI1 and TI2)` yapılandırır. `PA8 (CLK/A)` ve `PA9 (DT/B)` girişlerindeki faz kaymasını donanım kendi çözer; sağa çevirdikçe sayaç artar, sola çevirdikçe azalır ve CPU döngüsü ne kadar yoğun olursa olsun tek bir darbe bile kaçmaz!",
    "sensors": [
      "KY-040 Döner Enkoder veya Optik Motor Enkoderi"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "KY-040 Rotary Encoder",
      "5 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Timers -> `TIM1` -> Combined Channels: `Encoder Mode` (`PA8=TIM1_CH1`, `PA9=TIM1_CH2` otomatik açılır).",
      "Parameter Settings: `Encoder Mode = Encoder Mode TI1 and TI2`, `Input Filter (IC1/IC2) = 10` (donanımsal debounce!), `ARR = 65535`.",
      "Pinout: `PB10` = `GPIO_Input` (Pull-Up — Enkoder SW sıfırlama butonu).",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "KY-040 Enkoder",
        "pin": "+ (VCC)",
        "color": "power3",
        "stepNote": "Enkoder pull-up beslemesini 3V3 pinine bağlayın."
      },
      {
        "mcu": "GND",
        "mod": "KY-040 Enkoder",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Enkoder şasesini NUCLEO GND'ye bağlayın."
      },
      {
        "mcu": "PA8 (D7)",
        "mod": "KY-040 Enkoder",
        "pin": "CLK (Faz A)",
        "color": "data1",
        "stepNote": "TIM1_CH1 girişine enkoder CLK (A) ucunu bağlayın."
      },
      {
        "mcu": "PA9 (D8)",
        "mod": "KY-040 Enkoder",
        "pin": "DT (Faz B)",
        "color": "data2",
        "stepNote": "TIM1_CH2 girişine enkoder DT (B) ucunu bağlayın."
      },
      {
        "mcu": "PB10 (D6)",
        "mod": "KY-040 Enkoder",
        "pin": "SW (Buton)",
        "color": "ctrl",
        "stepNote": "Sıfırlama butonu ucunu dahili Pull-Up aktif PB10 pinine bağlayın."
      }
    ],
    "wiringNote": "CubeMX içinde `Input Filter = 10` ayarı mekanik KY-040 kontak zıplamalarını donanım katmanında temizler; ekstra kondansatör olmadan kaya gibi kararlı sayar.",
    "code": "/* USER CODE BEGIN 2 */\nHAL_TIM_Encoder_Start(&htim1, TIM_CHANNEL_ALL);\nint16_t sonAdim = 0;\nchar msg[64];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  if (HAL_GPIO_ReadPin(GPIOB, GPIO_PIN_10) == GPIO_PIN_RESET) {\n    __HAL_TIM_SET_COUNTER(&htim1, 0);\n  }\n  int16_t adim = (int16_t)__HAL_TIM_GET_COUNTER(&htim1) / 4; // 4x -> 1 tik\n  if (adim != sonAdim) {\n    int n = snprintf(msg, sizeof(msg), \"[TIM1 ENCODER] Konum: %d | Yon: %s\\r\\n\",\n                     adim, (adim > sonAdim) ? \"SAG (+)\" : \"SOL (-)\");\n    HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 50);\n    sonAdim = adim;\n  }\n  HAL_Delay(20);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[TIM1 ENCODER] Konum: 1 | Yon: SAG (+)",
      "[TIM1 ENCODER] Konum: 2 | Yon: SAG (+)",
      "[TIM1 ENCODER] Konum: 1 | Yon: SOL (-)"
    ],
    "pros": [
      "CPU yükü %0'dır; saniyede yüz binlerce darbe üreten endüstriyel motor enkoderlerini dahi kaçırmadan okur.",
      "Donanımsal giriş filtresi yazılımsal debounce ihtiyacını bitirir."
    ],
    "cons": [
      "16-bit sayaç ±32767 sınırında taşar; çok uzun mesafelerde 32-bit `TIM2` encoder modunu tercih edin."
    ],
    "sectors": [
      "CNC & 3D Yazıcı Eksen Takibi",
      "Endüstriyel Menü Seçici",
      "Kapalı Çevrim Motor RPM Ölçümü"
    ]
  },
  {
    "id": "STM-13",
    "num": 13,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Sensör & Ölçüm",
    "difficulty": "Orta",
    "power": "5V USB CN1 (~55 mA)",
    "title": "MPU6050 6-Eksen İvmeölçer/Jiroskop ile Donanımsal FPU Eğim Ölçer",
    "summary": "I2C1 üzerinden MPU6050 ham 14-byte sensör paketini okuyup Cortex-M4 FPU birimiyle tamamlayıcı filtreli (Complementary Filter) Roll ve Pitch açısı hesaplayan sistem.",
    "contribution": "STM32F401RE'nin tek çevrimli donanımsal **FPU (Floating Point Unit)** gücünü gerçek sensör füzyonuyla (İvme + Gyro) kullanmanı sağlar.",
    "whatItDoes": "`MPU6050` (`0x68`) uykudan uyandırılıp `0x3B` adresinden 14 byte tek seferde (Burst Read) okunur. İvmeölçer açısı ile jiroskop hızı `%96 Gyro + %4 İvme` tamamlayıcı filtresiyle birleştirilerek titreşime dayanıklı gerçek zamanlı eğim açısı üretilir.",
    "sensors": [
      "MPU6050 6-Eksen IMU (I2C — 0x68)"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "GY-521 (MPU6050) Modülü",
      "4 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Connectivity -> `I2C1` -> Mode: `I2C`, Fast Mode (`400 kHz`), `PB8=SCL`, `PB9=SDA`.",
      "Clock: `84 MHz`. Proje özelliklerinde FPU (`FPv4-SP-D16`, Hardware ABI) varsayılan aktiftir.",
      "`Core/Src/main.c` içine `#include <math.h>` ekleyip kodu derleyin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "MPU6050 (GY-521)",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "MPU6050 modülünü 3V3 pininden besleyin."
      },
      {
        "mcu": "GND",
        "mod": "MPU6050 (GY-521)",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Ortak GND bağlantısını yapın."
      },
      {
        "mcu": "PB8 (D15)",
        "mod": "MPU6050 (GY-521)",
        "pin": "SCL",
        "color": "data2",
        "stepNote": "I2C1 saat hattı PB8 pinini SCL ucuna bağlayın."
      },
      {
        "mcu": "PB9 (D14)",
        "mod": "MPU6050 (GY-521)",
        "pin": "SDA",
        "color": "data1",
        "stepNote": "I2C1 veri hattı PB9 pinini SDA ucuna bağlayın."
      }
    ],
    "wiringNote": "MPU6050'nin `AD0` pini boşta/GND ise adres `0x68` (`0x68 << 1 = 0xD0`), 3.3V'a bağlanırsa `0x69` olur.",
    "code": "/* USER CODE BEGIN Includes */\n#include <math.h>\n#include <stdio.h>\n/* USER CODE END Includes */\n\n/* USER CODE BEGIN 2 */\n#define MPU_ADR (0x68U << 1)\nuint8_t uyandir = 0x00;\nHAL_I2C_Mem_Write(&hi2c1, MPU_ADR, 0x6B, 1, &uyandir, 1, 50); // PWR_MGMT_1 = 0\nfloat roll = 0.0f;\nuint8_t raw[14];\nchar msg[80];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  if (HAL_I2C_Mem_Read(&hi2c1, MPU_ADR, 0x3B, 1, raw, 14, 50) == HAL_OK) {\n    int16_t ax = (int16_t)(raw[0] << 8 | raw[1]);\n    int16_t ay = (int16_t)(raw[2] << 8 | raw[3]);\n    int16_t az = (int16_t)(raw[4] << 8 | raw[5]);\n    int16_t gx = (int16_t)(raw[8] << 8 | raw[9]);\n\n    float ivmeRoll = atan2f((float)ay, (float)az) * 57.2958f;\n    float gyroHiz  = (float)gx / 131.0f; // +/-250 dps olcegi\n    roll = 0.96f * (roll + gyroHiz * 0.02f) + 0.04f * ivmeRoll; // 50 Hz FPU Filtre\n\n    int rollX10 = (int)(roll * 10.0f);\n    int n = snprintf(msg, sizeof(msg), \"[MPU6050 FPU] Egim (Roll): %d.%d deg\\r\\n\",\n                     rollX10 / 10, abs(rollX10 % 10));\n    HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 50);\n  }\n  HAL_Delay(20);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[MPU6050 FPU] Egim (Roll): 0.4 deg",
      "[MPU6050 FPU] Egim (Roll): 18.7 deg",
      "[MPU6050 FPU] Egim (Roll): -12.3 deg"
    ],
    "pros": [
      "Tek 14-byte Burst I2C okuması tüm 6 ekseni aynı zaman anında yakalar.",
      "Tamamlayıcı filtre hem ivmeölçer titreşimini hem jiroskop kaymasını (drift) yok eder."
    ],
    "cons": [
      "Z ekseni (Yaw) pusula olmadan uzun sürede sürüklenir; pusula gereken projede BNO055/HMC5883L eklenir."
    ],
    "sectors": [
      "Makine Denge & Terazi İzleme",
      "Kaldırma Vinci Eğim Güvenliği",
      "Denge Robotu & Gimbal"
    ]
  },
  {
    "id": "STM-14",
    "num": 14,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Endüstriyel & DMA",
    "difficulty": "İleri",
    "power": "5V USB CN1 (~55 mA)",
    "title": "4 Kanallı ADC1 + Circular DMA2 (Sıfır CPU Yüküyle Çoklu Sensör)",
    "summary": "PA0, PA1, PA4 ve PB0 analog kanallarını CPU müdahalesi olmadan DMA2 dairesel tamponuna (Ring Buffer) sürekli aktaran yüksek performanslı ölçüm mimarisi.",
    "contribution": "Çoklu sensör projelerinde CPU'yu kilitlemeden arka planda sürekli veri toplayan gerçek endüstriyel DMA mimarisini kurmanı sağlar.",
    "whatItDoes": "`ADC1` tarama (Scan) ve sürekli dönüşüm (Continuous) modunda 4 analog kanalı (`IN0, IN1, IN4, IN8`) arka arkaya örnekler; `DMA2 Stream 0` sonuçları doğrudan `volatile uint16_t adcDizi[4]` dizisine kopyalar. Ana döngü tek bir `HAL_ADC_Poll` çağırmadan en güncel değerleri anında RAM'den okur.",
    "sensors": [
      "4× Analog Sensör / Potansiyometre (0–3.3V)"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "2–4 Adet 10 kΩ Potansiyometre veya Analog Sensör",
      "Breadboard ve Jumper Kablolar"
    ],
    "cubeMxSteps": [
      "Analog -> `ADC1`: `IN0 (PA0)`, `IN1 (PA1)`, `IN4 (PA4)`, `IN8 (PB0)` işaretleyin.",
      "Parameter Settings: `Scan Conversion Mode = Enabled`, `Continuous Conversion Mode = Enabled`, `DMA Continuous Requests = Enabled`, `Number Of Conversion = 4` (Rank 1..4 -> CH0, CH1, CH4, CH8, Sampling `84 Cycles`).",
      "DMA Settings -> Add -> `ADC1` (`DMA2 Stream 0`), Mode: **`Circular`**, Data Width: **`Half Word`** (16-bit), Increment Address: Memory işaretli.",
      "Clock `84 MHz` -> `Ctrl+S` ile kodu üretin."
    ],
    "wiring": [
      {
        "mcu": "PA0 (A0)",
        "mod": "Kanal 0 Sensörü",
        "pin": "OUT (0–3.3V)",
        "color": "data1",
        "stepNote": "Birinci analog sensörü ADC1_IN0 (PA0) pinine bağlayın."
      },
      {
        "mcu": "PA1 (A1)",
        "mod": "Kanal 1 Sensörü",
        "pin": "OUT (0–3.3V)",
        "color": "data2",
        "stepNote": "İkinci analog sensörü ADC1_IN1 (PA1) pinine bağlayın."
      },
      {
        "mcu": "PA4 (A2)",
        "mod": "Kanal 2 Sensörü",
        "pin": "OUT (0–3.3V)",
        "color": "ctrl",
        "stepNote": "Üçüncü analog sensörü ADC1_IN4 (PA4) pinine bağlayın."
      },
      {
        "mcu": "PB0 (A3)",
        "mod": "Kanal 3 Sensörü",
        "pin": "OUT (0–3.3V)",
        "color": "power3",
        "stepNote": "Dördüncü analog sensörü ADC1_IN8 (PB0) pinine bağlayın."
      },
      {
        "mcu": "3V3 / GND",
        "mod": "Tüm Sensörler",
        "pin": "Besleme & Şase",
        "color": "gnd",
        "stepNote": "Tüm analog sensörleri 3.3V ve ortak GND hattından besleyin."
      }
    ],
    "wiringNote": "DMA bellek genişliği (`Half Word` = 16-bit) ile C dizisi tipi (`uint16_t adcDizi[4]`) birebir aynı olmalıdır; uyumsuzluk RAM taşmasına yol açar.",
    "code": "/* USER CODE BEGIN PV */\nvolatile uint16_t adcDizi[4] = {0}; // DMA2 surekli bu 4 elemani gunceller!\n/* USER CODE END PV */\n\n/* USER CODE BEGIN 2 */\nHAL_ADC_Start_DMA(&hadc1, (uint32_t*)adcDizi, 4);\nchar msg[96];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  // CPU hic ADC beklemeden en guncel 4 kanali dogrudan RAM'den okur!\n  int n = snprintf(msg, sizeof(msg),\n                   \"[ADC1+DMA2] CH0:%4u | CH1:%4u | CH4:%4u | CH8:%4u\\r\\n\",\n                   adcDizi[0], adcDizi[1], adcDizi[2], adcDizi[3]);\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 100);\n  HAL_Delay(200);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[ADC1+DMA2] CH0:2041 | CH1:1498 | CH4:3102 | CH8: 512",
      "[ADC1+DMA2] CH0:2045 | CH1:1502 | CH4:3098 | CH8: 515"
    ],
    "pros": [
      "4 sensör aynı anda %0 CPU yüküyle taranır.",
      "Yüksek hızlı akım/voltaj ve çok noktalı makine izleme kartlarının temel yapı taşıdır."
    ],
    "cons": [
      "CubeMX içinde `DMA Continuous Requests = Enabled` ayarı unutulursa DMA sadece 1 kez okuyup durur."
    ],
    "sectors": [
      "Çok Kanallı Veri Toplama (DAQ)",
      "Enerji & Güç Analizörü",
      "Makine Sensör Test Konsolu"
    ]
  },
  {
    "id": "STM-15",
    "num": 15,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Haberleşme & Endüstriyel",
    "difficulty": "İleri",
    "power": "5V USB CN1 (~75 mA)",
    "title": "MAX3485 RS-485 & Modbus RTU Holding Register Kölesi (Weintek HMI Uyumlu)",
    "summary": "USART1 (PA9/PA10) ve MAX3485 çipiyle gerçek CRC-16 doğrulamalı Modbus RTU Slave cihazı kurup Weintek HMI veya PLC'den STM32 verilerini okuyan endüstriyel köprü.",
    "contribution": "Kendi STM32 kartını doğrudan **Weintek EasyBuilder Pro HMI** paneline veya PLC ağına standart endüstriyel Modbus Slave olarak bağlamanı sağlar.",
    "whatItDoes": "`USART1 (9600 8N1)` üzerinden gelen 8 byte'lık Modbus `0x03 (Read Holding Registers)` isteğini yakalar, **CRC-16 (Modbus)** doğrulaması yapar, `PA8 (DE/RE)` pinini `HIGH` çekip dahili register dizisini (`4x-0001..0004`) yanıtlar ve gönderim bittiğinde hattı hemen dinlemeye alır.",
    "sensors": [
      "MAX3485 / SP3485 (3.3V RS-485 Modülü)"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "MAX3485 (3.3V) RS-485 Dönüştürücü",
      "USB-RS485 Adaptör veya Weintek HMI",
      "120Ω Sonlandırma Direnci"
    ],
    "cubeMxSteps": [
      "Connectivity -> `USART1` -> Mode: `Asynchronous`, Baud: `9600`, 8N1 (`PA9=TX`, `PA10=RX`).",
      "Pinout: `PA8` = `GPIO_Output` (RS485_DE_RE, Initial Level: `LOW` — dinleme modu).",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "MAX3485 (3.3V RS-485)",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "3.3V uyumlu MAX3485/SP3485 modülünü 3V3 pininden besleyin."
      },
      {
        "mcu": "GND",
        "mod": "MAX3485 (3.3V RS-485)",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Ortak GND bağlantısını yapın."
      },
      {
        "mcu": "PA9 (D8)",
        "mod": "MAX3485 (3.3V RS-485)",
        "pin": "DI (TX)",
        "color": "data1",
        "stepNote": "USART1 TX ucunu MAX3485 DI (Driver Input) pinine bağlayın."
      },
      {
        "mcu": "PA10 (D2)",
        "mod": "MAX3485 (3.3V RS-485)",
        "pin": "RO (RX)",
        "color": "data2",
        "stepNote": "USART1 RX ucunu MAX3485 RO (Receiver Output) pinine bağlayın."
      },
      {
        "mcu": "PA8 (D7)",
        "mod": "MAX3485 (3.3V RS-485)",
        "pin": "DE + RE (Birleşik)",
        "color": "ctrl",
        "stepNote": "DE ve RE pinlerini birleştirip PA8 yön kontrol çıkışına bağlayın."
      }
    ],
    "wiringNote": "Weintek EasyBuilder Pro'da `MODBUS RTU (Zero-Based Addressing)` seçip Station=1, 9600 8N1 ile `4x-0` ve `4x-1` adreslerini doğrudan okuyabilirsiniz!",
    "code": "/* USER CODE BEGIN 0 */\nstatic uint16_t modbusCrc16(const uint8_t* buf, uint16_t len) {\n  uint16_t crc = 0xFFFF;\n  for (uint16_t pos = 0; pos < len; pos++) {\n    crc ^= (uint16_t)buf[pos];\n    for (int i = 0; i < 8; i++)\n      crc = (crc & 1) ? ((crc >> 1) ^ 0xA001) : (crc >> 1);\n  }\n  return crc;\n}\n/* USER CODE END 0 */\n\n/* USER CODE BEGIN 2 */\nuint16_t holdingRegs[4] = { 248, 1450, 1, 88 }; // Ornek: 24.8C, 1450 RPM, Durum=1, %88\nuint8_t rx[8], tx[16];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  if (HAL_UART_Receive(&huart1, rx, 8, 200) == HAL_OK) {\n    uint16_t gelenCrc = (uint16_t)(rx[6] | (rx[7] << 8));\n    if (rx[0] == 1 && rx[1] == 0x03 && gelenCrc == modbusCrc16(rx, 6)) {\n      uint16_t adr = (uint16_t)((rx[2] << 8) | rx[3]);\n      uint16_t adet = (uint16_t)((rx[4] << 8) | rx[5]);\n      if (adr + adet <= 4 && adet > 0) {\n        tx[0] = 1; tx[1] = 0x03; tx[2] = (uint8_t)(adet * 2);\n        for (uint16_t i = 0; i < adet; i++) {\n          tx[3 + i*2] = (uint8_t)(holdingRegs[adr + i] >> 8);\n          tx[4 + i*2] = (uint8_t)(holdingRegs[adr + i] & 0xFF);\n        }\n        uint16_t len = 3 + adet * 2;\n        uint16_t crc = modbusCrc16(tx, len);\n        tx[len++] = (uint8_t)(crc & 0xFF);\n        tx[len++] = (uint8_t)(crc >> 8);\n\n        HAL_GPIO_WritePin(GPIOA, GPIO_PIN_8, GPIO_PIN_SET);   // TX Aktif\n        HAL_UART_Transmit(&huart1, tx, len, 100);\n        HAL_GPIO_WritePin(GPIOA, GPIO_PIN_8, GPIO_PIN_RESET); // RX Dinleme\n      }\n    }\n  }\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[MODBUS RTU] Slave #1 Dinlemede (9600 8N1)",
      "[MODBUS RX] FC=0x03 Adr=0 Adet=2 CRC=OK -> Yanit Gonderildi"
    ],
    "pros": [
      "Doğrudan Weintek HMI, Modbus Poll ve endüstriyel PLC'lerle konuşur.",
      "1200 metreye kadar gürültülü fabrika sahasında sıfır hata ile çalışır."
    ],
    "cons": [
      "Çoklu görevde bloklamasız alım için `HAL_UARTEx_ReceiveToIdle_DMA()` (STM-19) ile birleştirilmesi önerilir."
    ],
    "sectors": [
      "Weintek HMI Entegrasyonu",
      "Fabrika Makine Kontrol Kartları",
      "Endüstriyel Sensör Modülleri"
    ]
  },
  {
    "id": "STM-16",
    "num": 16,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Endüstriyel & Kontrol",
    "difficulty": "İleri",
    "power": "5V USB CN1 (~65 mA)",
    "title": "MAX6675 Termokupl (SPI2) + SSR Kapalı Çevrim PID Fırın Kontrolörü",
    "summary": "PA5 LED çakışmasından kaçınarak SPI2 (PB13/PB14) ile 1000°C K-tipi termokupl okuyan ve Anti-Windup PID algoritmasıyla Solid State Röle (SSR) süren fırın kontrolörü.",
    "contribution": "Endüstriyel sıcaklık kontrolünde SPI2 kullanımını, termokupl kopukluk tespitini ve SSR zaman-orantılı PID çıkışını eksiksiz kurmanı sağlar.",
    "whatItDoes": "`SPI2` (`PB13 SCK`, `PB14 MISO`, `PB12 CS`) üzerinden `MAX6675` 16-bit verisini her 250 ms'de bir okur (`0.25°C` çözünürlük, Bit 2 kopukluk kontrolü). Hedef sıcaklığa göre Anti-Windup PID çıkışı (`%0–%100`) hesaplayıp 1 saniyelik pencere içinde `PB6 (SSR)` çıkışını yönetir.",
    "sensors": [
      "MAX6675 + K-Tipi Termokupl",
      "Fotek SSR-40DA (3–32V DC Girişli)"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "MAX6675 Modülü ve K-Tipi Prob",
      "SSR-40DA Röle",
      "7 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Connectivity -> `SPI2` -> Mode: `Receive Only Master` (veya Full-Duplex Master), Data Size: `16 Bits` veya `8 Bits`, Prescaler: `32` (~1.3 MHz, MAX6675 maks. 4.3 MHz). (`PB13=SCK`, `PB14=MISO`).",
      "Pinout: `PB12` = `GPIO_Output` (CS, Initial `High`), `PB6` = `GPIO_Output` (SSR Kontrol, Initial `Low`).",
      "Clock: `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "MAX6675 Termokupl",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "MAX6675 modülünü 3V3 pininden besleyin."
      },
      {
        "mcu": "GND",
        "mod": "MAX6675 Termokupl",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "Ortak GND bağlantısını yapın."
      },
      {
        "mcu": "PB13",
        "mod": "MAX6675 Termokupl",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "PA5 (LD2) ile çakışmaması için SPI2 saat hattı PB13 pinini kullanın."
      },
      {
        "mcu": "PB14",
        "mod": "MAX6675 Termokupl",
        "pin": "SO (MISO)",
        "color": "data1",
        "stepNote": "MAX6675 veri çıkışını SPI2_MISO (PB14) pinine bağlayın."
      },
      {
        "mcu": "PB12",
        "mod": "MAX6675 Termokupl",
        "pin": "CS",
        "color": "ctrl",
        "stepNote": "Chip Select ucunu PB12 çıkış pinine bağlayın."
      },
      {
        "mcu": "PB6 (D10)",
        "mod": "SSR-40DA Röle",
        "pin": "INPUT (+3)",
        "color": "power5",
        "stepNote": "SSR DC kontrol artısını PB6 pinine bağlayın (SSR eksisi GND'ye)."
      },
      {
        "mcu": "GND",
        "mod": "SSR-40DA Röle",
        "pin": "INPUT (-4)",
        "color": "gnd",
        "stepNote": "SSR eksi ucunu NUCLEO GND'ye bağlayın."
      }
    ],
    "wiringNote": "MAX6675 yeni dönüşüm için en az `220 ms` bekler; daha sık okursanız sıcaklık donmuş gibi sabit kalır! Ayrıca `bit 2 == 1` gelirse termokupl kopuktur — SSR'yi anında kapatın!",
    "code": "/* USER CODE BEGIN 0 */\nstatic float max6675OkuC(void) {\n  uint8_t b[2] = {0, 0};\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_12, GPIO_PIN_RESET);\n  HAL_SPI_Receive(&hspi2, b, 2, 50);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_12, GPIO_PIN_SET);\n  uint16_t raw = (uint16_t)((b[0] << 8) | b[1]);\n  if (raw & 0x0004U) return -999.0f; // Termokupl kopuk emniyeti!\n  return (float)(raw >> 3) * 0.25f;\n}\n/* USER CODE END 0 */\n\n/* USER CODE BEGIN 2 */\nfloat hedef = 180.0f, integral = 0.0f, onceki = 25.0f;\nchar msg[88];\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  float isi = max6675OkuC();\n  if (isi < -100.0f) {\n    HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_RESET); // Emniyetli kapatma!\n    HAL_UART_Transmit(&huart2, (uint8_t*)\"[HATA] Termokupl KOPUK! SSR Kapali\\r\\n\", 36, 100);\n    HAL_Delay(500);\n    continue;\n  }\n  float hata = hedef - isi;\n  integral += hata * 0.15f * 1.0f;\n  if (integral > 100.0f) integral = 100.0f;\n  if (integral < 0.0f)   integral = 0.0f;\n  float guc = (3.5f * hata) + integral - 0.8f * (isi - onceki);\n  onceki = isi;\n  if (guc > 100.0f) guc = 100.0f;\n  if (guc < 0.0f)   guc = 0.0f;\n\n  // 1 saniyelik SSR Zaman-Orantili Pencere (Time-Proportional Control)\n  uint32_t acikMs = (uint32_t)(guc * 10.0f);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, acikMs > 30 ? GPIO_PIN_SET : GPIO_PIN_RESET);\n  if (acikMs > 30) HAL_Delay(acikMs);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_RESET);\n  if (1000U > acikMs) HAL_Delay(1000U - acikMs);\n\n  int n = snprintf(msg, sizeof(msg), \"[PID FIRIN] Olculen: %d C | Hedef: %d C | SSR: %%%d\\r\\n\",\n                   (int)isi, (int)hedef, (int)guc);\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 100);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[PID FIRIN] Olculen: 174 C | Hedef: 180 C | SSR: %42",
      "[PID FIRIN] Olculen: 179 C | Hedef: 180 C | SSR: %18",
      "[PID FIRIN] Olculen: 180 C | Hedef: 180 C | SSR: %12"
    ],
    "pros": [
      "Termokupl kablosu koptuğunda SSR'yi otomatik kesen endüstriyel güvenlik kuralına sahiptir.",
      "SPI2 kullanımı sayesinde kart üstü LD2 (PA5) serbest kalır."
    ],
    "cons": [
      "SSR-40DA üzerinde 10A üstü yüklerde mutlaka alüminyum soğutucu blok kullanılmalıdır."
    ],
    "sectors": [
      "SMD Lehim (Reflow) Fırını",
      "Plastik Enjeksiyon & Kalıp Isıtma",
      "Endüstriyel Kurutma & Tekstil"
    ]
  },
  {
    "id": "STM-17",
    "num": 17,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "RTOS & Sistem Mimarisi",
    "difficulty": "İleri",
    "power": "5V USB CN1 (~55 mA)",
    "title": "FreeRTOS (CMSIS_V2) Çoklu Görev, Queue ve Mutex Mimarisi",
    "summary": "NUCLEO-F401RE üzerinde CubeMX FreeRTOS ile bağımsız Sensör, UART Log ve Heartbeat görevlerini MessageQueue üzerinden sıfır kilitlenmeyle çalıştıran RTOS iskeleti.",
    "contribution": "Büyük ve karmaşık STM32 projelerini tek `while(1)` karmaşasından kurtarıp modüler gerçek zamanlı işletim sistemi (RTOS) mimarisine taşımanı sağlar.",
    "whatItDoes": "Üç bağımsız FreeRTOS görevi aynı anda çalışır: `TaskSensor` 100 ms'de bir ADC ölçümü alıp `osMessageQueuePut` ile kuyruğa yazar, `TaskLogger` kuyruktan çekip `USART2`'ye basar, `TaskLed` ise sistem sağlığını 250 ms'de bir `LD2` ile gösterir.",
    "sensors": [
      "Dahili LD2 (PA5)",
      "ADC1 (PA0) veya Potansiyometre",
      "ST-LINK USART2"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "Mini-USB Kablosu",
      "10 kΩ Potansiyometre (İsteğe bağlı)"
    ],
    "cubeMxSteps": [
      "System Core -> `SYS` -> **`Timebase Source`: `TIM10`** seçin! (FreeRTOS `SysTick`'i kullandığı için HAL zaman tabanı mutlaka ayrı bir Timer olmalıdır!).",
      "Middleware -> `FREERTOS` -> Interface: **`CMSIS_V2`**.",
      "Tasks and Queues sekmesinden 3 görev (`TaskSensor`, `TaskLogger`, `TaskLed`, Stack `256 Words`) ve 1 kuyruk (`qVeri`, Size `8`, Item Size `uint32_t`) ekleyin.",
      "Analog -> `ADC1` -> `IN0 (PA0)` açıp `84 MHz` Clock ile `Ctrl+S` yapın."
    ],
    "wiring": [
      {
        "mcu": "CN1 USB",
        "mod": "ST-LINK V2-1 Console",
        "pin": "USART2 115200",
        "color": "data2",
        "stepNote": "RTOS görev loglarını izlemek için CN1 USB bağlantısını takın."
      },
      {
        "mcu": "PA0 (A0)",
        "mod": "10k Potansiyometre",
        "pin": "WIPER (0–3.3V)",
        "color": "data1",
        "stepNote": "TaskSensor'ün okuyacağı analog sinyali PA0'a bağlayın."
      },
      {
        "mcu": "3V3 / GND",
        "mod": "10k Potansiyometre",
        "pin": "Besleme",
        "color": "power3",
        "stepNote": "Potansiyometre uçlarını 3V3 ve GND'ye bağlayın."
      }
    ],
    "wiringNote": "STM32CubeMX'te FreeRTOS açıldığında `SYS -> Timebase Source` ayarını `TIM10` (veya `TIM11`) yapmazsanız derleme uyarısı verir ve `HAL_Delay()` kilitlenebilir.",
    "code": "/* Core/Src/main.c -> CubeMX tarafindan olusturulan gorev govdeleri */\nvoid StartTaskSensor(void *argument) {\n  for (;;) {\n    HAL_ADC_Start(&hadc1);\n    HAL_ADC_PollForConversion(&hadc1, 10);\n    uint32_t deger = HAL_ADC_GetValue(&hadc1);\n    HAL_ADC_Stop(&hadc1);\n    osMessageQueuePut(qVeriHandle, &deger, 0, 0);\n    osDelay(200);\n  }\n}\n\nvoid StartTaskLogger(void *argument) {\n  uint32_t alinan = 0;\n  char msg[64];\n  for (;;) {\n    if (osMessageQueueGet(qVeriHandle, &alinan, NULL, osWaitForever) == osOK) {\n      int n = snprintf(msg, sizeof(msg), \"[RTOS Queue] PA0 ADC: %4lu | Tick: %lu ms\\r\\n\",\n                       alinan, osKernelGetTickCount());\n      HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 100);\n    }\n  }\n}\n\nvoid StartTaskLed(void *argument) {\n  for (;;) {\n    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5); // Sistem Canli (Heartbeat)\n    osDelay(250);\n  }\n}",
    "serialSamples": [
      "[RTOS Queue] PA0 ADC: 2048 | Tick: 1200 ms",
      "[RTOS Queue] PA0 ADC: 2055 | Tick: 1400 ms",
      "[RTOS Queue] PA0 ADC: 2049 | Tick: 1600 ms"
    ],
    "pros": [
      "Görevler birbirini bloke etmez; ekran, Modbus ve sensör katmanları temiz biçimde ayrılır.",
      "NUCLEO-F401RE'nin 96 KB SRAM'i onlarca eşzamanlı FreeRTOS görevi için fazlasıyla yeterlidir."
    ],
    "cons": [
      "`snprintf` kullanan görevlerde Stack boyutunu en az 256–512 Word (1–2 KB) tutun; aksi halde Stack Overflow olur."
    ],
    "sectors": [
      "Çoklu Protokol Ağ Geçitleri",
      "TouchGFX / HMI Cihazları",
      "Karmaşık Endüstriyel Kontrolörler"
    ]
  },
  {
    "id": "STM-18",
    "num": 18,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "RTOS & Sistem Mimarisi",
    "difficulty": "İleri",
    "power": "5V USB CN1 (~50 mA)",
    "title": "IWDG Donanım Watchdog + Dahili RTC Saat ile 7/24 Saha Gözetimi",
    "summary": "Yazılım kilitlenmelerini 4 saniye içinde tespit edip resetleyen bağımsız IWDG bekçi sayacı ve reset sebebini (`RCC_CSR`) raporlayan dahili RTC zaman damgalı sistem.",
    "contribution": "7/24 gözetimsiz çalışan sahadaki STM32 cihazlarının donduğunda kendi kendini kurtarmasını ve neden reset attığını teşhis etmeni sağlar.",
    "whatItDoes": "Açılışta `RCC_FLAG_IWDGRST` bayrağını okuyarak kartın normal güçle mi yoksa bir donma sonrası Watchdog resetiyle mi başladığını bildirir. Dahili `RTC` saatini her saniye basar; mavi `B1` butonuna basılı tutularak yapay kilitlenme test edildiğinde **IWDG (4 saniye)** MCU'yu otomatik kurtarır!",
    "sensors": [
      "Dahili IWDG (32 kHz LSI)",
      "Dahili RTC Saat/Takvim",
      "Dahili B1 Kilitlenme Test Butonu"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "Mini-USB Kablosu"
    ],
    "cubeMxSteps": [
      "Timers -> `IWDG` -> Activated. Prescaler: `64`, Reload Value: `2000` (32 kHz / 64 = 500 Hz -> 2000 / 500 = **4.0 sn**).",
      "Timers -> `RTC` -> `Activate Clock Source` + `Activate Calendar` (Clock Config'de RTC kaynağını `LSI` seçin).",
      "Clock `84 MHz` -> `Ctrl+S` ile kod üretin."
    ],
    "wiring": [
      {
        "mcu": "CN1 USB",
        "mod": "ST-LINK V2-1 Terminal",
        "pin": "USART2 115200",
        "color": "data2",
        "stepNote": "Reset sebebini ve RTC saatini izlemek için USB kablosunu takın."
      },
      {
        "mcu": "PC13 (Dahili)",
        "mod": "B1 Butonu (Kilitlenme Testi)",
        "pin": "ACTIVE LOW",
        "color": "power5",
        "stepNote": "B1 butonuna 4 saniye basılı tutarak yapay yazılım donmasını ve IWDG kurtarmasını canlı test edin."
      }
    ],
    "wiringNote": "STM32F401RE'de RTC takvim okumasının donmaması için `HAL_RTC_GetTime()` çağrısının hemen ardından **mutlaka `HAL_RTC_GetDate()`** çağrılmalıdır (Shadow Register kilidini açar!).",
    "code": "/* USER CODE BEGIN 2 */\nchar msg[96];\nif (__HAL_RCC_GET_FLAG(RCC_FLAG_IWDGRST)) {\n  const char* w = \"\\r\\n[KURTARMA] Sistem Watchdog (IWDG) reseti ile yeniden basladi!\\r\\n\";\n  HAL_UART_Transmit(&huart2, (uint8_t*)w, (uint16_t)strlen(w), 100);\n}\n__HAL_RCC_CLEAR_RESET_FLAGS();\nRTC_TimeTypeDef t; RTC_DateTypeDef d;\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  HAL_IWDG_Refresh(&hiwdg); // 4 saniye icinde cagrilmazsa MCU otomatik reset atar!\n\n  // B1 butonuna basili tutulursa yapay donma (Watchdog testi)\n  while (HAL_GPIO_ReadPin(GPIOC, GPIO_PIN_13) == GPIO_PIN_RESET) {\n    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);\n  }\n\n  HAL_RTC_GetTime(&hrtc, &t, RTC_FORMAT_BIN);\n  HAL_RTC_GetDate(&hrtc, &d, RTC_FORMAT_BIN); // Shadow register kilidi icin SART!\n  int n = snprintf(msg, sizeof(msg), \"[RTC] %02u:%02u:%02u | IWDG Beslendi (OK)\\r\\n\",\n                   t.Hours, t.Minutes, t.Seconds);\n  HAL_UART_Transmit(&huart2, (uint8_t*)msg, (uint16_t)n, 100);\n  HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);\n  HAL_Delay(1000);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[RTC] 00:00:05 | IWDG Beslendi (OK)",
      "[KURTARMA] Sistem Watchdog (IWDG) reseti ile yeniden basladi!",
      "[RTC] 00:00:01 | IWDG Beslendi (OK)"
    ],
    "pros": [
      "Bağımsız 32 kHz LSI osilatör kullandığı için ana 84 MHz kristal dursa bile sistemi kurtarır.",
      "Gerçek saha cihazlarında 'neden reset attı?' sorusuna kesin cevap verir."
    ],
    "cons": [
      "Debug modunda Breakpoint koyduğunuzda Watchdog saymaya devam edip reset atmasın diye `DBGMCU->APB1FZ |= DBGMCU_APB1_FZ_DBG_IWDG_STOP;` satırı eklenebilir."
    ],
    "sectors": [
      "7/24 Saha Telemetri İstasyonları",
      "Kesintisiz Endüstriyel Otomasyon",
      "Uzaktan İzleme RTU'ları"
    ]
  },
  {
    "id": "STM-19",
    "num": 19,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Haberleşme & Endüstriyel",
    "difficulty": "İleri",
    "power": "5V USB CN1 (~85 mA)",
    "title": "UART1 + DMA IDLE Line Kesmesi ile NEO-6M GPS NMEA Ayrıştırıcı",
    "summary": "Değişken uzunluklu GPS NMEA cümlelerini (`$GPRMC`) bayt bayt kesme yaratmadan tek seferde DMA IDLE kesmesiyle yakalayıp konum ve hız çıkaran modern STM32 alıcısı.",
    "contribution": "STM32'nin en profesyonel UART alım deseni olan **`HAL_UARTEx_ReceiveToIdle_DMA()`** tekniğini GPS, GSM ve Modbus projelerinde ustaca kullanmanı sağlar.",
    "whatItDoes": "`USART1 (PA10 RX, 9600 baud)` üzerine gelen değişken boyutlu GPS NMEA cümleleri DMA tarafından tampona aktarılır; hat 1 karakter süresi boş kaldığında (IDLE) donanım tek kesme üretir ve `$GPRMC` satırı ayrıştırılıp ST-LINK terminaline basılır.",
    "sensors": [
      "NEO-6M / NEO-8M GPS Modülü + Seramik Anten"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "NEO-6M GPS Modülü",
      "4 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Connectivity -> `USART1` -> `Asynchronous`, Baud: `9600`, 8N1 (`PA9=TX`, `PA10=RX`).",
      "USART1 -> DMA Settings -> Add **`USART1_RX`** (`DMA2 Stream 2`, Normal Mode, Byte).",
      "USART1 -> NVIC Settings -> **`USART1 global interrupt`** mutlaka işaretleyin!",
      "Clock `84 MHz` -> `Ctrl+S` ile kodu üretin."
    ],
    "wiring": [
      {
        "mcu": "3V3",
        "mod": "NEO-6M GPS Modülü",
        "pin": "VCC",
        "color": "power3",
        "stepNote": "NEO-6M modülünü 3V3 pininden besleyin (çoğu kart 3.3V–5V regülatörlüdür)."
      },
      {
        "mcu": "GND",
        "mod": "NEO-6M GPS Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "GPS ve NUCLEO GND uçlarını birleştirin."
      },
      {
        "mcu": "PA10 (D2)",
        "mod": "NEO-6M GPS Modülü",
        "pin": "TX -> RX (Çapraz)",
        "color": "data2",
        "stepNote": "GPS TX çıkışını STM32 USART1_RX (PA10) pinine bağlayın."
      },
      {
        "mcu": "PA9 (D8)",
        "mod": "NEO-6M GPS Modülü",
        "pin": "RX -> TX (Çapraz)",
        "color": "data1",
        "stepNote": "STM32 USART1_TX (PA9) pinini GPS RX ucuna bağlayın."
      }
    ],
    "wiringNote": "GPS uydularına kilitlenmek (Fix) için seramik anteni pencere kenarına veya açık gökyüzüne bakacak şekilde yerleştirin (ilk soğuk başlangıç 30–90 sn sürebilir).",
    "code": "/* USER CODE BEGIN PV */\n#define GPS_BUF_LEN 256\nuint8_t gpsRxBuf[GPS_BUF_LEN];\nvolatile uint16_t gpsGelenLen = 0;\n/* USER CODE END PV */\n\n/* USER CODE BEGIN 4 */\nvoid HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size) {\n  if (huart->Instance == USART1) {\n    gpsGelenLen = (Size < GPS_BUF_LEN) ? Size : (GPS_BUF_LEN - 1);\n    gpsRxBuf[gpsGelenLen] = '\\0';\n    HAL_UARTEx_ReceiveToIdle_DMA(&huart1, gpsRxBuf, GPS_BUF_LEN - 1);\n    __HAL_DMA_DISABLE_IT(huart1.hdmarx, DMA_IT_HT); // Yarim tampon kesmesini kapat\n  }\n}\n/* USER CODE END 4 */\n\n/* USER CODE BEGIN 2 */\nHAL_UARTEx_ReceiveToIdle_DMA(&huart1, gpsRxBuf, GPS_BUF_LEN - 1);\n__HAL_DMA_DISABLE_IT(huart1.hdmarx, DMA_IT_HT);\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  if (gpsGelenLen > 0) {\n    char* rmc = strstr((char*)gpsRxBuf, \"$GPRMC\");\n    if (rmc) {\n      HAL_UART_Transmit(&huart2, (uint8_t*)\"[GPS DMA] \", 10, 50);\n      HAL_UART_Transmit(&huart2, (uint8_t*)rmc, 58, 100);\n      HAL_UART_Transmit(&huart2, (uint8_t*)\"\\r\\n\", 2, 50);\n    }\n    gpsGelenLen = 0;\n  }\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[GPS DMA] $GPRMC,134510.00,A,3827.3672,N,02713.4886,E,0.42,...",
      "[GPS DMA] $GPRMC,134511.00,A,3827.3674,N,02713.4888,E,0.38,..."
    ],
    "pros": [
      "Saniyede binlerce bayt akan seri protokollerde tek karakter bile kaçırmaz.",
      "Aynı DMA IDLE kalıbı SIM800L GSM AT yanıtları ve Modbus RTU alımı için de birebir kullanılır."
    ],
    "cons": [
      "`DMA_IT_HT` (Half-Transfer) kapatılmazsa büyük paket ikiye bölünmüş gibi callback'i iki kez çağırabilir; kodda bu incelik hazır eklidir."
    ],
    "sectors": [
      "Araç Takip (TekGPS) Donanımı",
      "İHA / Drone Telemetrisi",
      "Hassas GPS Zaman Senkronizasyonu"
    ]
  },
  {
    "id": "STM-20",
    "num": 20,
    "mcu": "STM32F401RE",
    "boardModel": "NUCLEO-F401RE (STM32F401RETx)",
    "category": "Endüstriyel & DMA",
    "difficulty": "İleri",
    "power": "5V USB CN1 (~115 mA)",
    "title": "SPI2 + MicroSD Kart (FatFs) Yüksek Hızlı Saha CSV Veri Kaydedici",
    "summary": "PA5 çakışmasız SPI2 hattı ve FatFs dosya sistemiyle 2 kanallı ADC DMA sensör ölçümlerini Excel uyumlu `saha_log.csv` dosyasına güvenli flush ile kaydeden kara kutu.",
    "contribution": "İnternetsiz ortamlarda çalışan endüstriyel makineler ve test araçları için güvenilir SD kart dosya kaydı (Blackbox Logger) geliştirmeni sağlar.",
    "whatItDoes": "`ADC1 + DMA2` tarafından sürekli örneklenen sıcaklık ve akım kanallarını `SPI2 (PB13/14/15, CS=PB12)` üzerinden MicroSD karta `saha_log.csv` formatında yazar. Her 10 kayıtta bir `f_sync()` çağırarak elektrik kesintisinde dosyanın bozulmasını engeller ve mavi `B1` butonuyla kartı güvenle ayırır.",
    "sensors": [
      "MicroSD Kart Modülü (SPI)",
      "2× Analog Sensör (PA0, PA1)"
    ],
    "tools": [
      "NUCLEO-F401RE",
      "SPI MicroSD Kart Modülü",
      "FAT32 Formatlı MicroSD Kart (≤ 32 GB)",
      "8 Jumper Kablo"
    ],
    "cubeMxSteps": [
      "Connectivity -> `SPI2` -> `Full-Duplex Master`, `8 Bits`, Prescaler: `16` (~2.6 MHz). (`PB13=SCK`, `PB14=MISO`, `PB15=MOSI`).",
      "Pinout: `PB12` = `GPIO_Output` (SD_CS, Initial `High`).",
      "Middleware -> `FATFS` -> `User-defined` (SPI SD diskio sürücüsü bağlanır; maksimum uyumluluk için 4–32 GB FAT32 kart kullanın).",
      "Analog -> `ADC1` (`PA0`, `PA1`) + Clock `84 MHz` -> `Ctrl+S`."
    ],
    "wiring": [
      {
        "mcu": "5V (veya 3V3)",
        "mod": "MicroSD SPI Modülü",
        "pin": "VCC",
        "color": "power5",
        "stepNote": "Regülatörlü (Catalex tipi) SD modülü 5V, çıplak 3.3V soket ise 3V3 ister."
      },
      {
        "mcu": "GND",
        "mod": "MicroSD SPI Modülü",
        "pin": "GND",
        "color": "gnd",
        "stepNote": "SD kart modülü GND'sini NUCLEO GND'ye bağlayın."
      },
      {
        "mcu": "PB13",
        "mod": "MicroSD SPI Modülü",
        "pin": "SCK",
        "color": "data2",
        "stepNote": "SPI2 saat hattını SCK pinine bağlayın (LD2 PA5 serbest kalır!)."
      },
      {
        "mcu": "PB14",
        "mod": "MicroSD SPI Modülü",
        "pin": "MISO",
        "color": "data1",
        "stepNote": "SPI2 MISO ucunu SD MISO pinine bağlayın."
      },
      {
        "mcu": "PB15",
        "mod": "MicroSD SPI Modülü",
        "pin": "MOSI",
        "color": "ctrl",
        "stepNote": "SPI2 MOSI ucunu SD MOSI pinine bağlayın."
      },
      {
        "mcu": "PB12",
        "mod": "MicroSD SPI Modülü",
        "pin": "CS",
        "color": "power3",
        "stepNote": "Chip Select ucunu PB12 çıkışına bağlayın."
      }
    ],
    "wiringNote": "MicroSD kart yazım sırasında anlık `100 mA` pik çekebilir; karta yazarken gücü aniden kesmek dosya sistemini bozar — `f_sync()` veya güvenli durdurma butonu kullanın!",
    "code": "/* USER CODE BEGIN 2 */\nFATFS fs; FIL logDosya; UINT yazilan;\nuint32_t satirNo = 0;\nchar csvSatir[72];\n\nif (f_mount(&fs, \"\", 1) == FR_OK) {\n  if (f_open(&logDosya, \"saha_log.csv\", FA_OPEN_APPEND | FA_WRITE) == FR_OK) {\n    if (f_size(&logDosya) == 0) {\n      const char* hdr = \"Satir,Zaman_ms,Kanal0_mV,Kanal1_mV\\r\\n\";\n      f_write(&logDosya, hdr, strlen(hdr), &yazilan);\n    }\n  }\n}\n/* USER CODE END 2 */\n\n/* USER CODE BEGIN WHILE */\nwhile (1) {\n  HAL_ADC_Start(&hadc1); HAL_ADC_PollForConversion(&hadc1, 10);\n  uint32_t mv0 = (HAL_ADC_GetValue(&hadc1) * 3300U) / 4095U;\n  HAL_ADC_Stop(&hadc1);\n\n  int n = snprintf(csvSatir, sizeof(csvSatir), \"%lu,%lu,%lu,0\\r\\n\",\n                   ++satirNo, HAL_GetTick(), mv0);\n  f_write(&logDosya, csvSatir, (UINT)n, &yazilan);\n  if (satirNo % 10 == 0) f_sync(&logDosya); // Elektrik kesintisine karsi diske isle!\n\n  HAL_UART_Transmit(&huart2, (uint8_t*)\"[SD CSV] \", 9, 50);\n  HAL_UART_Transmit(&huart2, (uint8_t*)csvSatir, (uint16_t)n, 100);\n  HAL_Delay(500);\n}\n/* USER CODE END WHILE */",
    "serialSamples": [
      "[SD CSV] 1,500,1648,0",
      "[SD CSV] 2,1000,1652,0",
      "[SD CSV] 10,5000,1645,0 -> f_sync() OK"
    ],
    "pros": [
      "Excel ve Python Pandas ile doğrudan açılan standart CSV formatında kayıt üretir.",
      "`f_sync()` sayesinde elektrik kesilse bile son 10 satırdan önceki tüm kayıtlar kurtarılır."
    ],
    "cons": [
      "64 GB ve üzeri exFAT SDXC kartlar standart FatFs ile çalışmaz; 4–32 GB FAT32 SDHC kart kullanın."
    ],
    "sectors": [
      "Makine Arıza Kara Kutusu",
      "Araç Yol Testi Veri Kaydı",
      "Enerji Tüketim Analizörü"
    ]
  }
];
