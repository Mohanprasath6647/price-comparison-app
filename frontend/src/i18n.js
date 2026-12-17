import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({

  resources: {

    en: {
      translation: {

        welcome:
          "Compare prices. Track deals. Save more.",

        search:
          "Search Product",

        searching:
          "Searching...",

        wishlist:
          "Wishlist",

        cart:
          "Cart",

        history:
          "History",

        compare:
          "Compare Products",

        workflow:
          "View Workflow",

        trending:
          "Trending Categories",

        featured:
          "Featured Deals",

        alerts:
          "Get Alerts",

        login:
          "Login",

        register:
          "Register",

        logout:
          "Logout",

        home:
          "Home",

        total:
          "Total Results",

        searchPlaceholder:
          "Search mobile, laptop, watch...",

        searchDescription:
          "Discover the best online deals, compare store prices, save products to your wishlist, and get instant alerts when product prices drop.",

        saveWishlist:
          "Save Wishlist",

        comparePrices:
          "Compare Prices",

        searchProduct:
          "Search Product",
          

        getAlerts:
          "Get Alerts",

        hello:
          "Hello"

      }
    },

    ta: {
      translation: {

        welcome:
          "விலைகளை ஒப்பிடுங்கள். சலுகைகளை கண்காணிக்கவும். மேலும் சேமிக்கவும்.",

        search:
          "பொருள் தேடுக",

        searching:
          "தேடுகிறது...",

        wishlist:
          "விருப்பப்பட்டியல்",

        cart:
          "வண்டி",

        history:
          "வரலாறு",

        compare:
          "பொருட்களை ஒப்பிடு",

        workflow:
          "செயல்முறை",

        trending:
          "பிரபலமான பிரிவுகள்",

        featured:
          "சிறப்பு சலுகைகள்",

        alerts:
          "அறிவிப்புகள்",

        login:
          "உள்நுழை",

        register:
          "பதிவு செய்",

        logout:
          "வெளியேறு",

        home:
          "முகப்பு",

        total:
          "மொத்த முடிவுகள்",

        searchPlaceholder:
          "மொபைல், லேப்டாப், வாட்ச் தேடுக...",

        searchDescription:
          "சிறந்த ஆன்லைன் சலுகைகளை கண்டுபிடிக்கவும், விலைகளை ஒப்பிடவும், விருப்பப்பட்டியலில் சேமிக்கவும்.",

        saveWishlist:
          "விருப்பப்பட்டியல் சேமி",

        comparePrices:
          "விலைகளை ஒப்பிடு",

        searchProduct:
          "பொருள் தேடுக",

        getAlerts:
          "அறிவிப்புகள்",

        hello:
          "வணக்கம்"

      }
    },

    hi: {
      translation: {

        welcome:
          "कीमतों की तुलना करें। ऑफर ट्रैक करें। अधिक बचत करें।",

        search:
          "उत्पाद खोजें",

        searching:
          "खोज रहा है...",

        wishlist:
          "विशलिस्ट",

        cart:
          "कार्ट",

        history:
          "इतिहास",

        compare:
          "उत्पाद तुलना",

        workflow:
          "वर्कफ़्लो देखें",

        trending:
          "ट्रेंडिंग श्रेणियाँ",

        featured:
          "विशेष ऑफर",

        alerts:
          "अलर्ट प्राप्त करें",

        login:
          "लॉगिन",

        register:
          "रजिस्टर",

        logout:
          "लॉगआउट",

        home:
          "होम",

        total:
          "कुल परिणाम",

        searchPlaceholder:
          "मोबाइल, लैपटॉप, वॉच खोजें...",

        searchDescription:
          "सर्वश्रेष्ठ ऑनलाइन डील खोजें, कीमतों की तुलना करें और प्रोडक्ट सेव करें।",

        saveWishlist:
          "विशलिस्ट सेव करें",

        comparePrices:
          "कीमत तुलना",

        searchProduct:
          "उत्पाद खोजें",

        getAlerts:
          "अलर्ट प्राप्त करें",

        hello:
          "नमस्ते"

      }
    }

  },

  lng: 'en',

  fallbackLng: 'en',

  interpolation: {
    escapeValue: false
  }

});

export default i18n;