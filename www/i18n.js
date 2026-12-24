// Interface text in 18 languages. The language comes from ?lang= in the address or from the
// browser's language list, and anything else falls back to English. Strings avoid plural forms
// ("Moves: 17" rather than "17 moves") so one template works for every number.
export const STRINGS = {
  en: {
    level: "Level", moves: "Moves", movesPar: "Moves (par\u00A0{p})", prompt: "Tap a tube, then tap where to pour",
    undo: "Undo", restart: "Restart", hint: "Hint", tube: "+ Tube", privacy: "Privacy", adChoices: "Ad choices",
    solvedTitle: "Level solved", solved: "Level {n} solved", next: "Next level", result: "{m} moves, par {p}.",
    perfect: "Perfect!", tryFewer: "Try for fewer moves next time.", extraAdded: "Extra tube added",
    noWay: "No way out from here. Try Undo or Restart.", watchToEnd: "Watch the video to the end to get a hint",
    pour: "Pour tube {a} into tube {b}", freeThisTime: "(free this time)", free: "FREE", ad: "\u25B6 AD",
    sound: "Sound", shapes: "Show shapes on marbles (colour-blind help)", board: "Puzzle board", tubeN: "Tube {n}",
    hintFree: "Hint ({n} free on this level)", hintAd: "Hint (watch a short video ad)",
    daily: "Daily", dailyLabel: "Daily puzzle", dailyN: "Daily #{n}", dailySolved: "Daily #{n} solved", streak: "Daily streak: {n}", share: "Share", copied: "Result copied", copyFailed: "Could not copy the result", backToLevels: "Back to levels",
  },
  es: {
    level: "Nivel", moves: "Movimientos", movesPar: "Movimientos (par\u00A0{p})", prompt: "Toca un tubo y luego toca dónde verterlo",
    undo: "Deshacer", restart: "Reiniciar", hint: "Pista", tube: "+ Tubo", privacy: "Privacidad", adChoices: "Opciones de anuncios",
    solvedTitle: "Nivel completado", solved: "Nivel {n} completado", next: "Siguiente nivel", result: "Movimientos: {m}, par {p}.",
    perfect: "¡Perfecto!", tryFewer: "Intenta usar menos movimientos la próxima vez.", extraAdded: "Tubo extra añadido",
    noWay: "No hay salida desde aquí. Prueba Deshacer o Reiniciar.", watchToEnd: "Mira el vídeo hasta el final para obtener una pista",
    pour: "Vierte el tubo {a} en el tubo {b}", freeThisTime: "(gratis esta vez)", free: "GRATIS", ad: "\u25B6 VÍDEO",
    sound: "Sonido", shapes: "Mostrar formas en las canicas (ayuda para daltonismo)", board: "Tablero del puzle", tubeN: "Tubo {n}",
    hintFree: "Pista (gratis en este nivel: {n})", hintAd: "Pista (mira un vídeo corto)",
    daily: "Diario", dailyLabel: "Puzle diario", dailyN: "Diario #{n}", dailySolved: "Diario #{n} completado", streak: "Racha diaria: {n}", share: "Compartir", copied: "Resultado copiado", copyFailed: "No se pudo copiar el resultado", backToLevels: "Volver a los niveles",
  },
  pt: {
    level: "Nível", moves: "Jogadas", movesPar: "Jogadas (par\u00A0{p})", prompt: "Toque em um tubo e depois onde despejar",
    undo: "Desfazer", restart: "Reiniciar", hint: "Dica", tube: "+ Tubo", privacy: "Privacidade", adChoices: "Opções de anúncios",
    solvedTitle: "Nível concluído", solved: "Nível {n} concluído", next: "Próximo nível", result: "Jogadas: {m}, par {p}.",
    perfect: "Perfeito!", tryFewer: "Tente usar menos jogadas da próxima vez.", extraAdded: "Tubo extra adicionado",
    noWay: "Não há saída daqui. Tente Desfazer ou Reiniciar.", watchToEnd: "Assista ao vídeo até o fim para ganhar uma dica",
    pour: "Despeje o tubo {a} no tubo {b}", freeThisTime: "(grátis desta vez)", free: "GRÁTIS", ad: "\u25B6 VÍDEO",
    sound: "Som", shapes: "Mostrar formas nas bolinhas (ajuda para daltonismo)", board: "Tabuleiro do quebra-cabeça", tubeN: "Tubo {n}",
    hintFree: "Dica (grátis neste nível: {n})", hintAd: "Dica (assista a um vídeo curto)",
    daily: "Diário", dailyLabel: "Desafio diário", dailyN: "Diário #{n}", dailySolved: "Diário #{n} concluído", streak: "Sequência diária: {n}", share: "Compartilhar", copied: "Resultado copiado", copyFailed: "Não foi possível copiar o resultado", backToLevels: "Voltar aos níveis",
  },
  fr: {
    level: "Niveau", moves: "Coups", movesPar: "Coups (par\u00A0{p})", prompt: "Touchez un tube, puis l'endroit où verser",
    undo: "Annuler", restart: "Rejouer", hint: "Indice", tube: "+ Tube", privacy: "Confidentialité", adChoices: "Choix publicitaires",
    solvedTitle: "Niveau réussi", solved: "Niveau {n} réussi", next: "Niveau suivant", result: "Coups : {m}, par {p}.",
    perfect: "Parfait !", tryFewer: "Essayez avec moins de coups la prochaine fois.", extraAdded: "Tube supplémentaire ajouté",
    noWay: "Aucune issue d'ici. Essayez Annuler ou Rejouer.", watchToEnd: "Regardez la vidéo jusqu'au bout pour obtenir un indice",
    pour: "Versez le tube {a} dans le tube {b}", freeThisTime: "(gratuit cette fois)", free: "GRATUIT", ad: "\u25B6 PUB",
    sound: "Son", shapes: "Afficher des formes sur les billes (aide pour daltoniens)", board: "Plateau du puzzle", tubeN: "Tube {n}",
    hintFree: "Indice (gratuits restants dans ce niveau : {n})", hintAd: "Indice (regardez une courte vidéo)",
    daily: "Quotidien", dailyLabel: "Puzzle du jour", dailyN: "Défi #{n}", dailySolved: "Défi du jour #{n} réussi", streak: "Série : {n}", share: "Partager", copied: "Résultat copié", copyFailed: "Impossible de copier le résultat", backToLevels: "Retour aux niveaux",
  },
  de: {
    level: "Level", moves: "Züge", movesPar: "Züge (Par\u00A0{p})", prompt: "Tippe auf eine Röhre, dann auf das Ziel",
    undo: "Zurück", restart: "Neustart", hint: "Tipp", tube: "+ Röhre", privacy: "Datenschutz", adChoices: "Werbeeinstellungen",
    solvedTitle: "Level geschafft", solved: "Level {n} geschafft", next: "Nächstes Level", result: "Züge: {m}, Par {p}.",
    perfect: "Perfekt!", tryFewer: "Versuche es nächstes Mal mit weniger Zügen.", extraAdded: "Zusätzliche Röhre hinzugefügt",
    noWay: "Von hier gibt es keinen Ausweg. Versuche Zurück oder Neustart.", watchToEnd: "Sieh dir das Video bis zum Ende an, um einen Tipp zu erhalten",
    pour: "Gieße Röhre {a} in Röhre {b}", freeThisTime: "(diesmal gratis)", free: "GRATIS", ad: "\u25B6 VIDEO",
    sound: "Ton", shapes: "Formen auf den Kugeln zeigen (Hilfe bei Farbenblindheit)", board: "Spielfeld", tubeN: "Röhre {n}",
    hintFree: "Tipp (gratis in diesem Level: {n})", hintAd: "Tipp (kurzes Video ansehen)",
    daily: "Täglich", dailyLabel: "Tagesrätsel", dailyN: "Tagesrätsel #{n}", dailySolved: "Tagesrätsel #{n} geschafft", streak: "Serie: {n}", share: "Teilen", copied: "Ergebnis kopiert", copyFailed: "Ergebnis konnte nicht kopiert werden", backToLevels: "Zurück zu den Levels",
  },
  it: {
    level: "Livello", moves: "Mosse", movesPar: "Mosse (par\u00A0{p})", prompt: "Tocca una provetta, poi dove versare",
    undo: "Annulla", restart: "Riprova", hint: "Aiuto", tube: "+ Provetta", privacy: "Privacy", adChoices: "Scelte pubblicitarie",
    solvedTitle: "Livello superato", solved: "Livello {n} superato", next: "Livello successivo", result: "Mosse: {m}, par {p}.",
    perfect: "Perfetto!", tryFewer: "La prossima volta prova con meno mosse.", extraAdded: "Provetta extra aggiunta",
    noWay: "Nessuna via d'uscita da qui. Prova Annulla o Riprova.", watchToEnd: "Guarda il video fino alla fine per ottenere un aiuto",
    pour: "Versa la provetta {a} nella provetta {b}", freeThisTime: "(gratis questa volta)", free: "GRATIS", ad: "\u25B6 VIDEO",
    sound: "Audio", shapes: "Mostra forme sulle biglie (aiuto per daltonici)", board: "Tabellone del puzzle", tubeN: "Provetta {n}",
    hintFree: "Aiuto (gratis in questo livello: {n})", hintAd: "Aiuto (guarda un breve video)",
    daily: "Quotidiano", dailyLabel: "Puzzle del giorno", dailyN: "Sfida #{n}", dailySolved: "Sfida del giorno #{n} superata", streak: "Serie: {n}", share: "Condividi", copied: "Risultato copiato", copyFailed: "Impossibile copiare il risultato", backToLevels: "Torna ai livelli",
  },
  ru: {
    level: "Уровень", moves: "Ходы", movesPar: "Ходы (цель\u00A0{p})", prompt: "Нажмите на пробирку, затем туда, куда перелить",
    undo: "Отмена", restart: "Заново", hint: "Подсказка", tube: "+ Пробирка", privacy: "Конфиденциальность", adChoices: "Настройки рекламы",
    solvedTitle: "Уровень пройден", solved: "Уровень {n} пройден", next: "Следующий уровень", result: "Ходов: {m}, цель {p}.",
    perfect: "Идеально!", tryFewer: "В следующий раз попробуйте за меньшее число ходов.", extraAdded: "Добавлена дополнительная пробирка",
    noWay: "Отсюда нет выхода. Попробуйте «Отмена» или «Заново».", watchToEnd: "Досмотрите видео до конца, чтобы получить подсказку",
    pour: "Перелейте пробирку {a} в пробирку {b}", freeThisTime: "(на этот раз бесплатно)", free: "БЕСПЛАТНО", ad: "\u25B6 ВИДЕО",
    sound: "Звук", shapes: "Показывать фигуры на шариках (помощь при дальтонизме)", board: "Игровое поле", tubeN: "Пробирка {n}",
    hintFree: "Подсказка (бесплатных на этом уровне: {n})", hintAd: "Подсказка (посмотрите короткое видео)",
    daily: "Пазл дня", dailyLabel: "Ежедневный пазл", dailyN: "Пазл дня #{n}", dailySolved: "Пазл дня #{n} решён", streak: "Серия: {n}", share: "Поделиться", copied: "Результат скопирован", copyFailed: "Не удалось скопировать результат", backToLevels: "К уровням",
  },
  pl: {
    level: "Poziom", moves: "Ruchy", movesPar: "Ruchy (cel\u00A0{p})", prompt: "Dotknij probówki, a potem miejsca, gdzie przelać",
    undo: "Cofnij", restart: "Od nowa", hint: "Pomoc", tube: "+ Probówka", privacy: "Prywatność", adChoices: "Ustawienia reklam",
    solvedTitle: "Poziom ukończony", solved: "Poziom {n} ukończony", next: "Następny poziom", result: "Ruchy: {m}, cel {p}.",
    perfect: "Idealnie!", tryFewer: "Następnym razem spróbuj wykonać mniej ruchów.", extraAdded: "Dodano dodatkową probówkę",
    noWay: "Stąd nie ma wyjścia. Spróbuj Cofnij lub Od nowa.", watchToEnd: "Obejrzyj film do końca, aby dostać podpowiedź",
    pour: "Przelej probówkę {a} do probówki {b}", freeThisTime: "(tym razem za darmo)", free: "GRATIS", ad: "\u25B6 WIDEO",
    sound: "Dźwięk", shapes: "Pokaż kształty na kulkach (pomoc dla daltonistów)", board: "Plansza", tubeN: "Probówka {n}",
    hintFree: "Pomoc (darmowe na tym poziomie: {n})", hintAd: "Pomoc (obejrzyj krótki film)",
    daily: "Zagadka dnia", dailyLabel: "Zagadka dnia", dailyN: "Zagadka dnia #{n}", dailySolved: "Zagadka dnia #{n} rozwiązana", streak: "Seria: {n}", share: "Udostępnij", copied: "Skopiowano wynik", copyFailed: "Nie udało się skopiować wyniku", backToLevels: "Wróć do poziomów",
  },
  tr: {
    level: "Seviye", moves: "Hamle", movesPar: "Hamle (hedef\u00A0{p})", prompt: "Bir tüpe dokun, sonra dökeceğin yere dokun",
    undo: "Geri al", restart: "Yeniden", hint: "İpucu", tube: "+ Tüp", privacy: "Gizlilik", adChoices: "Reklam seçenekleri",
    solvedTitle: "Seviye tamamlandı", solved: "Seviye {n} tamamlandı", next: "Sonraki seviye", result: "Hamle: {m}, hedef {p}.",
    perfect: "Mükemmel!", tryFewer: "Bir dahaki sefere daha az hamle dene.", extraAdded: "Ekstra tüp eklendi",
    noWay: "Buradan çıkış yok. Geri al ya da Yeniden dene.", watchToEnd: "İpucu almak için videoyu sonuna kadar izle",
    pour: "{a}. tüpü {b}. tüpe dök", freeThisTime: "(bu sefer ücretsiz)", free: "ÜCRETSİZ", ad: "\u25B6 VİDEO",
    sound: "Ses", shapes: "Bilyelerde şekilleri göster (renk körlüğü yardımı)", board: "Bulmaca tahtası", tubeN: "Tüp {n}",
    hintFree: "İpucu (bu seviyede ücretsiz: {n})", hintAd: "İpucu (kısa bir video izle)",
    daily: "Günlük", dailyLabel: "Günlük bulmaca", dailyN: "Günlük #{n}", dailySolved: "Günlük #{n} tamamlandı", streak: "Seri: {n}", share: "Paylaş", copied: "Sonuç kopyalandı", copyFailed: "Sonuç kopyalanamadı", backToLevels: "Seviyelere dön",
  },
  ar: {
    level: "المستوى", moves: "الحركات", movesPar: "الحركات (الهدف\u00A0{p})", prompt: "اضغط على أنبوب، ثم اضغط حيث تريد السكب",
    undo: "تراجع", restart: "إعادة", hint: "تلميح", tube: "+ أنبوب", privacy: "الخصوصية", adChoices: "خيارات الإعلانات",
    solvedTitle: "اكتمل المستوى", solved: "اكتمل المستوى {n}", next: "المستوى التالي", result: "الحركات: {m}، الهدف {p}.",
    perfect: "ممتاز!", tryFewer: "حاول بعدد أقل من الحركات في المرة القادمة.", extraAdded: "تمت إضافة أنبوب إضافي",
    noWay: "لا مخرج من هنا. جرّب التراجع أو الإعادة.", watchToEnd: "شاهد الفيديو حتى النهاية لتحصل على تلميح",
    pour: "اسكب الأنبوب {a} في الأنبوب {b}", freeThisTime: "(مجانًا هذه المرة)", free: "مجانًا", ad: "\u25B6 إعلان",
    sound: "الصوت", shapes: "إظهار أشكال على الكرات (مساعدة لعمى الألوان)", board: "لوحة اللغز", tubeN: "الأنبوب {n}",
    hintFree: "تلميح (المجاني في هذا المستوى: {n})", hintAd: "تلميح (شاهد فيديو قصيرًا)",
    daily: "اليومي", dailyLabel: "لغز اليوم", dailyN: "لغز اليوم #{n}", dailySolved: "اكتمل لغز اليوم #{n}", streak: "السلسلة: {n}", share: "مشاركة", copied: "تم نسخ النتيجة", copyFailed: "تعذّر نسخ النتيجة", backToLevels: "العودة إلى المستويات",
  },
  ur: {
    level: "لیول", moves: "چالیں", movesPar: "چالیں (ہدف\u00A0{p})", prompt: "کسی ٹیوب پر ٹیپ کریں، پھر وہاں ٹیپ کریں جہاں ڈالنا ہے",
    undo: "واپس", restart: "دوبارہ", hint: "اشارہ", tube: "+ ٹیوب", privacy: "رازداری", adChoices: "اشتہارات کی ترتیبات",
    solvedTitle: "لیول مکمل", solved: "لیول {n} مکمل", next: "اگلا لیول", result: "چالیں: {m}، ہدف {p}۔",
    perfect: "زبردست!", tryFewer: "اگلی بار کم چالوں میں کوشش کریں۔", extraAdded: "ایک اضافی ٹیوب شامل ہو گئی",
    noWay: "یہاں سے کوئی راستہ نہیں۔ واپس یا دوبارہ آزمائیں۔", watchToEnd: "اشارہ پانے کے لیے ویڈیو آخر تک دیکھیں",
    pour: "ٹیوب {a} کو ٹیوب {b} میں ڈالیں", freeThisTime: "(اس بار مفت)", free: "مفت", ad: "\u25B6 اشتہار",
    sound: "آواز", shapes: "کنچوں پر شکلیں دکھائیں (کلر بلائنڈ افراد کے لیے مدد)", board: "پزل بورڈ", tubeN: "ٹیوب {n}",
    hintFree: "اشارہ (اس لیول پر مفت: {n})", hintAd: "اشارہ (ایک مختصر ویڈیو دیکھیں)",
    daily: "روزانہ", dailyLabel: "روزانہ پزل", dailyN: "روزانہ پزل #{n}", dailySolved: "روزانہ پزل #{n} مکمل", streak: "لگاتار دن: {n}", share: "شیئر کریں", copied: "نتیجہ کاپی ہو گیا", copyFailed: "نتیجہ کاپی نہیں ہو سکا", backToLevels: "لیولز پر واپس",
  },
  hi: {
    level: "लेवल", moves: "चालें", movesPar: "चालें (लक्ष्य\u00A0{p})", prompt: "किसी ट्यूब पर टैप करें, फिर वहाँ टैप करें जहाँ डालना है",
    undo: "वापस", restart: "फिर से", hint: "संकेत", tube: "+ ट्यूब", privacy: "गोपनीयता", adChoices: "विज्ञापन विकल्प",
    solvedTitle: "लेवल पूरा हुआ", solved: "लेवल {n} पूरा हुआ", next: "अगला लेवल", result: "चालें: {m}, लक्ष्य {p}।",
    perfect: "शानदार!", tryFewer: "अगली बार कम चालों में कोशिश करें।", extraAdded: "एक अतिरिक्त ट्यूब जोड़ी गई",
    noWay: "यहाँ से कोई रास्ता नहीं। वापस या फिर से आज़माएँ।", watchToEnd: "संकेत पाने के लिए वीडियो अंत तक देखें",
    pour: "ट्यूब {a} को ट्यूब {b} में डालें", freeThisTime: "(इस बार मुफ़्त)", free: "मुफ़्त", ad: "\u25B6 विज्ञापन",
    sound: "आवाज़", shapes: "कंचों पर आकृतियाँ दिखाएँ (रंग-अंधता में मदद)", board: "पहेली बोर्ड", tubeN: "ट्यूब {n}",
    hintFree: "संकेत (इस लेवल पर मुफ़्त: {n})", hintAd: "संकेत (एक छोटा वीडियो देखें)",
    daily: "रोज़ाना", dailyLabel: "आज की पहेली", dailyN: "आज की पहेली #{n}", dailySolved: "आज की पहेली #{n} पूरी हुई", streak: "लगातार दिन: {n}", share: "शेयर करें", copied: "नतीजा कॉपी हो गया", copyFailed: "नतीजा कॉपी नहीं हो सका", backToLevels: "लेवल पर वापस",
  },
  id: {
    level: "Level", moves: "Langkah", movesPar: "Langkah (par\u00A0{p})", prompt: "Ketuk tabung, lalu ketuk tempat menuang",
    undo: "Urungkan", restart: "Ulangi", hint: "Petunjuk", tube: "+ Tabung", privacy: "Privasi", adChoices: "Pilihan iklan",
    solvedTitle: "Level selesai", solved: "Level {n} selesai", next: "Level berikutnya", result: "Langkah: {m}, par {p}.",
    perfect: "Sempurna!", tryFewer: "Lain kali coba dengan langkah lebih sedikit.", extraAdded: "Tabung tambahan ditambahkan",
    noWay: "Tidak ada jalan keluar dari sini. Coba Urungkan atau Ulangi.", watchToEnd: "Tonton video sampai selesai untuk mendapat petunjuk",
    pour: "Tuang tabung {a} ke tabung {b}", freeThisTime: "(gratis kali ini)", free: "GRATIS", ad: "\u25B6 IKLAN",
    sound: "Suara", shapes: "Tampilkan bentuk pada kelereng (bantuan buta warna)", board: "Papan teka-teki", tubeN: "Tabung {n}",
    hintFree: "Petunjuk (gratis di level ini: {n})", hintAd: "Petunjuk (tonton video singkat)",
    daily: "Harian", dailyLabel: "Teka-teki harian", dailyN: "Harian #{n}", dailySolved: "Harian #{n} selesai", streak: "Beruntun: {n}", share: "Bagikan", copied: "Hasil disalin", copyFailed: "Gagal menyalin hasil", backToLevels: "Kembali ke level",
  },
  vi: {
    level: "Màn", moves: "Lượt", movesPar: "Lượt (mục tiêu\u00A0{p})", prompt: "Chạm vào một ống, rồi chạm vào nơi muốn rót",
    undo: "Hoàn tác", restart: "Chơi lại", hint: "Gợi ý", tube: "+ Ống", privacy: "Quyền riêng tư", adChoices: "Lựa chọn quảng cáo",
    solvedTitle: "Hoàn thành màn chơi", solved: "Hoàn thành màn {n}", next: "Màn tiếp theo", result: "Số lượt: {m}, mục tiêu {p}.",
    perfect: "Hoàn hảo!", tryFewer: "Lần sau hãy thử với ít lượt hơn.", extraAdded: "Đã thêm một ống",
    noWay: "Không còn nước đi. Hãy thử Hoàn tác hoặc Chơi lại.", watchToEnd: "Xem hết video để nhận gợi ý",
    pour: "Rót ống {a} vào ống {b}", freeThisTime: "(lần này miễn phí)", free: "MIỄN PHÍ", ad: "\u25B6 VIDEO",
    sound: "Âm thanh", shapes: "Hiện hình trên các viên bi (hỗ trợ mù màu)", board: "Bảng câu đố", tubeN: "Ống {n}",
    hintFree: "Gợi ý (miễn phí ở màn này: {n})", hintAd: "Gợi ý (xem một video ngắn)",
    daily: "Hằng ngày", dailyLabel: "Câu đố hằng ngày", dailyN: "Thử thách #{n}", dailySolved: "Hoàn thành thử thách #{n}", streak: "Chuỗi ngày: {n}", share: "Chia sẻ", copied: "Đã sao chép kết quả", copyFailed: "Không sao chép được kết quả", backToLevels: "Về các màn chơi",
  },
  zh: {
    level: "关卡", moves: "步数", movesPar: "步数（目标\u00A0{p}）", prompt: "点一根试管，再点要倒入的位置",
    undo: "撤销", restart: "重来", hint: "提示", tube: "+ 试管", privacy: "隐私", adChoices: "广告选项",
    solvedTitle: "关卡完成", solved: "第 {n} 关完成", next: "下一关", result: "步数：{m}，目标 {p}。",
    perfect: "完美！", tryFewer: "下次试着用更少的步数。", extraAdded: "已添加一根试管",
    noWay: "这里没有出路了。试试撤销或重来。", watchToEnd: "看完视频即可获得提示",
    pour: "把第 {a} 根试管倒入第 {b} 根", freeThisTime: "（这次免费）", free: "免费", ad: "\u25B6 广告",
    sound: "声音", shapes: "在弹珠上显示形状（色盲辅助）", board: "谜题面板", tubeN: "试管 {n}",
    hintFree: "提示（本关免费次数：{n}）", hintAd: "提示（观看一段短视频）",
    daily: "每日", dailyLabel: "每日谜题", dailyN: "每日谜题 #{n}", dailySolved: "每日谜题 #{n} 完成", streak: "连续天数：{n}", share: "分享", copied: "结果已复制", copyFailed: "无法复制结果", backToLevels: "返回关卡",
  },
  "zh-Hant": {
    level: "關卡", moves: "步數", movesPar: "步數（目標\u00A0{p}）", prompt: "點一根試管，再點要倒入的位置",
    undo: "復原", restart: "重來", hint: "提示", tube: "+ 試管", privacy: "隱私權", adChoices: "廣告選項",
    solvedTitle: "關卡完成", solved: "第 {n} 關完成", next: "下一關", result: "步數：{m}，目標 {p}。",
    perfect: "完美！", tryFewer: "下次試著用更少的步數。", extraAdded: "已新增一根試管",
    noWay: "這裡沒有出路了。試試復原或重來。", watchToEnd: "看完影片即可獲得提示",
    pour: "把第 {a} 根試管倒入第 {b} 根", freeThisTime: "（這次免費）", free: "免費", ad: "\u25B6 廣告",
    sound: "聲音", shapes: "在彈珠上顯示形狀（色盲輔助）", board: "謎題面板", tubeN: "試管 {n}",
    hintFree: "提示（本關免費次數：{n}）", hintAd: "提示（觀看一段短片）",
    daily: "每日", dailyLabel: "每日謎題", dailyN: "每日謎題 #{n}", dailySolved: "每日謎題 #{n} 完成", streak: "連續天數：{n}", share: "分享", copied: "結果已複製", copyFailed: "無法複製結果", backToLevels: "返回關卡",
  },
  ja: {
    level: "レベル", moves: "手数", movesPar: "手数（目標\u00A0{p}）", prompt: "チューブをタップして、注ぐ先をタップ",
    undo: "戻す", restart: "やり直し", hint: "ヒント", tube: "+ チューブ", privacy: "プライバシー", adChoices: "広告の設定",
    solvedTitle: "レベルクリア", solved: "レベル {n} クリア", next: "次のレベル", result: "手数 {m}、目標 {p}。",
    perfect: "パーフェクト！", tryFewer: "次はもっと少ない手数に挑戦しよう。", extraAdded: "チューブを1本追加しました",
    noWay: "ここからは解けません。戻すかやり直してください。", watchToEnd: "動画を最後まで見るとヒントがもらえます",
    pour: "チューブ{a}をチューブ{b}に注ぐ", freeThisTime: "（今回は無料）", free: "無料", ad: "\u25B6 広告",
    sound: "サウンド", shapes: "ビー玉に形を表示（色覚サポート）", board: "パズル盤面", tubeN: "チューブ {n}",
    hintFree: "ヒント（このレベルの無料分：{n}）", hintAd: "ヒント（短い動画を見る）",
    daily: "デイリー", dailyLabel: "デイリーパズル", dailyN: "デイリー #{n}", dailySolved: "デイリー #{n} クリア", streak: "連続日数：{n}", share: "シェア", copied: "結果をコピーしました", copyFailed: "結果をコピーできませんでした", backToLevels: "レベルに戻る",
  },
  ko: {
    level: "레벨", moves: "이동", movesPar: "이동 (목표\u00A0{p})", prompt: "튜브를 누른 다음, 부을 곳을 누르세요",
    undo: "되돌리기", restart: "다시", hint: "힌트", tube: "+ 튜브", privacy: "개인정보", adChoices: "광고 선택",
    solvedTitle: "레벨 완료", solved: "레벨 {n} 완료", next: "다음 레벨", result: "이동 {m}회, 목표 {p}회.",
    perfect: "완벽해요!", tryFewer: "다음에는 더 적은 이동으로 도전해 보세요.", extraAdded: "튜브가 하나 추가되었습니다",
    noWay: "여기서는 방법이 없어요. 되돌리기나 다시를 눌러 보세요.", watchToEnd: "힌트를 받으려면 동영상을 끝까지 시청하세요",
    pour: "{a}번 튜브를 {b}번 튜브에 부으세요", freeThisTime: "(이번엔 무료)", free: "무료", ad: "\u25B6 광고",
    sound: "소리", shapes: "구슬에 모양 표시 (색각 이상 지원)", board: "퍼즐 보드", tubeN: "튜브 {n}",
    hintFree: "힌트 (이 레벨 무료: {n})", hintAd: "힌트 (짧은 동영상 시청)",
    daily: "일일", dailyLabel: "오늘의 퍼즐", dailyN: "오늘의 퍼즐 #{n}", dailySolved: "오늘의 퍼즐 #{n} 완료", streak: "연속: {n}일", share: "공유", copied: "결과를 복사했습니다", copyFailed: "결과를 복사하지 못했습니다", backToLevels: "레벨로 돌아가기",
  },
};

export const RTL = new Set(["ar", "ur"]);

// Pick the first supported language from a list such as navigator.languages.
export function pickLang(candidates) {
  for (const raw of candidates || []) {
    if (!raw) continue;
    const tag = String(raw).trim();
    if (STRINGS[tag]) return tag;
    const [base, ...rest] = tag.toLowerCase().split(/[-_]/);
    if (base === "zh") {
      // Taiwan, Hong Kong, Macau and the Hant script read Traditional Chinese.
      if (rest.some((p) => ["hant", "tw", "hk", "mo"].includes(p))) return "zh-Hant";
      return "zh";
    }
    if (base === "in") return "id"; // an old code for Indonesian that some Android versions still report
    if (STRINGS[base]) return base;
  }
  return "en";
}

function detect() {
  const g = globalThis;
  let fromUrl = null;
  try { fromUrl = new URLSearchParams(g.location && g.location.search).get("lang"); } catch {}
  const nav = g.navigator || {};
  return pickLang([fromUrl, ...(nav.languages || []), nav.language]);
}

export const lang = detect();

// t("pour", { a: 3, b: 5 }) -> "Pour tube 3 into tube 5" in the chosen language.
export function t(key, vars = {}, code = lang) {
  const table = STRINGS[code] || STRINGS.en;
  const text = key in table ? table[key] : STRINGS.en[key];
  if (text === undefined) return key;
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// Fill in the page's fixed text: data-i18n sets the text, data-i18n-label sets aria-label.
export function localizePage(doc = globalThis.document) {
  if (!doc) return;
  doc.documentElement.lang = lang;
  doc.documentElement.dir = RTL.has(lang) ? "rtl" : "ltr";
  doc.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  doc.querySelectorAll("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
}
