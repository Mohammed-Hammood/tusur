

const countries = [
    {
        short_name: "Afghanistan",
        name: {
            en: "Afghanistan",
            ru: "Афганистан",
            ar: "أفغانستان",
            fa: "افغانستان",
            es: "Afganistán",
        },
    },
    {
        short_name: "Albania",
        name: {
            en: "Albania",
            ru: "Албания",
            ar: "ألبانيا",
            fa: "آلبانی",
            es: "Albania",
        },
    },
    {
        short_name: "Algeria",
        name: {
            en: "Algeria",
            ru: "Алжир",
            ar: "الجزائر",
            fa: "الجزایر",
            es: "Argelia",
        },
    },
    {
        short_name: "Andorra",
        name: {
            en: "Andorra",
            ru: "Андорра",
            ar: "أندورا",
            fa: "آندورا",
            es: "Andorra",
        },
    },
    {
        short_name: "Angola",
        name: {
            en: "Angola",
            ru: "Ангола",
            ar: "أنغولا",
            fa: "آنگولا",
            es: "Angola",
        },
    },
    {
        short_name: "Antigua and Barbuda",
        name: {
            en: "Antigua and Barbuda",
            ru: "Антигуа и Барбуда",
            ar: "أنتيغوا وبربودا",
            fa: "آنتیگوا و باربودا",
            es: "Antigua y Barbuda",
        },
    },
    {
        short_name: "Argentina",
        name: {
            en: "Argentina",
            ru: "Аргентина",
            ar: "الأرجنتين",
            fa: "آرژانتین",
            es: "Argentina",
        },
    },
    {
        short_name: "Armenia",
        name: {
            en: "Armenia",
            ru: "Армения",
            ar: "أرمينيا",
            fa: "ارمنستان",
            es: "Armenia",
        },
    },
    {
        short_name: "Australia",
        name: {
            en: "Australia",
            ru: "Австралия",
            ar: "أستراليا",
            fa: "استرالیا",
            es: "Australia",
        },
    },
    {
        short_name: "Austria",
        name: {
            en: "Austria",
            ru: "Австрия",
            ar: "النمسا",
            fa: "اتریش",
            es: "Austria",
        },
    },
    {
        short_name: "Austrian Empire*",
        name: {
            en: "Austrian Empire*",
            ru: "Австрийская империя*",
            ar: "الإمبراطورية النمساوية*",
            fa: "امپراتوری اتریش",
            es: "Imperio austríaco",
        },
    },
    {
        short_name: "Azerbaijan",
        name: {
            en: "Azerbaijan",
            ru: "Азербайджан",
            ar: "أذربيجان",
            fa: "آذربایجان",
            es: "Azerbaiyán",
        },
    },
    {
        short_name: "Baden*",
        name: {
            en: "Baden*",
            ru: "Баден*",
            ar: "بادن*",
            fa: "بادن",
            es: "Baden",
        },
    },
    {
        short_name: "Bahamas",
        name: {
            en: "Bahamas",
            ru: "Багамы",
            ar: "جزر البهاما",
            fa: "باهاما",
            es: "Bahamas",
        },
    },
    {
        short_name: "Bahrain",
        name: {
            en: "Bahrain",
            ru: "Бахрейн",
            ar: "البحرين",
            fa: "بحرین",
            es: "Baréin",
        },
    },
    {
        short_name: "Bangladesh",
        name: {
            en: "Bangladesh",
            ru: "Бангладеш",
            ar: "بنغلاديش",
            fa: "بنگلادش",
            es: "Bangladés",
        },
    },
    {
        short_name: "Barbados",
        name: {
            en: "Barbados",
            ru: "Барбадос",
            ar: "بربادوس",
            fa: "باربادوس",
            es: "Barbados",
        },
    },
    {
        short_name: "Bavaria*",
        name: {
            en: "Bavaria*",
            ru: "Бавария*",
            ar: "بافاريا*",
            fa: "باواریا",
            es: "Baviera",
        },
    },
    {
        short_name: "Belarus",
        name: {
            en: "Belarus",
            ru: "Беларусь",
            ar: "بيلاروسيا",
            fa: "بلاروس",
            es: "Bielorrusia",
        },
    },
    {
        short_name: "Belgium",
        name: {
            en: "Belgium",
            ru: "Бельгия",
            ar: "بلجيكا",
            fa: "بلژیک",
            es: "Bélgica",
        },
    },
    {
        short_name: "Belize",
        name: {
            en: "Belize",
            ru: "Белиз",
            ar: "بليز",
            fa: "بلیز",
            es: "Belice",
        },
    },
    {
        short_name: "Benin (Dahomey)",
        name: {
            en: "Benin (Dahomey)",
            ru: "Бенин (Дагомея)",
            ar: "بنين (داهومي)",
            fa: "بنین (داهومی)",
            es: "Benín (Dahomey)",
        },
    },
    {
        short_name: "Bolivia",
        name: {
            en: "Bolivia",
            ru: "Боливия",
            ar: "بوليفيا",
            fa: "بولیوی",
            es: "Bolivia",
        },
    },
    {
        short_name: "Bosnia and Herzegovina",
        name: {
            en: "Bosnia and Herzegovina",
            ru: "Босния и Герцеговина",
            ar: "البوسنة والهرسك",
            fa: "بوسنی و هرزگوین",
            es: "Bosnia y Herzegovina",
        },
    },
    {
        short_name: "Botswana",
        name: {
            en: "Botswana",
            ru: "Ботсвана",
            ar: "بوتسوانا",
            fa: "بوتسوانا",
            es: "Botsuana",
        },
    },
    {
        short_name: "Brazil",
        name: {
            en: "Brazil",
            ru: "Бразилия",
            ar: "البرازيل",
            fa: "برزیل",
            es: "Brasil",
        },
    },
    {
        short_name: "Brunei",
        name: {
            en: "Brunei",
            ru: "Бруней",
            ar: "بروناي",
            fa: "برونئی",
            es: "Brunéi",
        },
    },
    {
        short_name: "Brunswick and Lüneburg",
        name: {
            en: "Brunswick and Lüneburg",
            ru: "Брауншвейг и Люнебург",
            ar: "برونزويك ولونيبورغ",
            fa: "برانسویک و لونبورگ",
            es: "Brunswick y Luneburgo",
        },
    },
    {
        short_name: "Bulgaria",
        name: {
            en: "Bulgaria",
            ru: "Болгария",
            ar: "بلغاريا",
            fa: "بلغارستان",
            es: "Bulgaria",
        },
    },
    {
        short_name: "Burkina Faso (Upper Volta)",
        name: {
            en: "Burkina Faso (Upper Volta)",
            ru: "Буркина-Фасо (Верхняя Вольта)",
            ar: "بوركينا فاسو (فولتا العليا)",
            fa: "بورکینافاسو (ولتای علیا)",
            es: "Burkina Faso (Alto Volta)",
        },
    },
    {
        short_name: "Burma",
        name: {
            en: "Burma",
            ru: "Бирма",
            ar: "بورما",
            fa: "میانمار (برمه)",
            es: "Birmania",
        },
    },
    {
        short_name: "Burundi",
        name: {
            en: "Burundi",
            ru: "Бурунди",
            ar: "بوروندي",
            fa: "بوروندی",
            es: "Burundi",
        },
    },
    {
        short_name: "Cabo Verde",
        name: {
            en: "Cabo Verde",
            ru: "Кабо-Верде",
            ar: "كابو فيردي",
            fa: "کیپ ورد",
            es: "Cabo Verde",
        },
    },
    {
        short_name: "Cambodia",
        name: {
            en: "Cambodia",
            ru: "Камбоджа",
            ar: "كمبوديا",
            fa: "کامبوج",
            es: "Camboya",
        },
    },
    {
        short_name: "Cameroon",
        name: {
            en: "Cameroon",
            ru: "Камерун",
            ar: "الكاميرون",
            fa: "کامرون",
            es: "Camerún",
        },
    },
    {
        short_name: "Canada",
        name: {
            en: "Canada",
            ru: "Канада",
            ar: "كندا",
            fa: "کانادا",
            es: "Canadá",
        },
    },
    {
        short_name: "Cayman Islands",
        name: {
            en: "Cayman Islands",
            ru: "Каймановы острова",
            ar: "جزر كايمان",
            fa: "جزایر کیمن",
            es: "Islas Caimán",
        },
    },
    {
        short_name: "Central African Republic",
        name: {
            en: "Central African Republic",
            ru: "Центрально-Африканская Республика",
            ar: "جمهورية افريقيا الوسطى",
            fa: "جمهوری آفریقای مرکزی",
            es: "República Centroafricana",
        },
    },
    {
        short_name: "Central American Federation*",
        name: {
            en: "Central American Federation*",
            ru: "Центральноамериканская федерация*",
            ar: "اتحاد أمريكا الوسطى*",
            fa: "فدراسیون آمریکای مرکزی",
            es: "Federación Centroamericana",
        },
    },
    {
        short_name: "Chad",
        name: {
            en: "Chad",
            ru: "Чад",
            ar: "تشاد",
            fa: "چاد",
            es: "Chad",
        },
    },
    {
        short_name: "Chile",
        name: {
            en: "Chile",
            ru: "Чили",
            ar: "شيلي",
            fa: "شیلی",
            es: "Chile",
        },
    },
    {
        short_name: "China",
        name: {
            en: "China",
            ru: "Китай",
            ar: "الصين",
            fa: "چین",
            es: "China",
        },
    },
    {
        short_name: "Colombia",
        name: {
            en: "Colombia",
            ru: "Колумбия",
            ar: "كولومبيا",
            fa: "کلمبیا",
            es: "Colombia",
        },
    },
    {
        short_name: "Comoros",
        name: {
            en: "Comoros",
            ru: "Коморские острова",
            ar: "جزر القمر",
            fa: "کومور",
            es: "Comoras",
        },
    },
    {
        short_name: "Congo Free State, The*",
        name: {
            en: "Congo Free State, The*",
            ru: "Свободное Государство Конго*",
            ar: "دولة الكونغو الحرة،*",
            fa: "دولت آزاد کنگو",
            es: "Estado Libre del Congo",
        },
    },
    {
        short_name: "Costa Rica",
        name: {
            en: "Costa Rica",
            ru: "Коста-Рика",
            ar: "كوستا ريكا",
            fa: "کاستاریکا",
            es: "Costa Rica",
        },
    },
    {
        short_name: "Cote d’Ivoire (Ivory Coast)",
        name: {
            en: "Cote d’Ivoire (Ivory Coast)",
            ru: "Кот-д’Ивуар (Берег Слоновой Кости)",
            ar: "كوت ديفوار (ساحل العاج)",
            fa: "ساحل عاج",
            es: "Costa de Marfil",
        },
    },
    {
        short_name: "Croatia",
        name: {
            en: "Croatia",
            ru: "Хорватия",
            ar: "كرواتيا",
            fa: "کرواسی",
            es: "Croacia",
        },
    },
    {
        short_name: "Cuba",
        name: {
            en: "Cuba",
            ru: "Куба",
            ar: "كوبا",
            fa: "کوبا",
            es: "Cuba",
        },
    },
    {
        short_name: "Cyprus",
        name: {
            en: "Cyprus",
            ru: "Кипр",
            ar: "قبرص",
            fa: "قبرس",
            es: "Chipre",
        },
    },
    {
        short_name: "Czechia",
        name: {
            en: "Czechia",
            ru: "Чехия",
            ar: "التشيك",
            fa: "چک",
            es: "Chequia",
        },
    },
    {
        short_name: "Czechoslovakia",
        name: {
            en: "Czechoslovakia",
            ru: "Чехословакия",
            ar: "تشيكوسلوفاكيا",
            fa: "چکسلواکی",
            es: "Checoslovaquia",
        },
    },
    {
        short_name: "Democratic Republic of the Congo",
        name: {
            en: "Democratic Republic of the Congo",
            ru: "Демократическая Республика Конго",
            ar: "جمهورية الكونغو الديموقراطية",
            fa: "جمهوری دموکراتیک کنگو",
            es: "República Democrática del Congo",
        },
    },
    {
        short_name: "Denmark",
        name: {
            en: "Denmark",
            ru: "Дания",
            ar: "الدنمارك",
            fa: "دانمارک",
            es: "Dinamarca",
        },
    },
    {
        short_name: "Djibouti",
        name: {
            en: "Djibouti",
            ru: "Джибути",
            ar: "جيبوتي",
            fa: "جیبوتی",
            es: "Yibuti",
        },
    },
    {
        short_name: "Dominica",
        name: {
            en: "Dominica",
            ru: "Доминика",
            ar: "دومينيكا",
            fa: "دومینیکا",
            es: "Dominica",
        },
    },
    {
        short_name: "Dominican Republic",
        name: {
            en: "Dominican Republic",
            ru: "Доминиканская Республика",
            ar: "جمهورية الدومينيكان",
            fa: "جمهوری دومینیکن",
            es: "República Dominicana",
        },
    },
    {
        short_name: "Duchy of Parma, The*",
        name: {
            en: "Duchy of Parma, The*",
            ru: "Герцогство Парма,*",
            ar: "دوقية بارما،*",
            fa: "دوک‌نشین پارما",
            es: "Ducado de Parma",
        },
    },
    {
        short_name: "East Germany (German Democratic Republic)*",
        name: {
            en: "East Germany (German Democratic Republic)*",
            ru: "Восточная Германия (Германская Демократическая Республика)*",
            ar: "ألمانيا الشرقية (جمهورية ألمانيا الديمقراطية)*",
            fa: "آلمان شرقی (جمهوری دموکراتیک آلمان)",
            es: "Alemania Oriental (República Democrática Alemana)",
        },
    },
    {
        short_name: "Ecuador",
        name: {
            en: "Ecuador",
            ru: "Эквадор",
            ar: "الاكوادور",
            fa: "اکوادور",
            es: "Ecuador",
        },
    },
    {
        short_name: "Egypt",
        name: {
            en: "Egypt",
            ru: "Египет",
            ar: "مصر",
            fa: "مصر",
            es: "Egipto",
        },
    },
    {
        short_name: "El Salvador",
        name: {
            en: "El Salvador",
            ru: "Сальвадор",
            ar: "السلفادور",
            fa: "السالوادور",
            es: "El Salvador",
        },
    },
    {
        short_name: "Equatorial Guinea",
        name: {
            en: "Equatorial Guinea",
            ru: "Экваториальная Гвинея",
            ar: "غينيا الإستوائية",
            fa: "گینه استوایی",
            es: "Guinea Ecuatorial",
        },
    },
    {
        short_name: "Eritrea",
        name: {
            en: "Eritrea",
            ru: "Эритрея",
            ar: "إريتريا",
            fa: "اریتره",
            es: "Eritrea",
        },
    },
    {
        short_name: "Estonia",
        name: {
            en: "Estonia",
            ru: "Эстония",
            ar: "إستونيا",
            fa: "استونی",
            es: "Estonia",
        },
    },
    {
        short_name: "Eswatini",
        name: {
            en: "Eswatini",
            ru: "Эсватини",
            ar: "إيسواتيني",
            fa: "اسواتینی",
            es: "Esuatini",
        },
    },
    {
        short_name: "Ethiopia",
        name: {
            en: "Ethiopia",
            ru: "Эфиопия",
            ar: "أثيوبيا",
            fa: "اتیوپی",
            es: "Etiopía",
        },
    },
    {
        short_name: "Federal Government of Germany (1848-49)*",
        name: {
            en: "Federal Government of Germany (1848-49)*",
            ru: "Федеральное правительство Германии (1848-49)*",
            ar: "حكومة ألمانيا الاتحادية (1848-49)*",
            fa: "دولت فدرال آلمان (۱۸۴۸–۱۸۴۹)",
            es: "Gobierno federal de Alemania (1848-49)",
        },
    },
    {
        short_name: "Fiji",
        name: {
            en: "Fiji",
            ru: "Фиджи",
            ar: "فيجي",
            fa: "فیجی",
            es: "Fiyi",
        },
    },
    {
        short_name: "Finland",
        name: {
            en: "Finland",
            ru: "Финляндия",
            ar: "فنلندا",
            fa: "فنلاند",
            es: "Finlandia",
        },
    },
    {
        short_name: "France",
        name: {
            en: "France",
            ru: "Франция",
            ar: "فرنسا",
            fa: "فرانسه",
            es: "Francia",
        },
    },
    {
        short_name: "Gabon",
        name: {
            en: "Gabon",
            ru: "Габон",
            ar: "الجابون",
            fa: "گابن",
            es: "Gabón",
        },
    },
    {
        short_name: "Gambia",
        name: {
            en: "Gambia",
            ru: "Гамбия",
            ar: "غامبيا",
            fa: "گامبیا",
            es: "Gambia",
        },
    },
    {
        short_name: "Georgia",
        name: {
            en: "Georgia",
            ru: "Грузия",
            ar: "جورجيا",
            fa: "گرجستان",
            es: "Georgia",
        },
    },
    {
        short_name: "Germany",
        name: {
            en: "Germany",
            ru: "Германия",
            ar: "ألمانيا",
            fa: "آلمان",
            es: "Alemania",
        },
    },
    {
        short_name: "Ghana",
        name: {
            en: "Ghana",
            ru: "Гана",
            ar: "غانا",
            fa: "غنا",
            es: "Ghana",
        },
    },
    {
        short_name: "Grand Duchy of Tuscany, The*",
        name: {
            en: "Grand Duchy of Tuscany, The*",
            ru: "Великое Герцогство Тоскана*",
            ar: "دوقية توسكانا الكبرى،*",
            fa: "دوک‌نشین بزرگ توسکانی",
            es: "Gran Ducado de Toscana",
        },
    },
    {
        short_name: "Greece",
        name: {
            en: "Greece",
            ru: "Греция",
            ar: "اليونان",
            fa: "یونان",
            es: "Grecia",
        },
    },
    {
        short_name: "Grenada",
        name: {
            en: "Grenada",
            ru: "Гренада",
            ar: "غرينادا",
            fa: "گرنادا",
            es: "Granada",
        },
    },
    {
        short_name: "Guatemala",
        name: {
            en: "Guatemala",
            ru: "Гватемала",
            ar: "غواتيمالا",
            fa: "گواتمالا",
            es: "Guatemala",
        },
    },
    {
        short_name: "Guinea",
        name: {
            en: "Guinea",
            ru: "Гвинея",
            ar: "غينيا",
            fa: "گینه",
            es: "Guinea",
        },
    },
    {
        short_name: "Guinea-Bissau",
        name: {
            en: "Guinea-Bissau",
            ru: "Гвинея-Бисау",
            ar: "غينيا بيساو",
            fa: "گینه بیسائو",
            es: "Guinea-Bisáu",
        },
    },
    {
        short_name: "Guyana",
        name: {
            en: "Guyana",
            ru: "Гайана",
            ar: "غيانا",
            fa: "گویان",
            es: "Guyana",
        },
    },
    {
        short_name: "Haiti",
        name: {
            en: "Haiti",
            ru: "Гаити",
            ar: "هايتي",
            fa: "هائیتی",
            es: "Haití",
        },
    },
    {
        short_name: "Hanover*",
        name: {
            en: "Hanover*",
            ru: "Ганновер*",
            ar: "هانوفر*",
            fa: "هانوفر",
            es: "Hannover",
        },
    },
    {
        short_name: "Hanseatic Republics*",
        name: {
            en: "Hanseatic Republics*",
            ru: "Ганзейские республики*",
            ar: "الجمهوريات الهانزية*",
            fa: "جمهوری‌های هانزا",
            es: "Repúblicas hanseáticas",
        },
    },
    {
        short_name: "Hawaii*",
        name: {
            en: "Hawaii*",
            ru: "Гавайи*",
            ar: "هاواي*",
            fa: "هاوایی",
            es: "Hawái",
        },
    },
    {
        short_name: "Hesse*",
        name: {
            en: "Hesse*",
            ru: "Гессе*",
            ar: "هيسن*",
            fa: "هسن",
            es: "Hesse",
        },
    },
    {
        short_name: "Holy See",
        name: {
            en: "Holy See",
            ru: "Святой Престол",
            ar: "الكرسي الرسولي",
            fa: "واتیکان",
            es: "Santa Sede",
        },
    },
    {
        short_name: "Honduras",
        name: {
            en: "Honduras",
            ru: "Гондурас",
            ar: "هندوراس",
            fa: "هندوراس",
            es: "Honduras",
        },
    },
    {
        short_name: "Hungary",
        name: {
            en: "Hungary",
            ru: "Венгрия",
            ar: "هنغاريا",
            fa: "مجارستان",
            es: "Hungría",
        },
    },
    {
        short_name: "Iceland",
        name: {
            en: "Iceland",
            ru: "Исландия",
            ar: "أيسلندا",
            fa: "ایسلند",
            es: "Islandia",
        },
    },
    {
        short_name: "India",
        name: {
            en: "India",
            ru: "Индия",
            ar: "الهند",
            fa: "هند",
            es: "India",
        },
    },
    {
        short_name: "Indonesia",
        name: {
            en: "Indonesia",
            ru: "Индонезия",
            ar: "إندونيسيا",
            fa: "اندونزی",
            es: "Indonesia",
        },
    },
    {
        short_name: "Iran",
        name: {
            en: "Iran",
            ru: "Иран",
            ar: "إيران",
            fa: "ایران",
            es: "Irán",
        },
    },
    {
        short_name: "Iraq",
        name: {
            en: "Iraq",
            ru: "Ирак",
            ar: "العراق",
            fa: "عراق",
            es: "Irak",
        },
    },
    {
        short_name: "Ireland",
        name: {
            en: "Ireland",
            ru: "Ирландия",
            ar: "أيرلندا",
            fa: "ایرلند",
            es: "Irlanda",
        },
    },
    {
        short_name: "Italy",
        name: {
            en: "Italy",
            ru: "Италия",
            ar: "إيطاليا",
            fa: "ایتالیا",
            es: "Italia",
        },
    },
    {
        short_name: "Jamaica",
        name: {
            en: "Jamaica",
            ru: "Ямайка",
            ar: "جامايكا",
            fa: "جامائیکا",
            es: "Jamaica",
        },
    },
    {
        short_name: "Japan",
        name: {
            en: "Japan",
            ru: "Япония",
            ar: "اليابان",
            fa: "ژاپن",
            es: "Japón",
        },
    },
    {
        short_name: "Jordan",
        name: {
            en: "Jordan",
            ru: "Иордания",
            ar: "الأردن",
            fa: "اردن",
            es: "Jordania",
        },
    },
    {
        short_name: "Kazakhstan",
        name: {
            en: "Kazakhstan",
            ru: "Казахстан",
            ar: "كازاخستان",
            fa: "قزاقستان",
            es: "Kazajistán",
        },
    },
    {
        short_name: "Kenya",
        name: {
            en: "Kenya",
            ru: "Кения",
            ar: "كينيا",
            fa: "کنیا",
            es: "Kenia",
        },
    },
    {
        short_name: "Kingdom of Serbia/Yugoslavia*",
        name: {
            en: "Kingdom of Serbia/Yugoslavia*",
            ru: "Королевство Сербия/Югославия*",
            ar: "مملكة صربيا/يوغوسلافيا*",
            fa: "پادشاهی صربستان/یوگسلاوی",
            es: "Reino de Serbia/Yugoslavia",
        },
    },
    {
        short_name: "Kiribati",
        name: {
            en: "Kiribati",
            ru: "Кирибати",
            ar: "كيريباتي",
            fa: "کیریباتی",
            es: "Kiribati",
        },
    },
    {
        short_name: "Korea",
        name: {
            en: "Korea",
            ru: "Корея",
            ar: "كوريا",
            fa: "کره",
            es: "Corea",
        },
    },
    {
        short_name: "Kosovo",
        name: {
            en: "Kosovo",
            ru: "Косово",
            ar: "كوسوفو",
            fa: "کوزوو",
            es: "Kosovo",
        },
    },
    {
        short_name: "Kuwait",
        name: {
            en: "Kuwait",
            ru: "Кувейт",
            ar: "الكويت",
            fa: "کویت",
            es: "Kuwait",
        },
    },
    {
        short_name: "Kyrgyzstan",
        name: {
            en: "Kyrgyzstan",
            ru: "Кыргызстан",
            ar: "قيرغيزستان",
            fa: "قرقیزستان",
            es: "Kirguistán",
        },
    },
    {
        short_name: "Laos",
        name: {
            en: "Laos",
            ru: "Лаос",
            ar: "لاوس",
            fa: "لائوس",
            es: "Laos",
        },
    },
    {
        short_name: "Latvia",
        name: {
            en: "Latvia",
            ru: "Латвия",
            ar: "لاتفيا",
            fa: "لتونی",
            es: "Letonia",
        },
    },
    {
        short_name: "Lebanon",
        name: {
            en: "Lebanon",
            ru: "Ливан",
            ar: "لبنان",
            fa: "لبنان",
            es: "Líbano",
        },
    },
    {
        short_name: "Lesotho",
        name: {
            en: "Lesotho",
            ru: "Лесото",
            ar: "ليسوتو",
            fa: "لسوتو",
            es: "Lesoto",
        },
    },
    {
        short_name: "Lew Chew (Loochoo)*",
        name: {
            en: "Lew Chew (Loochoo)*",
            ru: "Лью Чу (Лучу)*",
            ar: "لو تشيو (لوتشو)*",
            fa: "پادشاهی ریوکیو",
            es: "Reino de Ryukyu",
        },
    },
    {
        short_name: "Liberia",
        name: {
            en: "Liberia",
            ru: "Либерия",
            ar: "ليبيريا",
            fa: "لیبریا",
            es: "Liberia",
        },
    },
    {
        short_name: "Libya",
        name: {
            en: "Libya",
            ru: "Ливия",
            ar: "ليبيا",
            fa: "لیبی",
            es: "Libia",
        },
    },
    {
        short_name: "Liechtenstein",
        name: {
            en: "Liechtenstein",
            ru: "Лихтенштейн",
            ar: "ليختنشتاين",
            fa: "لیختن‌اشتاین",
            es: "Liechtenstein",
        },
    },
    {
        short_name: "Lithuania",
        name: {
            en: "Lithuania",
            ru: "Литва",
            ar: "ليتوانيا",
            fa: "لیتوانی",
            es: "Lituania",
        },
    },
    {
        short_name: "Luxembourg",
        name: {
            en: "Luxembourg",
            ru: "Люксембург",
            ar: "لوكسمبورغ",
            fa: "لوکزامبورگ",
            es: "Luxemburgo",
        },
    },
    {
        short_name: "Madagascar",
        name: {
            en: "Madagascar",
            ru: "Мадагаскар",
            ar: "مدغشقر",
            fa: "ماداگاسکار",
            es: "Madagascar",
        },
    },
    {
        short_name: "Malawi",
        name: {
            en: "Malawi",
            ru: "Малави",
            ar: "ملاوي",
            fa: "مالاوی",
            es: "Malaui",
        },
    },
    {
        short_name: "Malaysia",
        name: {
            en: "Malaysia",
            ru: "Малайзия",
            ar: "ماليزيا",
            fa: "مالزی",
            es: "Malasia",
        },
    },
    {
        short_name: "Maldives",
        name: {
            en: "Maldives",
            ru: "Мальдивы",
            ar: "جزر المالديف",
            fa: "مالدیو",
            es: "Maldivas",
        },
    },
    {
        short_name: "Mali",
        name: {
            en: "Mali",
            ru: "Мали",
            ar: "مالي",
            fa: "مالی",
            es: "Malí",
        },
    },
    {
        short_name: "Malta",
        name: {
            en: "Malta",
            ru: "Мальта",
            ar: "مالطا",
            fa: "مالت",
            es: "Malta",
        },
    },
    {
        short_name: "Marshall Islands",
        name: {
            en: "Marshall Islands",
            ru: "Маршалловы острова",
            ar: "جزر مارشال",
            fa: "جزایر مارشال",
            es: "Islas Marshall",
        },
    },
    {
        short_name: "Mauritania",
        name: {
            en: "Mauritania",
            ru: "Мавритания",
            ar: "موريتانيا",
            fa: "موریتانی",
            es: "Mauritania",
        },
    },
    {
        short_name: "Mauritius",
        name: {
            en: "Mauritius",
            ru: "Маврикий",
            ar: "موريشيوس",
            fa: "موریس",
            es: "Mauricio",
        },
    },
    {
        short_name: "Mecklenburg-Schwerin*",
        name: {
            en: "Mecklenburg-Schwerin*",
            ru: "Мекленбург-Шверин*",
            ar: "مكلنبورغ شفيرين*",
            fa: "مکلنبورگ-شورین",
            es: "Mecklemburgo-Schwerin",
        },
    },
    {
        short_name: "Mecklenburg-Strelitz*",
        name: {
            en: "Mecklenburg-Strelitz*",
            ru: "Мекленбург-Стрелиц*",
            ar: "مكلنبورغ ستريليتس*",
            fa: "مکلنبورگ-اشترلیتس",
            es: "Mecklemburgo-Strelitz",
        },
    },
    {
        short_name: "Mexico",
        name: {
            en: "Mexico",
            ru: "Мексика",
            ar: "المكسيك",
            fa: "مکزیک",
            es: "México",
        },
    },
    {
        short_name: "Micronesia",
        name: {
            en: "Micronesia",
            ru: "Микронезия",
            ar: "ميكرونيزيا",
            fa: "میکرونزی",
            es: "Micronesia",
        },
    },
    {
        short_name: "Moldova",
        name: {
            en: "Moldova",
            ru: "Молдова",
            ar: "مولدوفا",
            fa: "مولداوی",
            es: "Moldavia",
        },
    },
    {
        short_name: "Monaco",
        name: {
            en: "Monaco",
            ru: "Монако",
            ar: "موناكو",
            fa: "موناکو",
            es: "Mónaco",
        },
    },
    {
        short_name: "Mongolia",
        name: {
            en: "Mongolia",
            ru: "Монголия",
            ar: "منغوليا",
            fa: "مغولستان",
            es: "Mongolia",
        },
    },
    {
        short_name: "Montenegro",
        name: {
            en: "Montenegro",
            ru: "Черногория",
            ar: "الجبل الأسود",
            fa: "مونته‌نگرو",
            es: "Montenegro",
        },
    },
    {
        short_name: "Morocco",
        name: {
            en: "Morocco",
            ru: "Марокко",
            ar: "المغرب",
            fa: "مراکش",
            es: "Marruecos",
        },
    },
    {
        short_name: "Mozambique",
        name: {
            en: "Mozambique",
            ru: "Мозамбик",
            ar: "موزمبيق",
            fa: "موزامبیک",
            es: "Mozambique",
        },
    },
    {
        short_name: "Namibia",
        name: {
            en: "Namibia",
            ru: "Намибия",
            ar: "ناميبيا",
            fa: "نامیبیا",
            es: "Namibia",
        },
    },
    {
        short_name: "Nassau*",
        name: {
            en: "Nassau*",
            ru: "Нассау*",
            ar: "ناسو*",
            fa: "ناسائو",
            es: "Nassau",
        },
    },
    {
        short_name: "Nauru",
        name: {
            en: "Nauru",
            ru: "Науру",
            ar: "ناورو",
            fa: "نائورو",
            es: "Nauru",
        },
    },
    {
        short_name: "Nepal",
        name: {
            en: "Nepal",
            ru: "Непал",
            ar: "نيبال",
            fa: "نپال",
            es: "Nepal",
        },
    },
    {
        short_name: "Netherlands",
        name: {
            en: "Netherlands",
            ru: "Нидерланды",
            ar: "هولندا",
            fa: "هلند",
            es: "Países Bajos",
        },
    },
    {
        short_name: "New Zealand",
        name: {
            en: "New Zealand",
            ru: "Новая Зеландия",
            ar: "نيوزيلندا",
            fa: "نیوزیلند",
            es: "Nueva Zelanda",
        },
    },
    {
        short_name: "Nicaragua",
        name: {
            en: "Nicaragua",
            ru: "Никарагуа",
            ar: "نيكاراغوا",
            fa: "نیکاراگوئه",
            es: "Nicaragua",
        },
    },
    {
        short_name: "Niger",
        name: {
            en: "Niger",
            ru: "Нигер",
            ar: "النيجر",
            fa: "نیجر",
            es: "Níger",
        },
    },
    {
        short_name: "Nigeria",
        name: {
            en: "Nigeria",
            ru: "Нигерия",
            ar: "نيجيريا",
            fa: "نیجریه",
            es: "Nigeria",
        },
    },
    {
        short_name: "North German Confederation*",
        name: {
            en: "North German Confederation*",
            ru: "Северо-Германская Конфедерация*",
            ar: "اتحاد شمال ألمانيا*",
            fa: "کنفدراسیون آلمان شمالی",
            es: "Confederación de Alemania del Norte",
        },
    },
    {
        short_name: "North German Union*",
        name: {
            en: "North German Union*",
            ru: "Северо-Германский Союз*",
            ar: "اتحاد شمال ألمانيا*",
            fa: "اتحادیه آلمان شمالی",
            es: "Unión de Alemania del Norte",
        },
    },
    {
        short_name: "North Macedonia",
        name: {
            en: "North Macedonia",
            ru: "Северная Македония",
            ar: "مقدونيا الشمالية",
            fa: "مقدونیه شمالی",
            es: "Macedonia del Norte",
        },
    },
    {
        short_name: "Norway",
        name: {
            en: "Norway",
            ru: "Норвегия",
            ar: "النرويج",
            fa: "نروژ",
            es: "Noruega",
        },
    },
    {
        short_name: "Oldenburg*",
        name: {
            en: "Oldenburg*",
            ru: "Ольденбург*",
            ar: "أولدنبورغ*",
            fa: "اولدنبورگ",
            es: "Oldemburgo",
        },
    },
    {
        short_name: "Oman",
        name: {
            en: "Oman",
            ru: "Оман",
            ar: "سلطنة عمان",
            fa: "عمان",
            es: "Omán",
        },
    },
    {
        short_name: "Orange Free State*",
        name: {
            en: "Orange Free State*",
            ru: "Оранжевое Свободное Государство*",
            ar: "أورانج فري ستيت*",
            fa: "دولت آزاد اورانژ",
            es: "Estado Libre de Orange",
        },
    },
    {
        short_name: "Pakistan",
        name: {
            en: "Pakistan",
            ru: "Пакистан",
            ar: "باكستان",
            fa: "پاکستان",
            es: "Pakistán",
        },
    },
    {
        short_name: "Palestine",
        name: {
            en: "Palestine",
            ru: "Палестина",
            ar: "فلسطين",
            fa: "فلسطین",
            es: "Palestina",
        },
    },
    {
        short_name: "Palau",
        name: {
            en: "Palau",
            ru: "Палау",
            ar: "بالاو",
            fa: "پالائو",
            es: "Palaos",
        },
    },
    {
        short_name: "Panama",
        name: {
            en: "Panama",
            ru: "Панама",
            ar: "بنما",
            fa: "پاناما",
            es: "Panamá",
        },
    },
    {
        short_name: "Papal States*",
        name: {
            en: "Papal States*",
            ru: "Папская область*",
            ar: "الولايات البابوية*",
            fa: "ایالات پاپی",
            es: "Estados Pontificios",
        },
    },
    {
        short_name: "Papua New Guinea",
        name: {
            en: "Papua New Guinea",
            ru: "Папуа - Новая Гвинея",
            ar: "بابوا غينيا الجديدة",
            fa: "پاپوآ گینه نو",
            es: "Papúa Nueva Guinea",
        },
    },
    {
        short_name: "Paraguay",
        name: {
            en: "Paraguay",
            ru: "Парагвай",
            ar: "باراجواي",
            fa: "پاراگوئه",
            es: "Paraguay",
        },
    },
    {
        short_name: "Peru",
        name: {
            en: "Peru",
            ru: "Перу",
            ar: "بيرو",
            fa: "پرو",
            es: "Perú",
        },
    },
    {
        short_name: "Philippines",
        name: {
            en: "Philippines",
            ru: "Филиппины",
            ar: "فيلبيني",
            fa: "فیلیپین",
            es: "Filipinas",
        },
    },
    {
        short_name: "Piedmont-Sardinia*",
        name: {
            en: "Piedmont-Sardinia*",
            ru: "Пьемонт-Сардиния*",
            ar: "بيدمونت-سردينيا*",
            fa: "پیمونت-ساردینیا",
            es: "Piamonte-Cerdeña",
        },
    },
    {
        short_name: "Poland",
        name: {
            en: "Poland",
            ru: "Польша",
            ar: "بولندا",
            fa: "لهستان",
            es: "Polonia",
        },
    },
    {
        short_name: "Portugal",
        name: {
            en: "Portugal",
            ru: "Португалия",
            ar: "البرتغال",
            fa: "پرتغال",
            es: "Portugal",
        },
    },
    {
        short_name: "Qatar",
        name: {
            en: "Qatar",
            ru: "Катар",
            ar: "دولة قطر",
            fa: "قطر",
            es: "Catar",
        },
    },
    {
        short_name: "Republic of Genoa*",
        name: {
            en: "Republic of Genoa*",
            ru: "Генуэзская Республика*",
            ar: "جمهورية جنوة*",
            fa: "جمهوری جنوا",
            es: "República de Génova",
        },
    },
    {
        short_name: "Republic of Korea (South Korea)",
        name: {
            en: "Republic of Korea (South Korea)",
            ru: "Республика Корея (Южная Корея)",
            ar: "جمهورية كوريا (كوريا الجنوبية)",
            fa: "جمهوری کره (کره جنوبی)",
            es: "República de Corea (Corea del Sur)",
        },
    },
    {
        short_name: "Republic of the Congo",
        name: {
            en: "Republic of the Congo",
            ru: "Республика Конго",
            ar: "جمهورية الكونغو",
            fa: "جمهوری کنگو",
            es: "República del Congo",
        },
    },
    {
        short_name: "Romania",
        name: {
            en: "Romania",
            ru: "Румыния",
            ar: "رومانيا",
            fa: "رومانی",
            es: "Rumania",
        },
    },
    {
        short_name: "Russia",
        name: {
            en: "Russian Federation",
            ru: "Российская Федерация",
            ar: "الاتحاد الروسي",
            fa: "روسیه",
            es: "Rusia",
        },
    },
    {
        short_name: "Rwanda",
        name: {
            en: "Rwanda",
            ru: "Руанда",
            ar: "رواندا",
            fa: "رواندا",
            es: "Ruanda",
        },
    },
    {
        short_name: "Saint Kitts and Nevis",
        name: {
            en: "Saint Kitts and Nevis",
            ru: "Сент-Китс и Невис",
            ar: "سانت كيتس ونيفيس",
            fa: "سنت کیتس و نویس",
            es: "San Cristóbal y Nieves",
        },
    },
    {
        short_name: "Saint Lucia",
        name: {
            en: "Saint Lucia",
            ru: "Санкт-Люсия",
            ar: "القديسة لوسيا",
            fa: "سنت لوسیا",
            es: "Santa Lucía",
        },
    },
    {
        short_name: "Saint Vincent and the Grenadines",
        name: {
            en: "Saint Vincent and the Grenadines",
            ru: "Святой Винсент и Гренадины",
            ar: "سانت فنسنت وجزر غرينادين",
            fa: "سنت وینسنت و گرنادین‌ها",
            es: "San Vicente y las Granadinas",
        },
    },
    {
        short_name: "Samoa",
        name: {
            en: "Samoa",
            ru: "Самоа",
            ar: "ساموا",
            fa: "ساموآ",
            es: "Samoa",
        },
    },
    {
        short_name: "San Marino",
        name: {
            en: "San Marino",
            ru: "Сан-Марино",
            ar: "سان مارينو",
            fa: "سان مارینو",
            es: "San Marino",
        },
    },
    {
        short_name: "Sao Tome and Principe",
        name: {
            en: "Sao Tome and Principe",
            ru: "Сан-Томе и Принсипи",
            ar: "سان تومي وبرينسيبي",
            fa: "سائوتومه و پرینسیپ",
            es: "Santo Tomé y Príncipe",
        },
    },
    {
        short_name: "Saudi Arabia",
        name: {
            en: "Saudi Arabia",
            ru: "Саудовская Аравия",
            ar: "المملكة العربية السعودية",
            fa: "عربستان سعودی",
            es: "Arabia Saudí",
        },
    },
    {
        short_name: "Schaumburg-Lippe*",
        name: {
            en: "Schaumburg-Lippe*",
            ru: "Шаумбург-Липпе*",
            ar: "شاومبورج-ليبي*",
            fa: "شاومبورگ-لیپه",
            es: "Schaumburg-Lippe",
        },
    },
    {
        short_name: "Senegal",
        name: {
            en: "Senegal",
            ru: "Сенегал",
            ar: "السنغال",
            fa: "سنگال",
            es: "Senegal",
        },
    },
    {
        short_name: "Serbia",
        name: {
            en: "Serbia",
            ru: "Сербия",
            ar: "صربيا",
            fa: "صربستان",
            es: "Serbia",
        },
    },
    {
        short_name: "Seychelles",
        name: {
            en: "Seychelles",
            ru: "Сейшельские острова",
            ar: "سيشيل",
            fa: "سیشل",
            es: "Seychelles",
        },
    },
    {
        short_name: "Sierra Leone",
        name: {
            en: "Sierra Leone",
            ru: "Сьерра-Леоне",
            ar: "سيرا ليون",
            fa: "سیرالئون",
            es: "Sierra Leona",
        },
    },
    {
        short_name: "Singapore",
        name: {
            en: "Singapore",
            ru: "Сингапур",
            ar: "سنغافورة",
            fa: "سنگاپور",
            es: "Singapur",
        },
    },
    {
        short_name: "Slovakia",
        name: {
            en: "Slovakia",
            ru: "Словакия",
            ar: "سلوفاكيا",
            fa: "اسلواکی",
            es: "Eslovaquia",
        },
    },
    {
        short_name: "Slovenia",
        name: {
            en: "Slovenia",
            ru: "Словения",
            ar: "سلوفينيا",
            fa: "اسلوونی",
            es: "Eslovenia",
        },
    },
    {
        short_name: "Solomon Islands",
        name: {
            en: "Solomon Islands",
            ru: "Соломоновы острова",
            ar: "جزر سليمان",
            fa: "جزایر سلیمان",
            es: "Islas Salomón",
        },
    },
    {
        short_name: "Somalia",
        name: {
            en: "Somalia",
            ru: "Сомали",
            ar: "الصومال",
            fa: "سومالی",
            es: "Somalia",
        },
    },
    {
        short_name: "South Africa",
        name: {
            en: "South Africa",
            ru: "Южная Африка",
            ar: "جنوب أفريقيا",
            fa: "آفریقای جنوبی",
            es: "Sudáfrica",
        },
    },
    {
        short_name: "South Sudan",
        name: {
            en: "South Sudan",
            ru: "южный Судан",
            ar: "جنوب السودان",
            fa: "سودان جنوبی",
            es: "Sudán del Sur",
        },
    },
    {
        short_name: "Spain",
        name: {
            en: "Spain",
            ru: "Испания",
            ar: "إسبانيا",
            fa: "اسپانیا",
            es: "España",
        },
    },
    {
        short_name: "Sri Lanka",
        name: {
            en: "Sri Lanka",
            ru: "Шри-Ланка",
            ar: "سيريلانكا",
            fa: "سری‌لانکا",
            es: "Sri Lanka",
        },
    },
    {
        short_name: "Sudan",
        name: {
            en: "Sudan",
            ru: "Судан",
            ar: "السودان",
            fa: "سودان",
            es: "Sudán",
        },
    },
    {
        short_name: "Suriname",
        name: {
            en: "Suriname",
            ru: "Суринам",
            ar: "سورينام",
            fa: "سورینام",
            es: "Surinam",
        },
    },
    {
        short_name: "Sweden",
        name: {
            en: "Sweden",
            ru: "Швеция",
            ar: "السويد",
            fa: "سوئد",
            es: "Suecia",
        },
    },
    {
        short_name: "Switzerland",
        name: {
            en: "Switzerland",
            ru: "Швейцария",
            ar: "سويسرا",
            fa: "سوئیس",
            es: "Suiza",
        },
    },
    {
        short_name: "Syria",
        name: {
            en: "Syria",
            ru: "Сирия",
            ar: "سوريا",
            fa: "سوریه",
            es: "Siria",
        },
    },
    {
        short_name: "Tajikistan",
        name: {
            en: "Tajikistan",
            ru: "Таджикистан",
            ar: "طاجيكستان",
            fa: "تاجیکستان",
            es: "Tayikistán",
        },
    },
    {
        short_name: "Tanzania",
        name: {
            en: "Tanzania",
            ru: "Танзания",
            ar: "تنزانيا",
            fa: "تانزانیا",
            es: "Tanzania",
        },
    },
    {
        short_name: "Texas*",
        name: {
            en: "Texas*",
            ru: "Техас*",
            ar: "تكساس*",
            fa: "تگزاس",
            es: "Texas",
        },
    },
    {
        short_name: "Thailand",
        name: {
            en: "Thailand",
            ru: "Таиланд",
            ar: "تايلاند",
            fa: "تایلند",
            es: "Tailandia",
        },
    },
    {
        short_name: "Timor-Leste",
        name: {
            en: "Timor-Leste",
            ru: "Тимор-Лешти",
            ar: "تيمور الشرقية",
            fa: "تیمور شرقی",
            es: "Timor Oriental",
        },
    },
    {
        short_name: "Togo",
        name: {
            en: "Togo",
            ru: "Идти",
            ar: "توجو",
            fa: "توگو",
            es: "Togo",
        },
    },
    {
        short_name: "Tonga",
        name: {
            en: "Tonga",
            ru: "Тонга",
            ar: "تونغا",
            fa: "تونگا",
            es: "Tonga",
        },
    },
    {
        short_name: "Trinidad and Tobago",
        name: {
            en: "Trinidad and Tobago",
            ru: "Тринидад и Тобаго",
            ar: "ترينداد وتوباغو",
            fa: "ترینیداد و توباگو",
            es: "Trinidad y Tobago",
        },
    },
    {
        short_name: "Tunisia",
        name: {
            en: "Tunisia",
            ru: "Тунис",
            ar: "تونس",
            fa: "تونس",
            es: "Túnez",
        },
    },
    {
        short_name: "Turkey",
        name: {
            en: "Turkey",
            ru: "Турция",
            ar: "ديك رومى",
            fa: "ترکیه",
            es: "Turquía",
        },
    },
    {
        short_name: "Turkmenistan",
        name: {
            en: "Turkmenistan",
            ru: "Туркменистан",
            ar: "تركمانستان",
            fa: "ترکمنستان",
            es: "Turkmenistán",
        },
    },
    {
        short_name: "Tuvalu",
        name: {
            en: "Tuvalu",
            ru: "Тувалу",
            ar: "توفالو",
            fa: "تووالو",
            es: "Tuvalu",
        },
    },
    {
        short_name: "Two Sicilies*",
        name: {
            en: "Two Sicilies*",
            ru: "Две Сицилии*",
            ar: "الصقليتين*",
            fa: "پادشاهی دو سیسیل",
            es: "Reino de las Dos Sicilias",
        },
    },
    {
        short_name: "Uganda",
        name: {
            en: "Uganda",
            ru: "Уганда",
            ar: "أوغندا",
            fa: "اوگاندا",
            es: "Uganda",
        },
    },
    {
        short_name: "Ukraine",
        name: {
            en: "Ukraine",
            ru: "Украина",
            ar: "أوكرانيا",
            fa: "اوکراین",
            es: "Ucrania",
        },
    },
    {
        short_name: "Union of Soviet Socialist Republics*",
        name: {
            en: "Union of Soviet Socialist Republics*",
            ru: "Союз Советских Социалистических Республик*",
            ar: "اتحاد الجمهوريات الاشتراكية السوفياتية*",
            fa: "اتحاد جماهیر شوروی سوسیالیستی",
            es: "Unión de Repúblicas Socialistas Soviéticas",
        },
    },
    {
        short_name: "United Arab Emirates",
        name: {
            en: "United Arab Emirates",
            ru: "Объединенные Арабские Эмираты",
            ar: "الإمارات العربية المتحدة",
            fa: "امارات متحده عربی",
            es: "Emiratos Árabes Unidos",
        },
    },
    {
        short_name: "United Kingdom",
        name: {
            en: "United Kingdom",
            ru: "Великобритания",
            ar: "المملكة المتحدة",
            fa: "بریتانیا",
            es: "Reino Unido",
        },
    },
    {
        short_name: "Uruguay",
        name: {
            en: "Uruguay",
            ru: "Уругвай",
            ar: "أوروغواي",
            fa: "اروگوئه",
            es: "Uruguay",
        },
    },
    {
        short_name: "Uzbekistan",
        name: {
            en: "Uzbekistan",
            ru: "Узбекистан",
            ar: "أوزبكستان",
            fa: "ازبکستان",
            es: "Uzbekistán",
        },
    },
    {
        short_name: "Vanuatu",
        name: {
            en: "Vanuatu",
            ru: "Вануату",
            ar: "فانواتو",
            fa: "وانواتو",
            es: "Vanuatu",
        },
    },
    {
        short_name: "Venezuela",
        name: {
            en: "Venezuela",
            ru: "Венесуэла",
            ar: "فنزويلا",
            fa: "ونزوئلا",
            es: "Venezuela",
        },
    },
    {
        short_name: "Vietnam",
        name: {
            en: "Vietnam",
            ru: "Вьетнам",
            ar: "فيتنام",
            fa: "ویتنام",
            es: "Vietnam",
        },
    },
    {
        short_name: "Württemberg*",
        name: {
            en: "Württemberg*",
            ru: "Вюртемберг*",
            ar: "فورتمبيرغ*",
            fa: "وورتمبرگ",
            es: "Wurtemberg",
        },
    },
    {
        short_name: "Yemen",
        name: {
            en: "Yemen",
            ru: "Йемен",
            ar: "اليمن",
            fa: "یمن",
            es: "Yemen",
        },
    },
    {
        short_name: "Zambia",
        name: {
            en: "Zambia",
            ru: "Замбия",
            ar: "زامبيا",
            fa: "زامبیا",
            es: "Zambia",
        },
    },
    {
        short_name: "Zimbabwe",
        name: {
            en: "Zimbabwe",
            ru: "Зимбабве",
            ar: "زيمبابوي",
            fa: "زیمبابوه",
            es: "Zimbabue",
        },
    },

];


export const countriesList = countries.filter(item => !item.short_name.includes("*")) 